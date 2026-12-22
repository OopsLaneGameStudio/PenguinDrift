import './style.css'
import { Stage } from './render/field.ts'
import { pip, fish, colors } from './render/pip.ts'
import { shore } from './render/shore.ts'
import { oval, gold } from './render/paint.ts'
import { levels, number, guide, fishGuide, islands } from './levels/index.ts'
import {
  shot,
  simulate,
  clamp,
  rate,
  rad,
  distance,
  type Course,
  type Run,
  type Shot,
  type Point,
} from './physics/ice.ts'
import {
  Vault,
  award,
  tally,
  unlock,
  suits,
  suggest,
  daily,
  today,
  dailyCourse,
  Match,
} from './save/progress.ts'
import { Session, Sound } from './platform/session.ts'
import { icon, btn, stars } from './ui/icons.ts'
import { outfits, clue, story, tricks, misses } from './ui/copy.ts'

const mock = import.meta.env.MODE === 'mock'
const el = (id: string) => document.getElementById(id)!
const canvas = el('game') as HTMLCanvasElement,
  stage = new Stage(canvas),
  hud = el('controls'),
  panel = el('panel') as HTMLDialogElement
const vault = new Vault(mock, matchMedia('(prefers-reduced-motion:reduce)').matches),
  p = vault.data
const session = new Session(),
  sound = new Sound()
const l = (en: string, zh: string) => (p.zh ? zh : en)
const name = (c: Course) => l(...c.title)
const round = (id: string, label: string, key = id, cls = '') => btn(id, label, key, 'round ' + cls)
const row = (s: string) => '<div class="row">' + s + '</div>'
const para = (s: string) => '<p>' + s + '</p>'
const resume = () => levels.find((q) => q.id === p.cursor)!
type Mode = 'trip' | 'daily' | 'match'
let c = resume(),
  mode: Mode = 'trip',
  mapIsland = c.island,
  suitIndex = p.suit,
  match = new Match(),
  day = today()
let run: Run | undefined, preview: Run | undefined, ghost: Run | undefined
let aim = shot(0, 45),
  drag: (Point & { id: number }) | undefined
let sliders = false,
  help = false,
  assisted = false,
  showing = false,
  replaying = false,
  wasReplay = false,
  finished = false,
  paused = false
let remembered = false
let time = 0,
  elapsed = 0,
  tick = 0,
  eventIndex = 0,
  celebrate = 0,
  ending = 0,
  failures = 0,
  repeat = 0
let notice = 0,
  result = '',
  rewards = '',
  paintMini: (() => void) | undefined
let lost = 0,
  light = false
