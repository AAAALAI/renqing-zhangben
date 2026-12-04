<script>
import { loadRecords } from './common/store.js'

export default {
  onLaunch() {
    loadRecords()
  }
}
</script>

<style>
/* ===== 设计系统变量 ===== */
page {
  --bg: #FAF7F2;
  --bg-soft: #F3EEE6;
  --card: #FFFFFF;
  --ink: #2C2420;
  --ink-soft: #6B5E54;
  --ink-faint: #A2958A;
  --line: #E8E0D5;
  --red: #C8402B;
  --red-hover: #B03725;
  --red-soft: #F5E6E2;
  --red-deep: #A33220;
  --green: #2E7D4F;
  --green-soft: #E4EFE6;
  --blue: #2B5C8A;
  --blue-soft: #E2ECF4;
  --amber: #B07D1A;
  --amber-soft: #F7EFD8;
  --shadow: 0 2px 10px rgba(44, 36, 32, 0.06);
  --shadow-lg: 0 12px 32px rgba(44, 36, 32, 0.14);
  --radius: 16px;
  --radius-sm: 10px;
  --font-cn: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-num: "JetBrains Mono", "SF Mono", "Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --status-h: var(--status-bar-height, 0px);

  background: #FAF7F2;
  color: #2C2420;
  font-family: var(--font-cn);
  font-size: 15px;
  line-height: 1.5;
}

view, text, scroll-view, input, textarea, button {
  box-sizing: border-box;
}

.num { font-family: var(--font-num); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }

/* ===== 页面骨架 ===== */
.page { min-height: 100vh; background: var(--bg); }

.topbar {
  padding: calc(12px + var(--status-h)) 20px 10px;
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.topbar-main { flex: 1; min-width: 0; }
.topbar h1 { font-size: 22px; font-weight: 700; letter-spacing: 0.3px; line-height: 1.25; }
.topbar .sub { font-size: 12px; color: var(--ink-faint); margin-top: 3px; }
.topbar-add {
  width: 40px; height: 40px; border-radius: 50%;
  background: var(--red); color: #fff; border: none;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(200, 64, 43, 0.28);
}
.topbar-add:active { transform: scale(0.92); }

.wrap { padding: 4px 16px 16px; }
.wrap-tab { padding-bottom: 24px; }

/* ===== 卡片通用 ===== */
.card {
  background: var(--card);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px;
  margin-bottom: 12px;
}
.card-title {
  font-size: 14px; color: var(--ink); font-weight: 600;
  margin-bottom: 12px;
  display: flex; align-items: center; gap: 7px;
}

/* ===== Hero 净额卡 ===== */
.hero-card {
  position: relative;
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 14px;
  color: #fff;
  overflow: hidden;
  background: linear-gradient(135deg, #CB4630 0%, #A33021 100%);
  box-shadow: 0 10px 26px rgba(200, 64, 43, 0.28);
}
.hero-card::after {
  content: ""; position: absolute; right: -30px; top: -40px;
  width: 160px; height: 160px; border-radius: 50%;
  background: rgba(255, 255, 255, 0.07);
}
.hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; position: relative; z-index: 1; }
.hero-label { font-size: 12px; color: rgba(255, 255, 255, 0.82); font-weight: 500; }
.hero-trend {
  font-size: 11px; font-weight: 600; color: var(--red-deep);
  background: #fff; padding: 3px 10px; border-radius: 100px;
}
.hero-value { font-size: 36px; font-weight: 700; margin: 12px 0 14px; line-height: 1.1; position: relative; z-index: 1; }
.hero-divider { height: 1px; background: rgba(255, 255, 255, 0.2); margin: 0 0 14px; position: relative; z-index: 1; }
.hero-stats { display: flex; gap: 12px; position: relative; z-index: 1; }
.hero-stat { flex: 1; display: flex; flex-direction: column; gap: 3px; }
.hs-label { font-size: 11px; color: rgba(255, 255, 255, 0.78); }
.hs-value { font-size: 16px; font-weight: 600; }

/* ===== 四宫格统计 ===== */
.stat-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; }
.stat-box {
  width: calc(50% - 5px);
  background: var(--card);
  border-radius: var(--radius);
  padding: 14px;
  box-shadow: var(--shadow);
  display: flex; flex-direction: column; gap: 6px;
}
.stat-icon {
  width: 28px; height: 28px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 2px;
}
.stat-box .label { font-size: 12px; color: var(--ink-soft); }
.stat-box .value { font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums; font-family: var(--font-num); letter-spacing: -0.03em; }
.stat-box .value.red { color: var(--red); }
.stat-box .value.green { color: var(--green); }
.stat-box .value.blue { color: var(--blue); }
.stat-box .value.amber { color: var(--amber); }

