<template>
  <view class="page">
    <top-bar title="礼尚往来" sub="随礼往来 · 借款记录" @add="openForm(null)" />

    <view class="wrap">
      <!-- 净额卡 -->
      <view class="hero-card">
        <view class="hero-top">
          <text class="hero-label">人情净额 · 收到 − 送出</text>
          <text class="hero-trend">往来结余</text>
        </view>
        <view class="hero-value num">{{ money(stats.giftBalance) }}</view>
        <view class="hero-divider"></view>
        <view class="hero-stats">
          <view class="hero-stat">
            <text class="hs-label">累计送出</text>
            <text class="hs-value num">{{ money(stats.giveOut) }}</text>
          </view>
          <view class="hero-stat">
            <text class="hs-label">累计收到</text>
            <text class="hs-value num">{{ money(stats.giveIn) }}</text>
          </view>
        </view>
      </view>

      <!-- 四宫格 -->
      <view class="stat-grid">
        <view class="stat-box">
          <view class="stat-icon" style="background:#E2ECF4"><text style="color:#2B5C8A;font-size:15px">↗</text></view>
          <text class="label">别人欠我</text>
          <text class="value blue">{{ money(stats.lendOut) }}</text>
        </view>
        <view class="stat-box">
          <view class="stat-icon" style="background:#F7EFD8"><text style="color:#B07D1A;font-size:15px">↙</text></view>
          <text class="label">我欠别人</text>
          <text class="value amber">{{ money(stats.borrowIn) }}</text>
        </view>
        <view class="stat-box">
          <view class="stat-icon" style="background:#F5E6E2"><text style="color:#C8402B;font-size:15px">◔</text></view>
          <text class="label">未结清借款</text>
          <text class="value">{{ stats.unsettled }} 笔</text>
        </view>
        <view class="stat-box">
          <view class="stat-icon" style="background:#E4EFE6"><text style="color:#2E7D4F;font-size:15px">☰</text></view>
          <text class="label">记录总数</text>
          <text class="value">{{ records.length }} 条</text>
        </view>
      </view>

      <!-- 逾期提醒 -->
      <view v-if="overdueList.length" class="card overdue-card">
        <view class="card-title danger">⚠ 逾期提醒</view>
        <view v-for="r in overdueList" :key="r.id" class="stat-row">
          <text class="k">
            <text class="dot">⚠ </text>{{ r.name }}
            <text class="overdue-days">逾期{{ overdueDays(r) }}天</text>
          </text>
          <text class="v danger">
            {{ r.type === 'lend' ? '欠我 ' : '我欠 ' }}{{ money(getRemain(r)) }}
          </text>
        </view>
      </view>

      <!-- 本月动态 -->
      <view class="card">
        <view class="card-title">本月动态</view>
        <view v-if="month.count > 0">
          <view class="stat-row">
            <text class="k">本月随礼送出</text>
            <text class="v red">{{ money(month.giveOut) }}</text>
          </view>
          <view class="stat-row">
            <text class="k">本月随礼收到</text>
            <text class="v green">{{ money(month.giveIn) }}</text>
          </view>
          <view class="stat-row">
            <text class="k">本月借款借出</text>
            <text class="v blue">{{ money(month.lendOut) }}</text>
          </view>
          <view class="stat-row">
            <text class="k">本月借款借入</text>
            <text class="v amber">{{ money(month.borrowIn) }}</text>
          </view>
          <view class="stat-row">
            <text class="k">本月共 {{ month.count }} 笔</text>
            <text class="v">差额 {{ money(month.giveIn - month.giveOut) }}</text>
          </view>
        </view>
        <view v-else class="none">本月暂无记录</view>
      </view>

      <!-- 事件分布 -->
      <view class="card">
        <view class="card-title">事件分布</view>
        <view v-if="events.length">
          <view v-for="ev in events" :key="ev.tag" class="event-item">
            <view class="stat-row flat">
              <text class="k">{{ ev.tag }}</text>
              <text class="v">{{ ev.count }} 笔 · {{ money(ev.amount) }}</text>
            </view>
            <view class="bar"><view class="bar-fill" :style="{ width: ev.pct + '%' }"></view></view>
          </view>
        </view>
        <view v-else class="none">暂无随礼记录</view>
      </view>

      <!-- 待关注借款 -->
      <view v-if="debtTop.length" class="card">
        <view class="card-title red">待关注借款</view>
        <view v-for="r in debtTop" :key="r.id" class="stat-row">
          <text class="k">{{ r.name }}{{ r.expectRepayDate ? '（' + r.expectRepayDate + '）' : '' }}</text>
          <text class="v" :style="{ color: isOverdue(r) ? '#C8402B' : (r.type === 'lend' ? '#2B5C8A' : '#B07D1A') }">
            {{ r.type === 'lend' ? '欠我 ' : '我欠 ' }}{{ money(getRemain(r)) }}
          </text>
        </view>
      </view>
    </view>

    <fab-add @tap="openForm(null)" />
    <record-sheets />
  </view>
</template>

