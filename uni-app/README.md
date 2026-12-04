# 礼尚往来 · uni-app 工程

由单文件版 `人情账本.html` 重构而来的 Vue 3 版 uni-app 工程（目标平台：App / Android、iOS）。

## 目录结构

```
uni-app/
├── pages.json              页面路由 + 原生 tabBar（底部导航）
├── manifest.json           应用名称、图标、Android 权限与 SDK 配置
├── main.js                 Vue 3 入口
├── App.vue                 全局样式（设计系统变量与全部组件样式）
├── index.html              H5 构建入口
├── pages/
│   ├── home/index.vue      首页：净额卡、四宫格、逾期提醒、本月动态、事件分布
│   ├── records/index.vue   全部记录：搜索 + 分类筛选
│   ├── persons/index.vue   人物查询：人物聚合列表与个人往来详情
│   ├── graph/index.vue     关系网络：SVG 网状图、手势缩放平移、关系详情
│   └── settings/index.vue  设置：导出 JSON / CSV、导入恢复、清空
├── components/
│   ├── top-bar.vue         页面标题栏（含右上角新增按钮）
│   ├── fab-add.vue         悬浮新增按钮
│   ├── record-card.vue     记录卡片
│   └── record-sheets.vue   表单 / 详情 / 还款三个弹层 + 确认框 + Toast
├── common/
│   ├── store.js            数据层：uni.storage 持久化 + 响应式记录表
│   ├── utils.js            类型定义、金额格式化、欠款计算
│   ├── graph.js            关系图聚合、环形布局、SVG 生成、命中检测
│   └── ui.js               全局弹层与提示状态
└── static/
    ├── tabbar/             底部导航图标（81×81 PNG，普通/选中各一套）
    └── app-icons/          应用桌面图标（72/96/144/192 PNG，Android 各密度）
```

## 在 HBuilderX 中运行与打包

1. 打开 HBuilderX →「文件 → 打开目录」，选择本目录 `uni-app`。
2. 双击 `manifest.json`，点「重新获取 appid」（云打包必需），确认应用名称 `礼尚往来`、版本 `1.3.0` 与图标无误。
3. 真机运行：菜单「运行 → 运行到手机或模拟器」。
4. 打包 APK：菜单「发行 → 原生App-云打包」，平台选 Android，证书可用 DCloud 公用测试证书。

应用图标已按 Android 四档密度配好（`static/app-icons/`，由 `icons/icon-1024.png` 缩放生成），云打包会直接使用，不会出现 DCloud 默认图标。需要 iOS 图标时，在 HBuilderX 的 manifest 可视化界面点「一键生成所有图标」，会从 1024 原图补齐。

## 与单文件版的差异

| 项目 | 单文件版 | uni-app 版 |
| --- | --- | --- |
| 导航 | CSS 固定定位的胶囊栏 | `pages.json` 原生 tabBar，始终在屏幕底部 |
| 存储 | IndexedDB | `uni.storage`（本机键值存储，键名 `ls_records_v1`） |
| 渲染 | 直接操作 DOM + innerHTML | Vue 响应式模板；关系图仍用 SVG 字符串注入 `v-html` |
| 导出 | 浏览器下载 / plus.io 写文件 | App 端写「下载」目录，失败回落应用私有目录，并可复制文本 |
| 导入 | 文件选择器 | 粘贴 JSON 文本（App 无文件选择器） |

## 数据兼容

单文件版导出的 JSON 备份可直接在本工程「设置 → 导入 JSON 恢复」中粘贴导入，记录字段完全一致。
