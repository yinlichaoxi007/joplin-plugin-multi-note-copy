/* global joplin */

// Joplin 插件脚本以普通 <script> 方式加载，入口直接调用全局 joplin.plugins.register。
// 菜单：笔记列表右键 -> 复制所选笔记内容（仅当选中的笔记多于 1 篇时启用）
// 行为：按当前笔记列表的显示顺序读取所选笔记内容，一次性写入剪贴板。
// 文案：运行期文案（菜单、设置项、提示）按 Joplin 当前语言选择（简体中文 / 繁体中文 / 英文）。

const SETTING_SECTION = 'multiCopy';
const COMMAND_NAME = 'multiNoteCopy.copySelectedNotes';
const MENU_VIEW_ID = 'multiNoteCopy.noteListContextMenu';

// 与 Joplin 笔记列表排序和正文读取相关的字段
const NOTE_FIELDS = [
  'id',
  'title',
  'body',
  'is_todo',
  'todo_completed',
  'todo_due',
  'order',
  'user_created_time',
  'user_updated_time',
  'parent_id',
];

const DEFAULT_SORT_FIELD = 'user_updated_time';
const DEFAULT_SORT_REVERSE = true;
const DEFAULT_UNCOMPLETED_ON_TOP = true;

const TRANSLATIONS = {
  en: {
    sectionLabel: 'Multi Note Copy',
    commandLabel: 'Copy Content of Selected Notes',
    settingIncludeTitleLabel: 'Prepend each note title (# heading) when copying',
    settingIncludeTitleDescription: 'Enabled by default. When enabled, adds the note title as an H1 heading before its body.',
    settingSeparatorLabel: 'Separator between notes',
    settingSeparatorDescription: 'Supports \\n, \\r and \\t escapes. Default is \\n\\n (one blank line between notes).',
    toastSelectMore: 'Select at least two notes in the note list first (Ctrl or Shift click).',
    toastLoadFailed: 'Could not read the selected notes. Please try again.',
    toastAllEmpty: (count) => `All ${count} selected notes are empty. Clipboard was not changed.`,
    toastSuccess: (count, chars) => `Copied ${count} notes in the current list order (${chars} characters).`,
    toastMissing: (count) => ` Skipped ${count} note(s) that could not be read.`,
    toastFailed: (message) => `Copy failed: ${message}`,
  },
  zhCN: {
    sectionLabel: '多笔记复制',
    commandLabel: '复制所选笔记内容',
    settingIncludeTitleLabel: '复制时在每篇笔记正文前加入标题（# 标题）',
    settingIncludeTitleDescription: '默认开启。开启后会在每篇笔记正文前添加一级标题。',
    settingSeparatorLabel: '笔记之间的分隔符',
    settingSeparatorDescription: '支持 \\n、\\r、\\t 转义。默认 \\n\\n，即两篇笔记之间空一行。',
    toastSelectMore: '请先按住 Ctrl 或 Shift 在笔记列表中选择至少两篇笔记。',
    toastLoadFailed: '未能读取所选笔记的内容，请重试。',
    toastAllEmpty: (count) => `所选 ${count} 篇笔记内容均为空，未修改剪贴板。`,
    toastSuccess: (count, chars) => `已按当前列表顺序复制 ${count} 篇笔记（共 ${chars} 个字符）。`,
    toastMissing: (count) => ` 另有 ${count} 篇笔记读取失败，已跳过。`,
    toastFailed: (message) => `复制失败：${message}`,
  },
  zhTW: {
    sectionLabel: '多筆記複製',
    commandLabel: '複製所選筆記內容',
    settingIncludeTitleLabel: '複製時在每篇筆記正文前加入標題（# 標題）',
    settingIncludeTitleDescription: '預設開啟。開啟後會在每篇筆記正文前加入一級標題。',
    settingSeparatorLabel: '筆記之間的分隔符',
    settingSeparatorDescription: '支援 \\n、\\r、\\t 轉義。預設 \\n\\n，即兩篇筆記之間空一行。',
    toastSelectMore: '請先按住 Ctrl 或 Shift 在筆記清單中選擇至少兩篇筆記。',
    toastLoadFailed: '無法讀取所選筆記的內容，請重試。',
    toastAllEmpty: (count) => `所選 ${count} 篇筆記內容均為空，未修改剪貼簿。`,
    toastSuccess: (count, chars) => `已按目前清單順序複製 ${count} 篇筆記（共 ${chars} 個字元）。`,
    toastMissing: (count) => ` 另有 ${count} 篇筆記讀取失敗，已略過。`,
    toastFailed: (message) => `複製失敗：${message}`,
  },
};

let fallbackStrings = TRANSLATIONS.en;

