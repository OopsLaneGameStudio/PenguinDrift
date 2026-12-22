import { chromium } from 'playwright'
import { preview, createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { levels, guide } from '../src/levels/index.ts'
const dir = 'test-results/press/'
mkdirSync(dir, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4190, strictPort: true } })
const dev = await createServer({ server: { host: '127.0.0.1', port: 4191, strictPort: true } })
await dev.listen()
const b = await chromium.launch()
const size = { width: 1280, height: 720 }
try {
  const s = await b.newPage({ viewport: size })
  await s.goto('http://127.0.0.1:4191/')
  await s.waitForSelector('[data-id="pause"]')
  for (const flip of [false, true]) {
    const url = await s.evaluate(async (flip) => {
      const { pip, fish } = await import('/src/render/pip.ts')
      const { shore } = await import('/src/render/shore.ts')
      const { line, oval, ink, white, gold, star, text, transform } = await import('/src/render/paint.ts')
      const a = document.createElement('canvas')
      a.width = a.height = 1024
      const g = a.getContext('2d')
      shore(g, 1024, 1024, flip ? 2 : 0)
      oval(g, 545, 1070, 950, 600, '#a3eafa', white, 26)
      for (let j = 0; j < 6; j++) line(g, [0, 770 + 42 * j, 1100, 430 + j * 65], '#fff6', 10)
      if (flip) {
        for (let j = 0; j < 7; j++) star(g, 129 + j * 43, 702 + j * 30, 18, white)
        transform(g, 499, 615, 1, -0.8)
        pip(g, 0, 0, 10.3, 1, 0, 'oops')
        g.restore()
        fish(g, 834, 410, 6, 0)
        for (let i = 0; i < 9; i++)
          star(g, 815 + i * 34 - 140, 870 - 94 * Math.sin(i * 0.9), 27, gold, ink, 5)
      } else {
        oval(g, 510, 826, 405, 120, gold, ink, 12)
        oval(g, 510, 826, 350, 94, '', white, 15)
        pip(g, 710, 672, 7.1, 0, 2, 'hug', 0, true)
        pip(g, 334, 682, 7.5, 0.4, 0, 'hug', 0)
        text(g, 520, 404, '♥', 104, '#ed465d', white)
      }
      transform(g, 510, 130, 0.89, -0.07)
      text(g, 0, 0, 'Penguin', 181, white, ink)
      text(g, 30, 136, 'Drift', 181, gold, ink)
      star(g, -272, 123, 55, gold, ink)
      star(g, 295, 118, 56, white, ink)
      g.restore()
      return a.toDataURL()
    }, flip)
    writeFileSync(dir + (flip ? 'bounce' : 'hug') + '.png', Buffer.from(url.split(',')[1], 'base64'))
  }
  await s.close()
  for (const i of [0, 2, 86]) {
    const p = await b.newPage({ viewport: size })
    const c = levels[i]
    // Only the local save is seeded for the screenshots. Never expose a production cheat.
    await p.addInitScript(
      ({ cursor, ids }) => {
        localStorage.setItem(
          'penguin-drift:progress:1',
          JSON.stringify({ v: 1, stars: Object.fromEntries(ids.map((k) => [k, 7])), cursor }),
        )
      },
      { cursor: c.id, ids: levels.slice(0, i).map((q) => q.id) },
    )
    await p.goto('http://127.0.0.1:4190/')
    await p.waitForSelector('[data-id="pause"]')
    await p.waitForTimeout(400)
    if (i === 2) {
      const { angle, power } = guide(c)
      const d = (power * 1.48 * (720 - 21 - 182)) / 574
      await p.mouse.move(640, 480)
      await p.mouse.down()
      await p.mouse.move(
        640 - d * Math.sin((angle * Math.PI) / 180),
        480 + d * Math.cos((angle * Math.PI) / 180),
      )
      await p.waitForTimeout(200)
    }
    await p.screenshot({ path: dir + c.id + '.png' })
    await p.close()
  }
  const v = await b.newPage({ viewport: size, recordVideo: { dir, size } })
  const clip = v.video()
  const t = Date.now()
  await v.goto('http://127.0.0.1:4190/')
  await v.waitForSelector('[data-id="pause"]')
  async function slide(angle, power) {
    await v.mouse.move(640, 495)
    await v.mouse.down()
    const d = (power * 1.48 * (720 - 21 - 182)) / 574
    for (let j = 1; j <= 18; j++) {
      const u = (d * j) / 18
      await v.mouse.move(
        640 - u * Math.sin((angle * Math.PI) / 180),
        495 + u * Math.cos((angle * Math.PI) / 180),
      )
      await v.waitForTimeout(15)
    }
    await v.waitForTimeout(360)
    await v.mouse.up()
  }
  await v.waitForTimeout(700)
  await slide(0, 25)
  await v.waitForTimeout(1640)
  for (const course of levels.slice(0, 3)) {
    const s = guide(course)
    await slide(s.angle, s.power)
    await v.waitForSelector('[data-id="next"]', { timeout: 4200 })
    if (course.num !== 3) {
      await v.waitForTimeout(540)
      await v.click('[data-id="next"]')
      await v.waitForTimeout(300)
    }
  }
  await v.waitForTimeout(Math.max(500, 15000 + t - Date.now()))
  await v.close()
  await clip.saveAs(dir + 'voyage.webm')
  await clip.delete()
  console.log('Gameplay and cover concepts saved under', dir)
} finally {
  await b.close()
  await dev.close()
  await server.close()
}