.stat-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 9px 0; border-bottom: 1px dashed var(--line); font-size: 14px;
}
.stat-row:last-child { border-bottom: none; }
.stat-row .k { color: var(--ink-soft); }
.stat-row .v { font-weight: 600; font-variant-numeric: tabular-nums; font-family: var(--font-num); }

/* ===== 记录卡片 ===== */
.record-card {
  background: var(--card);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 15px 16px;
  margin-bottom: 10px;
  position: relative;
  overflow: hidden;
}
.record-card::before {
  content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
  background: var(--line);
}
.record-card.tag-give::before { background: var(--red); }
.record-card.tag-receive::before { background: var(--green); }
.record-card.tag-lend::before { background: var(--blue); }
.record-card.tag-borrow::before { background: var(--amber); }
.record-card:active { transform: scale(0.99); }
.rc-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 7px; gap: 10px; }
.rc-name { font-size: 16px; font-weight: 600; }
.rc-amount { font-size: 17px; font-weight: 700; font-family: var(--font-num); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; white-space: nowrap; }
.rc-amount.out { color: var(--red); }
.rc-amount.in { color: var(--green); }
.rc-meta { display: flex; align-items: center; gap: 7px; font-size: 12px; color: var(--ink-faint); flex-wrap: wrap; }
.tag {
  display: inline-block; padding: 2px 9px; border-radius: 100px;
  font-size: 11px; font-weight: 500; line-height: 1.6;
}
.tag.give { background: var(--red-soft); color: var(--red-deep); }
.tag.receive { background: var(--green-soft); color: var(--green); }
.tag.lend { background: var(--blue-soft); color: var(--blue); }
.tag.borrow { background: var(--amber-soft); color: var(--amber); }
.tag.settled { background: var(--bg-soft); color: var(--ink-faint); }
.rc-remark {
  font-size: 13px; color: var(--ink-soft); margin-top: 5px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.rc-debt { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--line); font-size: 12px; color: var(--ink-soft); }
.rc-debt-labels { display: flex; justify-content: space-between; align-items: center; }
.rc-debt-labels .paid { color: var(--green); }
.rc-debt .remain { font-weight: 600; font-family: var(--font-num); }
.rc-debt .remain.warn { color: var(--red); }
.rc-progress { height: 6px; border-radius: 100px; background: var(--bg-soft); margin-top: 8px; overflow: hidden; }
.rc-progress-fill { height: 100%; border-radius: 100px; background: linear-gradient(90deg, #3E9560, var(--green)); }

/* ===== 搜索与筛选 ===== */
.search-bar { display: flex; gap: 8px; margin-bottom: 12px; }
.search-input {
  flex: 1; height: 42px; padding: 0 14px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card);
  font-size: 14px; color: var(--ink); font-family: inherit;
}
.filter-chips { display: flex; gap: 8px; margin-bottom: 14px; white-space: nowrap; }
.filter-scroll { width: 100%; white-space: nowrap; }
.chip {
  display: inline-block; padding: 7px 15px; border-radius: 100px;
  font-size: 13px; background: var(--card); border: 1px solid var(--line);
  color: var(--ink-soft);
}
.chip.active { background: var(--red); color: #fff; border-color: var(--red); box-shadow: 0 3px 10px rgba(200, 64, 43, 0.24); }

/* ===== 底部抽屉 ===== */
.mask {
  position: fixed; left: 0; right: 0; top: 0; bottom: 0;
  background: rgba(44, 36, 32, 0.5);
  z-index: 200;
}
.drawer {
  position: fixed; left: 0; right: 0; bottom: 0;
  background: var(--bg); border-radius: 22px 22px 0 0;
  z-index: 201; max-height: 88vh;
  display: flex; flex-direction: column;
  box-shadow: 0 -8px 32px rgba(44, 36, 32, 0.16);
}
.drawer-handle { width: 40px; height: 4px; background: var(--line); border-radius: 100px; margin: 10px auto 0; flex-shrink: 0; }
.drawer-header {
  padding: 16px 20px; display: flex; justify-content: space-between; align-items: center;
  border-bottom: 1px solid var(--line); flex-shrink: 0;
}
.drawer-header h2 { font-size: 18px; font-weight: 600; }
.drawer-close {
  width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;
  border-radius: 50%; color: var(--ink-soft); background: var(--bg-soft);
}
.drawer-body { flex: 1; overflow-y: auto; padding: 18px 20px; }
.drawer-footer { padding: 12px 20px calc(18px + env(safe-area-inset-bottom)); border-top: 1px solid var(--line); flex-shrink: 0; background: var(--card); }

/* ===== 表单 ===== */
.form-group { margin-bottom: 16px; }
.form-label { display: block; font-size: 13px; color: var(--ink-soft); margin-bottom: 7px; font-weight: 500; }
.form-input, .form-select {
  width: 100%; height: 46px; padding: 0 14px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); font-size: 15px; color: var(--ink); font-family: inherit;
  display: flex; align-items: center;
}
.form-textarea {
  width: 100%; height: 76px; padding: 12px 14px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); font-size: 15px; color: var(--ink); font-family: inherit;
}
.form-row { display: flex; gap: 12px; }
.form-row .form-group { flex: 1; min-width: 0; }
.form-placeholder { color: var(--ink-faint); }
.form-sub { font-size: 11px; color: var(--ink-faint); margin-top: 5px; }

