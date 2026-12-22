import { levels, content } from '../levels/index.ts'
import { revision } from '../physics/ice.ts'
import type { Course, Run, Shot } from '../physics/ice.ts'
type RecordShot = Shot & { version: string; dist: number; bits: number }
export const version = revision + '/' + content
export type Progress = {
  v: number
  cursor: string
  zh: boolean
  quiet: boolean
  low: boolean
  suit: number
  stars: Record<string, number>
  records: Record<string, RecordShot>
  daily: { day: number; best: number; streak: number }
  stats: Record<string, number>
}
export const fresh = (low = false): Progress => ({
  v: 1,
  cursor: levels[0].id,
  zh: false,
  quiet: false,
  low,
  suit: 0,
  stars: {},
  records: {},
  daily: { day: -1, best: Infinity, streak: 0 },
  stats: {},
})
export function count(n: number) {
  return +!!(n & 1) + +!!(n & 2) + +!!(n & 4)
}
export function tally(p: Progress, i?: number) {
  let stars = 0,
    passed = 0,
    stamps = 0,
    friends = 0
  for (const c of levels) {
    if ((i === undefined || i === c.island) && p.stars[c.id]) {
      if (c.secret) {
        stamps++
        continue
      }
      stars += count(p.stars[c.id])
      passed++
      if (c.num === 10) friends++
    }
  }
  return { stars, passed, stamps, friends, band: passed === 80 && stamps === 8, aurora: stars === 240 }
}
export function unlock(p: Progress, c: Course) {
  if (c.island && !p.stars[levels[c.island * 11 - 2].id]) return false
  if (c.secret) return tally(p, c.island).stars >= 18
  if (c.num === 10) return tally(p, c.island).passed >= 7
  if (c.island === 0 && c.num > 1) return !!p.stars[levels[Math.min(c.num - 2, 2)].id]
  return true
}
export function suggest(p: Progress, c: Course) {
  const ordered = [
    ...levels.slice(levels.indexOf(c) + 1),
    ...levels.slice(0, levels.indexOf(c) + 1),
  ].filter((q) => unlock(p, q))
  return (
    ordered.find((q) => !q.secret && !p.stars[q.id]) ??
    ordered.find((q) => q.secret && !p.stars[q.id]) ??
    ordered.find((q) => !q.secret && p.stars[q.id] !== 7) ??
    ordered[0]
  )
}
export function suits(p: Progress) {
  const t = tally(p)
  return [
    true,
    t.friends >= 1,
    t.friends >= 3,
    t.stamps >= 3,
    ...[60, 120, 180, 240].map((n) => t.stars >= n),
  ]
}
export function award(p: Progress, c: Course, r: Run, helped: boolean) {
  if (!r.win) return
  p.stars[c.id] = (p.stars[c.id] || 0) | (c.secret ? 1 : r.bits)
  const k = c.id + (helped ? '*' : '')
  const old = p.records[k]
  if (!old || count(old.bits) < count(r.bits) || (count(old.bits) === count(r.bits) && old.dist > r.dist))
    p.records[k] = { ...r.aim, dist: r.dist, bits: r.bits, version }
}
export const today = () => Math.floor(Date.now() / 86400000)
export const dailyCourse = (day: number) =>
  levels[[0, 1, 2, 3, 4, 5, 7, 8, 11, 12, 13, 14, 16, 17, 22, 23, 24][(day * 7) % 17]]
export function daily(p: Progress, day: number, dist: number) {
  const d = p.daily
  if (day === d.day) d.best = Math.min(dist, d.best)
  else if (day > d.day) p.daily = { day, best: dist, streak: d.day === day - 1 ? d.streak + 1 : 1 }
}
export class Match {
  round = 0
  player = 0
  points = [0, 0]
  distances = [Infinity, Infinity]
  shots = 0
  get course() {
    return levels[[0, 3, 22][this.round]]
  }
  submit(r: Run) {
    if (this.round >= 3) return
    this.distances[this.player] = r.wet || !r.open ? Infinity : Math.round(r.dist * 10) / 10
    if (++this.shots % 2 === 0) {
      const [a, b] = this.distances
      if (a <= b) this.points[0]++
      if (b <= a) this.points[1]++
      this.round++
      this.player = this.round % 2
    } else this.player = 1 - this.player
  }
}
const finite = (v: unknown): v is number => typeof v === 'number' && isFinite(v)
const int = (v: number) => (Number.isSafeInteger(v) && v >= 0 ? v : 0)
function decode(raw: string | null): Progress | undefined {
  if (!raw) return
  const a = JSON.parse(raw)
  if (!a || ![0, 1].includes(a.v) || !a.stars || typeof a.stars !== 'object' || Array.isArray(a.stars))
    return
  const p = fresh()
  p.zh = a.zh === true
  p.quiet = a.quiet === true
  p.low = a.low === true
  for (const c of levels) {
    const id = c.id,
      m = a.stars[id]
    if (int(m) & 1) p.stars[id] = m & (c.secret ? 1 : 7)
    for (const k of [id, id + '*']) {
      const r = a.records?.[k]
      if (
        r?.version === version &&
        finite(r.angle) &&
        finite(r.power) &&
        finite(r.dist) &&
        r.dist >= 0 &&
        r.power > 0 &&
        r.power <= 100 &&
        Math.abs(r.angle) <= 180 &&
        int(r.bits) & 1
      )
        p.records[k] = { version, angle: r.angle, power: r.power, bits: r.bits & 7, dist: r.dist }
    }
  }
  const d = a.daily
  if (d && int(d.day) && finite(d.best) && d.best >= 0)
    p.daily = { day: d.day, best: d.best, streak: int(d.streak) }
  for (const k of Object.keys(a.stats || {})) if (/^[a-z0-9-]{1,28}$/.test(k)) p.stats[k] = int(a.stats[k])
  if (levels.some((c) => c.id === a.cursor && unlock(p, c))) p.cursor = a.cursor
  if (suits(p)[int(a.suit)]) p.suit = int(a.suit)
  return p
}
export class Vault {
  data: Progress
  temporary = false
  recovered = false
  key: string
  constructor(mock = false, low = false) {
    this.data = fresh(low)
    this.key = 'penguin-drift:' + (mock ? 'mock:' : '') + 'progress:1'
    for (const k of [this.key, this.key + ':backup']) {
      try {
        const raw = localStorage.getItem(k)
        if (raw && JSON.parse(raw)?.v > 1) {
          this.temporary = true
          return
        }
        const p = decode(raw)
        if (p) {
          this.data = p
          this.recovered = k !== this.key
          return
        }
        if (raw) this.recovered = true
      } catch {
        this.recovered = true
      }
    }
    if (this.recovered) this.temporary = true
  }
  write() {
    if (this.temporary) return
    try {
      const s = JSON.stringify(this.data)
      localStorage.setItem(this.key, s)
      localStorage.setItem(this.key + ':backup', s)
    } catch {
      this.temporary = true
    }
  }
}
