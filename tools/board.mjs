import { levels, guide } from '../src/levels/index.ts'
import { shot, simulate, distance, clamp } from '../src/physics/ice.ts'
import { objects } from '../src/render/field.ts'
import { rink } from '../src/render/shore.ts'
import { pip } from '../src/render/pip.ts'
import { oval } from '../src/render/paint.ts'
const $ = (s) => document.querySelector(s)
const board = $('#board'),
  heat = $('#heat'),
  g = board.getContext('2d'),
  menu = $('select')
for (const q of levels) menu.add(new Option(q.id + ' · ' + q.title[0]))
let c, r, drag, a, raf
function draw(n) {
  g.setTransform(1, 0, 0, 1, 13, 13)
  rink(g)
  objects(g, c, r, n, 0, false)
  const pos = r.path[n]
  for (const p of r.path) oval(g, p.x, p.y, 1.6, 1.6, '#193953')
  pip(g, c.start.x, c.start.y, 0.6)
  oval(g, pos.x, pos.y, 17, 17, '#ffffff94', r.win ? 'green' : 'red')
}
function replay() {
  cancelAnimationFrame(raf)
  r = simulate(c, shot(+$('#angle').value, +$('#power').value))
  $('#info').textContent =
    r.aim.angle +
    '° · ' +
    r.aim.power +
    '% · ' +
    r.dist.toFixed(2) +
    ' units · ' +
    (r.win ? 'win ' + r.bits : r.reason) +
    ' · ' +
    r.events.map((e) => e.kind).join(', ')
  $('textarea').value = JSON.stringify(c, null, 2)
  draw(r.path.length - 1)
}
function reset() {
  c = structuredClone(levels[menu.selectedIndex])
  $('#angle').value = guide(c).angle
  $('#power').value = guide(c).power
  heat.getContext('2d').clearRect(0, 0, 41, 41)
  a = null
  replay()
}
menu.onchange = $('#restore').onclick = reset
$('#angle').oninput = $('#power').oninput = replay
$('#play').onclick = () => {
  replay()
  const start = performance.now()
  function frame(t) {
    const n = Math.max(0, Math.min(Math.floor((t - start) * 0.12), r.path.length - 1))
    draw(n)
    if (n < r.path.length - 1) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
}
const point = (e) => ({
  x: (e.offsetX * 446) / board.clientWidth - 13,
  y: (e.offsetY * 570) / board.clientHeight - 13,
})
board.onpointerdown = (e) => {
  const pts = [
    c.start,
    c.goal,
    c.fish,
    ...c.bells,
    ...c.rocks,
    ...c.patches,
    ...(c.portal?.slice(0, 2) || []),
    ...[...c.walls, ...c.gates].flatMap((w) => [w.a, w.b]),
  ]
  const p = point(e)
  const q = pts.sort((l, u) => distance(l, p) - distance(u, p))[0]
  if (distance(q, p) < 38) {
    drag = q
    board.setPointerCapture(e.pointerId)
  }
}
board.onpointermove = (e) => {
  if (!drag) return
  const p = point(e)
  drag.x = clamp(Math.round(p.x), 17, 403)
  drag.y = clamp(Math.round(p.y), 17, 523)
  a = null
  heat.getContext('2d').clearRect(0, 0, 41, 41)
  replay()
}
board.onlostpointercapture = () => {
  drag = null
}
const get = (x, y) => shot(a.angle + (x - 20) * 0.5, a.power + (y - 20) * 0.5)
$('#scan').onclick = () => {
  a = r.aim
  const h = heat.getContext('2d')
  for (let y = 0; y < 41; y++)
    for (let x = 0; x < 41; x++) {
      const v = get(x, y),
        s = simulate(c, v, false)
      h.fillStyle =
        Math.abs(v.angle) > 90 || v.power < 5
          ? '#111'
          : s.bits === 7
            ? '#ffcf31'
            : s.win
              ? '#23c096'
              : '#487098'
      h.fillRect(x, y, 1, 1)
    }
}
heat.onclick = (e) => {
  if (!a) return
  const v = get(
    Math.floor((e.offsetX * 41) / heat.clientWidth),
    Math.floor((e.offsetY * 41) / heat.clientHeight),
  )
  $('#angle').value = v.angle
  $('#power').value = v.power
  $('#play').click()
}
reset()