.type-selector { display: flex; flex-wrap: wrap; gap: 9px; }
.type-option {
  width: calc(50% - 5px);
  padding: 12px 8px; border: 1.5px solid var(--line); border-radius: var(--radius-sm);
  text-align: center; background: var(--card);
}
.type-option .t-name { font-size: 14px; font-weight: 600; }
.type-option .t-desc { font-size: 11px; color: var(--ink-faint); margin-top: 2px; }
.type-option.active { border-color: var(--red); border-width: 2px; background: var(--red-soft); }
.type-option.active .t-name { color: var(--red-deep); }

/* ===== 按钮 ===== */
.btn {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 12px 20px; border-radius: var(--radius-sm);
  font-size: 15px; font-weight: 600; border: none;
  font-family: inherit; line-height: 1.2;
}
.btn:active { transform: scale(0.97); }
.btn-primary { background: var(--red); color: #fff; width: 100%; box-shadow: 0 4px 14px rgba(200, 64, 43, 0.26); }
.btn-ghost { background: var(--bg-soft); color: var(--ink); }
.btn-danger { background: var(--red-soft); color: var(--red-deep); }
.btn-block { width: 100%; }
.btn-sm { padding: 8px 14px; font-size: 13px; }
.btn-group { display: flex; gap: 10px; }
.btn-group .btn { flex: 1; }

/* ===== 详情 ===== */
.detail-section { margin-bottom: 18px; }
.detail-section h3 { font-size: 13px; color: var(--ink-soft); font-weight: 600; margin-bottom: 8px; }
.detail-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 11px 0; border-bottom: 1px solid var(--line); font-size: 14px;
}
.detail-row:last-child { border-bottom: none; }
.detail-row .k { color: var(--ink-soft); }
.detail-row .v { font-weight: 500; text-align: right; max-width: 62%; }
.repay-item { background: var(--bg-soft); border-radius: var(--radius-sm); padding: 11px 12px; margin-bottom: 8px; font-size: 13px; }
.repay-item .ri-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
.repay-item .ri-amount { font-weight: 600; color: var(--green); font-family: var(--font-num); }

/* ===== 人物页 ===== */
.person-summary {
  background: linear-gradient(135deg, #CB4630 0%, #A33021 100%);
  color: #fff; border-radius: var(--radius); padding: 20px; margin-bottom: 16px;
  box-shadow: 0 8px 22px rgba(200, 64, 43, 0.24);
}
.person-summary .ps-name { font-size: 21px; font-weight: 700; margin-bottom: 16px; }
.person-summary .ps-grid { display: flex; flex-wrap: wrap; gap: 14px 10px; }
.person-summary .ps-item { width: calc(50% - 5px); }
.person-summary .ps-item .lbl { font-size: 11px; opacity: 0.82; margin-bottom: 3px; }
.person-summary .ps-item .val { font-size: 17px; font-weight: 700; font-family: var(--font-num); font-variant-numeric: tabular-nums; }

.person-list-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 15px 16px; background: var(--card); border-radius: var(--radius);
  box-shadow: var(--shadow); margin-bottom: 9px;
}
.person-list-item .pli-name { font-size: 15px; font-weight: 600; }
.person-list-item .pli-info { font-size: 12px; color: var(--ink-faint); margin-top: 3px; }
.person-list-item .pli-arrow { color: var(--ink-faint); display: flex; align-items: center; }

