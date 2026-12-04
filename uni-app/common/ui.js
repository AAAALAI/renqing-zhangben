/* 全局 UI 状态：弹层、确认框、Toast */
import { reactive } from 'vue'

export const ui = reactive({
  // 记录表单
  formVisible: false,
  formEditId: null,
  // 记录详情
  detailVisible: false,
  detailId: null,
  // 还款
  repayVisible: false,
  repayId: null,
  // 确认框
  confirmVisible: false,
  confirmTitle: '',
  confirmMsg: '',
  confirmOkText: '确认',
  confirmCancelText: '取消',
  confirmDanger: true,
  // Toast
  toastVisible: false,
  toastMsg: ''
})

let toastTimer = null
let confirmOk = null
let confirmCancel = null

export function toast(msg, duration = 2000) {
  ui.toastMsg = msg
  ui.toastVisible = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    ui.toastVisible = false
  }, duration)
}

export function confirmBox(opts) {
  ui.confirmTitle = opts.title || '确认操作'
  ui.confirmMsg = opts.msg || ''
  ui.confirmOkText = opts.okText || '确认'
  ui.confirmCancelText = opts.cancelText || '取消'
  ui.confirmDanger = opts.danger !== false
  confirmOk = opts.onOk || null
  confirmCancel = opts.onCancel || null
  ui.confirmVisible = true
}

export function resolveConfirm(ok) {
  ui.confirmVisible = false
  const fn = ok ? confirmOk : confirmCancel
  confirmOk = null
  confirmCancel = null
  if (typeof fn === 'function') fn()
}

export function openForm(id) {
  closeAllSheets()
  ui.formEditId = id || null
  ui.formVisible = true
}

export function openDetail(id) {
  ui.detailId = id
  ui.detailVisible = true
}

export function openRepay(id) {
  ui.repayId = id
  ui.repayVisible = true
}

export function closeAllSheets() {
  ui.formVisible = false
  ui.detailVisible = false
  ui.repayVisible = false
}
