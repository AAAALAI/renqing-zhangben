/* 关系网络：聚合、环形布局、SVG 生成、坐标命中检测（纯函数，无 DOM 依赖） */
import {
  getRemain,
  isDebt,
  todayStr,
  shortName,
  nameInitial,
  recencyOpacity,
  edgeWidth,
  fmtShort
} from './utils.js'

export const EDGE_DEFS = [
  { key: 'giveGift', label: '随礼送出', dir: 'out', color: '#C8402B', group: 'gift' },
  { key: 'receiveGift', label: '随礼收到', dir: 'in', color: '#2E7D4F', group: 'gift' },
  { key: 'lend', label: '我借出', dir: 'out', color: '#2B5C8A', group: 'debt' },
  { key: 'borrow', label: '我借入', dir: 'in', color: '#B07D1A', group: 'debt' }
]

const FONT_CN = '"PingFang SC","Noto Sans SC","Microsoft YaHei",-apple-system,sans-serif'
const FONT_NUM = '"JetBrains Mono","SF Mono","Roboto Mono",ui-monospace,Menlo,monospace'

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function typeStat(person, key) {
  return person.byType[key] || { amount: 0, remain: 0, count: 0, lastDate: '', overdue: false }
}

export function personOverdue(p) {
  return !!((p.byType.lend && p.byType.lend.overdue) || (p.byType.borrow && p.byType.borrow.overdue))
}

export function dominantType(p) {
  let best = EDGE_DEFS[0]
  let bestAmt = -1
  EDGE_DEFS.forEach((d) => {
    const t = typeStat(p, d.key)
    if (t.amount > bestAmt) {
      bestAmt = t.amount
      best = d
    }
  })
  return best
}

/* 按人聚合 */
export function aggregatePersons(records) {
  const map = {}
  records.forEach((r) => {
    const name = (r.name || '').trim()
    if (!name) return
    if (!map[name]) {
      map[name] = { name, count: 0, lastDate: '', byType: {}, events: {}, records: [] }
    }
    const p = map[name]
    const amt = Number(r.amount) || 0
    p.count++
    p.records.push(r)
    if (r.date && (!p.lastDate || r.date > p.lastDate)) p.lastDate = r.date
    if (!p.byType[r.type]) {
      p.byType[r.type] = { amount: 0, remain: 0, count: 0, lastDate: '', overdue: false }
    }
    const t = p.byType[r.type]
    t.count++
    t.amount += amt
    if (r.date && (!t.lastDate || r.date > t.lastDate)) t.lastDate = r.date
    if (isDebt(r)) {
      const rm = getRemain(r)
      t.remain += rm
      if (rm > 0 && r.expectRepayDate && r.expectRepayDate < todayStr()) t.overdue = true
    }
    if ((r.type === 'giveGift' || r.type === 'receiveGift') && r.eventTag && r.date) {
      const k = r.eventTag + '@' + r.date
      p.events[k] = (p.events[k] || 0) + 1
    }
  })
  return map
}

/* 按筛选条件构造节点与连线 */
export function buildGraph(records, filter) {
  const map = aggregatePersons(records)
  const persons = []
  const edges = []

  Object.keys(map).forEach((name) => {
    const p = map[name]
    const visible = EDGE_DEFS.filter((d) => {
      const t = typeStat(p, d.key)
      if (!(t.amount > 0)) return false
      if (filter === 'gift') return d.group === 'gift'
      if (filter === 'debt') return d.group === 'debt'
      if (filter === 'unsettled') return d.group === 'debt' && t.remain > 0
      return true
    })
    if (!visible.length) return

    visible.forEach((d) => {
      const t = typeStat(p, d.key)
      edges.push({
        id: name + '::' + d.key,
        name,
        type: d.key,
        label: d.label,
        dir: d.dir,
        color: d.color,
        group: d.group,
        amount: t.amount,
        remain: t.remain,
        count: t.count,
        settled: d.group === 'debt' && t.remain <= 0,
        overdue: !!t.overdue,
        lastDate: t.lastDate
      })
    })
    p.strength = visible.reduce((s, d) => s + typeStat(p, d.key).amount, 0)
    p.visibleTypes = visible
    persons.push(p)
  })

  /* 同日同事件关联 */
  const keyOwners = {}
  persons.forEach((p) => {
    Object.keys(p.events).forEach((k) => {
      ;(keyOwners[k] = keyOwners[k] || []).push(p.name)
    })
  })
  const pairMap = {}
  Object.keys(keyOwners).forEach((k) => {
    const arr = keyOwners[k]
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const a = arr[i] < arr[j] ? arr[i] : arr[j]
        const b = arr[i] < arr[j] ? arr[j] : arr[i]
        const id = a + '||' + b
        if (!pairMap[id]) pairMap[id] = { a, b, keys: [] }
        pairMap[id].keys.push(k)
      }
    }
  })
  const peers = Object.keys(pairMap).map((id) => pairMap[id])
  peers.sort((x, y) => y.keys.length - x.keys.length)
  if (peers.length > 36) peers.length = 36

  const maxAmt = edges.reduce((m, e) => Math.max(m, e.amount), 0) || 1
  const topByPerson = {}
  edges.forEach((e) => {
    if (!topByPerson[e.name] || e.amount > topByPerson[e.name].amount) topByPerson[e.name] = e
  })

  return { persons, edges, peers, maxAmt, topByPerson }
}

