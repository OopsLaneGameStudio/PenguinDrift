import { levels, guide, fishGuide } from '../src/levels/index.ts'
import { shot, simulate } from '../src/physics/ice.ts'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const rows = [
  '# Penguin Drift route audit',
  '',
  'Angle in degrees clockwise from north, power in percent. Each grid spans the tolerance window with angle running left to right. The ordinary route uses the same simulation as the game. A dot marks a miss. The tutorial asks for 18 hits, later main routes ask for 12. Secret routes have no minimum.',
  '',
  '|Course|Ordinary|Fish|Trick|Hits / 25|5 × 5|',
  '|---|---|---|---|---|---|',
]
let count = 0,
  min = 25
const pair = (s) => s.angle + '° / ' + s.power
for (const c of levels) {
  const a = guide(c, true),
    f = fishGuide(c),
    s = guide(c)
  const first = c.island === 0 && !c.secret
  let n = 0,
    grid = []
  for (let i = -2; i <= 2; i++) {
    let line = ''
    for (let j = -2; j <= 2; j++) {
      const v = shot(a.angle + j * (first ? 1.5 : 0.75), a.power + i * (first ? 2.5 : 1.5))
      const r = simulate(c, v, false)
      if (r.win) n++
      line += r.win ? '#' : '.'
    }
    grid.push(line)
  }
  const tests = [simulate(c, a), simulate(c, f), simulate(c, s)]
  assert(tests[0].win && tests[1].bits & 2 && tests[2].bits & 4, c.id + ' missing route')
  if (!c.secret) {
    assert(n >= (first ? 18 : 12), c.id + ' narrow ' + n)
    min = Math.min(n, min)
  }
  if (tests[2].bits === 7) count++
  rows.push('|' + [c.id, pair(a), pair(f), pair(s), n, grid.join('<br>')].join('|') + '|')
}
mkdirSync('test-results', { recursive: true })
writeFileSync('test-results/routes.md', rows.join('\n') + '\n')
console.log(
  levels.length,
  'routes, all objectives reached;',
  count,
  'perfect witnesses. Main minimum',
  min,
  '/ 25',
)