// 启动时按 Joplin 当前语言注册运行期文案：菜单命令标签、设置分区名、设置项标题与说明。
// 切换语言后由 Joplin 重启（或重新加载插件）生效。
async function registerLocalizedUi(locale) {
  const strings = getStrings(locale);
  fallbackStrings = strings;

  await joplin.settings.registerSection(SETTING_SECTION, {
    label: strings.sectionLabel,
    iconName: 'fas fa-copy',
  });

  await joplin.settings.registerSettings({
    includeTitle: {
      value: true,
      type: 3, // SettingItemType.Bool
      section: SETTING_SECTION,
      public: true,
      label: strings.settingIncludeTitleLabel,
      description: strings.settingIncludeTitleDescription,
    },
    separator: {
      value: '\\n\\n',
      type: 2, // SettingItemType.String
      section: SETTING_SECTION,
      public: true,
      label: strings.settingSeparatorLabel,
      description: strings.settingSeparatorDescription,
    },
  });

  await joplin.commands.register({
    name: COMMAND_NAME,
    label: strings.commandLabel,
    enabledCondition: 'multipleNotesSelected',
    execute: async (noteIdsFromMenu) => {
      await copySelectedNotesContent(noteIdsFromMenu);
    },
  });

  return strings;
}

function resolveLanguage(locale) {
  const normalized = String(locale || '').replace(/-/g, '_').toLowerCase();
  if (
    normalized === 'zh_tw'
    || normalized === 'zh_hk'
    || normalized === 'zh_mo'
    || normalized.startsWith('zh_hant')
  ) {
    return 'zhTW';
  }
  if (normalized.startsWith('zh')) return 'zhCN';
  return 'en';
}

function getStrings(locale) {
  return TRANSLATIONS[resolveLanguage(locale)] || TRANSLATIONS.en;
}

function parseSeparator(raw) {
  if (raw === undefined || raw === null) return '\n\n';
  return String(raw)
    .replace(/\\r/g, '\r')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t');
}

// 去掉正文开头的空行和结尾多余的空白/换行，保留首行缩进，避免拼接处出现过多空行
function normalizeBody(body) {
  return String(body === undefined || body === null ? '' : body)
    .replace(/^(?:[ \t]*\r?\n)+/, '')
    .replace(/\s+$/, '');
}

// 与 Joplin 的 stateUtils.notesOrder(settings) 完全一致
function buildOrderSpec(field, reverse) {
  if (field === 'order') {
    return [
      { by: 'order', dir: 'DESC' },
      { by: 'user_created_time', dir: 'DESC' },
    ];
  }
  return [{ by: field, dir: reverse ? 'DESC' : 'ASC' }];
}

// 与 Joplin 的 Note.sortNotes(notes, order, uncompletedTodosOnTop) 完全一致，
// 这样无需访问内部 Redux store 就能还原笔记列表当前的显示顺序。
function sortNotesForDisplay(notes, order, uncompletedTodosOnTop, collator) {
  const noteOnTop = (note) => !!uncompletedTodosOnTop && !!note.is_todo && !note.todo_completed;
  const noteFieldComp = (a, b) => (a === b ? 0 : (a < b ? -1 : 1));
  const sortIdenticalNotes = (a, b) => {
    let d = noteFieldComp(a.user_updated_time, b.user_updated_time);
    if (d) return d;
    d = noteFieldComp(a.user_created_time, b.user_created_time);
    if (d) return d;
    const titleA = a.title ? a.title.toLowerCase() : '';
    const titleB = b.title ? b.title.toLowerCase() : '';
    d = noteFieldComp(titleA, titleB);
    if (d) return d;
    return noteFieldComp(a.id, b.id);
  };

  return notes.slice().sort((a, b) => {
    const aOnTop = noteOnTop(a);
    const bOnTop = noteOnTop(b);
    if (aOnTop && !bOnTop) return -1;
    if (!aOnTop && bOnTop) return 1;

    let d = 0;
    for (const spec of order) {
      let h = a[spec.by];
      let m = b[spec.by];
      if (typeof h === 'string') h = h.toLowerCase();
      if (typeof m === 'string') m = m.toLowerCase();
      if (spec.by === 'title') {
        d = -1 * collator.compare(h, m);
      } else {
        if (h < m) d = 1;
        if (h > m) d = -1;
      }
      if (spec.dir === 'ASC') d = -d;
      if (d !== 0) return d;
    }
    return sortIdenticalNotes(a, b);
  });
}

function buildClipboardText(sortedNotes, options) {
  const includeTitle = !!options.includeTitle;
  const separator = parseSeparator(options.separator);
  const parts = [];

  for (const note of sortedNotes) {
    const body = normalizeBody(note.body);
    const title = String(note.title || '').replace(/\r?\n/g, ' ').trim();

    let part = '';
    if (includeTitle && title) {
      part = body ? `# ${title}\n\n${body}` : `# ${title}`;
    } else {
      part = body;
    }

    if (part) parts.push(part);
  }

  return parts.join(separator);
}

