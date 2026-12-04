<template>
  <view class="record-card" :class="'tag-' + (settled ? 'settled' : meta.tag)" @tap="$emit('open', record.id)">
    <view class="rc-top">
      <text class="rc-name">{{ record.name }}</text>
      <text class="rc-amount num" :class="meta.direction">
        {{ meta.direction === 'out' ? '-' : '+' }}{{ money }}
      </text>
    </view>
    <view class="rc-meta">
      <text class="tag" :class="settled ? 'settled' : meta.tag">{{ settled ? '已结清' : meta.label }}</text>
      <text>{{ record.date }}</text>
      <text v-if="record.eventTag">· {{ record.eventTag }}</text>
    </view>
    <view v-if="record.remark" class="rc-remark">{{ record.remark }}</view>
    <view v-if="isDebt" class="rc-debt">
      <view class="rc-debt-labels">
        <text class="paid">已还 {{ paidMoney }}</text>
        <text class="remain" :class="{ warn: remain > 0 }">剩余 {{ remainMoney }}</text>
      </view>
      <view class="rc-progress">
        <view class="rc-progress-fill" :style="{ width: pct + '%' }"></view>
      </view>
    </view>
  </view>
</template>

<script>
import { TYPE_META, fmtMoney, getPaid, getRemain, isDebt as isDebtType, isSettled } from '../common/utils.js'

export default {
  name: 'RecordCard',
  props: {
    record: { type: Object, required: true }
  },
  emits: ['open'],
  computed: {
    meta() {
      return TYPE_META[this.record.type] || TYPE_META.giveGift
    },
    isDebt() {
      return isDebtType(this.record)
    },
    settled() {
      return this.isDebt && isSettled(this.record)
    },
    remain() {
      return this.isDebt ? getRemain(this.record) : 0
    },
    paid() {
      return this.isDebt ? getPaid(this.record) : 0
    },
    money() {
      return fmtMoney(this.record.amount)
    },
    remainMoney() {
      return fmtMoney(this.remain)
    },
    paidMoney() {
      return fmtMoney(this.paid)
    },
    pct() {
      const amt = Number(this.record.amount) || 0
      if (amt <= 0) return 0
      return Math.min(100, Math.max(0, (this.paid / amt) * 100)).toFixed(1)
    }
  }
}
</script>

<style scoped>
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
.rc-amount { font-size: 17px; font-weight: 700; letter-spacing: -0.03em; white-space: nowrap; }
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
.rc-debt .remain { font-weight: 600; }
.rc-debt .remain.warn { color: var(--red); }
.rc-progress { height: 6px; border-radius: 100px; background: var(--bg-soft); margin-top: 8px; overflow: hidden; }
.rc-progress-fill { height: 100%; border-radius: 100px; background: linear-gradient(90deg, #3E9560, var(--green)); }
</style>