/* 椭圆环形布局：单环/双环/三环 + 角度槽位交错 */
export function layoutGraph(persons, W, H) {
  const cx = W / 2
  const cy = H / 2
  const rx = Math.max(70, W / 2 - 54)
  const ry = Math.max(70, H / 2 - 60)
  const sorted = persons
    .slice()
    .sort((a, b) => b.strength - a.strength || a.name.localeCompare(b.name, 'zh-CN'))
  const n = sorted.length
  const maxStrength = n ? sorted[0].strength : 1

  const ringCount = n <= 12 ? 1 : n <= 30 ? 2 : 3
  const fracs = ringCount === 1 ? [0.86] : ringCount === 2 ? [0.55, 1] : [0.4, 0.7, 1]
  const slot = (Math.PI * 2) / n
  const ringStep = slot * ringCount

  sorted.forEach((p, i) => {
    const ang = -Math.PI / 2 + slot * i
    const ri = i % ringCount
    const rr = Math.min(rx, ry) * fracs[ri]
    const chord =
      ringCount === 1
        ? 2 * Math.min(rx, ry) * fracs[0] * Math.sin(Math.PI / n)
        : 2 * rr * Math.sin(ringStep / 2)
    const cap = Math.max(11, Math.min(25, chord / 2 - 13))
    const t = maxStrength > 0 ? Math.sqrt(p.strength / maxStrength) : 0
    p.r = Math.max(11, Math.min(cap, 11 + t * 13))
    p.x = cx + Math.cos(ang) * rx * fracs[ri]
    p.y = cy + Math.sin(ang) * ry * fracs[ri]
    p.angle = ang
    p.ring = ri
    p.below = Math.sin(ang) >= -0.15
  })

  return { cx, cy, r: 26, persons: sorted }
}

/* 我 ↔ 某人 的二次贝塞尔连线 */
export function edgeGeometry(node, center, idx, total, edge) {
  const dx = node.x - center.x
  const dy = node.y - center.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const nx = -uy
  const ny = ux
  const off = total > 1 ? (idx - (total - 1) / 2) * 22 : 0
  const sR = center.r + 5
  const eR = node.r + 7
  const sx = center.x + ux * sR + nx * off * 0.3
  const sy = center.y + uy * sR + ny * off * 0.3
  const ex = node.x - ux * eR + nx * off * 0.3
  const ey = node.y - uy * eR + ny * off * 0.3
  const mx = (sx + ex) / 2 + nx * off
  const my = (sy + ey) / 2 + ny * off

  const d = `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`

  const tip = edge.dir === 'out' ? [ex, ey] : [sx, sy]
  let vx = tip[0] - mx
  let vy = tip[1] - my
  const vl = Math.hypot(vx, vy) || 1
  vx /= vl
  vy /= vl
  const sz = 7
  const p2x = tip[0] - vx * sz - vy * sz * 0.62
  const p2y = tip[1] - vy * sz + vx * sz * 0.62
  const p3x = tip[0] - vx * sz + vy * sz * 0.62
  const p3y = tip[1] - vy * sz - vx * sz * 0.62
  const arrow = `M${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L${p2x.toFixed(1)} ${p2y.toFixed(1)} L${p3x.toFixed(1)} ${p3y.toFixed(1)} Z`

  const base = node.ring && node.ring > 0 ? 0.8 : 0.68
  const lt =
    total > 1
      ? Math.min(0.86, Math.max(0.36, 0.5 + (idx - (total - 1) / 2) * 0.07))
      : base
  const a1 = (1 - lt) * (1 - lt)
  const a2 = 2 * (1 - lt) * lt
  const a3 = lt * lt
  const lx = a1 * sx + a2 * mx + a3 * ex
  const ly = a1 * sy + a2 * my + a3 * ey - 4

  return {
    d,
    arrow,
    lx: lx.toFixed(1),
    ly: ly.toFixed(1),
    sx,
    sy,
    mx,
    my,
    ex,
    ey
  }
}

