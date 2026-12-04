/**
 * 生成 HBuilderX 5+App 工程（hbuilderx-app/）
 * 用法：node build-hbuilderx.js
 *
 * 产物结构：
 *   hbuilderx-app/index.html     ← 由 人情账本.html 生成（去掉 PWA 相关引用）
 *   hbuilderx-app/manifest.json  ← HBuilderX 应用配置（与 PWA manifest 完全不同）
 *   hbuilderx-app/icons/         ← 应用图标
 *
 * 用 HBuilderX 打开 hbuilderx-app 目录即可：发行 → 原生App-云打包
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'hbuilderx-app');

const src = fs.readFileSync(path.join(ROOT, '人情账本.html'), 'utf8');

// 5+App 里不需要 PWA manifest 与 Service Worker
let html = src
  .replace(/<link rel="manifest" href="manifest\.json">\r?\n?/, '')
  .replace(/\n[ \t]*\/\/ PWA[\s\S]*?\.catch\(function\(\) \{\}\);\s*\}\);\s*\}/, '\n');

if (html.includes('rel="manifest"') || html.includes('serviceWorker')) {
  console.warn('⚠ 仍残留 PWA 引用，请检查替换规则');
}

fs.mkdirSync(path.join(OUT, 'icons'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);

['icon-192.png', 'icon-512.png', 'icon-1024.png'].forEach(f => {
  const from = path.join(ROOT, 'icons', f);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(OUT, 'icons', f));
});

// HBuilderX 5+App 应用配置
const manifest = {
  name: '礼尚往来',
  description: '记录随礼往来与借款还款的本地小工具',
  version: { name: '1.2.0', code: '120' },
  launch_path: 'index.html',
  icons: {
    android: {
      hdpi: 'icons/icon-192.png',
      xhdpi: 'icons/icon-192.png',
      xxhdpi: 'icons/icon-512.png',
      xxxhdpi: 'icons/icon-1024.png'
    },
    ios: {
      iphone: { 'app@2x': 'icons/icon-192.png', 'app@3x': 'icons/icon-512.png' },
      ipad: { 'app@2x': 'icons/icon-512.png' },
      appstore: 'icons/icon-1024.png'
    }
  },
  plus: {
    splashscreen: { autoclose: true, delay: 0, waiting: false },
    modules: {},
    distribute: {
      android: {
        minSdkVersion: 21,
        targetSdkVersion: 34,
        abiFilters: ['armeabi-v7a', 'arm64-v8a'],
        permissions: {
          Storage: {}
        }
      },
      ios: {},
      sdkConfigs: {}
    },
    runmode: 'liberate',
    uniStatistics: { enable: false }
  }
};
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log('已生成 HBuilderX 工程：' + OUT);
console.log('  index.html    ' + fs.statSync(path.join(OUT, 'index.html')).size + ' 字节');
console.log('  manifest.json 应用配置（appid 需在 HBuilderX 中获取）');
