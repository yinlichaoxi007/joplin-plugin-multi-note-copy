// 用 mock 的 joplin API 直接执行 src/index.js，验证排序、复制、菜单注册、语言切换和剪贴板输出
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const pluginCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.js'), 'utf8');

function createMockJoplin(notes, options = {}) {
  const state = {
    command: null,
    menu: null,
    section: null,
    settingsDef: null,
    settingsValues: {
      includeTitle: options.includeTitle !== undefined ? options.includeTitle : true,
      separator: options.separator !== undefined ? options.separator : '\\n\\n',
    },
    globalSettings: {
      'notes.sortOrder.field': options.sortField !== undefined ? options.sortField : 'title',
      'notes.sortOrder.reverse': options.sortReverse !== undefined ? options.sortReverse : true,
      uncompletedTodosOnTop: options.uncompletedTodosOnTop !== undefined ? options.uncompletedTodosOnTop : true,
      locale: options.locale || 'en_GB',
    },
    clipboardText: null,
    toasts: [],
    selectedNoteIds: options.selectedNoteIds || [],
    registered: false,
    started: false,
  };

  const mock = {
    plugins: {
      register: (spec) => {
        state.registered = true;
        state.spec = spec;
      },
    },
    settings: {
      registerSection: async (id, def) => {
        state.section = { id, ...def };
      },
      registerSettings: async (defs) => {
        state.settingsDef = defs;
      },
      value: async (key) => state.settingsValues[key],
      globalValue: async (key) => state.globalSettings[key],
    },
    commands: {
      register: async (cmd) => {
        state.command = cmd;
      },
    },
    views: {
      menuItems: {
        create: async (id, commandName, location) => {
          state.menu = { id, commandName, location };
        },
      },
      dialogs: {
        showToast: async (toast) => {
          state.toasts.push(toast);
        },
      },
    },
    workspace: {
      selectedNoteIds: async () => state.selectedNoteIds.slice(),
    },
    data: {
      get: async (pathSegments) => {
        if (pathSegments[0] === 'notes') {
          const found = notes.find((n) => n.id === pathSegments[1]);
          if (!found) throw new Error('Not found');
          return { ...found };
        }
        throw new Error('Unsupported path');
      },
    },
    clipboard: {
      writeText: async (text) => {
        state.clipboardText = text;
      },
    },
  };

  return { mock, state };
}

function loadAndStart(mock) {
  const context = vm.createContext({ joplin: mock, console, Intl, setTimeout, clearTimeout });
  vm.runInContext(pluginCode, context, { filename: 'index.js' });
}

async function runCase(name, fn) {
  try {
    await fn();
    console.log(`PASS  ${name}`);
  } catch (error) {
    console.error(`FAIL  ${name}`);
    throw error;
  }
}

