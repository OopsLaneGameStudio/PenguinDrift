import { test } from 'node:test'
import assert from 'node:assert/strict'
import { levels, guide, fishGuide } from '../src/levels/index.ts'
import { simulate, shot, distance, xy, rate } from '../src/physics/ice.ts'
import {
  tally,
  suits,
  award,
  unlock,
  suggest,
  fresh,
  daily,
  dailyCourse,
  Match,
  Vault,
  version,
} from '../src/save/progress.ts'
import { Session } from '../src/platform/session.ts'
const first = levels[0],
  good = (c) => simulate(c, guide(c))
test('88 independent layouts with deterministic ordinary, fish and skill routes', () => {
  assert.equal(new Set(levels.map((c) => c.id)).size, 88)
  assert.equal(
    new Set(
      levels.map(({ goal, walls, patches, rocks, bells, portal }) =>
        JSON.stringify({ goal, walls, patches, rocks, bells, portal }),
      ),
    ).size,
    88,
  )
  const seen = new Set()
  for (const c of levels) {
    const r = good(c)
    assert.deepEqual(r, good(c))
    assert.ok(r.win && r.trick, c.id)
    assert.ok(simulate(c, guide(c, true)).win)
    assert(simulate(c, fishGuide(c)).bits & 2)
    assert.equal(r.path.length > rate / 4, true)
    assert.ok(distance(r.end, r.path.at(-31)) < 1)
    for (const e of r.events) seen.add(e.kind)
    assert.ok(r.events.filter((e) => e.kind === 'warp').length <= 1)
  }
  for (const k of ['warp', 'seal', 'gate', 'bank', 'bell', 'fish', 'wind', 'crack', 'snow'])
    assert(seen.has(k), k)
})
test('glancing, endpoint, max speed and zero launches stay bounded', () => {
  for (const c of levels) {
    for (let a = -180; a <= 180; a += 15) {
      for (const p of [0, 47, 100]) {
        const r = simulate(c, shot(a, p))
        assert(r.path.length <= 8 * rate + 1 && Number.isFinite(r.dist), c.id)
        assert(
          r.path.every((q) => q.x >= 16.97 && q.x <= 403.03 && q.y >= 16.97 && q.y <= 523.03),
          c.id,
        )
        if (p === 0) assert(!r.banks && !r.win)
      }
    }
  }
  const w = { ...first, walls: [{ a: xy(210, 287), b: xy(362, 287) }] }
  assert.equal(simulate(w, shot(0, 46)).banks, 1)
  assert.equal(simulate(first, shot(0, 69)).win, false)
})
test('water, bells, snow and closed gates affect landing', () => {
  const v = guide(first)
  assert.equal(
    simulate({ ...first, patches: [{ x: 210, y: 310, w: 50, h: 50, kind: 'water' }] }, v).reason,
    'water',
  )
  assert.equal(
    simulate({ ...first, patches: [{ x: 210, y: 310, w: 50, h: 50, kind: 'snow' }] }, v).reason,
    'short',
  )
  assert.equal(simulate({ ...first, bells: [xy(210, 140), xy(210, 299)] }, v).reason, 'locked')
  assert.equal(simulate({ ...first, gates: [{ a: xy(55, 220), b: xy(160, 220) }] }, v).reason, 'locked')
  assert.equal(
    simulate({ ...first, patches: [{ x: 210, y: 240, w: 50, h: 50, kind: 'thin' }] }, shot(0, 72)).wet,
    true,
  )
})
test('separate runs combine stars, skips stay empty, endings in any order', () => {
  const p = fresh(),
    c = levels[3]
  assert(!unlock(p, c))
  assert(!unlock(p, levels[11]))
  award(p, c, simulate(c, shot(0, 10)), false)
  assert(!p.stars[c.id])
  award(p, c, good(c), false)
  assert.equal(p.stars[c.id], 5)
  award(p, c, simulate(c, fishGuide(c)), true)
  assert.equal(p.stars[c.id], 7)
  assert.notEqual(p.records[c.id].bits, p.records[c.id + '*'].bits)
  for (const q of levels.slice(0, 6)) award(p, q, good(q), false)
  assert(!unlock(p, levels[9]))
  assert(unlock(p, levels[10]))
  award(p, levels[6], good(levels[6]), true)
  assert(unlock(p, levels[9]))
  award(p, levels[9], good(levels[9]), true)
  assert(unlock(p, levels[11]))
  assert(!p.stars[levels[8].id])
  assert.equal(suggest(p, levels[9]), levels[11])
  for (const order of [levels, [...levels].reverse()]) {
    const all = fresh()
    for (const q of order) {
      award(all, q, good(q), false)
      award(all, q, simulate(q, fishGuide(q)), false)
    }
    assert.deepEqual(tally(all), {
      stars: 240,
      passed: 80,
      stamps: 8,
      friends: 8,
      band: true,
      aurora: true,
    })
    assert(suits(all).every(Boolean))
  }
})
test('saved settings, corrupted primary, migration and storage denial', () => {
  const storage = new Map()
  globalThis.localStorage = { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) }
  const a = new Vault()
  award(a.data, first, good(first), false)
  a.write()
  assert.equal(new Vault().data.records[first.id].version, version)
  storage.set(a.key, '{broken')
  const b = new Vault()
  assert(b.recovered)
  assert.equal(b.data.stars[first.id], 7)
  b.data.records[first.id].version = '0'
  b.data.v = 0
  b.write()
  const d = new Vault()
  assert.deepEqual(d.data.records, {})
  assert.equal(d.data.stars[first.id], 7)
  storage.set(a.key, '{"v":8}')
  const future = new Vault()
  future.write()
  assert.equal(storage.get(a.key), '{"v":8}')
  localStorage.setItem = () => {
    throw Error('blocked')
  }
  const e = new Vault(true)
  e.write()
  assert(e.temporary)
})
test('daily UTC streak and 3 rounds alternate with shared ties', () => {
  const p = fresh()
  daily(p, 33, 9)
  daily(p, 33, 12)
  assert.equal(p.daily.best, 9)
  daily(p, 34, 5)
  assert.equal(p.daily.streak, 2)
  daily(p, 36, 3)
  assert.equal(p.daily.streak, 1)
  assert.equal(dailyCourse(36), dailyCourse(36))
  assert.equal(tally(p).passed, 0)
  const m = new Match()
  for (const i of [0, 1, 1, 0, 0, 1]) {
    assert.equal(m.player, i)
    m.submit(good(m.course))
  }
  assert.deepEqual(m.points, [3, 3])
})
test('platform lock, stop and retry survive errors', async () => {
  const events = [],
    s = new Session({
      play: (on) => events.push(on),
      request: async () => {
        throw Error('blocked')
      },
    })
  s.play(true)
  s.play(true)
  const a = s.interrupt('chapter')
  s.play(true)
  assert.equal(await s.interrupt('chapter'), 'cancel')
  assert.equal(await a, 'error')
  s.play(true)
  assert.deepEqual(events, [true, false, true])
})
