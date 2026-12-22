import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const real = await preview({ preview: { port: 4174, host: '127.0.0.1', strictPort: true } })
const lab = await preview({
  build: { outDir: 'dist-mock' },
  preview: { port: 4175, host: '127.0.0.1', strictPort: true },
})
const key = 'penguin-drift:progress:1'
const errors = []
mkdirSync('test-results', { recursive: true })
async function exercise(engine) {
  const b = await engine.launch()
  const url = 'http://127.0.0.1:4174/'
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1:417')) errors.push(r.url())
  })
  p.setDefaultTimeout(5500)
  const data = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const item = (id) => p.locator('[data-id="' + id + '"]:visible').last()
  const click = (id) => item(id).click()
  const screenshot = async (name) => {
    await p.waitForTimeout(240)
    await p.screenshot({ path: 'test-results/' + name + '.png' })
  }
  async function win() {
    await click('hint')
    await click('show')
    await click('aim')
    await click('launch')
    await item('next').waitFor()
  }
  try {
    await p.goto(url)
    await item('pause').waitFor()
    await p.mouse.move(195, 550)
    await p.mouse.down()
    await p.mouse.move(194, 600)
    await p.evaluate(() => dispatchEvent(new Event('blur')))
    await p.mouse.up()
    assert.equal((await data()).stats['trip-shots'], undefined)
    await p.mouse.move(195, 550)
    await p.mouse.down()
    await p.mouse.move(194, 580)
    await p.mouse.up()
    await p.waitForTimeout(1400)
    assert.equal((await data()).stats['ice-1-1-short'], 1)
    await p.mouse.move(195, 550)
    await p.mouse.down()
    await p.mouse.move(195, 612)
    await p.mouse.up()
    await p.waitForTimeout(180)
    await click('pause')
    await p.waitForTimeout(1750)
    assert.equal((await data()).stars['ice-1-1'], undefined)
    await click('close')
    await item('next').waitFor()
    assert.equal((await data()).stars['ice-1-1'], 7)
    const saved = await data()
    await click('replay')
    await item('next').waitFor()
    assert.deepEqual(await data(), saved)
    await click('next')
    await p.reload()
    await item('sound').waitFor()
    assert.equal(await p.locator('.title').innerText(), 'Easy Does It')
    await click('sound')
    await click('pause')
    await click('motion')
    await click('lang')
    await click('close')
    await p.reload()
    await item('pause').waitFor()
    const a = await data()
    assert(a.quiet && a.zh && a.low)
    await click('suit')
    await click('try7')
    await click('trial')
    assert(await item('equip').isDisabled())
    await screenshot(engine.name() + '-closet')
    await click('close')
    await click('map')
    await screenshot(engine.name() + '-map')
    await click('daily')
    await click('startDaily')
    await click('pause')
    await click('home')
    await p.setViewportSize({ width: 568, height: 320 })
    await click('pause')
    await click('pair')
    await click('startPair')
    for (let i = 0; i < 6; i++) {
      await p.keyboard.press('Space')
      await item('next').waitFor()
      if (i !== 5) await click('next')
    }
    assert((await p.locator('.result').textContent()).includes('共同获胜'))
    assert.deepEqual((await data()).stars, saved.stars)
    await p.setViewportSize({ width: 320, height: 568 })
    await click('pause')
    await click('home')
    await p.keyboard.press('ArrowUp')
    await p.keyboard.press('Space')
    await p.keyboard.press('r')
    await item('aim').waitFor()
    console.log(
      engine.name(),
      'drag, cancellation, pause, replay, language, skins, map, modes, rotation passed',
    )
    if (engine === webkit) return
    await p.goto('http://127.0.0.1:4175/')
    await click('pause')
    await click('lab')
    for (const status of ['empty', 'success', 'cancel', 'error']) {
      await click('test-fitting-' + status)
      await p.waitForFunction((s) => document.querySelector('dialog p')?.textContent.endsWith(s), status)
    }
    await click('return')
    await click('close')
    assert.equal(
      (await p.evaluate(() => localStorage.getItem('penguin-drift:mock:progress:1'))) !== null,
      true,
    )
    console.log('mock isolated build passed')
    await p.setViewportSize({ width: 1170, height: 780 })
    await p.goto(url)
    await p.evaluate(() => localStorage.clear())
    // Advance only the animation clock. All inputs go through visible game controls.
    await p.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      const start = performance.now()
      window.requestAnimationFrame = (fn) => raf((t) => fn(start + (t - start) * 6))
    })
    await p.reload()
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 11; j++) {
        const k = 'ice-' + (i + 1) + '-' + (j + 1)
        if (j === 10) {
          await click('map')
          await click('go' + (11 * i + j))
        }
        if ((i === 0 && j === 2) || (i === 7 && j === 9)) await screenshot('route-' + k)
        await win()
        if (i === 0 && (j === 3 || j === 8)) {
          await click('reset')
          await win()
        }
        assert.equal((await data()).stars[k], j === 10 ? 1 : 7, k)
        if (j === 9 || (j === 10 && i === 7)) await screenshot('win-' + k)
        if (j < 9) await click('next')
      }
      if (i < 7) await click('next')
      console.log('completed island', i + 1)
    }
    const all = await data()
    assert.equal(Object.keys(all.stars).length, 88)
    await click('map')
    await click('log')
    assert((await item('scene8').isEnabled()) && (await item('scene9').isEnabled()))
    await click('scene8')
    await click('pause')
    await click('suit')
    await click('try7')
    await click('equip')
    assert.equal((await data()).suit, 7)
    console.log('complete 88-course journey passed')
  } catch (e) {
    await screenshot('error-' + engine.name())
    throw e
  } finally {
    await b.close()
  }
}
try {
  await exercise(webkit)
  await exercise(chromium)
  assert.deepEqual(errors, [])
} finally {
  await real.close()
  await lab.close()
}
