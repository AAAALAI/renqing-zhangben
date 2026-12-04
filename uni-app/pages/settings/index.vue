<template>
  <view class="page">
    <top-bar title="设置" sub="备份与数据管理" :show-add="false" />

    <view class="wrap">
      <view class="card">
        <view class="card-title">数据备份与恢复</view>

        <view class="setting-item" @tap="exportJson">
          <view class="si-left">
            <view class="si-icon"><text class="si-glyph">↧</text></view>
            <view class="si-text">
              <view class="t">导出 JSON 备份</view>
              <view class="d">完整数据，可用于恢复</view>
            </view>
          </view>
          <view class="si-arrow">›</view>
        </view>

        <view class="setting-item" @tap="exportCsv">
          <view class="si-left">
            <view class="si-icon"><text class="si-glyph">▤</text></view>
            <view class="si-text">
              <view class="t">导出 CSV 表格</view>
              <view class="d">可用 Excel / WPS 打开</view>
            </view>
          </view>
          <view class="si-arrow">›</view>
        </view>

        <view class="setting-item" @tap="importVisible = true">
          <view class="si-left">
            <view class="si-icon"><text class="si-glyph">↥</text></view>
            <view class="si-text">
              <view class="t">导入 JSON 恢复</view>
              <view class="d">粘贴备份内容即可恢复</view>
            </view>
          </view>
          <view class="si-arrow">›</view>
        </view>
      </view>

      <view class="card">
        <view class="card-title">关于</view>
        <view class="stat-row">
          <text class="k">存储方式</text>
          <text class="v small">本机存储（uni.storage）</text>
        </view>
        <view class="stat-row">
          <text class="k">数据安全</text>
          <text class="v small">仅存本机，不上传网络</text>
        </view>
        <view class="stat-row">
          <text class="k">记录数量</text>
          <text class="v small">{{ records.length }} 条</text>
        </view>
        <view class="stat-row">
          <text class="k">版本</text>
          <text class="v small">v1.0.0</text>
        </view>
      </view>

      <view class="card danger-card">
        <view class="setting-item bare" @tap="clearAllData">
          <view class="si-left">
            <view class="si-icon danger"><text class="si-glyph red">⌫</text></view>
            <view class="si-text">
              <view class="t red">清空全部数据</view>
              <view class="d">不可恢复，请先导出备份</view>
            </view>
          </view>
          <view class="si-arrow red">›</view>
        </view>
      </view>
    </view>

    <!-- 导入抽屉 -->
    <view v-if="importVisible">
      <view class="mask" @tap="importVisible = false"></view>
      <view class="drawer">
        <view class="drawer-handle"></view>
        <view class="drawer-header">
          <text class="dh">导入 JSON 备份</text>
          <view class="drawer-close" @tap="importVisible = false"><text class="x">×</text></view>
        </view>
        <view class="drawer-body">
          <view class="form-label">备份内容</view>
          <textarea
            class="import-area"
            v-model="importText"
            placeholder="把导出的 JSON 文本粘贴到这里"
            placeholder-class="ph"
          />
          <view class="btn btn-ghost btn-sm mt10" @tap="pasteClipboard">从剪贴板粘贴</view>
          <view class="form-sub mt10">导入时可选择「覆盖」或「追加」：覆盖会清空现有记录，追加保留现有记录。</view>
        </view>
        <view class="drawer-footer">
          <view class="btn btn-primary" @tap="doImport">开始导入</view>
        </view>
      </view>
    </view>

    <record-sheets />
  </view>
</template>

<script>
import { store, replaceAll, appendAll, clearAll, markBackupDone } from '../../common/store.js'
import { toast, confirmBox } from '../../common/ui.js'
import { todayStr, getRemain, getPaid, TYPE_META, isDebt } from '../../common/utils.js'

