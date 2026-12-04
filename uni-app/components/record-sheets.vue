<template>
  <!-- ===== 记录表单 ===== -->
  <view v-if="ui.formVisible">
    <view class="mask" @tap="closeForm"></view>
    <view class="drawer">
      <view class="drawer-handle"></view>
      <view class="drawer-header">
        <text class="drawer-h2">{{ formEditId ? '编辑记录' : '新增记录' }}</text>
        <view class="drawer-close" @tap="closeForm"><text class="x">×</text></view>
      </view>

      <view class="drawer-body">
        <view class="form-group">
          <text class="form-label">记录类型</text>
          <view class="type-selector">
            <view
              v-for="opt in typeOptions"
              :key="opt.key"
              class="type-option"
              :class="{ active: form.type === opt.key }"
              @tap="pickType(opt.key)"
            >
              <view class="t-name">{{ opt.name }}</view>
              <view class="t-desc">{{ opt.desc }}</view>
            </view>
          </view>
          <view v-if="typeLocked" class="form-sub">借款记录的类型不可修改</view>
        </view>

        <view class="form-group">
          <text class="form-label">对方姓名</text>
          <input class="form-input" v-model="form.name" type="text" placeholder="请输入姓名" placeholder-class="ph" />
        </view>

        <view class="form-group">
          <text class="form-label">金额（元）</text>
          <view class="amount-input-wrap" :class="{ disabled: amountLocked }">
            <text class="prefix">¥</text>
            <input
              class="am-input"
              v-model="form.amount"
              type="digit"
              :disabled="amountLocked"
              placeholder="0.00"
              placeholder-class="ph"
            />
          </view>
          <view v-if="amountLocked" class="form-sub">借款本金不可修改，请通过「登记还款」核销</view>
        </view>

        <view class="form-row">
          <view class="form-group">
            <text class="form-label">日期</text>
            <picker mode="date" :value="form.date" @change="onDateChange">
              <view class="form-input">
                <text :class="{ 'form-placeholder': !form.date }">{{ form.date || '请选择日期' }}</text>
              </view>
            </picker>
          </view>
          <view v-if="!isDebtForm" class="form-group">
            <text class="form-label">事由标签</text>
            <picker mode="selector" :range="eventOptions" :value="eventIndex" @change="onEventChange">
              <view class="form-input">
                <text :class="{ 'form-placeholder': !form.eventTag }">{{ form.eventTag || '无' }}</text>
              </view>
            </picker>
          </view>
        </view>

        <view v-if="isDebtForm" class="form-group">
          <text class="form-label">约定还款日期（可选）</text>
          <picker mode="date" :value="form.expectRepayDate" @change="onExpectChange">
            <view class="form-input">
              <text :class="{ 'form-placeholder': !form.expectRepayDate }">
                {{ form.expectRepayDate || '未约定' }}
              </text>
            </view>
          </picker>
        </view>

        <view class="form-group">
          <text class="form-label">备注</text>
          <textarea
            class="form-textarea"
            v-model="form.remark"
            placeholder="补充说明，如：结婚随礼、临时周转等"
            placeholder-class="ph"
          />
        </view>
      </view>

      <view class="drawer-footer">
        <view class="btn btn-primary" @tap="submitForm">{{ formEditId ? '保存修改' : '保存记录' }}</view>
      </view>
    </view>
  </view>

  <!-- ===== 记录详情 ===== -->
  <view v-if="ui.detailVisible && detail">
    <view class="mask" @tap="closeDetail"></view>
    <view class="drawer">
      <view class="drawer-handle"></view>
      <view class="drawer-header">
        <text class="drawer-h2">记录详情</text>
        <view class="drawer-close" @tap="closeDetail"><text class="x">×</text></view>
      </view>

      <view class="drawer-body">
        <view class="detail-section">
          <view class="detail-row">
            <text class="k">类型</text>
            <view class="v">
              <text class="tag" :class="detailMeta.settled ? 'settled' : detailMeta.meta.tag">
                {{ detailMeta.settled ? '已结清' : detailMeta.meta.label }}
              </text>
            </view>
          </view>
          <view class="detail-row">
            <text class="k">对方姓名</text>
            <text class="v">{{ detail.name }}</text>
          </view>
          <view class="detail-row">
            <text class="k">金额</text>
            <text class="v big" :style="{ color: detailMeta.meta.direction === 'out' ? '#C8402B' : '#2E7D4F' }">
              {{ detailMeta.meta.direction === 'out' ? '-' : '+' }}{{ money(detail.amount) }}
            </text>
          </view>
          <view class="detail-row">
            <text class="k">日期</text>
            <text class="v">{{ detail.date }}</text>
          </view>
          <view v-if="detail.eventTag" class="detail-row">
            <text class="k">事由</text>
            <text class="v">{{ detail.eventTag }}</text>
          </view>
          <view v-if="detailMeta.isDebt && detail.expectRepayDate" class="detail-row">
            <text class="k">约定还款日</text>
            <text class="v">{{ detail.expectRepayDate }}</text>
          </view>
          <view v-if="detail.remark" class="detail-row">
            <text class="k">备注</text>
            <text class="v">{{ detail.remark }}</text>
          </view>
        </view>

        <view v-if="detailMeta.isDebt" class="detail-section">
          <view class="detail-h3">还款情况</view>
          <view class="card soft">
            <view class="stat-row">
              <text class="k">原始借款</text>
              <text class="v">{{ money(detail.amount) }}</text>
            </view>
            <view class="stat-row">
              <text class="k">已还金额</text>
              <text class="v green">{{ money(detailMeta.paid) }}</text>
            </view>
            <view class="stat-row">
              <text class="k">剩余欠款</text>
              <text class="v" :style="{ color: detailMeta.remain > 0 ? '#C8402B' : '#2E7D4F', fontWeight: 700 }">
                {{ money(detailMeta.remain) }}
              </text>
            </view>
            <view class="rc-progress">
              <view class="rc-progress-fill" :style="{ width: detailMeta.pct + '%' }"></view>
            </view>
          </view>

          <view v-if="(detail.repayRecords || []).length" class="detail-h3">
            还款记录（{{ detail.repayRecords.length }} 笔）
          </view>
          <view v-for="rp in detail.repayRecords || []" :key="rp.repayId" class="repay-item">
            <view class="ri-top">
              <text>{{ rp.repayDate }}</text>
              <text class="ri-amount">+{{ money(rp.repayAmount) }}</text>
            </view>
            <text v-if="rp.repayRemark" class="ri-note">{{ rp.repayRemark }}</text>
          </view>
          <view v-if="!(detail.repayRecords || []).length" class="detail-none">暂无还款记录</view>
        </view>
      </view>

      <view class="drawer-footer">
        <view class="btn-group">
          <view class="btn btn-ghost" @tap="editCurrent">编辑</view>
          <view v-if="detailMeta.isDebt && !detailMeta.settled" class="btn btn-primary" @tap="repayCurrent">
            登记还款
          </view>
        </view>
        <view class="btn btn-danger btn-block mt10" @tap="deleteCurrent">删除此记录</view>
      </view>
    </view>
  </view>

  <!-- ===== 还款 ===== -->
  <view v-if="ui.repayVisible && repayTarget">
    <view class="mask" @tap="ui.repayVisible = false"></view>
    <view class="drawer">
      <view class="drawer-handle"></view>
      <view class="drawer-header">
        <text class="drawer-h2">登记还款</text>
        <view class="drawer-close" @tap="ui.repayVisible = false"><text class="x">×</text></view>
      </view>

      <view class="drawer-body">
        <view class="card soft">
          <view class="stat-row">
            <text class="k">原始借款</text>
            <text class="v">{{ money(repayTarget.amount) }}</text>
          </view>
          <view class="stat-row">
            <text class="k">已还金额</text>
            <text class="v green">{{ money(repayInfo.paid) }}</text>
          </view>
          <view class="stat-row">
            <text class="k">剩余欠款</text>
            <text class="v red">{{ money(repayInfo.remain) }}</text>
          </view>
        </view>

        <view class="form-group mt16">
          <text class="form-label">本次还款金额（元）</text>
          <view class="amount-input-wrap">
            <text class="prefix">¥</text>
            <input class="am-input" v-model="repay.amount" type="digit" placeholder="0.00" placeholder-class="ph" />
          </view>
        </view>

        <view class="form-group">
          <text class="form-label">还款日期</text>
          <picker mode="date" :value="repay.date" @change="onRepayDate">
            <view class="form-input"><text>{{ repay.date }}</text></view>
          </picker>
        </view>

        <view class="form-group">
          <text class="form-label">备注（可选）</text>
          <input class="form-input" v-model="repay.remark" type="text" placeholder="如：微信转账、现金等" placeholder-class="ph" />
        </view>
      </view>

      <view class="drawer-footer">
        <view class="btn btn-primary" @tap="submitRepay">确认还款</view>
      </view>
    </view>
  </view>

  <!-- ===== 确认框 ===== -->
  <view v-if="ui.confirmVisible">
    <view class="mask" @tap="resolveConfirm(false)"></view>
    <view class="confirm-box">
      <h3>{{ ui.confirmTitle }}</h3>
      <p>{{ ui.confirmMsg }}</p>
      <view class="btn-group">
        <view class="btn btn-ghost" @tap="resolveConfirm(false)">{{ ui.confirmCancelText }}</view>
        <view class="btn" :class="ui.confirmDanger ? 'btn-danger' : 'btn-primary'" @tap="resolveConfirm(true)">
          {{ ui.confirmOkText }}
        </view>
      </view>
    </view>
  </view>

  <!-- ===== Toast ===== -->
  <view v-if="ui.toastVisible" class="toast">{{ ui.toastMsg }}</view>
