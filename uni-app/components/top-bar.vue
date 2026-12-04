<template>
  <view class="topbar">
    <view class="topbar-main">
      <h1>{{ title }}</h1>
      <view class="sub">{{ sub }}</view>
    </view>
    <view v-if="showAdd" class="topbar-add" @tap="$emit('add')">
      <text class="plus">＋</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'TopBar',
  props: {
    title: { type: String, default: '' },
    sub: { type: String, default: '' },
    showAdd: { type: Boolean, default: true }
  },
  emits: ['add']
}
</script>

<style scoped>
.topbar {
  padding: calc(12px + var(--status-bar-height)) 20px 14px;
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.topbar-main { flex: 1; min-width: 0; }
h1 { font-size: 22px; font-weight: 700; letter-spacing: 0.3px; line-height: 1.25; }
.sub { font-size: 12px; color: var(--ink-faint); margin-top: 3px; }
.topbar-add {
  width: 40px; height: 40px; border-radius: 50%;
  background: var(--red); color: #fff;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(200, 64, 43, 0.28);
}
.topbar-add:active { transform: scale(0.92); }
.plus { color: #fff; font-size: 22px; line-height: 1; margin-top: -2px; }
</style>
