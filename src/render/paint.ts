export type C = CanvasRenderingContext2D
export const ink = '#172e4a',
  white = '#fffdf1',
  gold = '#ffca38',
  red = '#ef4556'
export function end(g: C, c: string | CanvasGradient, s = '', w = 2) {
  if (c) {
    g.fillStyle = c
    g.fill()
  }
  if (s) {
    g.strokeStyle = s
    g.lineWidth = w
    g.stroke()
  }
}
export function oval(
  g: C,
  x: number,
  y: number,
  r: number,
  h: number,
  c: string | CanvasGradient,
  s = '',
  w = 2,
  a = 0,
) {
  g.beginPath()
  g.ellipse(x, y, r, h, a, 0, Math.PI * 2)
  end(g, c, s, w)
}
export function box(
  g: C,
  x: number,
  y: number,
  width: number,
  height: number,
  r: number,
  c: string | CanvasGradient,
  s = '',
  w = 2,
) {
  g.beginPath()
  g.roundRect(x, y, width, height, r)
  end(g, c, s, w)
}
export function poly(g: C, p: number[], c: string | CanvasGradient, s = '', w = 2) {
  g.beginPath()
  g.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  if (c) g.closePath()
  end(g, c, s, w)
}
export function line(g: C, p: number[], s: string, w = 2) {
  poly(g, p, '', s, w)
}
export function grad(g: C, y: number, h: number, ...colors: string[]) {
  const a = g.createLinearGradient(0, y, 0, y + h)
  colors.forEach((v, i) => a.addColorStop(i / (colors.length - 1), v))
  return a
}
export function star(g: C, x: number, y: number, r: number, c = white, s = '', n = 4) {
  const p = []
  for (let i = 0; i < 2 * n; i++) {
    const q = (i % 2 ? (n === 4 ? 0.31 : 0.56) : 1) * r
    p.push(x + Math.sin((Math.PI * i) / n) * q, y - Math.cos((Math.PI * i) / n) * q)
  }
  poly(g, p, c, s, r * 0.13)
}
export function text(g: C, x: number, y: number, t: string, size = 16, c = ink, s = '') {
  g.font = size + 'px Lilita, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (s) {
    g.strokeStyle = s
    g.lineWidth = size * 0.22
    g.strokeText(t, x, y)
  }
  g.fillStyle = c
  g.fillText(t, x, y)
}
export function seed(start = 32) {
  return () => (start = (Math.imul(start, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function transform(g: C, x: number, y: number, scale = 1, rot = 0) {
  g.save()
  g.translate(x, y)
  g.scale(scale, scale)
  g.rotate(rot)
}
