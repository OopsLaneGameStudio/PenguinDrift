// Ice coordinates are independent of viewport size. Angles are clockwise from north.
export type Point = { x: number; y: number }
export type Shot = { angle: number; power: number }
export type Line = { a: Point; b: Point }
export type Rock = Point & { r: number; seal?: boolean; travel?: number }
export type Patch = Point & {
  w: number
  h: number
  kind: 'snow' | 'wind' | 'thin' | 'water'
  force?: number
}
export type Course = {
  id: string
  title: [string, string]
  island: number
  num: number
  secret: boolean
  start: Point
  goal: Point
  radius: number
  walls: Line[]
  rocks: Rock[]
  patches: Patch[]
  gates: Line[]
  bells: Point[]
  portal?: [Point, Point, number]
  skill: 'bull' | 'bank' | 'twice' | 'dry' | 'soft' | 'seal' | 'warp' | 'snow' | 'wind' | 'right'
  fish?: Point
}
export type EventName =
  | 'bank'
  | 'seal'
  | 'gate'
  | 'bell'
  | 'warp'
  | 'crack'
  | 'splash'
  | 'fish'
  | 'snow'
  | 'wind'
  | 'wrong'
export type Contact = Point & { tick: number; kind: EventName; part: number }
export const W = 420,
  H = 540,
  R = 17,
  rate = 120,
  friction = 350,
  revision = 1
