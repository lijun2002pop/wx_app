const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('开始构建 npm 包...');

// 创建 miniprogram_npm 目录
const miniprogramNpmDir = path.join(__dirname, 'miniprogram_npm');
if (!fs.existsSync(miniprogramNpmDir)) {
  fs.mkdirSync(miniprogramNpmDir, { recursive: true });
  console.log('创建 miniprogram_npm 目录');
}

// 复制 tdesign-miniprogram 到 miniprogram_npm
const tdesignSource = path.join(__dirname, 'node_modules', 'tdesign-miniprogram', 'miniprogram_dist');
const tdesignTarget = path.join(miniprogramNpmDir, 'tdesign-miniprogram');

if (fs.existsSync(tdesignSource)) {
  // 删除目标目录（如果存在）
  if (fs.existsSync(tdesignTarget)) {
    fs.rmSync(tdesignTarget, { recursive: true, force: true });
  }
  
  // 复制目录
  copyDir(tdesignSource, tdesignTarget);
  console.log('已复制 tdesign-miniprogram 到 miniprogram_npm');
} else {
  console.error('未找到 tdesign-miniprogram 源目录');
}

console.log('npm 包构建完成！');

// 复制目录的辅助函数
function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}