function getCollator(locale) {
  // Joplin 使用 Intl.Collator(languageCodeOnly(locale), { numeric: true, sensitivity: 'accent' })
  const languageCode = String(locale || 'en').slice(0, 2) || 'en';
  return new Intl.Collator(languageCode, { numeric: true, sensitivity: 'accent' });
}

async function readSortSettings() {
  const rawField = await joplin.settings.globalValue('notes.sortOrder.field');
  const rawReverse = await joplin.settings.globalValue('notes.sortOrder.reverse');
  const rawOnTop = await joplin.settings.globalValue('uncompletedTodosOnTop');
  const field = typeof rawField === 'string' && rawField ? rawField : DEFAULT_SORT_FIELD;
  const reverse = rawReverse === undefined ? DEFAULT_SORT_REVERSE : !!rawReverse;
  const uncompletedTodosOnTop = rawOnTop === undefined ? DEFAULT_UNCOMPLETED_ON_TOP : !!rawOnTop;
  return { field, reverse, uncompletedTodosOnTop };
}

async function readPluginOptions() {
  const rawIncludeTitle = await joplin.settings.value('includeTitle');
  const rawSeparator = await joplin.settings.value('separator');
  return {
    // 设置项默认值为 true；仅在明确读取到 false 时关闭
    includeTitle: rawIncludeTitle === undefined ? true : !!rawIncludeTitle,
    separator: rawSeparator,
  };
}

async function fetchNotes(noteIds) {
  const notes = [];
  const missingIds = [];
  // 分批并发读取，避免一次选中大量笔记时产生过多请求
  const batchSize = 10;
  for (let i = 0; i < noteIds.length; i += batchSize) {
    const batch = noteIds.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(async (id) => {
      try {
        return await joplin.data.get(['notes', id], { fields: NOTE_FIELDS });
      } catch (error) {
        console.warn('[multiNoteCopy] Could not load note', id, error);
        return null;
      }
    }));
    for (let j = 0; j < results.length; j++) {
      if (results[j]) notes.push(results[j]);
      else missingIds.push(batch[j]);
    }
  }
  return { notes, missingIds };
}

async function showToast(message, type, duration) {
  try {
    await joplin.views.dialogs.showToast({ message, type, duration: duration || 5000 });
  } catch (error) {
    console.warn('[multiNoteCopy] showToast failed:', error);
  }
}

async function copySelectedNotesContent(noteIdsFromMenu) {
  let strings = fallbackStrings;
  try {
    const menuIds = Array.isArray(noteIdsFromMenu) ? noteIdsFromMenu : [];

    // 右键点击未选中的笔记时，Joplin 只会把该篇笔记的 ID 作为参数传入菜单命令；
    // 此时仍以列表中实际多选的笔记为准。
    const selectedIds = menuIds.length >= 2 ? menuIds : await joplin.workspace.selectedNoteIds();
    const noteIds = Array.from(new Set((selectedIds || []).filter((id) => typeof id === 'string' && id)));

    if (noteIds.length < 2) {
      strings = getStrings(await joplin.settings.globalValue('locale'));
      await showToast(strings.toastSelectMore, 'info');
      return;
    }

    const [{ field, reverse, uncompletedTodosOnTop }, locale, options] = await Promise.all([
      readSortSettings(),
      joplin.settings.globalValue('locale'),
      readPluginOptions(),
    ]);
    strings = getStrings(locale);

    const { notes, missingIds } = await fetchNotes(noteIds);
    if (!notes.length) {
      await showToast(strings.toastLoadFailed, 'error');
      return;
    }

    const order = buildOrderSpec(field, reverse);
    const sortedNotes = sortNotesForDisplay(notes, order, uncompletedTodosOnTop, getCollator(locale));
    const clipboardText = buildClipboardText(sortedNotes, options);

    if (!clipboardText.length) {
      await showToast(strings.toastAllEmpty(sortedNotes.length), 'info');
      return;
    }

    await joplin.clipboard.writeText(clipboardText);

    let message = strings.toastSuccess(sortedNotes.length, clipboardText.length);
    if (missingIds.length) message += strings.toastMissing(missingIds.length);
    await showToast(message, 'success');
  } catch (error) {
    console.error('[multiNoteCopy] Copy failed:', error);
    const stringsForError = strings || fallbackStrings;
    await showToast(
      stringsForError.toastFailed(error && error.message ? error.message : String(error)),
      'error',
      7000,
    );
  }
}

joplin.plugins.register({
  onStart: async function () {
    const locale = await joplin.settings.globalValue('locale');
    await registerLocalizedUi(locale);

    await joplin.views.menuItems.create(
      MENU_VIEW_ID,
      COMMAND_NAME,
      'noteListContextMenu',
    );
  },
});
