export type Phase = 'explore' | 'approach' | 'seated' | 'rise'
export const duration = { approach: 3.65, rise: 1.98, cast: 1.48, reach: 0.85 }
const steps = [0.69, 1.11, 1.51, 1.9, 2.32]
const ramp = (v: number) => Math.max(0, Math.min(1, v))

// The camera cut falls inside a short fade. There is only ever one player.
// Time advances exclusively with the game clock, including during gestures.
export class PerformanceState {
  phase: Phase = 'explore'
  elapsed = 0
  cast = duration.cast
  reach = duration.reach
  stride = 0
  motion = 0
  get busy() {
    return this.active || this.cast < duration.cast || this.reach < duration.reach
  }
  get active() {
    return this.phase !== 'explore'
  }
  get inShot() {
    return (
      this.active &&
      (this.phase !== 'approach' || this.elapsed >= 0.23) &&
      (this.phase !== 'rise' || this.elapsed < 1.7)
    )
  }
  get veil() {
    if (this.phase === 'approach') return ramp((0.23 - Math.abs(this.elapsed - 0.23)) / 0.17)
    if (this.phase === 'rise') return ramp((0.27 - Math.abs(this.elapsed - 1.7)) / 0.21)
    return 0
  }
  reset() {
    this.phase = 'explore'
    this.elapsed = this.motion = this.stride = 0
    this.cast = duration.cast
    this.reach = duration.reach
  }
  channel() {
    if (this.busy) return false
    this.cast = 0
    return true
  }
  activate() {
    if (this.active) return
    this.reach = 0
  }
  sit() {
    if (this.active) return
    // Keep the previous hand pose until the outgoing view has faded.
    this.elapsed = 0
    this.phase = 'approach'
  }
  stand() {
    if (this.phase !== 'seated') return
    this.elapsed = 0
    this.phase = 'rise'
  }
  advance(dt: number, distance: number) {
    // Sound follows the game clock, so pausing cannot leave a
    // scheduled landing on the wrong side of a camera cut.
    const footfall =
      this.phase === 'approach' && steps.some((t) => this.elapsed < t && this.elapsed + dt >= t)
    this.elapsed += dt
    this.cast = Math.min(duration.cast, this.cast + dt)
    this.reach = Math.min(duration.reach, this.reach + dt)
    this.stride += distance * 3.63
    this.motion +=
      (Math.min(1, distance / Math.max(dt * 3.15, 0.001)) - this.motion) * (1 - Math.exp(-12 * dt))
    if (this.phase === 'approach' && this.elapsed >= duration.approach) {
      this.phase = 'seated'
      this.elapsed = 0
    } else if (this.phase === 'rise' && this.elapsed >= duration.rise) this.reset()
    return footfall
  }
}
