<template>
  <view class="fab" @tap="$emit('tap')">
    <text class="plus">＋</text>
  </view>
</template>

<script>
export default {
  name: 'FabAdd',
  emits: ['tap']
}
</script>

<style scoped>
.fab {
  position: fixed; right: 24px; bottom: calc(72px + env(safe-area-inset-bottom));
  width: 52px; height: 52px; border-radius: 50%;
  background: var(--red);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 20px rgba(200, 64, 43, 0.42);
  z-index: 90;
}
.fab:active { transform: scale(0.92); }
.plus { color: #fff; font-size: 26px; line-height: 1; margin-top: -2px; }
</style>