/* 人物之间「同日同事件」弧线 */
export function peerPath(a, b, center) {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const cl = Math.hypot(dx, dy) || 1
  const t = Math.max(0, Math.min(1, ((center.x - a.x) * dx + (center.y - a.y) * dy) / (cl * cl)))
  const px = a.x + dx * t
  const py = a.y + dy * t
  const d = Math.hypot(px - center.x, py - center.y)
  let nx = -dy / cl
  let ny = dx / cl
  if ((px - center.x) * nx + (py - center.y) * ny < 0) {
    nx = -nx
    ny = -ny
  }
  let push = cl * 0.12
  if (d < 44) push += (44 - d) * 1.7
  const cxp = mx + nx * push
  const cyp = my + ny * push
  const shrink = (node) => {
    const vx = cxp - node.x
    const vy = cyp - node.y
    const vl = Math.hypot(vx, vy) || 1
    return [node.x + (vx / vl) * (node.r + 4), node.y + (vy / vl) * (node.r + 4)]
  }
  const s = shrink(a)
  const e = shrink(b)
  return `M${s[0].toFixed(1)} ${s[1].toFixed(1)} Q${cxp.toFixed(1)} ${cyp.toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`
}

/* 生成 SVG 字符串（注入到 view 的 innerHTML，避免各端标签解析差异） */
export function buildSvg(ctx) {
  const { persons, edges, peers, center, W, H, selected, showAmount, showPeer, scale, tx, ty, maxAmt, topByPerson } = ctx

  const byName = {}
  persons.forEach((p) => {
    byName[p.name] = p
  })

  const hasSel = !!selected
  const selName = selected ? selected.name : null
  const relatedEdges = {}
  if (selected) {
    if (selected.kind === 'edge') relatedEdges[selected.id] = true
    else edges.forEach((e) => { if (e.name === selected.name) relatedEdges[e.id] = true })
  }

  const groups = {}
  edges.forEach((e) => {
    ;(groups[e.name] = groups[e.name] || []).push(e)
  })

  let html = `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) scale(${scale.toFixed(3)})">`

  /* 同事件关联（最底层） */
  peers.forEach((pr) => {
    const a = byName[pr.a]
    const b = byName[pr.b]
    if (!a || !b) return
    const on = hasSel && (selName === pr.a || selName === pr.b)
    if (!showPeer && !on) return
    const dim = hasSel && !on
    html += `<path class="g-peer${on ? ' on' : ''}${dim ? ' g-dim' : ''}" d="${peerPath(a, b, center)}"></path>`
  })

  /* 关系连线 */
  edges.forEach((e) => {
    const p = byName[e.name]
    if (!p) return
    const list = groups[e.name] || [e]
    const g = edgeGeometry(p, center, list.indexOf(e), list.length, e)
    const w = edgeWidth(e.amount, maxAmt)
    const rel = !!relatedEdges[e.id]
    const dim = hasSel && !rel
    const op = recencyOpacity(e.lastDate)
    const dash = e.settled ? ' stroke-dasharray="5 5"' : ''

    html += `<g>`
    html += `<path class="g-edge${dim ? ' g-dim' : ''}${e.overdue ? ' g-pulse' : ''}" d="${g.d}" style="stroke:${e.color};stroke-width:${w.toFixed(1)}px;stroke-opacity:${op.toFixed(2)};"${dash}></path>`
    html += `<path class="g-arrow${dim ? ' g-dim' : ''}" d="${g.arrow}" style="fill:${e.color};fill-opacity:${op.toFixed(2)};"></path>`

    let showLabel = false
    if (showAmount) {
      if (selected && selected.kind === 'edge') showLabel = rel
      else if (selected) showLabel = rel && topByPerson[e.name] === e
      else showLabel = edges.length <= 12 || e.amount >= maxAmt * 0.75
    }
    if (showLabel) {
      const text = e.group === 'debt' && e.remain > 0 ? '剩' + fmtShort(e.remain) : fmtShort(e.amount)
      html += `<text class="g-label" x="${g.lx}" y="${g.ly}" text-anchor="middle" style="font-family:${FONT_NUM}">${esc(text)}</text>`
      if (selected && selected.kind === 'edge' && rel && e.lastDate) {
        html += `<text class="g-label-date" x="${g.lx}" y="${parseFloat(g.ly) + 11}" text-anchor="middle">${esc(e.lastDate)}</text>`
      }
    }
    html += `</g>`
  })

  /* 人物节点 */
  persons.forEach((p) => {
    const dom = dominantType(p)
    const isSel = hasSel && selName === p.name
    const dim = hasSel && !isSel
    html += `<g class="g-node${dim ? ' g-dim' : ''}">`
    if (isSel) {
      html += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(p.r + 6).toFixed(1)}" style="fill:none;stroke:${dom.color};stroke-width:1.5px;stroke-opacity:0.35;"></circle>`
    }
    html += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" style="fill:#fff;stroke:${dom.color};stroke-width:${isSel ? 3.5 : 2.2}px;"></circle>`
    html += `<text x="${p.x.toFixed(1)}" y="${(p.y + p.r * 0.34).toFixed(1)}" text-anchor="middle" style="font-family:${FONT_CN};font-size:${Math.min(15, Math.max(10, p.r * 0.66)).toFixed(0)}px;font-weight:700;fill:${dom.color};">${esc(nameInitial(p.name))}</text>`

    const nameY = p.below ? p.y + p.r + 13 : p.y - p.r - 15
    const subY = p.below ? p.y + p.r + 25 : p.y - p.r - 4
    html += `<text class="g-node-name" x="${p.x.toFixed(1)}" y="${nameY.toFixed(1)}" style="font-family:${FONT_CN}">${esc(shortName(p.name))}</text>`
    if (isSel || W >= 500) {
      html += `<text class="g-node-sub" x="${p.x.toFixed(1)}" y="${subY.toFixed(1)}">${esc(fmtShort(p.strength))}</text>`
    }
    if (personOverdue(p)) {
      const bx = (p.x + p.r * 0.72).toFixed(1)
      const by = (p.y - p.r * 0.72).toFixed(1)
      html += `<circle cx="${bx}" cy="${by}" r="6.5" style="fill:#C8402B;stroke:#fff;stroke-width:1.5px;"></circle>`
      html += `<text x="${bx}" y="${(parseFloat(by) + 3.2).toFixed(1)}" text-anchor="middle" style="font-family:${FONT_CN};font-size:9px;font-weight:700;fill:#fff;">!</text>`
    }
    html += `</g>`
  })

  /* 中心节点「我」 */
  html += `<g>`
  html += `<circle cx="${center.x}" cy="${center.y}" r="${center.r}" style="fill:#C8402B;stroke:#fff;stroke-width:3px;"></circle>`
  html += `<text x="${center.x}" y="${center.y + 5}" text-anchor="middle" style="font-family:${FONT_CN};font-size:14px;font-weight:700;fill:#fff;">我</text>`
  html += `</g>`

  html += `</g>`
  return html
}

