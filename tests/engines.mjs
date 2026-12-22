import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { levels, guide, fishGuide } from '../src/levels/index.ts'
import { simulate, rate } from '../src/physics/ice.ts'
const server = await createServer({ server: { host: '127.0.0.1', port: 4183, strictPort: true } })
await server.listen()
const inputs = levels.flatMap((c) => [guide(c), guide(c, true), fishGuide(c)].map((v) => [c, v]))
const runs = inputs.map(([c, v]) => simulate(c, v))
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch()
    try {
      const p = await browser.newPage()
      await p.goto('http://127.0.0.1:4183/tools/board.html')
      await p.locator('select option').first().waitFor({ state: 'attached' })
      await p.click('#scan')
      await p.click('#play')
      const reports = await p.evaluate(async (inputs) => {
        const { simulate, rate } = await import('/src/physics/ice.ts')
        return inputs.map(([c, v]) => {
          const run = simulate(c, v)
          return [30, 60, 120].map((hz) => {
            const ids = []
            let i = 0,
              t = 0
            while (t < run.path.length) {
              const j = Math.min(run.path.length - 1, Math.floor(t))
              while (i < run.events.length && run.events[i].tick <= j + 1) ids.push(run.events[i++].kind)
              if (j === run.path.length - 1) break
              t = Math.min(t + rate / hz, run.path.length - 1)
            }
            return [run.bits, run.path[Math.floor(t)], ids]
          })
        })
      }, inputs)
      for (const [i, frames] of reports.entries())
        for (const [bits, pos, ids] of frames) {
          const r = runs[i]
          assert.equal(r.bits, bits)
          assert.deepEqual(
            ids,
            r.events.map((e) => e.kind),
          )
          assert(Math.hypot(pos.x - r.end.x, pos.y - r.end.y) < 0.85)
        }
      console.log(engine.name(), reports.length, 'shots × 30/60/' + rate + ' Hz OK')
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
