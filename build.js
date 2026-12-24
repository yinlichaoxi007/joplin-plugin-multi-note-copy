// 构建 Joplin npm 发布产物：publish/<manifest.id>.jpl 与 publish/<manifest.id>.json
// .jpl 是包含 manifest.json、index.js 及可选 icons/ 的 tar 包
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = __dirname;
const srcDir = path.join(root, 'src');
const publishDir = path.join(root, 'publish');
const stageDir = path.join(publishDir, 'package');
const iconsDir = path.join(srcDir, 'icons');

fs.rmSync(stageDir, { recursive: true, force: true });
fs.mkdirSync(stageDir, { recursive: true });

for (const file of ['manifest.json', 'index.js']) {
  fs.copyFileSync(path.join(srcDir, file), path.join(stageDir, file));
}

const hasIcons = fs.existsSync(iconsDir);
if (hasIcons) {
  fs.cpSync(iconsDir, path.join(stageDir, 'icons'), { recursive: true });
}

const manifest = JSON.parse(fs.readFileSync(path.join(srcDir, 'manifest.json'), 'utf8'));
const outFile = path.join(publishDir, `${manifest.id}.jpl`);
const outJson = path.join(publishDir, `${manifest.id}.json`);
fs.rmSync(outFile, { force: true });
fs.rmSync(outJson, { force: true });

const tarArgs = ['-cf', outFile, '-C', stageDir, 'manifest.json', 'index.js'];
if (hasIcons) tarArgs.push('icons');

// Windows 10+ 自带的 tar（bsdtar）可直接输出 .jpl 所需的 tar 格式
execFileSync('tar', tarArgs, { stdio: 'inherit' });
fs.copyFileSync(path.join(srcDir, 'manifest.json'), outJson);
fs.rmSync(stageDir, { recursive: true, force: true });

console.log(`Built ${outFile}`);
console.log(`Built ${outJson}`);