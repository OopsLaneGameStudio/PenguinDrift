import {
  type C,
  white,
  ink,
  gold,
  red,
  line,
  box,
  oval,
  poly,
  star,
  grad,
  seed,
  transform,
} from './paint.ts'
export const themes = [
  ['#51bdf9', '#fff4cc', '#77cdeb', '#2486c1', '#0d78b2'],
  ['#5292e3', '#cfebff', '#66a5de', '#306bb0', '#145093'],
  ['#ff9c92', '#ffedb3', '#ac96c3', '#78518e', '#23649e'],
  ['#70dad0', '#fff4c6', '#66ced4', '#2988ac', '#04608b'],
  ['#7883ef', '#ffcace', '#8691d8', '#455b9f', '#174687'],
  ['#283276', '#f38881', '#8067ab', '#403b7a', '#162955'],
  ['#141857', '#7763ce', '#664fb0', '#363082', '#17265f'],
  ['#10154d', '#27beaf', '#3d85ad', '#203771', '#102654'],
]
export function boat(g: C, x: number, y: number, k = 1) {
  transform(g, x, y, k)
  oval(g, 0, 14, 53, 6, '#fff9')
  line(g, [0, -58, 0, 1], ink, 4)
  poly(g, [0, -60, 26, -55, 0, -48], red, ink, 2)
  poly(g, [-5, -50, -32, -6, -5, -6], white, ink, 2.5)
  poly(g, [5, -44, 35, -6, 5, -6], gold, ink, 2.5)
  poly(g, [-43, -1, 45, -1, 31, 15, -26, 15], red, ink, 3)
  line(g, [-36, 4, 38, 4], white, 3)
  g.restore()
}
function fir(g: C, x: number, y: number, k: number) {
  transform(g, x, y, k)
  line(g, [0, 0, 0, -32], '#453555', 6)
  for (let j = 0; j < 3; j++) {
    const d = 23 - j * 4,
      z = -6 - 18 * j
    poly(g, [-d, z, 0, z - 37, d, z, 0, z + 4], '#176589', '#265280', 2)
    poly(g, [-d, z - 6, 0, z - 40, d, z - 6, 7, z - 9, -1, z - 4, -10, z - 10], '#ebffff')
  }
  g.restore()
}
function tower(g: C, x: number, y: number, k: number) {
  transform(g, x, y, k)
  line(g, [0, -125, 0, -164], ink, 3)
  poly(g, [1, -164, 37, -153, 0, -146], red, ink, 2)
  poly(g, [-29, 0, -16, -103, 16, -103, 29, 0], white, ink, 3)
  for (let i = 0; i < 2; i++) {
    const w = 27 - i * 5,
      y = -16 - i * 44
    poly(g, [-w, y, w, y, w - 3, y - 21, -w + 3, y - 21], red)
  }
  poly(g, [4, -100, 15, -103, 28, 0, 9, 0], '#49347831')
  box(g, -8, -18, 16, 19, 7, ink)
  box(g, -15, -127, 30, 26, 2, gold, ink, 4)
  line(g, [0, -126, 0, -100], ink, 3)
  box(g, -25, -105, 50, 8, 4, ink)
  poly(g, [-25, -127, 0, -145, 25, -127], red, ink, 3)
  oval(g, 0, -55, 6, 6, ink)
  g.restore()
}
export function shore(g: C, w: number, h: number, i: number, lights = 0) {
  const [sky, light, far, near, deep] = themes[i],
    b = h * 0.41,
    rng = seed(295)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.fillStyle = grad(g, 0, b, sky, light)
  g.fillRect(0, 0, w, b + 1)
  if (i > 4) for (let n = 0; n < 98; n++) star(g, rng() * w, rng() * b, rng() * 2.7, '#fff9')
  if (i === 7)
    for (let n = 0; n < 300; n++) {
      const q = n / 300,
        y = (0.18 + 0.06 * Math.sin(q * 11)) * h
      g.fillStyle = grad(g, 0, y, '#a1ffc600', '#76fbc28c', '#78bcff00')
      g.fillRect(q * w, 0, w / 298, y)
    }
  const sx = w * 0.78,
    sy = b * 0.46
  for (let n = 3; n > 0; n--) oval(g, sx, sy, (0.055 + n * 0.02) * h, (0.055 + n * 0.02) * h, '#fffbdd22')
  oval(g, sx, sy, h * 0.055, h * 0.055, i > 4 ? white : '#fff3aa')
  for (let n = 0; n < 7; n++) {
    const x = rng() * w,
      y = (0.06 + rng() * 0.7) * b
    g.save()
    g.globalAlpha = 0.34
    g.beginPath()
    for (let m = -2; m <= 2; m++) {
      g.moveTo(x + 23 * m + 34, y)
      g.ellipse(x + 23 * m, y - 4 * (2 - Math.abs(m)), 31, 8 + (2 - Math.abs(m)) * 6, 0, 0, Math.PI * 2)
    }
    g.fillStyle = white
    g.fill()
    g.restore()
  }
  for (let step = 0; step < 2; step++) {
    for (let x = -30; x < w + h * 0.26; x += h * (0.12 + rng() * 0.21)) {
      const y = (0.31 + step * 0.28 + rng() * 0.3) * b,
        d = b - y
      poly(g, [x - d * 1.4, b + 1, x, y, x + d * 1.3, b + 1], step ? near : far)
      poly(g, [x, y, x + d * 1.3, b + 1, x + 0.28 * d, b + 1, x + 0.14 * d, y + 0.41 * d], '#25277f2a')
      poly(
        g,
        [
          x - 0.62 * d,
          y + 0.45 * d,
          x,
          y,
          x + 0.56 * d,
          y + 0.43 * d,
          x + 0.24 * d,
          y + 0.32 * d,
          x + 0.16 * d,
          y + 0.43 * d,
          x - 0.11 * d,
          y + 0.26 * d,
          x - 0.34 * d,
          y + 0.46 * d,
          x - 0.4 * d,
          y + 0.37 * d,
        ],
        i > 4 ? '#a4cbf0' : '#f6fcff',
      )
    }
  }
  g.fillStyle = grad(g, b, h - b, far, deep, '#123868')
  g.fillRect(0, b, w, h - b)
  for (let n = 0; n < 170; n++) {
    const x = rng() * w,
      y = b + rng() * (h - b)
    box(g, x, y, rng() * 80 + 6, 1 + rng() * 4, 4, '#defdff35')
  }
  for (let n = 0; n < 24; n++) {
    const x = rng() * w,
      y = b + (0.04 + rng() * 0.98) * (h - b),
      a = 8 + 35 * rng() * (y / b)
    for (const dy of [a * 0.13, 0])
      poly(
        g,
        [
          x - a,
          y + dy,
          x - a * 0.55,
          y - a * 0.16 + dy,
          x + a * 0.52,
          y - a * 0.14 + dy,
          x + a,
          y + dy,
          x + a * 0.6,
          y + a * 0.17 + dy,
          x - a * 0.3,
          y + a * 0.17 + dy,
        ],
        dy ? '#53add5' : '#dbf9ff',
      )
  }
  const k = Math.min(w / 900, h / 720)
  for (let j = 0; j < 2; j++) {
    transform(g, j ? w : 0, b + 9, k)
    g.scale(j ? -1 : 1, 1)
    oval(g, 0, 6, 207, 16, '#5e9ac8')
    oval(g, 0, -3, 205, 15, '#f5fcff')
    for (let n = 0; n < 6; n++) fir(g, n * 27, -12, 0.8 + rng() * 0.9)
    if (!j) tower(g, 128, -7, 0.95)
    else
      for (let n = 0; n <= lights; n++) {
        transform(g, 154 - 37 * (n % 4), -14 + Math.floor(n / 4) * 12, 0.8)
        box(g, -22, -33, 44, 34, 2, n % 2 ? red : '#e99553', ink, 2)
        poly(g, [-29, -32, 0, -55, 29, -32], white, ink, 2)
        box(g, -10, -24, 16, 15, 2, gold, ink)
        g.restore()
      }
    oval(g, 58, -3, 61, 10, white)
    g.restore()
  }
  boat(g, w * 0.876, h * 0.63, k * 0.94)
}
export function rink(g: C) {
  g.lineJoin = 'round'
  g.lineCap = 'round'
  box(g, -10, 3, 440, 560, 42, '#10366166')
  box(g, -9, -1, 438, 559, 40, '#64b9e0', '#1c5882', 3)
  box(g, -10, -10, 440, 560, 40, white, '#225781', 3)
  box(g, -1, -1, 422, 542, 31, grad(g, 0, 543, '#84dbe9', '#b1f3f2', '#84ddf0'), '#399ac3', 3)
  g.save()
  box(g, 0, 0, 420, 540, 31, '')
  g.clip()
  const rng = seed()
  for (const x of [30, 130, 165, 340, 575, 620, 860]) {
    const w = rng() * 82
    poly(g, [x, 0, x + w, 0, x + w - 440, 540, x - 440, 540], '#f7ffff39')
  }
  for (let n = 0; n < 48; n++) {
    const x = rng() * 420,
      y = rng() * 540
    line(g, [x, y, x + rng() * 36, y - 4], '#fff5', 0.9)
    oval(g, x, y, 1 + rng() * 2, 1 + rng() * 2, '#fff6')
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const x = s > 0 ? 420 : 0,
        y = (i + 0.34) * 91
      line(g, [x, y, x, y + 32], '#55b8da99', 11)
    }
  line(g, [0, 391, 420, 391], '#fff5', 3)
  oval(g, 210, 435, 42, 42, '#fff2', '#fff9', 3)
  for (const x of [31, 385])
    for (const y of [73, 322, 488]) {
      line(g, [x, y, x + 12, y - 5, x + 20, y - 2, x + 43, y - 15], '#fff7', 1.5)
      line(g, [x + 12, y - 5, x + 11, y - 18], '#fff8', 1.5)
    }
  g.restore()
}
