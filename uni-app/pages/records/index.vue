<template>
  <view class="page">
    <top-bar title="全部记录" sub="所有往来流水" @add="openForm(null)" />

    <view class="wrap">
      <view class="search-bar">
        <input
          class="search-input"
          v-model="keyword"
          type="text"
          placeholder="搜索姓名或备注..."
          placeholder-class="ph"
          confirm-type="search"
        />
      </view>

      <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
        <view class="filter-chips">
          <view
            v-for="f in filters"
            :key="f.key"
            class="chip"
            :class="{ active: filter === f.key }"
            @tap="filter = f.key"
          >
            {{ f.label }}
          </view>
        </view>
      </scroll-view>

      <view v-if="list.length">
        <record-card v-for="r in list" :key="r.id" :record="r" @open="openDetail" />
      </view>
      <view v-else class="empty">
        <view class="e-icon">
          <text class="e-icon-glyph">{{ searching ? '？' : '＋' }}</text>
        </view>
        <view class="e-title">{{ searching ? '没有匹配的记录' : '暂无记录' }}</view>
        <view class="e-desc">{{ searching ? '换个筛选条件或关键词试试' : '从一笔往来开始，记录每一份人情' }}</view>
        <view v-if="!searching" class="e-action" @tap="openForm(null)">＋ 新增第一条记录</view>
      </view>
    </view>

    <fab-add @tap="openForm(null)" />
    <record-sheets />
  </view>
</template>

<script>
import { store } from '../../common/store.js'
import { openForm, openDetail } from '../../common/ui.js'
import { isDebt, isSettled } from '../../common/utils.js'

import TopBar from '../../components/top-bar.vue'
import RecordCard from '../../components/record-card.vue'
import FabAdd from '../../components/fab-add.vue'
import RecordSheets from '../../components/record-sheets.vue'
export default {
  components: { TopBar, RecordCard, FabAdd, RecordSheets },
  data() {
    return {
      keyword: '',
      filter: 'all',
      filters: [
        { key: 'all', label: '全部' },
        { key: 'giveGift', label: '随礼送出' },
        { key: 'receiveGift', label: '随礼收到' },
        { key: 'lend', label: '我借出' },
        { key: 'borrow', label: '我借入' },
        { key: 'unsettled', label: '未结清' }
      ]
    }
  },
  computed: {
    list() {
      let out = store.records
      if (this.filter === 'unsettled') {
        out = out.filter((r) => isDebt(r) && !isSettled(r))
      } else if (this.filter !== 'all') {
        out = out.filter((r) => r.type === this.filter)
      }
      const kw = this.keyword.trim().toLowerCase()
      if (kw) {
        out = out.filter(
          (r) =>
            String(r.name || '').toLowerCase().indexOf(kw) >= 0 ||
            String(r.remark || '').toLowerCase().indexOf(kw) >= 0
        )
      }
      return out
    },
    searching() {
      return this.filter !== 'all' || !!this.keyword.trim()
    }
  },
  methods: {
    openForm,
    openDetail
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
.filter-scroll { width: 100%; white-space: nowrap; margin-bottom: 14px; }
.filter-chips { display: inline-flex; gap: 8px; padding-bottom: 2px; }
.chip {
  display: inline-block; padding: 7px 15px; border-radius: 100px;
  font-size: 13px; background: var(--card); border: 1px solid var(--line);
  color: var(--ink-soft);
}
.chip.active { background: var(--red); color: #fff; border-color: var(--red); box-shadow: 0 3px 10px rgba(200, 64, 43, 0.24); }
.ph { color: #A2958A; }
.e-icon {
  width: 76px; height: 76px; margin: 0 auto 16px; border-radius: 50%;
  border: 2px dashed #DED4C6; display: flex; align-items: center; justify-content: center;
}
.e-icon-glyph { font-size: 30px; color: #CEC2B2; }
</style>