export const xy = (x: number, y: number) => ({ x, y })
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const rad = Math.PI / 180
export function shot(angle: number, power: number): Shot {
  return { angle: Math.round(angle * 10) / 10, power: clamp(Math.round(power * 10) / 10, 0, 100) }
}
export const rockX = (rock: Rock, t: number) => rock.x + (rock.travel || 0) * Math.sin(t * 2.4)
export const perimeter: Line[] = [
  { a: xy(0, 0), b: xy(W, 0) },
  { a: xy(W, 0), b: xy(W, H) },
  { a: xy(0, H), b: xy(W, H) },
  { a: xy(0, 0), b: xy(0, H) },
]
function crosses(a: Point, b: Point, x: number, y: number, u: number, v: number) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const t = ((x - a.x) * dy - (y - a.y) * dx) / ((v - y) * dx - (u - x) * dy)
  if (!(t > 0 && t <= 1)) return false
  const dot = (x + t * (u - x) - a.x) * dx + (y + t * (v - y) - a.y) * dy
  return dot >= 0 && dot <= dx * dx + dy * dy
}
export function simulate(c: Course, input: Shot, record = true) {
  const aim = shot(input.angle, input.power)
  let { x, y } = c.start
  let vx = Math.sin(aim.angle * rad) * aim.power * 10,
    vy = -Math.cos(aim.angle * rad) * aim.power * 10
  let banks = 0,
    right = false,
    fish = false,
    warped = false,
    snow = false,
    wind = false,
    seal = false,
    bell = 0,
    wet = false,
    timeout = false
  let gateBits = 0,
    cracked = 0,
    exited = 0,
    closest = Infinity,
    slow = 0,
    tick = 0,
    lastHit = -10,
    prevHit = -1
  const events: Contact[] = [],
    path: Point[] = record ? [c.start] : []
  function mark(kind: EventName, part = 0) {
    if (record) events.push({ tick, x, y, kind, part })
  }
  // Earliest impact on a capsule or moving disc, in seconds from the current point.
  let hit = -1,
    nx = 0,
    ny = 0,
    dt = 0,
    wallV = 0
  function choose(time: number, a: number, b: number, id: number, speed = 0) {
    if (time < -1e-7 || time > dt || (vx - speed) * a + vy * b >= -0.00001) return
    dt = Math.max(0, time)
    nx = a
    ny = b
    hit = id
    wallV = speed
  }
  function disc(cx: number, cy: number, r: number, id: number, speed = 0) {
    const rx = x - cx,
      ry = y - cy,
      dx = vx - speed,
      m = dx * dx + vy * vy,
      k = rx * dx + ry * vy
    if (k >= 0 || !m) return
    const det = k * k - m * (rx * rx + ry * ry - r * r)
    if (det < 0) return
    const t = Math.max(0, (-k - Math.sqrt(det)) / m)
    if (t > dt) return
    const a = rx + t * dx,
      b = ry + t * vy,
      len = Math.sqrt(a * a + b * b)
    if (len > 0) choose(t, a / len, b / len, id, speed)
  }
  function segment({ a, b }: Line, id: number) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      len = Math.sqrt(dx * dx + dy * dy)
    const u = dx / len,
      v = dy / len,
      d = (y - a.y) * u - (x - a.x) * v,
      normal = vy * u - vx * v
    const side = d >= 0 ? 1 : -1
    if (normal * side < 0) {
      const t = (side * (R + 6) - d) / normal
      const f = (x - a.x + t * vx) * u + (y - a.y + t * vy) * v
      if (f >= 0 && f <= len) choose(t, -v * side, u * side, id)
    }
    disc(a.x, a.y, R + 6, id)
    disc(b.x, b.y, R + 6, id)
  }
  function triggers(ox: number, oy: number) {
    for (let i = 0; i < c.gates.length; i++) {
      const g = c.gates[i]
      if (!(gateBits & (1 << i)) && crosses(g.a, g.b, ox, oy, x, y)) {
        gateBits |= 1 << i
        mark('gate', i)
      }
    }
    for (let i = bell; i < c.bells.length; i++) {
      if (distance({ x, y }, c.bells[i]) < 31) {
        if (i === bell) {
          mark('bell', i)
          bell++
        } else if (record && events.at(-1)?.kind !== 'wrong') mark('wrong', i)
      }
    }
    if (!fish && c.fish && distance({ x, y }, c.fish) < 32) {
      fish = true
      mark('fish')
    }
    if (c.portal && !warped) {
      const [from, to, degrees] = c.portal
      if (distance({ x, y }, from) < 30) {
        const a = degrees * rad,
          cos = Math.cos(a),
          sin = Math.sin(a)
        const newX = cos * vx - sin * vy
        vy = sin * vx + cos * vy
        vx = newX
        warped = true
        x = to.x
        y = to.y
        mark('warp')
      }
    }
  }
  for (tick = 1; tick <= rate * 8; tick++) {
    let drag = friction
    for (let i = 0; i < c.patches.length; i++) {
      const a = c.patches[i],
        bit = 1 << i
      if (Math.abs(x - a.x) > a.w / 2 || Math.abs(y - a.y) > a.h / 2) {
        if (cracked & bit) exited |= bit
        continue
      }
      if (a.kind === 'water' || exited & bit) {
        wet = true
        mark('splash')
        break
      }
      if (a.kind === 'thin' && !(cracked & bit)) {
        cracked |= bit
        mark('crack', i)
      }
      if (a.kind === 'snow') {
        if (!snow) mark('snow')
        snow = true
        drag = friction * 3.1
      }
      if (a.kind === 'wind') {
        if (!wind) mark('wind')
        wind = true
        vx += (a.force || 0) / rate
      }
    }
    if (wet) break
    let left = 1 / rate
    for (let sub = 0; left > 1e-8 && sub < 6; sub++) {
      hit = -1
      dt = left
      if (vx < 0) choose((R - x) / vx, 1, 0, 3)
      if (vx > 0) choose((W - R - x) / vx, -1, 0, 1)
      if (vy < 0) choose((R - y) / vy, 0, 1, 0)
      if (vy > 0) choose((H - R - y) / vy, 0, -1, 2)
      for (let i = 0; i < c.walls.length; i++) segment(c.walls[i], 4 + i)
      for (let i = 0; i < c.rocks.length; i++) {
        const r = c.rocks[i],
          t = tick / rate - left
        disc(rockX(r, t), r.y, R + r.r, 20 + i, r.travel ? 2.4 * r.travel * Math.cos(t * 2.4) : 0)
      }
      const ox = x,
        oy = y
      x += vx * dt
      y += vy * dt
      left -= dt
      if (hit !== -1) {
        const impact = (vx - wallV) * nx + vy * ny
        const spring = hit >= 20 && c.rocks[hit - 20].seal
        const impulse = (spring ? 2.14 : 1.91) * impact
        vx -= impulse * nx
        vy -= impulse * ny
        x += nx * 0.001
        y += ny * 0.001
        if (impact < -12 && (hit !== prevHit || tick - lastHit > 6)) {
          banks++
          if (hit === 1) right = true
          if (spring) seal = true
          mark(spring ? 'seal' : 'bank', hit)
          lastHit = tick
          prevHit = hit
        }
      }
      triggers(ox, oy)
    }
    if (record) path.push({ x, y })
    const speed = Math.sqrt(vx * vx + vy * vy)
    const k = speed > 0 ? Math.max(0, 1 - drag / (rate * speed)) : 0
    vx *= k
    vy *= k
    const d = distance({ x, y }, c.goal)
    closest = Math.min(d, closest)
    if (!k) {
      if (++slow >= rate / 4) break
    } else slow = 0
  }
  timeout = tick > rate * 8
  const dist = distance({ x, y }, c.goal)
  const open = gateBits === (1 << c.gates.length) - 1 && bell === c.bells.length
  const win = !timeout && !wet && open && dist <= c.radius
  const trick = {
    bull: dist <= c.radius * 0.55,
    bank: banks >= 1,
    twice: banks >= 2,
    soft: aim.power <= 47,
    dry: !snow,
    snow,
    wind,
    warp: warped,
    seal,
    right,
  }[c.skill]
  const bits = win ? 1 + (fish ? 2 : 0) + (trick ? 4 : 0) : 0
  const reason = wet
    ? 'water'
    : timeout
      ? 'long'
      : !open
        ? 'locked'
        : closest <= c.radius
          ? 'long'
          : y > c.goal.y + 25
            ? 'short'
            : 'side'
  return { path, events, win, aim, bits, dist, reason, banks, open, fish, trick, end: { x, y }, wet }
}
export type Run = ReturnType<typeof simulate>
