/* 通用工具：类型定义、金额格式化、日期与欠款计算 */

export const TYPE_META = {
  giveGift: { label: '随礼送出', tag: 'give', direction: 'out' },
  receiveGift: { label: '随礼收到', tag: 'receive', direction: 'in' },
  lend: { label: '我借出', tag: 'lend', direction: 'out' },
  borrow: { label: '我借入', tag: 'borrow', direction: 'in' }
}

export const TYPE_OPTIONS = [
  { key: 'giveGift', name: '随礼送出', desc: '我给别人随礼' },
  { key: 'receiveGift', name: '随礼收到', desc: '别人给我随礼' },
  { key: 'lend', name: '我借出', desc: '别人欠我钱' },
  { key: 'borrow', name: '我借入', desc: '我欠别人钱' }
]

export const EVENT_OPTIONS = ['无', '婚礼', '满月/百天', '寿宴', '乔迁', '升学', '生日', '丧礼', '其他']

export function fmtMoney(n) {
  const num = Number(n) || 0
  const neg = num < 0
  const s = Math.abs(num).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
  return (neg ? '−¥' : '¥') + s
}

export function fmtShort(n) {
  const v = Number(n) || 0
  if (v >= 10000) return '¥' + (v / 10000).toFixed(v >= 100000 ? 0 : 1) + '万'
  return '¥' + Math.round(v)
}

export function fmtSigned(n) {
  const v = Number(n) || 0
  return (v >= 0 ? '+' : '−') + fmtMoney(Math.abs(v))
}

export function todayStr() {
  const d = new Date()
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
}

export function pad2(n) {
  return String(n).padStart(2, '0')
}

export function monthKey() {
  const d = new Date()
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1)
}

export function genId() {
  return 'r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)
}

export function isDebt(record) {
  return record.type === 'lend' || record.type === 'borrow'
}

export function getPaid(record) {
  return (record.repayRecords || []).reduce((s, r) => s + (Number(r.repayAmount) || 0), 0)
}

export function getRemain(record) {
  if (!isDebt(record)) return 0
  return Math.max(0, (Number(record.amount) || 0) - getPaid(record))
}

export function isSettled(record) {
  if (!isDebt(record)) return false
  return getRemain(record) <= 0
}

export function isOverdue(record) {
  if (!isDebt(record)) return false
  const r = getRemain(record)
  return r > 0 && !!record.expectRepayDate && record.expectRepayDate < todayStr()
}

export function overdueDays(record) {
  if (!record.expectRepayDate) return 0
  const a = new Date(todayStr()).getTime()
  const b = new Date(record.expectRepayDate).getTime()
  return Math.max(0, Math.floor((a - b) / 86400000))
}

export function shortName(name) {
  const s = String(name || '')
  return s.length > 4 ? s.slice(0, 4) + '…' : s
}

export function nameInitial(name) {
  const s = String(name || '').trim()
  return s ? s.slice(0, 1) : '?'
}

/* 时间远近 → 连线透明度（越久越淡） */
export function recencyOpacity(lastDate) {
  if (!lastDate) return 0.55
  const days = (Date.now() - new Date(lastDate).getTime()) / 86400000
  if (days <= 30) return 1
  if (days <= 365) return 1 - ((days - 30) / 335) * 0.35
  return Math.max(0.4, 0.65 - ((days - 365) / 365) * 0.25)
}

/* 金额 → 连线粗细 */
export function edgeWidth(amount, maxAmount) {
  const ratio = maxAmount > 0 ? Math.min(1, Math.max(0, amount / maxAmount)) : 0
  return 1.6 + 6.4 * Math.pow(ratio, 0.55)
}

export function sortRecords(list) {
  return list.slice().sort((a, b) => {
    if (a.date !== b.date) return String(b.date || '').localeCompare(String(a.date || ''))
    return (b.id || 0) - (a.id || 0)
  })
}
