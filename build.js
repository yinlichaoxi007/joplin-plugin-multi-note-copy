// 构建 .jpl 插件包：.jpl 是包含 manifest.json 与 index.js 的 tar 包
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = __dirname;
const srcDir = path.join(root, 'src');
const distDir = path.join(root, 'dist');
const stageDir = path.join(distDir, 'package');

fs.rmSync(stageDir, { recursive: true, force: true });
fs.mkdirSync(stageDir, { recursive: true });

for (const file of ['manifest.json', 'index.js']) {
  fs.copyFileSync(path.join(srcDir, file), path.join(stageDir, file));
}

const manifest = JSON.parse(fs.readFileSync(path.join(srcDir, 'manifest.json'), 'utf8'));
const outFile = path.join(distDir, `${manifest.id}.jpl`);
fs.rmSync(outFile, { force: true });

// Windows 10+ 自带的 tar（bsdtar）可直接输出 .jpl 所需的 tar 格式
execFileSync('tar', ['-cf', outFile, '-C', stageDir, 'manifest.json', 'index.js'], { stdio: 'inherit' });

console.log(`Built ${outFile}`);