</template>

<script>
import {
  TYPE_OPTIONS,
  EVENT_OPTIONS,
  TYPE_META,
  fmtMoney,
  todayStr,
  genId,
  getRemain,
  getPaid,
  isDebt as isDebtType,
  isSettled
} from '../common/utils.js'
import {
  store,
  addRecord,
  updateRecord,
  removeRecord,
  recordById
} from '../common/store.js'
import { ui, toast, resolveConfirm, confirmBox } from '../common/ui.js'

export default {
  name: 'RecordSheets',
  data() {
    return {
      typeOptions: TYPE_OPTIONS,
      eventOptions: EVENT_OPTIONS,
      form: {
        type: 'giveGift',
        name: '',
        amount: '',
        date: '',
        eventTag: '',
        expectRepayDate: '',
        remark: ''
      },
      repay: { amount: '', date: '', remark: '' }
    }
  },
  computed: {
    ui() {
      return ui
    },
    formEditId() {
      return ui.formEditId
    },
    editingRecord() {
      return this.formEditId ? recordById(this.formEditId) : null
    },
    isDebtForm() {
      return this.form.type === 'lend' || this.form.type === 'borrow'
    },
    typeLocked() {
      return !!(this.editingRecord && isDebtType(this.editingRecord))
    },
    amountLocked() {
      return this.typeLocked
    },
    eventIndex() {
      const i = this.eventOptions.indexOf(this.form.eventTag)
      return i < 0 ? 0 : i
    },
    detail() {
      return ui.detailVisible ? recordById(ui.detailId) : null
    },
    detailMeta() {
      const r = this.detail
      if (!r) return null
      const meta = TYPE_META[r.type] || TYPE_META.giveGift
      const debt = isDebtType(r)
      const remain = debt ? getRemain(r) : 0
      const paid = debt ? getPaid(r) : 0
      const amt = Number(r.amount) || 0
      return {
        meta,
        isDebt: debt,
        settled: debt && isSettled(r),
        remain,
        paid,
        pct: amt > 0 ? Math.min(100, Math.max(0, (paid / amt) * 100)).toFixed(1) : 0
      }
    },
    repayTarget() {
      return ui.repayVisible ? recordById(ui.repayId) : null
    },
    repayInfo() {
      const r = this.repayTarget
      if (!r) return { paid: 0, remain: 0 }
      return { paid: getPaid(r), remain: getRemain(r) }
    }
  },
  watch: {
    'ui.formVisible'(v) {
      if (v) this.initForm()
    },
    'ui.repayVisible'(v) {
      if (v) this.initRepay()
    }
  },
  methods: {
    money(n) {
      return fmtMoney(n)
    },
    /* ---------- 表单 ---------- */
    initForm() {
      const r = this.formEditId ? recordById(this.formEditId) : null
      if (r) {
        this.form = {
          type: r.type,
          name: r.name || '',
          amount: r.amount === 0 || r.amount ? String(r.amount) : '',
          date: r.date || todayStr(),
          eventTag: r.eventTag || '',
          expectRepayDate: r.expectRepayDate || '',
          remark: r.remark || ''
        }
      } else {
        this.form = {
          type: 'giveGift',
          name: '',
          amount: '',
          date: todayStr(),
          eventTag: '',
          expectRepayDate: '',
          remark: ''
        }
      }
    },
    pickType(key) {
      if (this.typeLocked) {
        toast('借款记录类型不可修改')
        return
      }
      this.form.type = key
    },
    onDateChange(e) {
      this.form.date = e.detail.value
    },
    onExpectChange(e) {
      this.form.expectRepayDate = e.detail.value
    },
    onEventChange(e) {
      const v = this.eventOptions[Number(e.detail.value)]
      this.form.eventTag = v === '无' ? '' : v
    },
    closeForm() {
      ui.formVisible = false
    },
    submitForm() {
      const name = (this.form.name || '').trim()
      const amount = parseFloat(this.form.amount)
      const date = this.form.date

      if (!name) return toast('请输入对方姓名')
      if (isNaN(amount) || amount <= 0) return toast('请输入有效金额')
      if (!date) return toast('请选择日期')

      const debt = this.isDebtForm
      const editing = this.editingRecord

      if (editing) {
        const next = { ...editing, name, date, remark: (this.form.remark || '').trim() }
        if (isDebtType(editing)) {
          next.expectRepayDate = this.form.expectRepayDate || ''
        } else {
          next.amount = amount
          next.type = this.form.type
          next.eventTag = this.form.eventTag || ''
        }
        updateRecord(next)
        toast('修改成功')
      } else {
        const record = {
          name,
          type: this.form.type,
          amount,
          date,
          remark: (this.form.remark || '').trim()
        }
        if (debt) {
          record.repayRecords = []
          record.expectRepayDate = this.form.expectRepayDate || ''
        } else {
          record.eventTag = this.form.eventTag || ''
        }
        addRecord(record)
        toast('添加成功')
      }
      ui.formVisible = false
    },
    /* ---------- 详情 ---------- */
    closeDetail() {
      ui.detailVisible = false
    },
    editCurrent() {
      const id = ui.detailId
      ui.detailVisible = false
      setTimeout(() => {
        ui.formEditId = id
        ui.formVisible = true
      }, 60)
    },
    repayCurrent() {
      const id = ui.detailId
      ui.detailVisible = false
      setTimeout(() => {
        ui.repayId = id
        ui.repayVisible = true
      }, 60)
    },
    deleteCurrent() {
      const id = ui.detailId
      const rec = this.detail
      if (!rec) return
      const name = rec.name
      ui.detailVisible = false
      setTimeout(() => {
        confirmBox({
          title: '删除记录',
          msg: '确定要删除「' + name + '」的这条记录吗？删除后不可恢复。',
          okText: '删除',
          onOk() {
            removeRecord(id)
            toast('已删除')
          }
        })
      }, 60)
    },
    /* ---------- 还款 ---------- */
    initRepay() {
      this.repay = { amount: '', date: todayStr(), remark: '' }
    },
    onRepayDate(e) {
      this.repay.date = e.detail.value
    },
    submitRepay() {
      const r = this.repayTarget
      if (!r) return
      const amount = parseFloat(this.repay.amount)
      const date = this.repay.date
      if (isNaN(amount) || amount <= 0) return toast('请输入有效还款金额')
      if (!date) return toast('请选择还款日期')

      const remain = getRemain(r)
      if (amount > remain + 0.001) {
        return toast('还款金额不能超过剩余欠款 ' + fmtMoney(remain))
      }

      const repayRecords = (r.repayRecords || []).concat({
        repayId: genId(),
        repayDate: date,
        repayAmount: amount,
        repayRemark: (this.repay.remark || '').trim()
      })
      updateRecord({ ...r, repayRecords })
      ui.repayVisible = false
      toast('还款登记成功')
    },
    resolveConfirm
  }
}
</script>

