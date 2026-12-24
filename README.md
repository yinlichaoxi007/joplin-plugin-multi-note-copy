# Multi Note Copy

[简体中文](#简体中文) | [English](#english)

## 简体中文

**Multi Note Copy** 是一个 Joplin 桌面端插件。在笔记列表中多选笔记后，可以通过右键菜单按**当前页面显示顺序**一次性把所选笔记的正文复制到剪贴板。插件只读取内容，不会新建笔记，也不会改动任何原笔记。

- 仓库：https://github.com/yinlichaoxi007/joplin-plugin-multi-note-copy
- 插件 ID：`io.github.yinlichaoxi007.multi-note-copy`
- 当前版本：`0.1.0`
- 最低 Joplin 版本：`3.0.0`（桌面端）
- 许可证：MIT

### 功能特性

- **笔记列表多选菜单**：选中多于 1 篇笔记时，右键菜单显示「复制所选笔记内容」。
- **按页面顺序复制**：读取 Joplin 当前排序设置（`notes.sortOrder.field`、`notes.sortOrder.reverse`、`uncompletedTodosOnTop`），按与 Joplin `Note.sortNotes` 一致的规则排序，包括标题自然排序、未完成待办置顶及同键回退规则。
- **标题默认开启**：默认在每篇笔记正文前加入 `# 标题` 和一个空行，可在设置中关闭。
- **可配置分隔符**：笔记之间默认使用 `\n\n`（空一行）连接，支持 `\n`、`\r`、`\t` 转义。
- **纯文本输出**：只把 Markdown 源码写入剪贴板，不创建新笔记、不改动原笔记。
- **结果提示**：复制完成后显示 Toast，包含复制篇数与字符数；读取失败被跳过的笔记也会提示数量。

### 安装

#### 自动安装（Joplin 插件市场）

目前尚未发布到 Joplin 官方插件市场。发布后可在 Joplin 中打开 `工具 → 选项 → 插件`，搜索 `Multi Note Copy` 并点击安装，然后重启 Joplin。

#### 手动安装（通过文件系统）

1. 从本仓库 Releases 下载最新版本的 `io.github.yinlichaoxi007.multi-note-copy.jpl`，或自行构建生成。
2. 关闭 Joplin。
3. 把 `.jpl` 文件复制到 Joplin 配置目录的 `plugins` 文件夹，例如：
   - Windows：`%USERPROFILE%\.config\joplin-desktop\plugins\`
   - macOS / Linux：`~/.config/joplin-desktop/plugins/`
4. 启动 Joplin。

#### 手动安装（通过界面）

1. 打开 Joplin，进入 `工具 → 选项 → 插件`（英文界面：Tools → Options → Plugins）。
2. 点击齿轮/高级菜单，选择「从文件安装插件」（Install from file）。
3. 选择下载好的 `.jpl` 文件。
4. 重启 Joplin 使插件生效。

### 使用

1. 在笔记列表中按住 `Ctrl` 或 `Shift` 选择至少两篇笔记。
2. 右键点击已选中的笔记，选择 **「复制所选笔记内容」**（英文界面为 **Copy Content of Selected Notes**）。
3. 在目标位置粘贴，即可得到按当前列表显示顺序排列的笔记内容。

也可以通过命令面板执行 `Copy Content of Selected Notes`，或在 `工具 → 选项 → 键盘快捷键` 中为该命令分配快捷键。

### 命令

| 命令名称 | 命令 ID | 菜单位置 | 说明 |
| --- | --- | --- | --- |
| 复制所选笔记内容 / Copy Content of Selected Notes | `multiNoteCopy.copySelectedNotes` | 笔记列表右键菜单 | 仅在选中多于 1 篇笔记时可用；按当前列表顺序复制所选笔记内容 |

### 设置

在 Joplin 中进入 `工具 → 选项 → 插件 → 多笔记复制 / Multi Note Copy`：

| 设置项 | 默认值 | 说明 |
| --- | --- | --- |
| 复制时在每篇笔记正文前加入标题（# 标题） | **开启** | 关闭后仅复制正文，不添加 `# 标题` 行 |
| 笔记之间的分隔符 | `\n\n` | 支持 `\n`、`\r`、`\t` 转义；默认两篇笔记之间空一行 |

### 输出格式

- 按当前笔记列表显示顺序处理每篇笔记。
- 默认格式为 `# 标题` + 一个空行 + 正文；正文为空时只输出 `# 标题`。
- 去掉每篇正文开头的空行和末尾空白，保留正文首行缩进。
- 关闭「加入标题」时，空正文笔记会被跳过。
- 使用设置的 `separator` 连接各篇笔记，默认 `\n\n`。
- 若没有任何可复制内容，不修改剪贴板并给出提示；读取失败的笔记会被跳过并在 Toast 中说明数量。

### 多语言

运行期文案根据 Joplin 当前语言（`locale` 设置）选择：

- 简体中文（`zh_CN` 等）：菜单「复制所选笔记内容」、中文设置项与 Toast；
- 繁体中文（`zh_TW`、`zh_HK`、`zh_MO`、`zh_Hant*` 等）：菜单「複製所選筆記內容」、繁体中文设置项与 Toast；
- 其他语言：英文（`Copy Content of Selected Notes`）。

插件在**启动时**读取一次 Joplin 语言并注册对应文案，不进行周期轮询；切换 Joplin 语言后，重启 Joplin（或重新加载插件）即可刷新插件菜单和设置文案。

> 说明：Joplin 插件清单（`manifest.json`）中的名称和简介只支持静态字符串，插件列表中会固定显示英文 `Multi Note Copy` 及英文简介，无法随语言切换；插件注册的菜单、设置项和 Toast 提示会随语言切换。

### 已知限制

- 文件夹、标签、智能过滤视图下，输出顺序与 Joplin 笔记列表显示顺序一致。
- 搜索视图下 Joplin 按搜索相关性排序，插件公共 API 无法读取当前搜索语句和结果顺序，此时会按当前排序设置排序，可能与搜索结果页面顺序不同。
- 切换 Joplin 语言后需要重启 Joplin（或重新加载插件）才能刷新插件菜单和设置文案。
- 插件列表中的 manifest 名称与简介为静态英文，无法本地化。

### 开发与构建

```powershell
node tests/test-plugin.js   # 使用 mock 的 joplin API 运行单元测试
node build.js               # 生成 publish/io.github.yinlichaoxi007.multi-note-copy.jpl 与 .json
```

`.jpl` 是包含 `manifest.json`、`index.js` 和 `icons/` 的 tar 包，`build.js` 调用系统 `tar` 生成；`publish/` 下的 `.json` 为插件清单副本，供 Joplin 官方插件仓库读取。

`tests/make-selftest.js` 可生成临时自测版插件包，用于在真实 Joplin 中验证复制结果：

```powershell
node tests/make-selftest.js <noteId1> <noteId2> ...
```

生成后需替换已安装的 `.jpl`、清空缓存目录 `cache/io.github.yinlichaoxi007.multi-note-copy` 并重启 Joplin；自测版仅用于本地验证，不属于正式插件功能。

### 反馈

使用中遇到问题或有功能建议，请在 [GitHub Issues](https://github.com/yinlichaoxi007/joplin-plugin-multi-note-copy/issues) 中反馈。

### 更新日志

- `0.1.0`（2026-12-24）：首个版本：多选笔记后按当前列表顺序复制内容到剪贴板，支持标题开关、分隔符设置、简中/繁中/英文界面文案。

完整记录见 [CHANGELOG.md](CHANGELOG.md)。

### 许可证

[MIT License](LICENSE) © 2026 yinlichaoxi007

---

## English

**Multi Note Copy** is a desktop plugin for Joplin. After selecting multiple notes in the note list, you can copy the content of all selected notes to the clipboard at once through the context menu, in the **current on-screen note-list order**. The plugin only reads notes: it does not create new notes and does not modify any original note.

- Repository: https://github.com/yinlichaoxi007/joplin-plugin-multi-note-copy
- Plugin ID: `io.github.yinlichaoxi007.multi-note-copy`
- Version: `0.1.0`
- Minimum Joplin version: `3.0.0` (desktop)
- License: MIT

### Features

- **Multi-note context menu**: when more than one note is selected, the note-list context menu shows "Copy Content of Selected Notes".
- **Matches the displayed list order**: reads Joplin's sort settings (`notes.sortOrder.field`, `notes.sortOrder.reverse`, `uncompletedTodosOnTop`) and uses the same ordering rules as Joplin's `Note.sortNotes`, including natural title ordering, uncompleted to-dos on top, and tie-breaking fallbacks.
- **Title enabled by default**: prepends `# Title` and a blank line before each note body by default; can be disabled in settings.
- **Configurable separator**: joins notes with `\n\n` (one blank line) by default; supports `\n`, `\r`, and `\t` escapes.
- **Plain-text output**: writes Markdown source only to the clipboard; never creates or modifies notes.
- **Result toast**: shows the number of copied notes and characters; skipped notes that could not be read are also reported.

### Installation

#### Automatic (Joplin plugin marketplace)

The plugin is not yet published to the official Joplin plugin marketplace. Once published, open `Tools → Options → Plugins` in Joplin, search for `Multi Note Copy`, click install, and restart Joplin.

#### Manual (via file system)

1. Download the latest `io.github.yinlichaoxi007.multi-note-copy.jpl` from this repository's Releases, or build it locally.
2. Close Joplin.
3. Copy the `.jpl` file into the `plugins` folder of your Joplin profile, for example:
   - Windows: `%USERPROFILE%\.config\joplin-desktop\plugins\`
   - macOS / Linux: `~/.config/joplin-desktop/plugins/`
4. Start Joplin.

#### Manual (via GUI)

1. Open Joplin and go to `Tools → Options → Plugins`.
2. Open the gear/advanced menu and choose "Install from file".
3. Select the downloaded `.jpl` file.
4. Restart Joplin to enable the plugin.

### Usage

1. Select at least two notes in the note list with `Ctrl` or `Shift`.
2. Right-click one of the selected notes and choose **Copy Content of Selected Notes**.
3. Paste at the target location to get the note contents in the current list display order.

You can also run `Copy Content of Selected Notes` from the command palette, or assign a keyboard shortcut under `Tools → Options → Keyboard Shortcuts`.

### Commands

| Command label | Command ID | Menu context | Description |
| --- | --- | --- | --- |
| Copy Content of Selected Notes / 复制所选笔记内容 | `multiNoteCopy.copySelectedNotes` | Note-list context menu | Enabled only when more than one note is selected; copies selected notes in current list order |

### Settings

Open `Tools → Options → Plugins → Multi Note Copy` in Joplin:

| Setting | Default | Description |
| --- | --- | --- |
| Prepend each note title (# heading) when copying | **Enabled** | When disabled, only note bodies are copied, without a `# Title` line |
| Separator between notes | `\n\n` | Supports `\n`, `\r`, and `\t` escapes; defaults to one blank line between notes |

### Output Format

- Processes notes in the current note-list display order.
- Default format: `# Title` + blank line + body; an empty body produces only `# Title`.
- Leading blank lines and trailing whitespace are stripped from each body; leading indentation of the first line is kept.
- When "Prepend each note title" is disabled, notes with empty bodies are skipped.
- Notes are joined with the configured `separator`, default `\n\n`.
- If there is nothing to copy, the clipboard is unchanged and a toast is shown; notes that fail to load are skipped and counted in the toast.

### Localization

Runtime text follows Joplin's current language (`locale` setting):

- Simplified Chinese (`zh_CN`, etc.): menu "复制所选笔记内容", Chinese settings and toasts;
- Traditional Chinese (`zh_TW`, `zh_HK`, `zh_MO`, `zh_Hant*`, etc.): menu "複製所選筆記內容", Traditional Chinese settings and toasts;
- Other languages: English (`Copy Content of Selected Notes`).

The plugin reads Joplin's language **once at startup** and registers the matching text. It does not poll periodically. After changing Joplin's language, restart Joplin (or reload the plugin) to refresh the plugin menu and settings text.

> Note: The plugin name and description in `manifest.json` are plain strings, so the plugin list always shows the English name `Multi Note Copy` and its English description. The registered menu, settings, and toast text do follow Joplin's language.

### Known Limitations

- In folder, tag, and smart-filter views, the output order matches the order shown in Joplin's note list.
- In search views, Joplin orders notes by search relevance. The public plugin API cannot read the current search query or result order, so the plugin falls back to the current sort settings, which may differ from the displayed search-result order.
- After changing Joplin's language, restart Joplin (or reload the plugin) to refresh the plugin menu and settings text.
- The manifest name and description in the plugin list are static English and cannot be localized.

### Development and Build

```powershell
node tests/test-plugin.js   # unit tests with a mocked joplin API
node build.js               # builds publish/io.github.yinlichaoxi007.multi-note-copy.jpl and .json
```

A `.jpl` file is a tar archive containing `manifest.json`, `index.js`, and `icons/`; `build.js` invokes the system `tar` command. The `.json` file in `publish/` is a copy of the plugin manifest for the official Joplin plugin repository.

`tests/make-selftest.js` can generate a temporary self-test plugin package for verifying copy results in a real Joplin instance:

```powershell
node tests/make-selftest.js <noteId1> <noteId2> ...
```

After generation, replace the installed `.jpl`, clear `cache/io.github.yinlichaoxi007.multi-note-copy`, and restart Joplin. The self-test package is only for local verification and is not part of the release plugin.

### Feedback

For issues or feature requests, please open an issue in [GitHub Issues](https://github.com/yinlichaoxi007/joplin-plugin-multi-note-copy/issues).

### Changelog

- `0.1.0` (2026-12-24): Initial release: copy selected notes in current list order to the clipboard, with title toggle, separator setting, and Simplified Chinese / Traditional Chinese / English runtime text.

See [CHANGELOG.md](CHANGELOG.md) for the full history.

### License

[MIT License](LICENSE) © 2026 yinlichaoxi007