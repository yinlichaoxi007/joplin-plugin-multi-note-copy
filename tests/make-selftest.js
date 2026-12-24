// 临时生成一个用于在真实 Joplin 中自测的插件包：
// onStart 注册完成后自动读取指定真实笔记并执行复制（结果写入剪贴板），
// 仅供本次交付验证使用，不属于正式插件功能。
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const testIds = process.argv.slice(2);
if (!testIds.length) throw new Error('Usage: node make-selftest.js <noteId...>');

const root = path.join(__dirname, '..');
const outStage = path.join(os.tmpdir(), 'multicopy-selftest');
fs.rmSync(outStage, { recursive: true, force: true });
fs.mkdirSync(outStage, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'manifest.json'), 'utf8'));
const versionParts = String(manifest.version).split('.');
versionParts[2] = String(Number(versionParts[2] || 0) + 1);
manifest.version = versionParts.join('.') + '-selftest';
fs.writeFileSync(path.join(outStage, 'manifest.json'), JSON.stringify(manifest, null, 2));

let code = fs.readFileSync(path.join(root, 'src', 'index.js'), 'utf8');
const marker = `    await joplin.views.menuItems.create(
      MENU_VIEW_ID,
      COMMAND_NAME,
      'noteListContextMenu',
    );`;
if (!code.includes(marker)) throw new Error('Marker not found');
const replacement = `${marker}

    // --- SELFTEST (temporary) ---
    try {
      const selftestIds = ${JSON.stringify(testIds)};
      await joplin.clipboard.writeText('__MULTICOPY_SELFTEST_PENDING__');
      await copySelectedNotesContent(selftestIds);
      console.info('[multiNoteCopy] SELFTEST_DONE');
    } catch (error) {
      console.error('[multiNoteCopy] SELFTEST_FAILED', error);
    }
    // --- END SELFTEST ---`;
code = code.replace(marker, replacement);
fs.writeFileSync(path.join(outStage, 'index.js'), code);

const outFile = path.join(outStage, `${manifest.id}.jpl`);
const iconsDir = path.join(root, 'src', 'icons');
const tarArgs = ['-cf', outFile, '-C', outStage, 'manifest.json', 'index.js'];
if (fs.existsSync(iconsDir)) {
  fs.cpSync(iconsDir, path.join(outStage, 'icons'), { recursive: true });
  tarArgs.push('icons');
}
execFileSync('tar', tarArgs, { stdio: 'inherit' });
console.log(outFile);