<script>
import { store } from '../../common/store.js'
import { openForm, confirmBox } from '../../common/ui.js'
import { fmtMoney, getRemain, isDebt, isOverdue, overdueDays, monthKey } from '../../common/utils.js'

import TopBar from '../../components/top-bar.vue'
import FabAdd from '../../components/fab-add.vue'
import RecordSheets from '../../components/record-sheets.vue'
export default {
  components: { TopBar, FabAdd, RecordSheets },
  data() {
    return { backupChecked: false }
  },
  computed: {
    records() {
      return store.records
    },
    stats() {
      let giveOut = 0
      let giveIn = 0
      let lendOut = 0
      let borrowIn = 0
      let unsettled = 0
      this.records.forEach((r) => {
        const amt = Number(r.amount) || 0
        if (r.type === 'giveGift') giveOut += amt
        else if (r.type === 'receiveGift') giveIn += amt
        else if (r.type === 'lend') {
          lendOut += getRemain(r)
          if (getRemain(r) > 0) unsettled++
        } else if (r.type === 'borrow') {
          borrowIn += getRemain(r)
          if (getRemain(r) > 0) unsettled++
        }
      })
      return { giveOut, giveIn, lendOut, borrowIn, unsettled, giftBalance: giveIn - giveOut }
    },
    debtList() {
      return this.records.filter((r) => isDebt(r) && getRemain(r) > 0)
    },
    overdueList() {
      return this.debtList
        .filter((r) => isOverdue(r))
        .sort((a, b) => String(a.expectRepayDate).localeCompare(String(b.expectRepayDate)))
    },
    debtTop() {
      return this.debtList.slice().sort((a, b) => getRemain(b) - getRemain(a)).slice(0, 5)
    },
    month() {
      const key = monthKey()
      const out = { giveOut: 0, giveIn: 0, lendOut: 0, borrowIn: 0, count: 0 }
      this.records.forEach((r) => {
        if (!String(r.date || '').startsWith(key)) return
        const amt = Number(r.amount) || 0
        out.count++
        if (r.type === 'giveGift') out.giveOut += amt
        else if (r.type === 'receiveGift') out.giveIn += amt
        else if (r.type === 'lend') out.lendOut += amt
        else if (r.type === 'borrow') out.borrowIn += amt
      })
      return out
    },
    events() {
      const map = {}
      let total = 0
      this.records.forEach((r) => {
        if (r.type !== 'giveGift' && r.type !== 'receiveGift') return
        const tag = r.eventTag || '未分类'
        if (!map[tag]) map[tag] = { tag, count: 0, amount: 0 }
        map[tag].count++
        map[tag].amount += Number(r.amount) || 0
        total += Number(r.amount) || 0
      })
      return Object.keys(map)
        .map((k) => map[k])
        .sort((a, b) => b.amount - a.amount)
        .map((e) => ({ ...e, pct: total > 0 ? Math.round((e.amount / total) * 100) : 0 }))
    }
  },
  onShow() {
    if (this.backupChecked) return
    this.backupChecked = true
    setTimeout(() => this.checkBackup(), 600)
  },
  methods: {
    money(n) {
      return fmtMoney(n)
    },
    getRemain,
    isOverdue,
    overdueDays,
    openForm,
    checkBackup() {
      const count = this.records.length
      if (!count) return
      const last = store.lastBackupAt || 0
      const now = Date.now()
      const sevenDays = 7 * 24 * 60 * 60 * 1000
      let msg = ''
      if (!last) {
        msg = '检测到 ' + count + ' 条记录从未备份过。建议立即导出备份以防数据丢失。'
      } else if (now - last > sevenDays) {
        const days = Math.floor((now - last) / sevenDays) * 7
        msg = '距上次备份已超过 ' + days + ' 天，期间有 ' + count + ' 条记录。建议导出最新备份。'
      }
      if (!msg) return
      confirmBox({
        title: '备份提醒',
        msg,
        okText: '去备份',
        cancelText: '稍后再说',
        danger: false,
        onOk() {
          uni.switchTab({ url: '/pages/settings/index' })
        }
      })
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: calc(86px + env(safe-area-inset-bottom)); }
.wrap { padding: 4px 16px 20px; }
.none { text-align: center; color: var(--ink-faint); font-size: 13px; padding: 8px; }

.overdue-card {
  border: 1px solid #F0C4BC;
  background: linear-gradient(180deg, #FFF6F4 0%, #FFFFFF 46%);
}
.card-title.danger { color: var(--red-deep); }
.card-title.red { color: var(--red); }
.dot { color: var(--red-deep); font-weight: 600; }
.overdue-days { color: var(--red); margin-left: 4px; }
.v.red { color: var(--red); }
.v.green { color: var(--green); }
.v.blue { color: var(--blue); }
.v.amber { color: var(--amber); }
.v.danger { color: var(--red-deep); font-weight: 700; }

.event-item { margin-bottom: 10px; }
.stat-row.flat { border: none; padding: 0 0 4px; }
.bar { background: var(--bg-soft); border-radius: 4px; height: 6px; overflow: hidden; }
.bar-fill { background: var(--red); height: 100%; border-radius: 4px; }
</style>