/* ===== 设置页 ===== */
.setting-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 16px; background: var(--card); border-radius: var(--radius);
  box-shadow: var(--shadow); margin-bottom: 8px;
}
.setting-item .si-left { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
.setting-item .si-icon {
  width: 38px; height: 38px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; background: var(--bg-soft);
  flex-shrink: 0;
}
.setting-item .si-text .t { font-size: 14px; font-weight: 500; }
.setting-item .si-text .d { font-size: 11px; color: var(--ink-faint); margin-top: 2px; }
.setting-item .si-arrow { color: var(--ink-faint); display: flex; align-items: center; }
.setting-danger { border: 1px solid var(--red-soft); }
.setting-danger .si-icon { background: var(--red-soft); }

/* ===== 空状态 ===== */
.empty { text-align: center; padding: 56px 20px; color: var(--ink-faint); }
.empty .e-icon { width: 76px; height: 76px; margin: 0 auto 16px; opacity: 0.85; }
.empty .e-title { font-size: 15px; margin-bottom: 6px; color: var(--ink-soft); font-weight: 600; }
.empty .e-desc { font-size: 13px; }
.empty .e-action {
  display: inline-flex; align-items: center; justify-content: center;
  margin-top: 18px; padding: 10px 22px; border-radius: var(--radius-sm);
  background: var(--red); color: #fff; font-size: 13px; font-weight: 600;
  box-shadow: 0 4px 12px rgba(200, 64, 43, 0.24);
}

/* ===== 悬浮新增按钮 ===== */
.fab {
  position: fixed; right: 24px; bottom: calc(72px + env(safe-area-inset-bottom));
  width: 52px; height: 52px; border-radius: 50%;
  background: var(--red); color: #fff;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 20px rgba(200, 64, 43, 0.42);
  z-index: 90;
}
.fab:active { transform: scale(0.92); }

/* ===== Toast ===== */
.toast {
  position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
  background: rgba(44, 36, 32, 0.92); color: #fff;
  padding: 12px 24px; border-radius: 12px; font-size: 14px;
  z-index: 999; max-width: 80%; text-align: center;
  box-shadow: var(--shadow-lg);
}

/* ===== 确认弹窗 ===== */
.confirm-box {
  position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
  background: var(--card); border-radius: 18px; padding: 24px;
  width: 82%; max-width: 340px; z-index: 300;
  box-shadow: var(--shadow-lg);
}
.confirm-box h3 { font-size: 17px; margin-bottom: 10px; text-align: center; }
.confirm-box p { font-size: 13px; color: var(--ink-soft); text-align: center; margin-bottom: 20px; line-height: 1.7; white-space: pre-line; }

/* ===== 金额输入 ===== */
.amount-input-wrap {
  display: flex; align-items: center;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); overflow: hidden;
}
.amount-input-wrap .prefix { padding: 0 4px 0 14px; font-size: 20px; font-weight: 700; color: var(--red); font-family: var(--font-num); }
.amount-input-wrap .am-input {
  flex: 1; height: 48px; border: none; padding: 0 14px 0 6px;
  font-size: 20px; font-weight: 600; font-family: var(--font-num);
  background: transparent; color: var(--ink);
}
.amount-input-wrap.disabled { opacity: 0.5; }

/* ===== 关系网络图 ===== */
.graph-wrap {
  position: relative; background: var(--card); border-radius: var(--radius);
  box-shadow: var(--shadow); margin-bottom: 12px; overflow: hidden;
}
.graph-head { padding: 14px 16px 10px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.graph-head .card-title { margin-bottom: 0; }
.graph-count { font-size: 11px; color: var(--ink-faint); white-space: nowrap; }
.graph-filters { padding: 0 16px 12px; }
.graph-filters .chip { padding: 6px 13px; font-size: 12px; }
.graph-filters .chip.toggle { display: inline-flex; align-items: center; gap: 5px; }
.graph-filters .chip.toggle::before {
  content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--line);
}
.graph-filters .chip.toggle.active { background: var(--bg-soft); color: var(--ink); border-color: var(--line); box-shadow: none; }
.graph-filters .chip.toggle.active::before { background: var(--red); }

.graph-stage {
  position: relative; width: 100%; height: 420px;
  background: radial-gradient(circle at 50% 50%, rgba(200, 64, 43, 0.05) 0%, rgba(200, 64, 43, 0.02) 38%, transparent 70%), #fff;
  border-top: 1px solid var(--line);
  overflow: hidden;
}
.graph-stage svg { width: 100%; height: 100%; display: block; }

