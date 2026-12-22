import { type Session, type Sound, type Outcome } from './session.ts'
import { levels } from '../levels/index.ts'
import type { Course } from '../physics/ice.ts'
import { btn } from '../ui/icons.ts'
export function setup(
  session: Session,
  panel: HTMLDialogElement,
  load: (c: Course) => void,
  scene: (i: number) => void,
  menu: () => void,
  sound: Sound,
) {
  const states: string[] = []
  let outcome: Outcome = 'empty'
  session.adapter = {
    async init() {
      states.push('init')
    },
    ready() {
      states.push('ready')
    },
    play(on) {
      states.push(on ? 'start' : 'stop')
    },
    async request(slot) {
      states.push(slot)
      sound.stop()
      await new Promise((r) => setTimeout(r, 300))
      if (outcome === 'error') throw Error('mock')
      return outcome
    },
  }
  function show() {
    panel.innerHTML =
      '<h2>Studio lab</h2><p>' +
      states.slice(-8).join(' · ') +
      '</p>' +
      btn('return', 'Back') +
      '<select id="select">' +
      levels.map((q, i) => '<option value="' + i + '">' + q.id + ' ' + q.title[0] + '</option>').join('') +
      '</select>' +
      btn('jump', 'Play') +
      '<div class="grid">' +
      ['success', 'empty', 'cancel', 'error']
        .flatMap((o) => ['chapter', 'fitting'].map((a) => btn('test-' + a + '-' + o, a + ' ' + o)))
        .join('') +
      '</div>' +
      '<div class="grid">' +
      Array.from({ length: 10 }, (_, i) => btn('cut' + i, 'Scene ' + (i + 1))).join('') +
      '</div>'
  }
  return async (id: string) => {
    if (id === 'lab') show()
    if (id === 'return') menu()
    if (id === 'jump') load(levels[+panel.querySelector('select')!.value])
    if (id.startsWith('cut')) scene(Number(id.slice(3)))
    if (id.startsWith('test-')) {
      const [, slot, o] = id.split('-')
      outcome = o as Outcome
      states.push(await session.interrupt(slot as 'chapter' | 'fitting'))
      show()
    }
  }
}