(async () => {
  const notes = [
    { id: 'a0000000000000000000000000000001', title: 'banana', body: 'B body', is_todo: 0, todo_completed: 0, todo_due: 0, order: 10, user_created_time: 100, user_updated_time: 100, parent_id: 'f1' },
    { id: 'a0000000000000000000000000000002', title: 'apple', body: 'A body\n', is_todo: 0, todo_completed: 0, todo_due: 0, order: 20, user_created_time: 200, user_updated_time: 200, parent_id: 'f1' },
    { id: 'a0000000000000000000000000000003', title: 'cherry', body: '\n\nC body', is_todo: 0, todo_completed: 0, todo_due: 0, order: 30, user_created_time: 300, user_updated_time: 300, parent_id: 'f1' },
  ];

  await runCase('注册命令、菜单和设置（默认开启标题，默认英文）', async () => {
    const { mock, state } = createMockJoplin(notes);
    loadAndStart(mock);
    assert.strictEqual(state.registered, true);
    await state.spec.onStart();
    assert.strictEqual(state.command.name, 'multiNoteCopy.copySelectedNotes');
    assert.strictEqual(state.command.label, 'Copy Content of Selected Notes');
    assert.strictEqual(state.command.enabledCondition, 'multipleNotesSelected');
    assert.strictEqual(state.menu.location, 'noteListContextMenu');
    assert.strictEqual(state.menu.commandName, 'multiNoteCopy.copySelectedNotes');
    assert.strictEqual(state.section.label, 'Multi Note Copy');
    assert.strictEqual(state.settingsDef.includeTitle.value, true);
    assert.strictEqual(state.settingsDef.separator.value, '\\n\\n');
  });

  await runCase('标题降序（默认开启标题）：cherry, banana, apple', async () => {
    const { mock, state } = createMockJoplin(notes, { selectedNoteIds: ['a0000000000000000000000000000002', 'a0000000000000000000000000000003', 'a0000000000000000000000000000001'] });
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute(['a0000000000000000000000000000002', 'a0000000000000000000000000000003', 'a0000000000000000000000000000001']);
    assert.strictEqual(state.clipboardText, '# cherry\n\nC body\n\n# banana\n\nB body\n\n# apple\n\nA body');
    assert.strictEqual(state.toasts[0].type, 'success');
  });

  await runCase('标题升序：apple, banana, cherry', async () => {
    const { mock, state } = createMockJoplin(notes, { sortField: 'title', sortReverse: false });
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute(['a0000000000000000000000000000003', 'a0000000000000000000000000000001', 'a0000000000000000000000000000002']);
    assert.strictEqual(state.clipboardText, '# apple\n\nA body\n\n# banana\n\nB body\n\n# cherry\n\nC body');
  });

  await runCase('关闭标题选项时仅复制正文', async () => {
    const { mock, state } = createMockJoplin(notes, {
      sortField: 'title',
      sortReverse: true,
      includeTitle: false,
      separator: '\\n\\n',
    });
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute(['a0000000000000000000000000000001', 'a0000000000000000000000000000002', 'a0000000000000000000000000000003']);
    assert.strictEqual(state.clipboardText, 'C body\n\nB body\n\nA body');
  });

  await runCase('按修改时间降序 + 自定义分隔符', async () => {
    const { mock, state } = createMockJoplin(notes, {
      sortField: 'user_updated_time',
      sortReverse: true,
      includeTitle: true,
      separator: '\\n---\\n',
    });
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute(['a0000000000000000000000000000001', 'a0000000000000000000000000000002', 'a0000000000000000000000000000003']);
    assert.strictEqual(state.clipboardText, '# cherry\n\nC body\n---\n# apple\n\nA body\n---\n# banana\n\nB body');
  });

  await runCase('未完成待办置顶（uncompletedTodosOnTop）', async () => {
    const todoNotes = [
      { id: 'b0000000000000000000000000000001', title: 'zzz done', body: 'done', is_todo: 1, todo_completed: 500, todo_due: 0, order: 1, user_created_time: 1, user_updated_time: 1 },
      { id: 'b0000000000000000000000000000002', title: 'aaa open', body: 'open', is_todo: 1, todo_completed: 0, todo_due: 0, order: 1, user_created_time: 1, user_updated_time: 1 },
      { id: 'b0000000000000000000000000000003', title: 'mmm note', body: 'note', is_todo: 0, todo_completed: 0, todo_due: 0, order: 1, user_created_time: 1, user_updated_time: 1 },
    ];
    const { mock, state } = createMockJoplin(todoNotes, { sortField: 'title', sortReverse: true, uncompletedTodosOnTop: true });
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute(['b0000000000000000000000000000001', 'b0000000000000000000000000000002', 'b0000000000000000000000000000003']);
    assert.strictEqual(state.clipboardText, '# aaa open\n\nopen\n\n# zzz done\n\ndone\n\n# mmm note\n\nnote');
  });

  await runCase('单篇/无选择时不写剪贴板并提示', async () => {
    const { mock, state } = createMockJoplin(notes);
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute(['a0000000000000000000000000000002']);
    assert.strictEqual(state.clipboardText, null);
    assert.strictEqual(state.toasts[0].type, 'info');
    assert.strictEqual(state.toasts[0].message, 'Select at least two notes in the note list first (Ctrl or Shift click).');
  });

  await runCase('无入参时回退到 workspace.selectedNoteIds()', async () => {
    const { mock, state } = createMockJoplin(notes, { selectedNoteIds: ['a0000000000000000000000000000002', 'a0000000000000000000000000000003'] });
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute();
    assert.strictEqual(state.clipboardText, '# cherry\n\nC body\n\n# apple\n\nA body');
  });

  await runCase('右键未选中的笔记时仍以实际多选笔记为准', async () => {
    const { mock, state } = createMockJoplin(notes, { selectedNoteIds: ['a0000000000000000000000000000002', 'a0000000000000000000000000000003'] });
    loadAndStart(mock);
    await state.spec.onStart();
    await state.command.execute(['a0000000000000000000000000000001']);
    assert.strictEqual(state.clipboardText, '# cherry\n\nC body\n\n# apple\n\nA body');
  });

  await runCase('空正文：关闭标题时不改剪贴板；开启标题时输出标题行', async () => {
    const emptyNotes = [
      { id: 'c0000000000000000000000000000001', title: 'empty1', body: '  \n', is_todo: 0, todo_completed: 0, order: 1, user_created_time: 1, user_updated_time: 1 },
      { id: 'c0000000000000000000000000000002', title: 'empty2', body: '', is_todo: 0, todo_completed: 0, order: 2, user_created_time: 2, user_updated_time: 2 },
    ];
    const off = createMockJoplin(emptyNotes, { includeTitle: false });
    loadAndStart(off.mock);
    await off.state.spec.onStart();
    await off.state.command.execute(['c0000000000000000000000000000001', 'c0000000000000000000000000000002']);
    assert.strictEqual(off.state.clipboardText, null);
    assert.strictEqual(off.state.toasts[0].type, 'info');

    const on = createMockJoplin(emptyNotes, { includeTitle: true });
    loadAndStart(on.mock);
    await on.state.spec.onStart();
    await on.state.command.execute(['c0000000000000000000000000000001', 'c0000000000000000000000000000002']);
    assert.strictEqual(on.state.clipboardText, '# empty2\n\n# empty1');
  });

  await runCase('随 Joplin 语言切换文案：zh_CN', async () => {
    const { mock, state } = createMockJoplin(notes, { locale: 'zh_CN' });
    loadAndStart(mock);
    await state.spec.onStart();
    assert.strictEqual(state.command.label, '复制所选笔记内容');
    assert.strictEqual(state.section.label, '多笔记复制');
    assert.strictEqual(state.settingsDef.includeTitle.label, '复制时在每篇笔记正文前加入标题（# 标题）');
    await state.command.execute(['a0000000000000000000000000000002']);
    assert.strictEqual(state.toasts[0].message, '请先按住 Ctrl 或 Shift 在笔记列表中选择至少两篇笔记。');
    await state.command.execute(['a0000000000000000000000000000002', 'a0000000000000000000000000000003']);
    assert.strictEqual(state.toasts[1].message, '已按当前列表顺序复制 2 篇笔记（共 33 个字符）。');
  });

  await runCase('随 Joplin 语言切换文案：zh_TW', async () => {
    const { mock, state } = createMockJoplin(notes, { locale: 'zh_TW' });
    loadAndStart(mock);
    await state.spec.onStart();
    assert.strictEqual(state.command.label, '複製所選筆記內容');
    assert.strictEqual(state.section.label, '多筆記複製');
  });

  console.log('\nAll tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