<style scoped>
.drawer-h2 { font-size: 18px; font-weight: 600; }
.x { font-size: 20px; line-height: 1; color: var(--ink-soft); }
.drawer-body { flex: 1; overflow-y: auto; padding: 18px 20px; max-height: 62vh; }

.form-group { margin-bottom: 16px; }
.form-label { display: block; font-size: 13px; color: var(--ink-soft); margin-bottom: 7px; font-weight: 500; }
.form-input {
  width: 100%; height: 46px; padding: 0 14px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); font-size: 15px; color: var(--ink);
  display: flex; align-items: center;
}
.form-textarea {
  width: 100%; height: 78px; padding: 12px 14px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); font-size: 15px; color: var(--ink);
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

.amount-input-wrap {
  display: flex; align-items: center;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); overflow: hidden;
}
.amount-input-wrap.disabled { opacity: 0.5; }
.amount-input-wrap .prefix { padding: 0 4px 0 14px; font-size: 20px; font-weight: 700; color: var(--red); }
.am-input { flex: 1; height: 48px; padding: 0 14px 0 6px; font-size: 20px; font-weight: 600; color: var(--ink); }

.detail-section { margin-bottom: 18px; }
.detail-section .detail-h3 { font-size: 13px; color: var(--ink-soft); font-weight: 600; margin-bottom: 8px; }
.detail-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 11px 0; border-bottom: 1px solid var(--line); font-size: 14px;
}
.detail-row:last-child { border-bottom: none; }
.detail-row .k { color: var(--ink-soft); }
.detail-row .v { font-weight: 500; text-align: right; max-width: 62%; }
.detail-row .v.big { font-size: 18px; font-weight: 700; }
.detail-none { text-align: center; color: var(--ink-faint); font-size: 13px; padding: 12px; }

