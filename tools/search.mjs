// Search local basins, prefer simple and tolerant solutions. Fish placed along safe stretches.
import { simulate, distance, shot } from '../src/physics/ice.ts'
import { courses } from '../src/levels/courses.ts'
import { writeFileSync } from 'node:fs'
const table = {}
for (const c of courses) {
  const picks = [],
    easy = []
  for (let a = -83; a <= 83; a += 1)
    for (let p = 32; p <= 99; p += 2) {
      const r = simulate(c, shot(a, p), false)
      if (r.win) easy.push({ a, p, s: r.dist + r.banks * 6 + p * 0.07 })
      if (r.win && r.trick) picks.push({ a, p, s: r.dist + Math.abs(a) * 0.08 + r.banks * 11 + p * 0.08 })
    }
  if (!picks.length) {
    console.log('NO', c.id)
    continue
  }
  picks.sort((u, v) => u.s - v.s)
  let best = -Infinity,
    aim,
    margin
  const first = c.island === 0 && !c.secret
  for (const { a, p, s } of picks.slice(0, 45)) {
    let n = 0,
      ok = 0
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const r = simulate(c, shot(a + i * (first ? 1.5 : 0.75), p + j * (first ? 2.5 : 1.5)), false)
        if (r.win) {
          n++
          if (r.trick) ok++
        }
      }
    const score = n * 4 + ok - s * 0.42
    if (score > best) {
      aim = shot(a, p)
      best = score
      margin = n
    }
  }
  easy.sort((v, u) => v.s - u.s)
  let basic = aim
  if (margin < (first ? 18 : 12))
    for (const { a, p } of easy.slice(0, 140)) {
      let n = 0
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          if (simulate(c, shot(a + i * (first ? 1.5 : 0.75), p + j * (first ? 2.5 : 1.5)), false).win) n++
      if (n > margin) {
        margin = n
        basic = shot(a, p)
      }
      if (margin >= 22) break
    }
  const run = simulate(c, aim)
  let f,
    quality = -1e6
  for (const pt of run.path) {
    let d = Math.min(
      distance(pt, c.goal) - c.radius - 23,
      distance(pt, c.start) - 69,
      pt.x - 24,
      396 - pt.x,
      pt.y - 24,
      516 - pt.y,
      ...c.rocks.map((r) => distance(r, pt) - r.r - 19 - Math.abs(r.travel || 0)),
      ...c.bells.map((q) => distance(q, pt) - 43),
      ...c.gates.map((g) => Math.min(distance(g.a, pt), distance(g.b, pt)) - 28),
      ...c.walls.flatMap((w) =>
        Array.from(
          { length: 21 },
          (_, i) =>
            distance(pt, { x: w.a.x + ((w.b.x - w.a.x) * i) / 20, y: w.a.y + ((w.b.y - w.a.y) * i) / 20 }) -
            26,
        ),
      ),
    )
    if (c.portal) d = Math.min(d, distance(pt, c.portal[0]) - 44, distance(pt, c.portal[1]) - 44)
    const q = d * 0.5 - Math.abs(distance(pt, c.start) - 142) * 0.09
    if (q > quality) {
      f = pt
      quality = q
    }
  }
  table[c.id] = [aim.angle, aim.power, Math.round(f.x), Math.round(f.y), basic.angle, basic.power]
  console.log(
    c.id,
    margin,
    aim.angle,
    aim.power,
    Math.round(f.x),
    Math.round(f.y),
    run.banks,
    Math.round(quality),
    picks.length,
  )
}
writeFileSync(
  'src/levels/routes.ts',
  '// [degrees, power, fish x, fish y, forgiving angle, forgiving power]. Validated with npm run analyze.\nexport const routes: Record<string,number[]> = ' +
    JSON.stringify(table).replaceAll('],', '],\n') +
    '\n',
)
