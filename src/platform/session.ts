export type Outcome = 'success' | 'cancel' | 'empty' | 'error'
export type Placement = 'chapter' | 'fitting'
export interface Adapter {
  init(): Promise<void>
  ready(): void
  play(active: boolean): void
  request(slot: Placement): Promise<Outcome>
}
export const local: Adapter = {
  async init() {},
  ready() {},
  play() {},
  async request() {
    return 'empty'
  },
}
export class Session {
  active = false
  busy = false
  constructor(publicAdapter: Adapter = local) {
    this.adapter = publicAdapter
  }
  adapter: Adapter
  play(on: boolean) {
    on = on && !this.busy
    if (this.active !== on) {
      this.active = on
      this.adapter.play(on)
    }
  }
  async interrupt(slot: Placement) {
    if (this.busy) return 'cancel'
    this.play(false)
    this.busy = true
    try {
      return await this.adapter.request(slot)
    } catch {
      return 'error'
    } finally {
      this.busy = false
    }
  }
}
export class Sound {
  ac?: AudioContext
  last = -1
  noise?: GainNode
  enabled = true
  unlock() {
    if (!this.enabled || document.hidden) return
    try {
      if (!this.ac) {
        const a = (this.ac = new AudioContext())
        const b = a.createBuffer(1, a.sampleRate, a.sampleRate),
          d = b.getChannelData(0)
        let s = 0
        for (let i = 0; i < d.length; i++) {
          s = s * 0.74 + (Math.random() - 0.5) * 0.4
          d[i] = s
        }
        const n = a.createBufferSource()
        n.buffer = b
        n.loop = true
        this.noise = a.createGain()
        this.noise.gain.value = 0
        n.connect(this.noise).connect(a.destination)
        n.start()
      }
      if (this.ac.state === 'suspended') void this.ac.resume().catch(() => {})
    } catch {
      /* Silent play remains available. */
    }
  }
  stop() {
    this.slide(0)
    if (this.ac?.state === 'running') void this.ac.suspend().catch(() => {})
  }
  slide(volume: number) {
    if (this.noise && this.ac)
      this.noise.gain.setTargetAtTime(this.enabled ? volume * 0.18 : 0, this.ac.currentTime, 0.04)
  }
  note(n = 0, duration = 0.16, delay = 0, type: OscillatorType = 'sine', amp = 0.11) {
    const a = this.ac
    if (!a || !this.enabled || document.hidden) return
    const t = a.currentTime + delay,
      g = a.createGain(),
      o = a.createOscillator()
    o.type = type
    o.frequency.value = 330 * 2 ** (n / 12)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(amp, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.connect(g).connect(a.destination)
    o.start(t)
    o.stop(t + duration + 0.02)
  }
  bump(n: number) {
    if (!this.ac || this.ac.currentTime - this.last < 0.07) return
    this.last = this.ac.currentTime
    this.note(n, 0.2)
    this.note(n - 18, 0.1, 0, 'triangle')
  }
  tune(ns: number[], beat = 0.11) {
    ns.forEach((n, i) => this.note(n, 0.37, i * beat))
  }
}
