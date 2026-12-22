import { preview } from 'vite'
import { chromium } from 'playwright'
const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })
const browser = await chromium.launch()
try {
  const p = await browser.newPage()
  p.on('pageerror', console.log)
  await p.goto('http://127.0.0.1:4173')
  for (const [width, height] of [
    [1200, 800],
    [390, 844],
    [568, 320],
    [320, 568],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(450)
    await p.screenshot({ path: 'test-results/' + width + '.png' })
  }
} finally {
  await browser.close()
  await server.close()
}
