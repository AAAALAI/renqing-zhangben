<template>
  <view class="page">
    <top-bar title="关系网络" sub="往来关系可视化" @add="openForm(null)" />

    <view class="wrap">
      <view class="graph-wrap">
        <view class="graph-head">
          <view class="card-title">往来关系网络</view>
          <text class="graph-count">{{ countText }}</text>
        </view>

        <scroll-view class="filter-scroll" scroll-x :show-scrollbar="false">
          <view class="graph-filters">
            <view
              v-for="f in filterOptions"
              :key="f.key"
              class="chip"
              :class="{ active: filter === f.key }"
              @tap="setFilter(f.key)"
            >
              {{ f.label }}
            </view>
            <view class="chip toggle" :class="{ active: showAmount }" @tap="showAmount = !showAmount">
              金额标签
            </view>
            <view class="chip toggle" :class="{ active: showPeer }" @tap="showPeer = !showPeer">
              同事件关联
            </view>
          </view>
        </scroll-view>

        <view
          id="graphStage"
          class="graph-stage"
          @touchstart="onTouchStart"
          @touchmove.stop.prevent="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <view v-if="!scene.persons.length" class="graph-empty">
            <text class="ge-title">暂无可展示的往来关系</text>
            <text class="ge-desc">新增记录或切换筛选条件后，这里会自动生成关系网络</text>
          </view>
          <view v-else class="svg-host" v-html="svgHtml"></view>

          <view class="graph-tools" @touchstart.stop="noop" @touchmove.stop.prevent="noop">
            <view class="graph-tool" @tap.stop="zoomBy(1.25)"><text class="tool-glyph">＋</text></view>
            <view class="graph-tool" @tap.stop="zoomBy(1 / 1.25)"><text class="tool-glyph">－</text></view>
            <view class="graph-tool" @tap.stop="resetTransform"><text class="tool-glyph small">⤢</text></view>
          </view>
        </view>

        <view class="graph-legend">
          <view class="lg-item"><view class="lg-line" style="border-top-color:#C8402B"></view><text>随礼送出（我→对方）</text></view>
          <view class="lg-item"><view class="lg-line" style="border-top-color:#2E7D4F"></view><text>随礼收到（对方→我）</text></view>
          <view class="lg-item"><view class="lg-line" style="border-top-color:#2B5C8A"></view><text>我借出（我→对方）</text></view>
          <view class="lg-item"><view class="lg-line" style="border-top-color:#B07D1A"></view><text>我借入（对方→我）</text></view>
          <view class="lg-item"><view class="lg-line dash"></view><text>已结清 / 同事件关联</text></view>
          <view class="lg-item"><view class="lg-dot" style="background:#C8402B"></view><text>线条越粗金额越大</text></view>
        </view>
        <view class="graph-hint">
          节点大小＝往来金额；线条越粗金额越大，箭头为资金流向；颜色越淡表示往来越久远；红色闪烁表示逾期。拖动平移、双指缩放，点击节点或连线查看关系详情。
        </view>
      </view>

      <!-- 未选中：关系概览 -->
      <view v-if="!selected" class="gd-card">
        <view class="gd-section-title">关系概览</view>
        <view class="gd-net"><text>往来对象</text><text class="v">{{ scene.persons.length }} 位</text></view>
        <view class="gd-net"><text>关系连线</text><text class="v">{{ scene.edges.length }} 条</text></view>
        <view class="gd-net"><text>关系金额合计</text><text class="v">{{ money(totalAmount) }}</text></view>
        <view v-if="topPersons.length" class="gd-section-title mt14">往来最密切</view>
        <view v-for="p in topPersons" :key="p.name" class="stat-row" @tap="selectNode(p.name)">
          <text class="k">{{ p.name }}</text>
          <text class="v">{{ money(p.strength) }}</text>
        </view>
        <view class="gd-tip mt10">点击图中的节点或连线，可查看该关系的类型、金额、时间与明细记录。</view>
      </view>
    </view>

    <!-- 底部关系详情 -->
    <view v-if="selected" class="graph-sheet">
      <view class="drawer-handle"></view>
      <view class="graph-sheet-head">
        <text class="gs-title">关系详情</text>
        <view class="drawer-close" @tap="selected = null"><text class="x">×</text></view>
      </view>
      <view class="graph-sheet-body">
        <!-- 人物 -->
        <view v-if="selected.kind === 'node' && selPerson" class="gd-card plain">
          <view class="gd-head">
            <view class="gd-avatar" :style="{ background: selPerson.dom.color }">
              {{ initial(selPerson.person.name) }}
            </view>
            <view>
              <view class="gd-name">{{ selPerson.person.name }}</view>
              <view class="gd-sub">
                共 {{ selPerson.person.count }} 笔往来{{ selPerson.person.lastDate ? ' · 最近 ' + selPerson.person.lastDate : '' }}
              </view>
            </view>
          </view>

          <view class="gd-types">
            <view
              v-for="d in selPerson.types"
              :key="d.key"
              class="gd-type"
              :style="{ borderLeftColor: d.color }"
            >
              <view class="t">{{ d.label }}</view>
              <view class="v">{{ money(d.amount) }}</view>
              <view class="s">{{ d.count }} 笔<text v-if="d.group === 'debt'"> · 剩余 {{ shortMoney(d.remain) }}</text></view>
            </view>
          </view>

          <view class="gd-net">
            <text>随礼差额（收到−送出）</text>
            <text class="v" :style="{ color: selPerson.giftNet >= 0 ? '#2E7D4F' : '#C8402B' }">
              {{ signed(selPerson.giftNet) }}
            </text>
          </view>
          <view class="gd-net">
            <text>借款余额（欠我−我欠）</text>
            <text class="v" :style="{ color: selPerson.debtNet >= 0 ? '#2B5C8A' : '#B07D1A' }">
              {{ signed(selPerson.debtNet) }}
            </text>
          </view>
          <view v-if="selPerson.overdue" class="gd-net warn-box"><text>⚠ 存在逾期未还借款</text></view>

          <view class="btn btn-ghost btn-block" @tap="openPersonRecords">查看全部往来记录</view>

          <view class="gd-section-title mt14">最近往来</view>
          <record-card
            v-for="r in selPerson.recent"
            :key="r.id"
            :record="r"
            @open="openDetail"
          />
        </view>

        <!-- 连线 -->
        <view v-else-if="selected.kind === 'edge' && selEdge" class="gd-card plain">
          <view class="gd-head">
            <view class="gd-avatar" :style="{ background: selEdge.edge.color }">
              {{ selEdge.edge.label.slice(0, 1) }}
            </view>
            <view>
              <view class="gd-name">{{ selEdge.arrowText }}</view>
              <view class="gd-sub">
                {{ selEdge.edge.label }} · {{ selEdge.edge.count }} 笔{{ selEdge.edge.lastDate ? ' · 最近 ' + selEdge.edge.lastDate : '' }}
              </view>
            </view>
          </view>

          <view class="gd-net"><text>关系金额</text><text class="v">{{ money(selEdge.edge.amount) }}</text></view>
          <view v-if="selEdge.edge.group === 'debt'" class="gd-net">
            <text>剩余未结</text>
            <text class="v" :style="{ color: selEdge.edge.remain > 0 ? '#C8402B' : '#2E7D4F' }">
              {{ money(selEdge.edge.remain) }}
            </text>
          </view>
          <view v-if="selEdge.edge.group === 'debt'" class="gd-net">
            <text>状态</text>
            <text class="v">{{ selEdge.edge.settled ? '已结清' : selEdge.edge.overdue ? '已逾期' : '未结清' }}</text>
          </view>

          <view class="gd-section-title mt14">该关系下的记录</view>
          <record-card v-for="r in selEdge.records" :key="r.id" :record="r" @open="openDetail" />
          <view v-if="!selEdge.records.length" class="gd-tip">暂无记录</view>
        </view>
      </view>
    </view>

    <fab-add @tap="openForm(null)" />
    <record-sheets />
  </view>
