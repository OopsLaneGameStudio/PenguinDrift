import { type Course, type Run, type Point, rockX, distance, rate, rad, xy, clamp } from '../physics/ice.ts'
import {
  type C,
  oval,
  box,
  line,
  poly,
  grad,
  star,
  text,
  transform,
  white,
  gold,
  red,
  ink,
} from './paint.ts'
import { pip, colors, fish } from './pip.ts'
import { shore, rink, boat } from './shore.ts'
export function objects(
  g: C,
  c: Course,
  run: Run | undefined,
  tick: number,
  t: number,
  hug: boolean,
  aimRun?: Run,
) {
  const has = (name: string, id = 0) =>
    run?.events.some((e) => e.kind === name && e.part === id && e.tick <= tick)
  for (const [i, a] of c.patches.entries()) {
    const { w, h, kind } = a,
      water = kind === 'water' || has('crack', i)
    transform(g, a.x, a.y)
    box(
      g,
      -w / 2,
      -h / 2,
      w,
      h,
      6,
      water ? '#216092' : kind === 'snow' ? '#f6fdff' : kind === 'wind' ? '#7fedd4' : '#8caee2',
      water ? '#11385b' : kind === 'wind' ? '#3caaab' : '#539ccd',
      2,
    )
    g.save()
    g.clip()
    for (let j = 0; j < Math.max(1, Math.floor(h / 30)); j++)
      for (let n = 0; n < w / 40; n++) {
        const y = -h / 2 + 17 + 29 * j,
          x = -w / 2 + n * 40 + 18
        if (water) line(g, [x - 12, y, x - 5, y + 3, x + 1, y, x + 9, y + 3, x + 16, y], '#9cecff', 2)
        else if (kind === 'wind') {
          const d = Math.sign(a.force!),
            u = x + d * (((t * 0.86) % 1) - 0.5) * 32
          line(g, [u - 6 * d, y - 7, u + 3 * d, y, u - 6 * d, y + 7], '#167c89', 4)
        } else if (kind === 'snow') {
          oval(g, x, y, 8, 3, '#c0e3f6')
          oval(g, x + 10, y - 8, 3, 2, '#c0e3f6')
        } else line(g, [x - 20, y + 4, x - 8, y - 6, x, y + 3, x + 3, y - 1, x + 11, y + 13], '#4d71aa', 2)
      }
    g.restore()
    g.restore()
  }
  const target = c.goal,
    r = c.radius,
    open = c.gates.every((_, i) => has('gate', i)) && c.bells.every((_, i) => has('bell', i))
  transform(g, target.x, target.y)
  oval(g, 0, 0, r + 5, r + 5, '#fff9')
  oval(g, 0, 0, r, r, open ? '#ffe580' : '#dce9f3', open ? '#ce7221' : '#426387', 3)
  oval(g, 0, 0, r - 7, r - 7, '', white, 3)
  oval(g, 0, 0, r * 0.55, r * 0.55, open ? '#ffb33e' : '#93b7cd', white, 3)
  if (open) {
    star(g, 0, 0, r * 0.32, white, '#df8323', 5)
    for (let i = 0; i < 4; i++) {
      const a = t * 0.2 + (i * Math.PI) / 2
      star(g, Math.cos(a) * (r + 3), Math.sin(a) * (r + 3), 5 + 2 * Math.sin(t * 4 + i))
    }
  } else {
    box(g, -8, -12, 16, 20, 8, '', ink, 4)
    box(g, -12, -3, 24, 16, 3, ink)
    oval(g, 0, 4, 2, 3, white)
  }
  if (!hug) {
    const at = run?.path[tick],
      watch = at ? clamp((at.x - target.x) / 70, -1, 1) : 0
    const approaching = at && distance(at, target) < r + 30
    pip(g, 0, Math.max(-r + 6, 29 - target.y), 0.77, t, c.island, approaching ? 'hug' : 'idle', watch, true)
  }
  g.restore()
  if (c.skill === 'right')
    for (let i = 0; i < 6; i++) line(g, [415, 201 + i * 21, 407, 209 + i * 21, 415, 217 + i * 21], red, 4)
  for (const w of c.walls) {
    const p = [w.a.x, w.a.y, w.b.x, w.b.y]
    line(g, p, '#16466c', 15)
    line(g, p, '#428fd5', 11)
    line(
      g,
      p.map((v, i) => v - (i % 2 ? 2 : 0)),
      white,
      4,
    )
  }
  for (const rock of c.rocks) {
    const x = rockX(rock, tick / rate),
      y = rock.y,
      r = rock.r
    if (rock.travel) {
      line(g, [rock.x - rock.travel, y, rock.x + rock.travel, y], '#478fba', 4)
      for (const d of [rock.travel, -rock.travel]) oval(g, rock.x + d, y, 5, 5, white, ink, 2)
    }
    transform(g, x, y, r / 30)
    oval(g, 0, 4, 31, 30, '#1376ae55')
    oval(g, 0, 0, 30, 30, rock.seal ? '#9c91ab' : '#419acc', ink, 2.5)
    if (rock.seal) {
      oval(g, 0, 7, 19, 13, white)
      for (const j of [-1, 1]) {
        oval(g, j * 12, -7, 2.6, 3.5, ink)
        for (let i = 0; i < 2; i++) line(g, [11 * j, 6 + i * 4, 24 * j, 2 + i * 10], ink, 1.5)
      }
      oval(g, 0, 2, 6, 4, ink)
      line(g, [-6, 10, 0, 7, 6, 10], ink)
    } else {
      oval(g, 0, -5, 27, 23, '#76cde8', '#23679b')
      oval(g, 0, -8, 25, 19, white)
      star(g, 0, -9, 11, '#99e4f5')
    }
    g.restore()
  }
  c.gates.forEach(({ a, b }, i) => {
    const on = has('gate', i),
      color = on ? '#169c82' : red
    g.setLineDash([6, 6])
    line(g, [a.x, a.y, b.x, b.y], color, 4)
    g.setLineDash([])
    for (const [j, p] of [a, b].entries()) {
      line(g, [p.x, p.y, p.x, p.y - 32], ink, 3)
      oval(g, p.x, p.y, 4, 4, white, ink)
      poly(g, [p.x, p.y - 33, p.x + (j ? -1 : 1) * 19, p.y - 25, p.x, p.y - 17], color, ink)
    }
  })
  if (c.portal)
    for (const [i, p] of c.portal.slice(0, 2).entries()) {
      if (typeof p === 'number') continue
      oval(g, p.x, p.y, 30, 30, i ? '#fc8991' : '#9354cf', ink, 2)
      g.setLineDash([7, 6])
      oval(g, p.x, p.y, 24, 24, '', white, 3)
      g.setLineDash([])
      text(g, p.x, p.y, i ? 'OUT' : 'IN', 16, ink, white)
      if (i === 1) {
        const entry = c.portal[0],
          j = (aimRun || run)?.events.find((e) => e.kind === 'warp')?.tick
        const next = j === undefined ? undefined : (aimRun || run)?.path[j + 1]
        // The idle arrow shows the nominal exit for a straight approach.
        const angle = next
          ? Math.atan2(next.y - p.y, next.x - p.x)
          : Math.atan2(entry.y - c.start.y, entry.x - c.start.x) + c.portal[2] * rad
        transform(g, p.x, p.y, 1, angle)
        poly(g, [26, -7, 39, 0, 26, 7], gold, ink, 2)
        g.restore()
      }
    }
  c.bells.forEach(({ x, y }, i) => {
    oval(g, x, y, 20, 20, has('bell', i) ? '#67daaa' : '#cb8ee7', ink, 2)
    oval(g, x, y - 20, 5, 4, gold, ink)
    text(g, x, y + 1, String(i + 1), 21, has('bell', i) ? white : ink)
  })
  if (c.fish && !has('fish')) {
    const { x, y } = c.fish
    oval(g, x, y, 23, 23, '#fff7', white, 2)
    fish(g, x + 2, y, 1.06, t)
    star(g, x + 14, y - 14, 5 + 2 * Math.sin(t * 5), gold)
  }
}
function trace(g: C, r: Run, n: number, color: string, size: number, step = 13) {
  let last = r.path[0]
  for (let i = 1; i <= n; i++) {
    const p = r.path[i]
    if (distance(p, last) < step) continue
    last = p
    oval(g, p.x, p.y, size, size, color)
  }
}
function gesture(g: C, y: number, t: number) {
  const q = (t * 0.65) % 1
  transform(g, 210, y)
  line(g, [0, 0, 0, 47], '#17638c', 4)
  line(g, [-8, 39, 0, 48, 8, 39], '#17638c', 4)
  transform(g, 10, 6 + q * 36, 1, -0.27)
  box(g, -5, -5, 11, 26, 6, white, ink, 2.4)
  box(g, -6, 8, 27, 22, 8, white, ink, 2.5)
  line(g, [-7, 13, -1, 22], ink, 10)
  line(g, [-7, 13, -1, 22], white, 5)
  box(g, -4, 3, 8, 16, 4, white)
  line(g, [5, 8, 5, 13], ink, 2)
  g.restore()
  g.restore()
}
export type Scene = {
  c: Course
  suit: number
  t: number
  low: boolean
  tick: number
  run?: Run
  preview?: Run
  ghost?: Run
  help: boolean
  first: boolean
  celebrate: number
  ending: number
  friends: number
}
export class Stage {
  g: C
  bg = document.createElement('canvas')
  x = 0
  y = 0
  k = 1
  w = 0
  h = 0
  dpr = 1
  key = ''
  canvas: HTMLCanvasElement
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.g = canvas.getContext('2d')!
    this.resize()
  }
  resize(light = false) {
    this.w = innerWidth
    this.h = innerHeight
    this.key = ''
    this.dpr = light
      ? 1
      : Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(3500000 / (this.w * this.h))))
    this.canvas.width = this.bg.width = Math.round(this.w * this.dpr)
    this.canvas.height = this.bg.height = Math.round(this.h * this.dpr)
    const area = document.getElementById('ice')!.getBoundingClientRect()
    this.k = Math.min(area.width / 446, area.height / 574)
    this.x = area.x + area.width / 2 - 210 * this.k
    this.y = area.y + area.height / 2 - 274 * this.k
  }
  point(x: number, y: number): Point {
    return xy((x - this.x) / this.k, (y - this.y) / this.k)
  }
  draw(s: Scene) {
    const { c, run, tick, preview, ghost, low, celebrate, suit } = s,
      t = low ? 0 : s.t,
      g = this.g
    const key = c.island + '-' + s.friends
    if (this.key !== key) {
      const b = this.bg.getContext('2d')!
      b.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
      shore(b, this.w, this.h, c.island, s.friends)
      transform(b, this.x, this.y, this.k)
      rink(b)
      b.restore()
      this.key = key
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(this.bg, 0, 0)
    g.scale(this.dpr, this.dpr)
    g.lineJoin = 'round'
    g.lineCap = 'round'
    if (!low)
      for (let i = 0; i < 50; i++)
        oval(
          g,
          (i * 173 + Math.sin(t + i) * 9) % this.w,
          (i * 17.35 + t * (7 + (i % 12))) % this.h,
          1 + (i % 3),
          1 + (i % 3),
          '#ffffff98',
        )
    transform(g, this.x, this.y, this.k)
    if (!low) {
      g.globalAlpha = 0.075
      for (let j = 0; j < 3; j++)
        fish(g, 42 + j * 158 + 23 * Math.sin(t * 0.47 + j), 158 + 110 * j, 0.73, t)
      g.globalAlpha = 1
    }
    if (ghost && !celebrate) {
      trace(g, ghost, ghost.path.length - 1, '#1476a75e', 2, 9)
      const { x, y } = ghost.end
      oval(g, x, y, 14, 14, '#fff5', '#32769b', 2)
      text(g, x, clamp(y + 26, 13, 527), ghost.aim.power + '%', 14, ink, white)
      if (ghost.reason === 'long') {
        const p = ghost.path.find((p) => distance(p, c.goal) <= c.radius)
        if (p) star(g, p.x, p.y, 12, red)
      }
    }
    if (!s.ending || !celebrate) objects(g, c, run, tick, t, celebrate > 0, preview)
    if (preview) {
      const stop = preview.path.length - 1,
        impact = preview.events.find((e) => ['bank', 'seal', 'warp'].includes(e.kind))
      const last = s.help || !impact ? stop : Math.min(stop, impact.tick + 8)
      trace(g, preview, last, ink, 3.5)
      const { x, y } = preview.path[last]
      if ((s.help || c.island === 0) && last === stop) {
        g.setLineDash([4, 5])
        oval(g, x, y, 17, 17, '#fff5', ink, 2)
        g.setLineDash([])
      }
      transform(g, c.start.x, c.start.y)
      for (let i = 0; i < 20; i++) {
        const a = ((i + 1) * Math.PI) / 21
        line(
          g,
          [Math.cos(a) * 38, Math.sin(a) * 38, Math.cos(a) * 46, Math.sin(a) * 46],
          i * 5 < preview.aim.power ? (i > 15 ? red : gold) : '#fff9',
          5,
        )
      }
      text(g, 0, 61, preview.aim.power + '%', 20, ink, white)
      g.restore()
    }
    const p = run?.path[tick] || c.start
    if (run && !celebrate) {
      for (let i = Math.max(1, tick - 42); i < tick; i += 2) {
        const pt = run.path[i],
          f = 1 - (tick - i) / 46
        oval(g, pt.x, pt.y, 13 * f, 13 * f, '#ffffff51')
        if (!low && i % 4 === 1) {
          const x = pt.x + Math.sin(i) * 11,
            y = pt.y + Math.cos(i) * 11
          if (suit === 1 || suit === 5) oval(g, x, y, 5 * f, 5 * f, '', colors[suit])
          else if (suit === 2) fish(g, x, y, 0.36 * f)
          else if (suit === 3) text(g, x, y, '♪', 15 * f, colors[suit])
          else
            star(g, x, y, 7 * f, colors[suit], suit === 7 ? white : '', suit === 4 ? 7 : suit === 6 ? 5 : 4)
        }
      }
      for (const e of run.events) {
        const q = (tick - e.tick) / 50
        if (q < 0 || q >= 1 || low) continue
        g.globalAlpha = 1 - q
        oval(g, e.x, e.y, 14 + q * 31, 14 + q * 31, '', white, 4)
        if (e.kind === 'fish') fish(g, e.x, e.y - 49 * q, 1, t)
        else
          for (let j = 0; j < 6; j++)
            star(g, e.x + Math.cos(j * 1.05) * q * 50, e.y + Math.sin(j * 1.05) * q * 50, 6, white)
        g.globalAlpha = 1
      }
    }
    const look = Math.sin(((preview || run)?.aim.angle || 0) * rad)
    if (celebrate) {
      const { x, y } = c.goal,
        f = low ? 1 : Math.min(1, celebrate * 1.8),
        hop = low ? 0 : Math.abs(Math.sin(celebrate * (5 + suit * 0.4))) * 9
      if (run && run.banks && !s.ending) {
        trace(g, run, tick, '#fff9', 3)
        run.events.forEach((e, i) => {
          if (celebrate > i * 0.08) star(g, e.x, e.y, 8, gold, ink, 5)
        })
      }
      const spin = run && run.dist <= c.radius * 0.55 ? Math.cos(f * Math.PI * 2) : 1
      pip(g, x + 17 * spin, y - hop - (1 - f) * c.radius, 0.95, t, c.island, 'hug', 0, true)
      if (!low && run && run.dist <= c.radius * 0.55 && celebrate < 1) {
        g.globalAlpha = 1 - celebrate
        oval(g, x, y, 20 + celebrate * 108, 20 + celebrate * 108, '', gold, 5)
        g.globalAlpha = 1
      }
      pip(
        g,
        p.x * (1 - f) + (x - 17 * spin) * f,
        p.y * (1 - f) + (y - hop + 6) * f,
        1,
        t,
        s.ending === 10 ? 7 : suit,
        'hug',
      )
      text(g, x, y - 58 - hop, '♥', 33, red, white)
      if (!low && celebrate < (s.ending ? 5 : 1.45))
        for (let i = 0; i < 36; i++) {
          const a = i * 2.4,
            r = (celebrate * 1.3 + (i % 7) * 0.12) % 2
          star(
            g,
            x + Math.cos(a) * r * 100,
            y + Math.sin(a) * r * 95 + r * r * 18,
            6 * (2 - r),
            [gold, red, white][i % 3],
          )
        }
      if (s.ending)
        finale(g, s.ending - 1, t, low ? 3 : celebrate, Math.max(s.friends, Math.min(8, s.ending)))
    } else {
      oval(g, p.x, p.y + 16, 23, 7, '#1677a94d')
      const near = run && distance(p, c.goal) < c.radius + 28 && run.open
      const bump = run?.events.find(
        (e) => e.tick <= tick && tick - e.tick <= 20 && (e.kind === 'seal' || e.kind === 'bank'),
      )
      const kick = !low && bump ? Math.max(0, 1 - (tick - bump.tick) / 20) : 0
      const missed = run && tick >= run.path.length - 2 && !run.win
      transform(g, p.x, p.y - 8 * kick, 1, kick * 0.35)
      g.scale(1 + kick * 0.11, 1 - kick * 0.15)
      pip(
        g,
        0,
        0,
        run ? 0.93 : 1.16,
        t,
        suit,
        preview ? 'aim' : run ? (missed ? 'oops' : near ? 'hug' : 'slide') : 'idle',
        look,
      )
      if (missed)
        text(g, 0, -42, run.reason === 'short' ? '↑' : run.reason === 'long' ? '↓' : '!', 24, red, white)
      g.restore()
      if (s.first && !run && !preview) gesture(g, p.y + 36, t)
    }
    g.restore()
  }
}
function finale(g: C, i: number, t: number, elapsed: number, friends: number) {
  g.save()
  box(g, 0, 0, 420, 540, 30, '')
  g.clip()
  const f = Math.min(elapsed / 2, 1)
  if (i === 9) {
    for (let j = 0; j < 12; j++) star(g, 30 + 32 * j, 180 + 34 * Math.sin(t + 2 * j), 8, gold, ink, 5)
  }
  if (i === 7 || i === 9) {
    for (let n = 0; n < 74; n++) {
      const y = 220 + Math.sin(n * 0.15 + t) * 36
      box(g, n * 6, y, 7, 118, 4, grad(g, y, 118, '#20d8a900', '#32e7aace', '#e09cff00'))
    }
  }
  if (i === 0) {
    for (let j = 0; j < 12; j++) star(g, 80 + j * 22, 210 + 32 * Math.cos(j * 0.38 + t), 4 + f * 2, white)
  }
  boat(g, 430 - f * 116, 226 + 4 * Math.sin(t * 2), 1.3)
  for (let j = 0; j < Math.min(8, friends); j++) {
    const x = friends === 1 ? 210 : 52 + (j * 316) / (friends - 1),
      y = 301 - 12 * Math.sin(t * 5 + j)
    pip(g, x, y, 0.79, t + j, j, 'hug', 0, true)
    if (i === 8) {
      if (j % 2 === 0) {
        oval(g, x, y + 21, 14, 7, red, ink)
        line(g, [x - 11, y + 20, x + 8, y + 6], gold, 3)
      } else {
        line(g, [x - 10, y + 14, x + 17, y - 2], ink, 4)
        oval(g, x - 4, y + 10, 9, 7, gold, ink)
      }
    }
    if (i >= 6) text(g, x, 249 - 9 * Math.sin(t * 4 + j), '♫', 22, ink, white)
  }
  if (i === 1)
    for (let j = 0; j < 6; j++) {
      const y = 203 + 16 * Math.sin(j + t)
      oval(g, 46 + j * 66, y, 14, 14, j <= elapsed * 3 ? gold : red, ink)
      star(g, 46 + j * 66, y, 9, white)
    }
  if (i === 2) {
    const x = 114 + Math.sin(t * 3) * 23
    line(g, [x - 22, 258, x, 187], ink, 2)
    fish(g, x, 185, 2, t)
    pip(g, x - 22, 248, 0.79, t, 0, 'slide', 0.8)
  }
  if (i === 4) {
    transform(g, 115, 207, 1.6, -0.2)
    poly(g, [-28, 0, -47, -20, -47, 20], '#3695ce', white)
    poly(g, [-28, 0, -9, -18, 16, -13, 33, 0, 17, 13, -12, 17], '#71caee', white)
    line(g, [-9, -18, 1, 0, -12, 17], white)
    star(g, 18, -4, 5, white)
    g.restore()
  }
  if (i === 3)
    for (let j = 0; j < 4; j++) {
      const x = 64 + 54 * j,
        y = 220 - 14 * Math.sin(t * 3 + j)
      oval(g, x, y, 22, 22, '#aea0be', ink)
      oval(g, x, y + 6, 13, 9, white)
      oval(g, x, y + 1, 5, 3, ink)
      for (const d of [-1, 1]) oval(g, x + d * 8, y - 7, 2, 3, ink)
      if (j === Math.floor(elapsed * 2) % 4) star(g, x, y - 37, 12, gold, ink)
    }
  if (i === 5)
    for (let j = 0; j < 7; j++) {
      const y = 265 - Math.min(elapsed, 5) * 24 + Math.sin(t + j) * 6
      oval(g, 30 + j * 55, y, 13, 17, red, ink)
      star(g, 30 + j * 55, y, 9, gold)
    }
  g.restore()
}
