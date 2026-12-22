import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const files = readdirSync('dist', { recursive: true }).filter((s) => s.includes('.') || s === '_headers')
let size = 0,
  compressed = 0
for (const name of files) {
  const b = readFileSync('dist/' + name)
  size += b.length
  compressed += gzipSync(b).length
  assert(!/mock|board|press|\.map$/.test(name))
  if (name.endsWith('.js')) assert(!/Studio lab|test-fitting|https?:\/\//.test(b.toString()))
}
assert(size <= 2000000 && compressed <= 1000000)
console.log('dist bytes', size, 'gzip', compressed)
const headers = readFileSync('dist/_headers', 'utf8')
for (const directory of ['assets', 'fonts'])
  assert(headers.includes('/' + directory + '/*\n  Access-Control-Allow-Origin: *'))
const server = await preview({
  plugins: [
    {
      name: 'pages-static-test',
      configurePreviewServer(s) {
        s.middlewares.use((req, res, next) => {
          if (/^\/(assets|fonts)\//.test(req.url)) res.setHeader('Access-Control-Allow-Origin', '*')
          next()
        })
      },
    },
  ],
  preview: { cors: false, host: '127.0.0.1', port: 4188, strictPort: true },
})
const b = await chromium.launch()
try {
  const url = 'http://127.0.0.1:4188/'
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  p.setDefaultTimeout(5000)
  await p.goto(url)
  await p.waitForSelector('[data-id=pause]')
  const client = await p.context().newCDPSession(p)
  const tap = (type, ...touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints })
  const start = { x: 195, y: 550, id: 1 },
    end = { x: 195, y: 612, id: 1 }
  await tap('touchStart', start)
  await tap('touchMove', end)
  await tap('touchStart', end, { x: 232, y: 455, id: 2 })
  await tap('touchEnd')
  await p.waitForTimeout(100)
  assert(await p.locator('[data-id=aim]').isVisible())
  await tap('touchStart', start)
  await tap('touchMove', end)
  await tap('touchEnd')
  await p.waitForSelector('[data-id=next]')
  assert.equal(await p.locator('.result .on').count(), 3)
  const q = await b.newPage()
  q.on('pageerror', console.error)
  q.on('console', (msg) => {
    if (msg.type() === 'error') console.log(msg.text())
  })
  await q.setContent('<iframe width="640" height="360" sandbox="allow-scripts" src="' + url + '"></iframe>')
  const frame = q.frameLocator('iframe')
  await frame.locator('[data-id=pause]').waitFor({ timeout: 5000 })
  assert.match(await frame.locator('#message').textContent(), /temporary/)
  await frame.locator('[data-id=aim]').click()
  await frame.locator('[data-id=launch]').click()
  await frame.locator('[data-id=next]').waitFor({ timeout: 5000 })
  console.log('touch, second pointer cancellation, embedded storage denial passed')
} finally {
  await b.close()
  await server.close()
}
