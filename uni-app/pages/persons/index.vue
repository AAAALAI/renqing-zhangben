<template>
  <view class="page">
    <top-bar title="人物查询" sub="按姓名查看往来" @add="openForm(null)" />

    <view class="wrap">
      <view class="search-bar">
        <input
          class="search-input"
          v-model="keyword"
          type="text"
          placeholder="输入姓名搜索..."
          placeholder-class="ph"
        />
      </view>

      <!-- 人物列表 -->
      <view v-if="!selected">
        <view v-if="persons.length">
          <view v-for="p in persons" :key="p.name" class="person-list-item" @tap="select(p.name)">
            <view>
              <view class="pli-name">{{ p.name }}</view>
              <view class="pli-info">{{ p.info }}</view>
            </view>
            <view class="pli-arrow">›</view>
          </view>
        </view>
        <view v-else class="empty">
          <view class="e-title">未找到相关人物</view>
          <view class="e-desc">换个关键词试试</view>
        </view>
      </view>

      <!-- 人物详情 -->
      <view v-else>
        <view class="person-summary">
          <view class="ps-name">{{ selected }}</view>
          <view class="ps-grid">
            <view class="ps-item">
              <view class="lbl">我随给他</view>
              <view class="val">{{ money(detail.giveOut) }}</view>
            </view>
            <view class="ps-item">
              <view class="lbl">他随给我</view>
              <view class="val">{{ money(detail.giveIn) }}</view>
            </view>
            <view class="ps-item">
              <view class="lbl">他欠我</view>
              <view class="val">{{ money(detail.lendRemain) }}</view>
            </view>
            <view class="ps-item">
              <view class="lbl">我欠他</view>
              <view class="val">{{ money(detail.borrowRemain) }}</view>
            </view>
          </view>
        </view>

        <view class="actions">
          <view class="btn btn-ghost btn-sm" @tap="selected = ''">‹ 返回人物列表</view>
          <view class="btn btn-ghost btn-sm" @tap="viewInGraph">在关系网络中查看</view>
        </view>

        <view class="list-title">全部往来（{{ detail.records.length }} 条）</view>
        <record-card v-for="r in detail.records" :key="r.id" :record="r" @open="openDetail" />
      </view>
    </view>

    <fab-add @tap="openForm(null)" />
    <record-sheets />
  </view>
</template>

<script>
import { store } from '../../common/store.js'
import { openForm, openDetail } from '../../common/ui.js'
import { fmtMoney, getRemain } from '../../common/utils.js'

import TopBar from '../../components/top-bar.vue'
import RecordCard from '../../components/record-card.vue'
import FabAdd from '../../components/fab-add.vue'
import RecordSheets from '../../components/record-sheets.vue'
export default {
  components: { TopBar, RecordCard, FabAdd, RecordSheets },
  data() {
    return { keyword: '', selected: '' }
  },
  computed: {
    persons() {
      const map = {}
      store.records.forEach((r) => {
        if (!map[r.name]) {
          map[r.name] = { name: r.name, count: 0, lendRemain: 0, borrowRemain: 0 }
        }
        const p = map[r.name]
        p.count++
        if (r.type === 'lend') p.lendRemain += getRemain(r)
        else if (r.type === 'borrow') p.borrowRemain += getRemain(r)
      })
      let list = Object.keys(map).map((k) => map[k])
      const kw = this.keyword.trim().toLowerCase()
      if (kw) list = list.filter((p) => p.name.toLowerCase().indexOf(kw) >= 0)
      return list.map((p) => {
        let info = '共 ' + p.count + ' 条记录'
        const debts = []
        if (p.lendRemain > 0) debts.push('欠我' + fmtMoney(p.lendRemain))
        if (p.borrowRemain > 0) debts.push('我欠' + fmtMoney(p.borrowRemain))
        if (debts.length) info += ' · ' + debts.join(' · ')
        return { ...p, info }
      })
    },
    detail() {
      const name = this.selected
      const records = store.records.filter((r) => r.name === name)
      let giveOut = 0
      let giveIn = 0
      let lendRemain = 0
      let borrowRemain = 0
      records.forEach((r) => {
        const amt = Number(r.amount) || 0
        if (r.type === 'giveGift') giveOut += amt
        else if (r.type === 'receiveGift') giveIn += amt
        else if (r.type === 'lend') lendRemain += getRemain(r)
        else if (r.type === 'borrow') borrowRemain += getRemain(r)
      })
      return { records, giveOut, giveIn, lendRemain, borrowRemain }
    }
  },
  watch: {
    keyword() {
      this.selected = ''
    }
  },
  onShow() {
    try {
      const name = uni.getStorageSync('ls_person_focus') || ''
      if (name) {
        uni.removeStorageSync('ls_person_focus')
        this.keyword = ''
        this.selected = name
      }
    } catch (e) {}
  },
  methods: {
    money(n) {
      return fmtMoney(n)
    },
    openForm,
    openDetail,
    select(name) {
      this.selected = name
    },
    viewInGraph() {
      const name = this.selected
      try {
        uni.setStorageSync('ls_graph_focus', name)
      } catch (e) {}
      uni.switchTab({ url: '/pages/graph/index' })
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: calc(86px + env(safe-area-inset-bottom)); }
.wrap { padding: 4px 16px 20px; }
.search-input {
  flex: 1; height: 42px; padding: 0 14px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); font-size: 14px; color: var(--ink);
}
.ph { color: #A2958A; }
.actions { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
.list-title { font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 4px 0 8px; }
.pli-arrow { font-size: 20px; color: var(--ink-faint); }
</style>