.graph-tools { position: absolute; right: 10px; bottom: 10px; display: flex; flex-direction: column; gap: 6px; z-index: 3; }
.graph-tool {
  width: 34px; height: 34px; border-radius: 10px; background: rgba(255, 255, 255, 0.94);
  border: 1px solid var(--line); display: flex; align-items: center; justify-content: center;
  color: var(--ink-soft); box-shadow: var(--shadow);
}
.graph-tool:active { transform: scale(0.94); }

.graph-legend {
  display: flex; flex-wrap: wrap; gap: 8px 14px; padding: 12px 16px 10px;
  border-top: 1px solid var(--line); font-size: 11px; color: var(--ink-soft);
}
.lg-item { display: inline-flex; align-items: center; gap: 6px; }
.lg-line { width: 18px; height: 0; border-top: 3px solid var(--ink-faint); border-radius: 2px; }
.lg-line.dash { border-top-style: dashed; border-top-width: 2px; }
.lg-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--ink-faint); }
.graph-hint { padding: 0 16px 12px; font-size: 11px; color: var(--ink-faint); line-height: 1.6; }

/* SVG 图元（由 v-html 注入，需全局样式） */
.g-peer { fill: none; stroke: #A2958A; stroke-width: 1; stroke-dasharray: 3 4; opacity: 0.45; }
.g-peer.on { opacity: 0.85; stroke-width: 1.4; stroke: #6B5E54; }
.g-edge { fill: none; stroke-linecap: round; }
.g-arrow { }
.g-label {
  font-size: 10px; font-family: var(--font-num); fill: #6B5E54;
  paint-order: stroke; stroke: #fff; stroke-width: 3px; stroke-linejoin: round;
}
.g-label-date { font-size: 9px; font-family: var(--font-cn); fill: #A2958A; paint-order: stroke; stroke: #fff; stroke-width: 3px; }
.g-node-circle { }
.g-node-name {
  font-size: 11px; font-weight: 600; fill: #2C2420; text-anchor: middle;
  paint-order: stroke; stroke: #fff; stroke-width: 3.5px; stroke-linejoin: round;
}
.g-node-sub { font-size: 9.5px; font-family: var(--font-num); fill: #A2958A; text-anchor: middle; paint-order: stroke; stroke: #fff; stroke-width: 3px; }
.g-dim { opacity: 0.16; }
.g-pulse { animation: gPulse 1.6s ease-in-out infinite; }
@keyframes gPulse { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.35; } }

/* 关系详情面板（底部弹出） */
.graph-sheet {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 150;
  background: var(--bg); border-radius: 22px 22px 0 0;
  box-shadow: 0 -8px 32px rgba(44, 36, 32, 0.18);
  max-height: 52vh; display: flex; flex-direction: column;
}
.graph-sheet-head {
  padding: 10px 16px; display: flex; align-items: center; justify-content: space-between;
  border-bottom: 1px solid var(--line); flex-shrink: 0;
}
.graph-sheet-head h3 { font-size: 15px; font-weight: 600; }
.graph-sheet-body { flex: 1; overflow-y: auto; padding: 12px 16px calc(18px + env(safe-area-inset-bottom)); }

.gd-card { background: var(--card); border-radius: var(--radius); box-shadow: var(--shadow); padding: 16px; margin-bottom: 12px; }
.gd-card.plain { box-shadow: none; background: transparent; padding: 0; }
.gd-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.gd-avatar {
  width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-weight: 700; font-size: 17px;
}
.gd-name { font-size: 17px; font-weight: 700; line-height: 1.3; }
.gd-sub { font-size: 12px; color: var(--ink-faint); margin-top: 2px; }
.gd-types { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.gd-type { width: calc(50% - 4px); border-radius: 12px; padding: 10px 12px; background: var(--bg-soft); border-left: 3px solid var(--line); }
.gd-type .t { font-size: 11px; color: var(--ink-soft); }
.gd-type .v { font-size: 15px; font-weight: 700; font-family: var(--font-num); margin-top: 3px; }
.gd-type .s { font-size: 10.5px; color: var(--ink-faint); margin-top: 1px; }
.gd-net {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 11px 12px; border-radius: 12px; background: var(--bg-soft); font-size: 13px; margin-bottom: 12px;
}
.gd-net .v { font-weight: 700; font-family: var(--font-num); font-size: 15px; }
.gd-section-title { font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 4px 0 8px; }
.gd-tip { color: var(--ink-faint); font-size: 13px; line-height: 1.7; padding: 6px 2px; }
</style>
