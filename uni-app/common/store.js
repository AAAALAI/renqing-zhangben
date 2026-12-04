/* 数据层：uni.storage 持久化 + 响应式记录表 */
import { reactive } from 'vue'
import { sortRecords } from './utils.js'

const KEY = 'ls_records_v1'
const SEQ = 'ls_seq_v1'

export const store = reactive({
  records: [],
  ready: false,
  lastBackupAt: 0
})

function persist() {
  try {
    uni.setStorageSync(KEY, JSON.stringify(store.records))
  } catch (e) {
    console.error('[store] 写入失败', e)
  }
}

export function loadRecords() {
  try {
    const raw = uni.getStorageSync(KEY)
    const list = raw ? JSON.parse(raw) : []
    store.records = Array.isArray(list) ? sortRecords(list) : []
    store.lastBackupAt = Number(uni.getStorageSync('ls_lastBackup') || 0)
  } catch (e) {
    console.error('[store] 读取失败', e)
    store.records = []
  }
  store.ready = true
  return store.records
}

function nextId() {
  const max = store.records.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0)
  const seq = Math.max(Number(uni.getStorageSync(SEQ) || 0), max) + 1
  try { uni.setStorageSync(SEQ, seq) } catch (e) {}
  return seq
}

export function addRecord(record) {
  const r = { ...record, id: nextId(), createdAt: Date.now() }
  store.records = sortRecords([r, ...store.records])
  persist()
  return r
}

export function updateRecord(record) {
  store.records = sortRecords(
    store.records.map((x) => (x.id === record.id ? { ...record } : x))
  )
  persist()
}

export function removeRecord(id) {
  store.records = store.records.filter((x) => x.id !== id)
  persist()
}

/* 覆盖导入：重新分配连续 id */
export function replaceAll(list) {
  store.records = sortRecords(
    list.map((r, i) => ({ ...r, id: i + 1 }))
  )
  try { uni.setStorageSync(SEQ, store.records.length) } catch (e) {}
  persist()
}

/* 追加导入：接在现有 id 之后 */
export function appendAll(list) {
  const base = store.records.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0)
  const added = list.map((r, i) => ({ ...r, id: base + i + 1 }))
  store.records = sortRecords(store.records.concat(added))
  try { uni.setStorageSync(SEQ, base + added.length) } catch (e) {}
  persist()
}

export function clearAll() {
  store.records = []
  try { uni.setStorageSync(SEQ, 0) } catch (e) {}
  persist()
}

export function recordById(id) {
  const n = Number(id)
  return store.records.find((r) => Number(r.id) === n) || null
}

export function markBackupDone() {
  store.lastBackupAt = Date.now()
  try { uni.setStorageSync('ls_lastBackup', store.lastBackupAt) } catch (e) {}
}
