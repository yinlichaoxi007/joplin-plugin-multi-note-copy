# Changelog

## 0.1.0 (2026-12-24)

### 简体中文

- 首个版本。
- 笔记列表多选后通过右键菜单按当前列表显示顺序复制所选笔记内容到剪贴板。
- 默认在每篇正文前加入 `# 标题`，可在设置中关闭。
- 支持自定义笔记间分隔符（默认 `\n\n`，支持 `\n`、`\r`、`\t` 转义）。
- 运行期菜单、设置项和提示支持简体中文、繁体中文和英文；插件在启动时读取一次 Joplin 语言，切换语言后重启生效。

### English

- Initial release.
- Copy the content of multiple selected notes to the clipboard from the note-list context menu, in the current list display order.
- Prepend `# Title` before each note body by default; can be disabled in settings.
- Configurable separator between notes (default `\n\n`; supports `\n`, `\r`, and `\t` escapes).
- Runtime menu, settings, and toast text support Simplified Chinese, Traditional Chinese, and English. The plugin reads Joplin's locale once at startup; restart Joplin after changing the language.