import TopBar from '../../components/top-bar.vue'
import RecordSheets from '../../components/record-sheets.vue'
export default {
  components: { TopBar, RecordSheets },
  data() {
    return { importVisible: false, importText: '' }
  },
  computed: {
    records() {
      return store.records
    }
  },
  methods: {
    /* ---------- 导出 ---------- */
    exportJson() {
      if (!this.records.length) return toast('还没有记录可导出')
      const text = JSON.stringify(
        { version: 1, exportedAt: new Date().toISOString(), records: this.records },
        null,
        2
      )
      this.saveFile('礼尚往来备份_' + todayStr() + '.json', text, 'json')
    },
    exportCsv() {
      if (!this.records.length) return toast('还没有记录可导出')
      const headers = ['ID', '日期', '姓名', '类型', '金额', '事由标签', '约定还款日', '备注', '已还金额', '剩余欠款', '还款记录']
      const rows = this.records.map((r) => {
        const debt = isDebt(r)
        const remain = debt ? getRemain(r) : ''
        const paid = debt ? getPaid(r) : ''
        const repayStr = debt
          ? (r.repayRecords || [])
              .map((rp) => rp.repayDate + ':' + rp.repayAmount + (rp.repayRemark ? '(' + rp.repayRemark + ')' : ''))
              .join('; ')
          : ''
        return [
          r.id,
          r.date,
          r.name,
          (TYPE_META[r.type] || {}).label || r.type,
          r.amount,
          r.eventTag || '',
          r.expectRepayDate || '',
          String(r.remark || '').replace(/,/g, '，'),
          paid,
          remain,
          repayStr.replace(/,/g, '，')
        ]
      })
      const csv =
        '\uFEFF' +
        [headers]
          .concat(rows)
          .map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(','))
          .join('\n')
      this.saveFile('礼尚往来_' + todayStr() + '.csv', csv, 'csv')
    },
    saveFile(filename, text, kind) {
      // #ifdef APP-PLUS
      const done = (path) => {
        markBackupDone()
        confirmBox({
          title: '已导出',
          msg: '文件已保存到：\n' + path + '\n\n如无法在手机上找到该文件，可点「复制文本」把内容复制到剪贴板另行保存。',
          okText: '复制文本',
          cancelText: '知道了',
          danger: false,
          onOk() {
            uni.setClipboardData({
              data: text,
              success() {
                toast('已复制到剪贴板')
              }
            })
          }
        })
      }

      const writeTo = (root, fallback) => {
        plus.io.requestFileSystem(
          root,
          (fs) => {
            fs.root.getDirectory(
              '礼尚往来',
              { create: true },
              (dir) => {
                dir.getFile(
                  filename,
                  { create: true },
                  (entry) => {
                    entry.createWriter(
                      (writer) => {
                        writer.onwrite = () => done(entry.fullPath)
                        writer.onerror = () => fallback()
                        writer.write(text)
                      },
                      () => fallback()
                    )
                  },
                  () => fallback()
                )
              },
              () => fallback()
            )
          },
          () => fallback()
        )
      }

      writeTo(plus.io.PUBLIC_DOWNLOADS, () => {
        writeTo(plus.io.PRIVATE_DOC, () =>
          toast('保存失败，请重试')
        )
      })
      // #endif

      // #ifndef APP-PLUS
      const blob = new Blob([text], {
        type: kind === 'json' ? 'application/json' : 'text/csv;charset=utf-8'
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      markBackupDone()
      // #endif
    },
    /* ---------- 导入 ---------- */
    pasteClipboard() {
      uni.getClipboardData({
        success: (res) => {
          this.importText = res.data || ''
          toast('已粘贴')
        },
        fail: () => toast('读取剪贴板失败')
      })
    },
    doImport() {
      const text = (this.importText || '').trim()
      if (!text) return toast('请先粘贴备份内容')

      let data = null
      try {
        data = JSON.parse(text)
      } catch (e) {
        return toast('导入失败：内容不是有效的 JSON')
      }
      const list = Array.isArray(data) ? data : data && data.records
      if (!Array.isArray(list) || !list.length) {
        return toast('导入失败：未找到记录数据')
      }
      const valid = list.filter((r) => r && r.name && r.type)
      if (!valid.length) return toast('导入失败：记录格式不正确')

      this.importVisible = false
      confirmBox({
        title: '导入数据',
        msg: '共 ' + valid.length + ' 条记录。\n「覆盖导入」会清空现有记录；「追加导入」保留现有记录。',
        okText: '覆盖导入',
        cancelText: '追加导入',
        onOk: () => {
          replaceAll(valid)
          this.importText = ''
          toast('已覆盖导入 ' + valid.length + ' 条')
        },
        onCancel: () => {
          appendAll(valid)
          this.importText = ''
          toast('已追加导入 ' + valid.length + ' 条')
        }
      })
    },
    /* ---------- 清空 ---------- */
    clearAllData() {
      if (!this.records.length) return toast('当前没有数据')
      confirmBox({
        title: '清空全部数据',
        msg: '此操作将删除所有记录，且不可恢复。建议先导出备份。确定清空吗？',
        okText: '确定清空',
        onOk: () => {
          clearAll()
          toast('已清空全部数据')
        }
      })
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; padding-bottom: calc(86px + env(safe-area-inset-bottom)); }
.wrap { padding: 4px 16px 20px; }
.si-glyph { font-size: 17px; color: var(--ink-soft); }
.si-glyph.red { color: var(--red); }
.si-icon.danger { background: var(--red-soft); }
.danger-card { border: 1px solid var(--red-soft); }
.setting-item.bare { box-shadow: none; margin-bottom: 0; padding: 0; background: transparent; }
.stat-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-bottom: 1px dashed var(--line); font-size: 14px; }
.stat-row:last-child { border-bottom: none; }
.stat-row .k { color: var(--ink-soft); }
.stat-row .v.small { font-size: 13px; font-weight: 600; }
.red { color: var(--red); }
.dh { font-size: 18px; font-weight: 600; }
.x { font-size: 20px; line-height: 1; color: var(--ink-soft); }
.drawer-body { max-height: 56vh; overflow-y: auto; padding: 18px 20px; }
.form-label { font-size: 13px; color: var(--ink-soft); margin-bottom: 7px; font-weight: 500; display: block; }
.import-area {
  width: 100%; height: 180px; padding: 12px 14px;
  border: 1px solid var(--line); border-radius: var(--radius-sm);
  background: var(--card); font-size: 13px; color: var(--ink);
}
.ph { color: #A2958A; }
.form-sub { font-size: 12px; color: var(--ink-faint); line-height: 1.7; }
.mt10 { margin-top: 10px; }
</style>