/* 坐标命中检测：先节点后连线（传入图形坐标系下的点） */
export function hitTest(gx, gy, ctx) {
  const { persons, edges, center } = ctx

  for (let i = 0; i < persons.length; i++) {
    const p = persons[i]
    if (Math.hypot(gx - p.x, gy - p.y) <= p.r + 8) {
      return { kind: 'node', name: p.name }
    }
  }
  if (Math.hypot(gx - center.x, gy - center.y) <= center.r + 6) {
    return null
  }

  const groups = {}
  edges.forEach((e) => {
    ;(groups[e.name] = groups[e.name] || []).push(e)
  })
  const byName = {}
  persons.forEach((p) => {
    byName[p.name] = p
  })

  let best = null
  let bestDist = 12
  edges.forEach((e) => {
    const p = byName[e.name]
    if (!p) return
    const list = groups[e.name]
    const g = edgeGeometry(p, center, list.indexOf(e), list.length, e)
    const dist = distToQuadratic(gx, gy, g.sx, g.sy, g.mx, g.my, g.ex, g.ey)
    if (dist < bestDist) {
      bestDist = dist
      best = { kind: 'edge', id: e.id, name: e.name }
    }
  })
  return best
}

function distToQuadratic(px, py, x0, y0, x1, y1, x2, y2) {
  let min = Infinity
  const steps = 24
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = (1 - t) * (1 - t)
    const b = 2 * (1 - t) * t
    const c = t * t
    const x = a * x0 + b * x1 + c * x2
    const y = a * y0 + b * y1 + c * y2
    const d = Math.hypot(px - x, py - y)
    if (d < min) min = d
  }
  return min
}
