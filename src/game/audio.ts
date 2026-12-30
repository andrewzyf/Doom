import { settings } from './save'
import type { Room } from '../world/room'
export class Sound {
  private ctx?: AudioContext
  private master?: GainNode
  private noise?: AudioBuffer
  private hum?: GainNode
  private walked = 0
  private wind?: BiquadFilterNode
  private wet?: GainNode
  private tones = new Map<OscillatorNode, number>()
  constructor(private room: Room) {}
  enter(room: Room) {
    if (this.room.id === room.id) return
    this.room = room
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.wind?.frequency.setTargetAtTime(room.ambience.wind, t, 0.6)
    this.wet?.gain.setTargetAtTime(room.ambience.echo, t, 0.25)
    for (const [tone, multiple] of this.tones)
      tone.frequency.setTargetAtTime(room.ambience.drone * multiple, t, 0.6)
  }
  start() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      this.master = c.createGain()
      this.master.connect(c.destination)
      const impulse = c.createBuffer(2, c.sampleRate * 2.35, c.sampleRate)
      for (let i = 0; i < 2; i++) {
        const a = impulse.getChannelData(i)
        for (let j = 0; j < a.length; j++)
          a[j] = (Math.random() - 0.5) * Math.pow(1 - j / a.length, 3)
      }
      const echo = c.createConvolver()
      echo.buffer = impulse
      const wet = (this.wet = c.createGain())
      wet.gain.value = this.room.ambience.echo
      this.master.connect(echo)
      echo.connect(wet)
      wet.connect(c.destination)
      this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate)
      const a = this.noise.getChannelData(0)
      for (let j = 0; j < a.length; j++) a[j] = 2 * Math.random() - 1
      const wind = c.createBufferSource()
      wind.buffer = this.noise
      wind.loop = true
      const f = (this.wind = c.createBiquadFilter())
      f.type = 'bandpass'
      f.frequency.value = this.room.ambience.wind
      f.Q.value = 0.8
      const gain = c.createGain()
      gain.gain.value = 0.125
      wind.connect(f)
      f.connect(gain)
      gain.connect(this.master)
      wind.start()
      this.hum = c.createGain()
      this.hum.gain.value = 0.033
      this.hum.connect(this.master)
      for (const n of [1, 1.009, 1.5, 2.005]) {
        const o = c.createOscillator()
        o.frequency.value = this.room.ambience.drone * n
        this.tones.set(o, n)
        o.connect(this.hum)
        o.start()
      }
    }
    this.volume()
    void this.ctx.resume().catch(() => {})
  }
  volume() {
    if (this.ctx && this.master)
      this.master.gain.setTargetAtTime(
        settings.muted ? 0 : settings.volume,
        this.ctx.currentTime,
        0.018,
      )
  }
  suspend() {
    void this.ctx?.suspend().catch(() => {})
  }
  private strike(f: number, level: number, duration: number, time: number, rustle = false) {
    const c = this.ctx
    if (!c || !this.master || !this.noise) return
    const amp = c.createGain()
    amp.gain.setValueAtTime(0, time)
    amp.gain.linearRampToValueAtTime(level, time + 0.009)
    amp.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    amp.connect(this.master)
    if (rustle) {
      const o = c.createBufferSource()
      o.buffer = this.noise
      const filter = c.createBiquadFilter()
      filter.frequency.value = f
      o.connect(filter)
      filter.connect(amp)
      o.start(time, Math.random())
      o.stop(time + duration)
    } else {
      const o = c.createOscillator()
      o.frequency.value = f
      o.connect(amp)
      o.start(time)
      o.stop(time + duration)
    }
  }
  step(d: number, x: number, z: number) {
    if (!this.ctx) return
    this.hum?.gain.setTargetAtTime(0.025 + 0.034 / (1 + x * x + z * z), this.ctx.currentTime, 0.2)
    this.walked += d
    if (this.walked < 0.88) return
    this.walked %= 0.88
    this.footfall()
  }
  footfall() {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.strike(580, 0.58, 0.17, t, true)
    this.strike(95 + Math.random() * 12, 0.16, 0.24, t)
    this.strike(1400, 0.12, 0.13, t + 0.068, true)
  }
  // A low bell with quiet, slightly inharmonic overtones marks the tour cuts.
  private lastBell = -1
  bell(frequency: number) {
    const t = this.ctx?.currentTime
    if (t === undefined || t - this.lastBell < 0.75) return
    this.lastBell = t
    this.strike(frequency, 0.091, 5.8, t)
    this.strike(frequency * 2.003, 0.043, 4.7, t + 0.03)
    this.strike(frequency * 2.71, 0.022, 3.2, t + 0.015)
    this.strike(frequency * 4.19, 0.013, 1.3, t + 0.009)
    this.strike(325, 0.059, 1.1, t, true)
  }
  // Doors, the forge and the clocks. Level falls with distance.
  scenery(name: 'door' | 'strike' | 'tick', level = 1) {
    const t = this.ctx?.currentTime
    if (t === undefined || level < 0.03) return
    if (name === 'door') {
      this.strike(190, 0.4, 0.62, t, true)
      this.strike(58, 0.13, 0.7, t)
      this.strike(420, 0.2, 0.12, t + 0.54, true)
    } else if (name === 'strike') {
      this.strike(1180, 0.075 * level, 1.3, t)
      this.strike(1873, 0.042 * level, 0.9, t)
      this.strike(3110, 0.024 * level, 0.4, t)
      this.strike(900, 0.4 * level, 0.09, t, true)
    } else {
      this.strike(1900, 0.24 * level, 0.035, t, true)
      this.strike(310, 0.05 * level, 0.09, t)
    }
  }
  channel() {
    const t = this.ctx?.currentTime
    if (t === undefined) return
    for (const [i, n] of [162, 243, 486, 648].entries()) this.strike(n, 0.054, 1.1, t + i * 0.12)
    this.strike(880, 0.12, 0.64, t + 0.72, true)
    this.strike(81, 0.14, 1.25, t + 0.76)
  }
  chime() {
    const t = this.ctx?.currentTime
    if (t === undefined) return
    for (const [i, n] of [324, 486, 648, 729, 972].entries())
      this.strike(n, 0.058, 2.6, t + i * 0.33)
  }
  chord(complete: boolean) {
    const t = this.ctx?.currentTime
    if (t === undefined) return
    const notes = complete ? [81, 162, 243, 324, 405, 486] : [108, 162, 216]
    notes.forEach((n, i) => this.strike(n, 0.13, 2.8, t + i * 0.146))
    this.strike(354, 0.16, 1.6, t, true)
  }
}