const stats = (k: string) => {
  p.stats[k] = (p.stats[k] || 0) + 1
}
function toast(s: string, ms = 2100) {
  el('message').textContent = s
  clearTimeout(notice)
  notice = window.setTimeout(() => (el('message').textContent = ''), ms)
}
function save() {
  vault.write()
  if (vault.temporary) toast(l('Progress is temporary on this device.', '当前设备只能临时保存进度。'), 4000)
}
function cancel(stopping = true) {
  drag = undefined
  preview = undefined
  showing = false
  sliders = false
  if (!run && stopping) session.play(false)
}
function close() {
  if (panel.open) panel.close()
  panel.dataset.page = ''
  paintMini = undefined
  paused = false
  if (run && !finished && !replaying) session.play(true)
  render()
}
function reset(keep = false) {
  if (keep && run && !finished && !replaying && !run.win && tick >= run.path.length - 1) ghost = run
  session.play(false)
  sound.slide(0)
  cancel()
  run = undefined
  celebrate = ending = elapsed = tick = eventIndex = 0
  finished = replaying = wasReplay = false
  if (keep && !help) assisted = false
  if (!keep) {
    help = assisted = false
    ghost = undefined
    failures = repeat = 0
    aim = shot(0, 45)
  }
  remembered = false
  result = rewards = ''
  close()
}
function load(q: Course, m: Mode = 'trip') {
  c = q
  mapIsland = c.island
  mode = m
  if (m === 'trip') {
    p.cursor = c.id
    save()
  }
  reset()
}
function display(v: Shot) {
  aim = shot(clamp(v.angle, -180, 180), Math.max(4, v.power))
  preview = simulate(c, aim)
  if (sliders) {
    for (const key of ['angle', 'power'] as const) {
      const input = el(key) as HTMLInputElement
      input.value = String(aim[key])
      el(key + 'Val').textContent = aim[key] + (key === 'angle' ? '°' : '%')
    }
  }
}
function fire(v: Shot, replay = false) {
  if (run || paused || document.hidden || v.power < 4) return
  if (mode === 'daily' && day !== today()) {
    day = today()
    load(dailyCourse(day), 'daily')
    toast(l('A new daily route is ready!', '今日航线已更新！'))
    return
  }
  cancel(false)
  toast('')
  run = simulate(c, v)
  elapsed = tick = eventIndex = 0
  replaying = replay
  if (!replay) {
    session.play(true)
    stats(mode + '-shots')
    if (mode === 'trip') stats(c.id + '-shots')
  }
  sound.note(-8 + p.suit, 0.22, 0, 'triangle')
  render()
}
function finalText() {
  if (!run) return ''
  if (failures >= 3) return l('You got it, Pip!', '这次做到了！')
  if (run.dist <= c.radius * 0.55) return l('Right on the beak!', '正中小嘴！')
  if (run.banks >= 2) return l('Pinball penguin!', '弹弹小企鹅！')
  return l('Hug delivered!', '拥抱送达！')
}
function finish() {
  if (!run) return
  session.play(false)
  sound.slide(0)
  if (replaying) {
    if (wasReplay) {
      finished = true
      replaying = false
      celebrate = run.win ? 1 : 0
      render()
    } else reset(true)
    return
  }
  if (mode === 'match') {
    match.submit(run)
    result =
      match.round === 3
        ? match.points[0] === match.points[1]
          ? l('Shared victory!', '共同获胜！')
          : l('Winner · P', '获胜者 · P') + (match.points[0] > match.points[1] ? 1 : 2)
        : l('Next · P', '下一位 · P') + (match.player + 1)
    const metres = (v: number) => (isFinite(v) ? v.toFixed(1) : '—')
    rewards =
      'P1 ' +
      metres(match.distances[0]) +
      '  /  P2 ' +
      metres(match.distances[1]) +
      ' · ' +
      l('Score ', '比分 ') +
      match.points.join(' – ')
  } else if (!run.win) {
    failures++
    repeat = ghost?.reason === run.reason ? repeat + 1 : 1
    if (mode === 'trip') stats(c.id + '-' + run.reason)
    save()
    sound.tune([-3, -8])
    reset(true)
    return
  } else if (mode === 'daily') {
    daily(p, day, run.dist)
    save()
    result = l('Daily delivered!', '今日达成！')
    rewards =
      l('Best distance ', '最佳距离 ') +
      p.daily.best.toFixed(1) +
      ' · ' +
      p.daily.streak +
      l(' day streak', ' 天连续打卡')
  } else {
    const before = tally(p),
      owned = suits(p),
      first = !p.stars[c.id],
      prior = p.stars[c.id] || 0
    award(p, c, run, assisted)
    stats(c.id + '-wins')
    const next = suggest(p, c)
    p.cursor = next.id
    save()
    const after = tally(p),
      bonus: string[] = []
    if (first && c.num === 10) {
      ending = c.island + 1
      if (c.island === 7) bonus.push(l('Home at last', '终于回家'))
    }
    if (!before.aurora && after.aurora) {
      if (!ending) ending = 10
      bonus.push(l('240 stars', '满星'))
    }
    if (!before.band && after.band) {
      if (!ending) ending = 9
      bonus.push(l('Ice band', '冰上乐队'))
    }
    suits(p).forEach((on, i) => {
      if (on && !owned[i]) bonus.push('✦ ' + l(...outfits[i]))
    })
    if (c.secret && first) bonus.push(l('Stamp earned', '获得航海印章'))
    if (
      !c.secret &&
      tally(p, c.island).stars >= 18 &&
      tally(p, c.island).stars - countNew(prior, p.stars[c.id]) < 18
    )
      bonus.push(l('Secret route open', '隐藏航线开放'))
    result = ending ? l(...story[ending - 1]) : finalText()
    rewards =
      bonus.join(' · ') || (run.bits === 7 ? l('Perfect drift', '完美滑行') : l('Best so far', '累计成果'))
    if (assisted) rewards += l(' · Assisted', ' · 辅助')
  }
  finished = true
  celebrate = run.win ? 0.001 : 0
  const melody = run.events
    .filter((e) => ['bank', 'bell', 'seal', 'gate'].includes(e.kind))
    .slice(-4)
    .map((e, i) => [0, 2, 4, 7, 9][(e.part + i) % 5])
  sound.tune(
    ending ? [0, 2, 4, 7, 9, 12, 9, 16] : run.win ? [...melody, 0, 4, 7, 12 + (p.suit % 3)] : [-3, -5],
    ending ? 0.19 : 0.1,
  )
  render()
}
function countNew(prev: number, next: number) {
  return [1, 2, 4].filter((n) => !(prev & n) && next & n).length
}
function playRecord(s: Shot, back = false) {
  if (back && run) {
    finished = false
    celebrate = elapsed = tick = eventIndex = 0
    wasReplay = replaying = true
    render()
  } else {
    reset(true)
    fire(s, true)
  }
}
function render() {
  const trip = mode === 'trip',
    pair = mode === 'match'
  document.documentElement.lang = p.zh ? 'zh-CN' : 'en'
  document.body.classList.toggle('low', p.low)
  const title = pair
    ? l('Round ', '回合 ') + Math.min(3, match.round + 1) + ' · P' + (match.player + 1)
    : !trip
      ? l('Daily drift', '每日一滑')
      : l(...islands[c.island]) + '  ·  ' + number(c)
  canvas.ariaLabel = name(c) + ' · ' + l(...clue(c))
  const header =
    '<div class="logo">Penguin<b>Drift</b></div><div class="heading"><span class="label">' +
    title +
    '</span><span class="title">' +
    name(c) +
    '</span>' +
    (trip && !c.secret
      ? '<button data-id="goals" aria-label="' +
        l('Star goals', '星星目标') +
        '">' +
        stars(p.stars[c.id] || 0) +
        '</button>'
      : '') +
    '</div>'
  const top =
    '<div class="top">' +
    round('sound', p.quiet ? l('Unmute', '开启声音') : l('Mute', '静音'), p.quiet ? 'mute' : 'volume') +
    round('pause', l('Pause', '暂停')) +
    '</div>'
  const map = round('map', l('Voyage', '航海图'), 'map', 'primary'),
    again = round('reset', l('Try again', '重来'))
  let content = ''
  if (finished) {
    const more = pair
      ? match.round === 3
        ? l('Rematch', '再比一场')
        : l('Pass device', '交换设备')
      : !trip
        ? l('Continue voyage', '继续旅程')
        : tally(p).aurora && tally(p).band
          ? l('Voyage', '航海图')
          : l('Next', '继续')
    const goals = trip && !c.secret ? stars(p.stars[c.id] || 0) : ''
    content =
      '<div class="result" role="status"><strong>' +
      result +
      '</strong>' +
      goals +
      '<small>' +
      rewards +
      '</small>' +
      row(
        (pair ? '' : again + round('replay', l('Replay', '回放'), 'play')) +
          map +
          btn('next', more, 'next', 'primary'),
      ) +
      '</div>'
  } else if (sliders) {
    content =
      '<div class="slider">' +
      (['angle', 'power'] as const)
        .map(
          (k) =>
            '<label title="' +
            (k === 'angle' ? l('Angle', '角度') : l('Power', '力度')) +
            '"><span id="' +
            k +
            'Val"></span><input id="' +
            k +
            '" aria-label="' +
            k +
            '" type="range" ' +
            (k === 'angle' ? 'min="-180" max="180"' : 'min="4" max="100"') +
            ' step="0.1"></label>',
        )
        .join('') +
      row(
        round('cancel', l('Cancel', '取消'), 'close') +
          btn('launch', l('Slide!', '滑！'), 'play', 'primary'),
      ) +
      '</div>'
  } else {
    let tip = l(...clue(c))
    if (pair) tip = l('Closest to center wins. Pass after each shot.', '离中心最近获胜，滑一次换人。')
    if (help && !run) tip = l('Full path on', '已显示完整轨迹')
    if (ghost) tip = l(...misses[ghost.reason])
    if (repeat >= 2 && ghost)
      tip +=
        ghost.reason === 'locked'
          ? l(' · Follow the flags', ' · 注意旗门')
          : l(' Last pull ', ' 上次力度 ') + ghost.aim.power + '%'
    if (mode === 'trip' && failures >= 6 && !run && !help)
      tip = l('Try the guide or choose another route.', '看示范，或在地图换一关。')
    if (run) tip = replaying ? l('Replay', '回放') : l('Wheeee!', '出发喽！')
    if (showing) tip = l('Try this pull · ', '试试这个方向 · ') + aim.angle + '° / ' + aim.power + '%'
    content =
      '<div class="left">' +
      map +
      round('suit', l('Outfits', '衣橱')) +
      '</div><div class="right">' +
      (pair && run ? '' : again) +
      (!run
        ? round('aim', l('Fine aim', '精细瞄准')) + round('hint', l('Guide', '提示'), 'hint', 'primary')
        : '') +
      '</div><div class="tip">' +
      (mode === 'trip' && failures >= 6 && !run && !help
        ? btn('show', l('Show a route', '示范路线'), 'play')
        : mode === 'trip' && failures >= 4 && !run && !help
          ? btn('assist', l('Show landing', '显示落点'), 'aim')
          : '') +
      '<span>' +
      tip +
      '</span></div>'
  }
  hud.innerHTML = header + (sliders ? '' : top) + content
}
function modal(id: string, title: string, body: string) {
  if (!panel.open) {
    cancel()
    paused = true
    session.play(false)
    sound.slide(0)
    panel.showModal()
  }
  panel.dataset.page = id
  paintMini = undefined
  panel.innerHTML =
    '<header><h2>' + title + '</h2>' + round('close', l('Close', '关闭')) + '</header>' + body
  panel.scrollTop = 0
  panel.querySelector('button')?.focus({ preventScroll: true })
}
function menu() {
  const items =
    btn('map', l('Voyage', '航海图'), 'map') +
    btn('suit', l('Outfits', '衣橱'), 'suit') +
    btn('daily', l('Daily drift', '每日一滑'), 'daily') +
    btn('pair', l('Two players', '双人同屏'), 'pair') +
    btn('log', l('Logbook', '航海手记'), 'log') +
    btn('hint', l('How to play', '怎么玩'), 'hint') +
    btn('lang', p.zh ? 'English' : '简体中文') +
    btn('motion', p.low ? l('Less motion', '低动态') : l('Full motion', '完整动效'))
  modal(
    'menu',
    l('Pip’s voyage', '噗噗的航程'),
    '<div class="grid">' +
      items +
      '</div>' +
      btn('close', l('Resume', '继续'), 'play', 'primary wide') +
      (mode !== 'trip' ? btn('home', l('Leave mode', '退出当前模式'), 'map', 'wide') : '') +
      para(vault.temporary ? l('Temporary save', '临时存档') : l('Saved on this device', '保存在本机')) +
      labButton,
  )
}
function helpMenu() {
  const goals = [
    l('Stop in the golden ring', '停在金色雪窝'),
    l('Collect the golden fish', '途中吃到金鱼'),
    l(...tricks[c.skill]),
  ]
  const inputs = l(
    'Pull back anywhere on the ice, then release. Drag back to cancel. Arrows adjust direction and power. Space launches. R retries.',
    '在冰上任意位置向后拉，松开发射。拉回起点取消。方向键调整，空格发射，R 重来。',
  )
  modal(
    'help',
    name(c),
    para(l(...clue(c))) +
      (mode === 'trip' && !c.secret
        ? goals
            .map((s, i) =>
              row(
                '<span class="goal ' +
                  ((p.stars[c.id] || 0) & (1 << i) ? 'done' : '') +
                  '">' +
                  icon('star') +
                  '</span>' +
                  s,
              ),
            )
            .join('') + para(l('Stars add up across successful runs.', '不同次成功滑行的星星可以合并。'))
        : '') +
      para(inputs) +
      (!run
        ? row(
            btn('aim', l('Fine aim', '点选瞄准'), 'aim') +
              (mode === 'trip'
                ? btn('assist', help ? l('Hide path', '收起辅助') : l('Full path', '完整轨迹'), 'hint')
                : ''),
          ) +
          (mode === 'trip'
            ? row(
                btn('show', l('Show a route', '示范路线'), 'play') +
                  btn('map', l('Choose route', '换一关'), 'map'),
              )
            : '')
        : '') +
      ['', '*']
        .map((k) =>
          mode === 'trip' && p.records[c.id + k] && !run
            ? btn(
                k ? 'aBest' : 'best',
                (k ? l('Assisted', '辅助纪录') : l('Personal best', '个人纪录')) +
                  ' · ' +
                  p.records[c.id + k].dist.toFixed(1),
                'play',
                'wide',
              )
            : '',
        )
        .join(''),
  )
}
function map() {
  const t = tally(p),
    ch = tally(p, mapIsland),
    data = levels.slice(mapIsland * 11, mapIsland * 11 + 11)
  const links = data
    .slice(0, 10)
    .map(
      (q) =>
        '<button data-id="go' +
        levels.indexOf(q) +
        '" class="tile ' +
        (c === q ? 'current' : '') +
        '" ' +
        (unlock(p, q) ? '' : 'disabled') +
        '>' +
        number(q) +
        (unlock(p, q) ? stars(p.stars[q.id] || 0) : icon('lock')) +
        '</button>',
    )
    .join('')
  const tip =
    mapIsland === 0 && !p.stars[levels[2].id]
      ? l('Clear the first three in order.', '先依次通过前三关。')
      : !unlock(p, data[0])
        ? l('Finish the previous island.', '请先通过上一座岛的章末。')
        : ch.passed < 7
          ? l('Clear 7 to open the finale.', '通过 7 关开启章末。')
          : l('The finale is open!', '章末已开启！')
  modal(
    'map',
    l('Voyage', '航海图') + ' · ' + t.passed + '/80',
    '<canvas id="harbor" width="864" height="240"></canvas>' +
      row(
        round('prev', l('Previous', '上一座岛'), 'next', 'prev') +
          '<h3>' +
          l(...islands[mapIsland]) +
          '</h3>' +
          round('forward', l('Next island', '下一座岛'), 'next'),
      ) +
      '<div class="grid runs">' +
      links +
      '</div>' +
      para(tip + '  ★ ' + ch.stars + '/30') +
      btn(
        'go' + (mapIsland * 11 + 10),
        ch.stamps ? l('Stamped!', '印章已收集') : l('Secret route · 18 stars', '隐藏航线 · 18 星'),
        unlock(p, data[10]) ? 'play' : 'lock',
        'wide cool',
        !unlock(p, data[10]),
      ) +
      row(
        btn('log', l('Logbook', '航海手记'), 'log') +
          btn('daily', l('Daily', '每日'), 'daily') +
          btn('pair', l('Duo', '双人'), 'pair'),
      ) +
      (ch.friends ? btn('scene' + mapIsland, l('Play island ending', '回看章末'), 'play', 'wide') : ''),
  )
  const g = (el('harbor') as HTMLCanvasElement).getContext('2d')!
  shore(g, 864, 240, mapIsland, t.friends)
  for (let j = 0; j < t.friends; j++) pip(g, 173 + j * 71, 151, 1.06, 0, j, 'hug', 0, true)
  for (let j = 0; j < 80; j++)
    oval(
      g,
      33 + j * 10,
      220,
      3.8,
      4,
      p.stars[levels[Math.floor(j / 10) * 11 + (j % 10)].id] ? gold : '#3279a4',
    )
}
function logbook() {
  const t = tally(p)
  modal(
    'log',
    l('Logbook', '航海手记'),
    para(
      l('Friends ', '伙伴 ') +
        t.friends +
        '/8 · ★ ' +
        t.stars +
        '/240 · ' +
        l('Stamps ', '印章 ') +
        t.stamps +
        '/8',
    ) +
      para(
        l(
          'Clear all 80 routes and earn 8 stamps to hear the band.',
          '完成 80 关并集齐 8 枚印章，聆听乐队演奏。',
        ),
      ) +
      story
        .map((a, i) => {
          const ok = i === 9 ? t.aurora : i === 8 ? t.band : !!p.stars[levels[11 * i + 9].id]
          return btn(
            'scene' + i,
            ok
              ? l(...a)
              : i < 8
                ? l(...islands[i])
                : i === 8
                  ? l('Ice band', '冰上乐队')
                  : l('Aurora', '极光围巾'),
            ok ? 'play' : 'lock',
            'wide',
            !ok,
          )
        })
        .join('') +
      para(
        l('Slides on this device · ', '本机滑行次数 · ') +
          ((p.stats['trip-shots'] || 0) + (p.stats['daily-shots'] || 0) + (p.stats['match-shots'] || 0)),
      ) +
      btn('map', l('Map', '航海图'), 'map'),
  )
}
function scene(i: number) {
  c = levels[Math.min(i, 7) * 11 + 9]
  mode = 'trip'
  mapIsland = c.island
  reset()
  run = simulate(c, guide(c))
  tick = run.path.length - 1
  finished = true
  celebrate = 0.001
  ending = i + 1
  remembered = true
  result = l(...story[i])
  rewards = l('Memories', '回忆')
  sound.tune([0, 2, 4, 7, 9, 12, 9, 16], 0.16)
  render()
}
function closet() {
  const owned = suits(p)
  const goals = [
    '',
    l('Finish First Snow', '通过初雪港'),
    l('Finish Kite Bay', '通过风筝湾'),
    l('Earn 3 stamps', '收集 3 枚印章'),
    ...[60, 120, 180, 240].map((n) => n + l(' stars', ' 颗星星')),
  ]
  modal(
    'suit',
    l('Outfits', '衣橱'),
    '<canvas width="864" height="240" id="outfit"></canvas><div class="grid skins">' +
      outfits
        .map(
          (a, i) =>
            '<button data-id="try' +
            i +
            '" aria-label="' +
            l(...a) +
            '" class="' +
            (i === suitIndex ? 'current' : '') +
            '"><canvas width="148" height="140"></canvas>' +
            (!owned[i] ? icon('lock') : '') +
            '</button>',
        )
        .join('') +
      '</div><h3>' +
      l(...outfits[suitIndex]) +
      '</h3>' +
      para(owned[suitIndex] ? l('Tap the ice to try a slide.', '点一下冰面试滑。') : goals[suitIndex]) +
      row(
        btn('trial', l('Try a slide', '试滑'), 'play') +
          btn(
            'equip',
            p.suit === suitIndex ? l('Wearing', '已穿戴') : l('Wear', '穿上'),
            'suit',
            'primary',
            !owned[suitIndex],
          ),
      ),
  )
  panel
    .querySelectorAll<HTMLCanvasElement>('.skins canvas')
    .forEach((a, i) => pip(a.getContext('2d')!, 74, 85, 1.85, 0, i))
  const g = (el('outfit') as HTMLCanvasElement).getContext('2d')!
  let start = -10000
  const trial = () => {
    start = performance.now()
    sound.tune([suitIndex, 7 + suitIndex, 12 + suitIndex])
  }
  el('outfit').onclick = trial
  panel.querySelector<HTMLButtonElement>('[data-id=trial]')!.onclick = trial
  paintMini = () => {
    const f = Math.min(1, (performance.now() - start) / 1450),
      x = 112 + 640 * (1 - (1 - f) ** 2)
    g.fillStyle = '#9be5f5'
    g.fillRect(0, 0, 864, 240)
    for (let i = 0; i < x - 55; i += 29) oval(g, i, 152, 9, 6, colors[suitIndex])
    fish(g, 810, 75, 2)
    pip(g, x, 138, 2.65, p.low ? 0 : performance.now() / 1000, suitIndex, f < 1 ? 'slide' : 'hug', 0.5)
  }
  paintMini()
}
function special(pair: boolean) {
  day = today()
  const same = p.daily.day === day
  modal(
    pair ? 'pair' : 'daily',
    pair ? l('Two players', '同屏双人') : l('Daily drift', '每日一滑'),
    para(
      pair
        ? l(
            'Share one screen. Three rounds, one shot each. Closest to the center wins a point. Take turns going first. Ties give both players a point.',
            '同一台设备，三轮，轮换先手。每人滑一次，离中心最近得一分，平手各得一分。',
          )
        : name(dailyCourse(day)) + ' · UTC',
    ) +
      (!pair
        ? para(
            (same ? l('Best ', '最佳距离 ') + p.daily.best.toFixed(1) + ' · ' : '') +
              l('Streak ', '连续天数 ') +
              (p.daily.day >= day - 1 ? p.daily.streak : 0),
          )
        : '') +
      para(l('Your voyage stays where you left it.', '主线进度保持不变。')) +
      btn(pair ? 'startPair' : 'startDaily', l('Play', '开始'), 'play', 'wide primary'),
  )
}
function precision() {
  const v = showing || preview ? aim : ghost?.aim || aim
  close()
  sliders = true
  session.play(true)
  render()
  display(v)
}
function action(id: string) {
  if (session.busy) return
  sound.unlock()
  if (id.startsWith('go') && /^go\d+$/.test(id)) {
    const q = levels[Number(id.slice(2))]
    if (q && unlock(p, q)) load(q)
    return
  }
  if (id.startsWith('scene')) {
    scene(Number(id.slice(5)))
    return
  }
  if (id.startsWith('try')) {
    suitIndex = Number(id.slice(3))
    closet()
    return
  }
  if (id === 'sound') {
    p.quiet = !p.quiet
    sound.enabled = !p.quiet
    if (p.quiet) sound.stop()
    else {
      sound.unlock()
      sound.note(4)
    }
    save()
    render()
    return
  }
  sound.note(2, 0.09)
  switch (id) {
    case 'goals':
    case 'hint':
      helpMenu()
      break
    case 'aim':
      precision()
      break
    case 'cancel':
      cancel()
      render()
      break
    case 'launch':
      fire(aim)
      break
    case 'show':
      close()
      assisted = help = showing = true
      display(p.stars[c.id] & 2 ? guide(c) : fishGuide(c))
      render()
      break
    case 'assist':
      close()
      help = !help
      assisted ||= help
      render()
      break
    case 'best':
    case 'aBest':
      playRecord(p.records[c.id + (id === 'aBest' ? '*' : '')])
      break
    case 'pause':
      menu()
      break
    case 'reset':
      if (mode !== 'match' || !run) {
        if (mode === 'trip' && !replaying && !remembered) {
          stats(c.id + (finished ? '-retry' : '-reset'))
          save()
        }
        if (finished) {
          help = assisted = false
          ghost = undefined
          failures = repeat = 0
          aim = shot(0, 45)
        }
        reset(true)
      }
      break
    case 'map':
      mapIsland = c.island
      map()
      break
    case 'prev':
      mapIsland = (mapIsland + 7) % 8
      map()
      break
    case 'forward':
      mapIsland = (mapIsland + 1) % 8
      map()
      break
    case 'suit':
      suitIndex = p.suit
      closet()
      break
    case 'equip':
      if (suits(p)[suitIndex]) {
        p.suit = suitIndex
        save()
        close()
      }
      break
    case 'lang':
      p.zh = !p.zh
      save()
      render()
      menu()
      break
    case 'motion':
      p.low = !p.low
      save()
      render()
      menu()
      break
    case 'daily':
    case 'pair':
      special(id === 'pair')
      break
    case 'startDaily':
      load(dailyCourse(day), 'daily')
      break
    case 'startPair':
      match = new Match()
      load(match.course, 'match')
      break
    case 'log':
      logbook()
      break
    case 'close':
      close()
      break
    case 'home':
      load(resume())
      break
    case 'replay':
      if (run) playRecord(run.aim, true)
      break
    case 'next':
      if (mode === 'trip' && !remembered) stats(c.id + '-next')
      if (mode === 'match') {
        if (match.round === 3) match = new Match()
        if (match.shots % 2 === 0) match.distances = [Infinity, Infinity]
        load(match.course, 'match')
      } else if (mode === 'daily') load(resume())
      else if (tally(p).aurora && tally(p).band) map()
      else load(suggest(p, c))
      break
    default:
      labAction?.(id)
  }
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button')
  if (b && !b.disabled && b.dataset.id) action(b.dataset.id)
})
hud.addEventListener('input', () => {
  if (sliders)
    display(shot(+(el('angle') as HTMLInputElement).value, +(el('power') as HTMLInputElement).value))
})
panel.oncancel = (e) => {
  e.preventDefault()
  close()
}
function abort() {
  if (drag || preview || sliders) {
    cancel()
    render()
  }
}
window.addEventListener('pointerdown', (e) => {
  if (drag && drag.id !== e.pointerId) {
    abort()
    return
  }
  if (e.target !== canvas || !e.isPrimary || e.button !== 0 || paused || run) return
  sound.unlock()
  if (sliders) {
    const pt = stage.point(e.clientX, e.clientY)
    display(shot(Math.atan2(pt.x - c.start.x, c.start.y - pt.y) / rad, aim.power))
    return
  }
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  canvas.setPointerCapture(e.pointerId)
  session.play(true)
  showing = false
  preview = undefined
})
let band = 0
function move(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return
  const x = drag.x - e.clientX,
    y = e.clientY - drag.y,
    d = Math.hypot(x, y)
  if (d < 7) {
    preview = undefined
    return
  }
  const v = shot(Math.atan2(x, y) / rad, (d / Math.min(stage.k * 148, 155, innerHeight * 0.23)) * 100)
  if (v.angle === preview?.aim.angle && v.power === preview.aim.power) return
  display(v)
  const b = Math.floor(aim.power / 16)
  if (b !== band) {
    band = b
    sound.bump(-7 + 2 * b)
  }
}
canvas.onpointermove = move
canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
  if (drag?.id === e.pointerId) abort()
}
canvas.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return
  move(e)
  drag = undefined
  if (preview && aim.power >= 4) fire(aim)
  else {
    cancel()
    render()
  }
}
canvas.oncontextmenu = (e) => e.preventDefault()
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!panel.open) {
      e.preventDefault()
      if (drag || sliders || preview) abort()
      else menu()
    }
    return
  }
  if (e.repeat && e.code === 'Space') return
  if (paused || drag || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key.toLowerCase() === 'r') {
    action('reset')
    return
  }
  if (e.code === 'Space' && (e.target as HTMLElement)?.closest('button')) return
  if (e.code === 'Space') {
    e.preventDefault()
    if (!e.repeat) {
      sound.unlock()
      if (finished) action('next')
      else if (!run && !showing) fire(aim)
      else if (showing) precision()
    }
  }
  if (run || sliders || !e.key.startsWith('Arrow')) return
  e.preventDefault()
  sound.unlock()
  session.play(true)
  const v = e.shiftKey ? 0.1 : 1
  display(
    shot(
      aim.angle + (e.key === 'ArrowLeft' ? -v : e.key === 'ArrowRight' ? v : 0),
      aim.power + (e.key === 'ArrowUp' ? v : e.key === 'ArrowDown' ? -v : 0),
    ),
  )
})
function interrupt() {
  abort()
  sound.stop()
  if (!paused && run && !finished) menu()
  session.play(false)
}
window.addEventListener('blur', interrupt)
window.addEventListener('pagehide', interrupt)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) interrupt()
  else last = performance.now()
})
window.addEventListener('resize', () => {
  abort()
  stage.resize(light)
})
function advance(dt: number) {
  time += dt
  if (!run) return
  if (finished) {
    if (celebrate) celebrate += dt
    return
  }
  elapsed += dt
  tick = Math.min(Math.floor(elapsed * rate), run.path.length - 1)
  const prev = run.path[Math.max(0, tick - 1)]
  sound.slide(Math.min(1, distance(prev, run.path[tick]) / 7))
  while (eventIndex < run.events.length && run.events[eventIndex].tick <= tick + 1) {
    const e = run.events[eventIndex++]
    if (e.kind === 'fish') sound.tune([7, 12])
    else if (e.kind === 'bell') sound.tune([0, 4, 7, 12].slice(e.part, e.part + 1))
    else if (e.kind === 'warp') sound.tune([2, 7, 11, 14], 0.05)
    else
      sound.bump(
        { bank: -9, seal: 2, gate: 9, crack: -12, splash: -15, snow: -8, wind: 0, wrong: -11 }[e.kind],
      )
  }
  const wait = !run.win && !replaying && mode !== 'match' ? (run.wet ? 0.32 : 0.18) : 0
  if (elapsed >= run.path.length / rate + wait) finish()
}
let last = performance.now()
function frame(now: number) {
  requestAnimationFrame(frame)
  const d = now - last
  if (document.hidden || d < (light || p.low ? 30 : 14)) return
  last = now
  if (paused) {
    paintMini?.()
    return
  }
  if (!light && d > 39 && d < 200 && ++lost > 42) {
    light = true
    stage.resize(true)
  }
  if (d < 26) lost = Math.max(0, lost - 1)
  advance(Math.min(d / 1000, 0.1))
  stage.draw({
    c,
    suit: p.suit,
    t: time,
    low: p.low || light,
    tick,
    run,
    preview,
    ghost,
    help,
    first: c.id === levels[0].id && !ghost && !p.stars[c.id],
    celebrate,
    ending,
    friends: tally(p).friends,
  })
}
let labButton = '',
  labAction: ((id: string) => void) | undefined
async function boot() {
  if (import.meta.env.MODE === 'mock') {
    const lab = await import('./platform/mock.ts')
    labButton = btn('lab', 'Studio lab', 'aim', 'wide')
    labAction = lab.setup(session, panel, load, scene, menu, sound)
  }
  await session.adapter.init()
  sound.enabled = !p.quiet
  save()
  render()
  if (vault.recovered && !vault.temporary) toast(l('Backup restored', '已从备份恢复'))
  await document.fonts.ready
  stage.resize()
  frame(performance.now() + 20)
  session.adapter.ready()
}
void boot()