.card.soft { background: var(--bg-soft); box-shadow: none; margin-bottom: 10px; }
.btn-group { display: flex; gap: 10px; }
.btn-group .btn { flex: 1; }
.mt10 { margin-top: 10px; }
.mt16 { margin-top: 16px; }
.green { color: var(--green); }
.red { color: var(--red); }

.repay-item { background: var(--bg-soft); border-radius: var(--radius-sm); padding: 11px 12px; margin-bottom: 8px; font-size: 13px; }
.repay-item .ri-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
.repay-item .ri-amount { font-weight: 600; color: var(--green); }
.repay-item .ri-note { color: var(--ink-faint); font-size: 12px; }

.rc-progress { height: 6px; border-radius: 100px; background: #E8E0D5; margin-top: 12px; overflow: hidden; }
.rc-progress-fill { height: 100%; border-radius: 100px; background: linear-gradient(90deg, #3E9560, #2E7D4F); }

.tag { display: inline-block; padding: 2px 9px; border-radius: 100px; font-size: 11px; font-weight: 500; line-height: 1.6; }
.tag.give { background: var(--red-soft); color: var(--red-deep); }
.tag.receive { background: var(--green-soft); color: var(--green); }
.tag.lend { background: var(--blue-soft); color: var(--blue); }
.tag.borrow { background: var(--amber-soft); color: var(--amber); }
.tag.settled { background: var(--bg-soft); color: var(--ink-faint); }
.ph { color: #A2958A; }
</style>