</template>

<script>
import { store } from '../../common/store.js'
import { openForm, openDetail } from '../../common/ui.js'
import { fmtMoney, fmtShort, fmtSigned, nameInitial } from '../../common/utils.js'
import {
  EDGE_DEFS,
  buildGraph,
  layoutGraph,
  buildSvg,
  hitTest,
  typeStat,
  dominantType,
  personOverdue
} from '../../common/graph.js'

import TopBar from '../../components/top-bar.vue'
import RecordCard from '../../components/record-card.vue'
import FabAdd from '../../components/fab-add.vue'
import RecordSheets from '../../components/record-sheets.vue'
export default {
  components: { TopBar, RecordCard, FabAdd, RecordSheets },
  data() {
    return {
      W: 0,
      H: 0,
      tx: 0,
      ty: 0,
      scale: 1,
      filter: 'all',
      showAmount: true,
      showPeer: false,
      selected: null,
      filterOptions: [
        { key: 'all', label: '全部关系' },
        { key: 'gift', label: '随礼' },
        { key: 'debt', label: '借款' },
        { key: 'unsettled', label: '未结清' }
      ]
    }
  },
  computed: {
    scene() {
      const g = buildGraph(store.records, this.filter)
      if (!this.W || !this.H || !g.persons.length) {
        return { ...g, center: { x: 0, y: 0, r: 26 } }
      }
      const lay = layoutGraph(g.persons, this.W, this.H)
      return { ...g, persons: lay.persons, center: { x: lay.cx, y: lay.cy, r: lay.r } }
    },
    svgHtml() {
      const s = this.scene
      if (!s.persons.length || !this.W) return ''
      const inner = buildSvg({
        persons: s.persons,
        edges: s.edges,
        peers: s.peers,
        center: s.center,
        W: this.W,
        H: this.H,
        selected: this.selected,
        showAmount: this.showAmount,
        showPeer: this.showPeer,
        scale: this.scale,
        tx: this.tx,
        ty: this.ty,
        maxAmt: s.maxAmt,
        topByPerson: s.topByPerson
      })
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + this.W + '" height="' + this.H +
        '" viewBox="0 0 ' + this.W + ' ' + this.H + '">' + inner + '</svg>'
      )
    },
    countText() {
      const s = this.scene
      if (!s.persons.length) return ''
      let t = s.persons.length + ' 位对象 · ' + s.edges.length + ' 条关系'
      if (this.showPeer && s.peers.length) t += ' · ' + s.peers.length + ' 组同事件'
      return t
    },
    totalAmount() {
      return this.scene.edges.reduce((sum, e) => sum + e.amount, 0)
    },
    topPersons() {
      return this.scene.persons.slice().sort((a, b) => b.strength - a.strength).slice(0, 5)
    },
    selPerson() {
      const s = this.selected
      if (!s || s.kind !== 'node') return null
      const p = this.scene.persons.find((x) => x.name === s.name)
      if (!p) return null
      const dom = dominantType(p)
      const types = EDGE_DEFS.map((d) => ({ ...d, ...typeStat(p, d.key) })).filter((d) => d.amount > 0)
      const giftNet = typeStat(p, 'receiveGift').amount - typeStat(p, 'giveGift').amount
      const debtNet = typeStat(p, 'lend').remain - typeStat(p, 'borrow').remain
      const recent = p.records
        .slice()
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        .slice(0, 5)
      return { person: p, dom, types, giftNet, debtNet, overdue: personOverdue(p), recent }
    },
    selEdge() {
      const s = this.selected
      if (!s || s.kind !== 'edge') return null
      const edge = this.scene.edges.find((x) => x.id === s.id)
      if (!edge) return null
      const records = store.records
        .filter((r) => r.name === edge.name && r.type === edge.type)
        .slice()
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        .slice(0, 5)
      return {
        edge,
        records,
        arrowText: edge.dir === 'out' ? '我 → ' + edge.name : edge.name + ' → 我'
      }
    }
  },
  onShow() {
    this.$nextTick(() => {
      setTimeout(() => {
        this.measure()
        this.consumeFocus()
      }, 60)
    })
  },
  onReady() {
    this.measure()
  },
  created() {
    this._touches = {}
    this._moved = 0
    this._rect = null
  },
  methods: {
    noop() {},
    money(n) {
      return fmtMoney(n)
    },
    shortMoney(n) {
      return fmtShort(n)
    },
    signed(n) {
      return fmtSigned(n)
    },
    initial(n) {
      return nameInitial(n)
    },
    openForm,
    openDetail,
    /* ---------- 尺寸与焦点 ---------- */
    measure() {
      const q = uni.createSelectorQuery().in(this)
      q.select('#graphStage')
        .boundingClientRect((rect) => {
          if (!rect || !rect.width) return
          this.W = Math.round(rect.width)
          this.H = Math.round(rect.height)
          this._rect = rect
        })
        .exec()
    },
    refreshRect() {
      const q = uni.createSelectorQuery().in(this)
      q.select('#graphStage')
        .boundingClientRect((rect) => {
          if (rect) this._rect = rect
        })
        .exec()
    },
    consumeFocus() {
      let name = ''
      try {
        name = uni.getStorageSync('ls_graph_focus') || ''
        if (name) uni.removeStorageSync('ls_graph_focus')
      } catch (e) {}
      if (name) {
        this.resetTransform()
        this.selected = { kind: 'node', name }
      }
    },
    /* ---------- 筛选与缩放 ---------- */
    setFilter(key) {
      this.filter = key
      this.selected = null
      this.resetTransform()
    },
    resetTransform() {
      this.scale = 1
      this.tx = 0
      this.ty = 0
    },
    zoomBy(factor) {
      const cx = this.W / 2
      const cy = this.H / 2
      this.applyZoom(factor, cx, cy)
    },
    applyZoom(factor, cx, cy) {
      const ns = Math.min(3, Math.max(0.45, this.scale * factor))
      const k = ns / this.scale
      this.tx = cx - (cx - this.tx) * k
      this.ty = cy - (cy - this.ty) * k
      this.scale = ns
    },
    /* ---------- 手势 ---------- */
    pointOf(t) {
      return {
        x: t.clientX != null ? t.clientX : t.pageX,
        y: t.clientY != null ? t.clientY : t.pageY
      }
    },
    onTouchStart(e) {
      if (!this._rect) this.refreshRect()
      const touches = e.touches || []
      this._touches = {}
      touches.forEach((t, i) => {
        this._touches[i] = this.pointOf(t)
      })
      if (touches.length === 1) {
        const p = this.pointOf(touches[0])
        this._start = p
        this._startTx = this.tx
        this._startTy = this.ty
        this._moved = 0
      } else if (touches.length === 2) {
        const a = this.pointOf(touches[0])
        const b = this.pointOf(touches[1])
        this._pinchDist = Math.hypot(a.x - b.x, a.y - b.y)
        this._pinchScale = this.scale
        this._moved = 999
      }
    },
    onTouchMove(e) {
      const touches = e.touches || []
      if (!touches.length) return
      if (touches.length === 1 && this._start) {
        const p = this.pointOf(touches[0])
        const dx = p.x - this._start.x
        const dy = p.y - this._start.y
        this._moved = Math.max(this._moved, Math.abs(dx) + Math.abs(dy))
        this.tx = this._startTx + dx
        this.ty = this._startTy + dy
      } else if (touches.length === 2 && this._pinchDist > 0) {
        const a = this.pointOf(touches[0])
        const b = this.pointOf(touches[1])
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        const rect = this._rect || { left: 0, top: 0 }
        const mx = (a.x + b.x) / 2 - rect.left
        const my = (a.y + b.y) / 2 - rect.top
        const target = this._pinchScale * (d / this._pinchDist)
        this.applyZoom(target / this.scale, mx, my)
        this._moved = 999
      }
    },
    onTouchEnd(e) {
      if (this._moved < 8 && this._start) {
        const rect = this._rect
        if (rect) {
          const p = this._start
          const sx = p.x - rect.left
          const sy = p.y - rect.top
          const gx = (sx - this.tx) / this.scale
          const gy = (sy - this.ty) / this.scale
          const hit = hitTest(gx, gy, this.scene)
          this.pick(hit)
        }
      }
      this._start = null
      this._moved = 0
    },
    pick(hit) {
      if (!hit) {
        this.selected = null
        return
      }
      const cur = this.selected
      if (cur && cur.kind === hit.kind && (cur.id === hit.id || cur.name === hit.name)) {
        this.selected = null
      } else {
        this.selected = hit
      }
    },
    selectNode(name) {
      this.selected = { kind: 'node', name }
    },
    openPersonRecords() {
      const name = this.selected ? this.selected.name : ''
      try {
        uni.setStorageSync('ls_person_focus', name)
      } catch (e) {}
      uni.switchTab({ url: '/pages/persons/index' })
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: calc(86px + env(safe-area-inset-bottom)); }
.wrap { padding: 4px 16px 20px; }
.graph-count { font-size: 11px; color: var(--ink-faint); white-space: nowrap; }

.filter-scroll { width: 100%; white-space: nowrap; }
.graph-filters { display: inline-flex; gap: 8px; padding: 0 16px 12px; }
.chip {
  display: inline-block; padding: 6px 13px; border-radius: 100px;
  font-size: 12px; background: var(--card); border: 1px solid var(--line);
  color: var(--ink-soft);
}
.chip.active { background: var(--red); color: #fff; border-color: var(--red); }
.chip.toggle::before {
  content: ""; display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  background: var(--line); margin-right: 5px; vertical-align: middle;
}
.chip.toggle.active { background: var(--bg-soft); color: var(--ink); border-color: var(--line); }
.chip.toggle.active::before { background: var(--red); }

.graph-stage {
  position: relative; width: 100%; height: 420px; overflow: hidden;
  border-top: 1px solid var(--line);
  background: radial-gradient(circle at 50% 50%, rgba(200, 64, 43, 0.05) 0%, rgba(200, 64, 43, 0.02) 38%, transparent 70%), #fff;
}
.svg-host { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.graph-empty {
  position: absolute; left: 0; right: 0; top: 50%;
  transform: translateY(-50%); text-align: center; padding: 0 24px;
}
.ge-title { display: block; color: var(--ink-soft); font-size: 14px; font-weight: 600; }
.ge-desc { display: block; color: var(--ink-faint); font-size: 12px; margin-top: 6px; line-height: 1.6; }

.graph-tools { position: absolute; right: 10px; bottom: 10px; z-index: 3; display: flex; flex-direction: column; gap: 6px; }
.graph-tool {
  width: 34px; height: 34px; border-radius: 10px;
  background: rgba(255, 255, 255, 0.94); border: 1px solid var(--line);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 2px 10px rgba(44, 36, 32, 0.06);
}
.graph-tool:active { transform: scale(0.94); }
.tool-glyph { font-size: 18px; color: var(--ink-soft); line-height: 1; }
.tool-glyph.small { font-size: 15px; }

.graph-legend {
  display: flex; flex-wrap: wrap; gap: 8px 14px; padding: 12px 16px 10px;
  border-top: 1px solid var(--line); font-size: 11px; color: var(--ink-soft);
}
.lg-item { display: inline-flex; align-items: center; gap: 6px; }
.lg-line { width: 18px; height: 0; border-top: 3px solid #A2958A; border-radius: 2px; }
.lg-line.dash { border-top-style: dashed; border-top-width: 2px; }
.lg-dot { width: 10px; height: 10px; border-radius: 50%; background: #A2958A; }
.graph-hint { padding: 0 16px 12px; font-size: 11px; color: var(--ink-faint); line-height: 1.6; }

.gs-title { font-size: 15px; font-weight: 600; }
.x { font-size: 20px; line-height: 1; color: var(--ink-soft); }
.graph-sheet-body { max-height: 46vh; overflow-y: auto; padding: 12px 16px calc(18px + env(safe-area-inset-bottom)); }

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
.gd-type { width: calc(50% - 4px); border-radius: 12px; padding: 10px 12px; background: #F3EEE6; border-left: 3px solid var(--line); }
.gd-type .t { font-size: 11px; color: var(--ink-soft); }
.gd-type .v { font-size: 15px; font-weight: 700; margin-top: 3px; }
.gd-type .s { font-size: 10.5px; color: var(--ink-faint); margin-top: 1px; }
.gd-net {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 11px 12px; border-radius: 12px; background: #F3EEE6; font-size: 13px; margin-bottom: 12px;
}
.gd-net .v { font-weight: 700; font-size: 15px; }
.gd-net.warn-box { background: #F5E6E2; color: #A33220; }
.gd-section-title { font-size: 13px; color: var(--ink-soft); font-weight: 600; margin: 4px 0 8px; }
.gd-tip { color: var(--ink-faint); font-size: 13px; line-height: 1.7; padding: 6px 2px; }
.mt10 { margin-top: 10px; }
.mt14 { margin-top: 14px; }
.stat-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-bottom: 1px dashed var(--line); font-size: 14px; }
.stat-row:last-child { border-bottom: none; }
.stat-row .k { color: var(--ink-soft); }
.stat-row .v { font-weight: 600; }
</style>
