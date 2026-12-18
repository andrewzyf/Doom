import type { Room } from '../world/room'
export const tuning = {
  speed: 3.15,
  run: 5.35,
  height: 1.65,
  radius: 0.32,
  response: 13,
  gravity: 19,
  step: 0.23,
}
export class Player {
  x = 0
  z = 0
  y = 0
  eye = 0
  yaw = 0
  pitch = 0
  grounded = true
  private vx = 0
  private vz = 0
  private vy = 0
  constructor(public room: Room) {
    this.reset()
  }
  reset() {
    const { x, z, yaw } = this.room.spawn
    this.x = x
    this.z = z
    this.yaw = yaw
    this.pitch = 0.095
    this.y = this.room.ground(x, z)
    this.eye = this.y + tuning.height
    this.stop()
  }
  stop() {
    this.vx = this.vz = this.vy = 0
  }
  private canStand(x: number, z: number) {
    const b = this.room.bounds,
      r = tuning.radius
    if (
      x < b.left + r ||
      x > b.right - r ||
      z < b.front + r ||
      z > b.back - r ||
      this.room.ground(x, z) > this.y + tuning.step
    )
      return false
    for (const box of this.room.solids) {
      const dx = Math.max(Math.abs(x - box.x) - box.halfX, 0)
      const dz = Math.max(Math.abs(z - box.z) - box.halfZ, 0)
      if (dx * dx + dz * dz < r * r) return false
    }
    return true
  }
  move(dt: number, right: number, forward: number, run: boolean) {
    const b = this.room.bounds
    if (
      !Number.isFinite(this.x + this.y + this.z + this.yaw + this.pitch) ||
      this.y < -2 ||
      this.x < b.left ||
      this.x > b.right ||
      this.z < b.front ||
      this.z > b.back
    )
      this.reset()
    const v = (run ? tuning.run : tuning.speed) / Math.max(1, Math.hypot(right, forward))
    const sin = Math.sin(this.yaw),
      cos = Math.cos(this.yaw)
    const prevX = this.x,
      prevZ = this.z
    // Bound each sweep to less than a tread even on slow frames.
    while (dt > 0) {
      const h = Math.min(dt, 1 / 90),
        blend = 1 - Math.exp(-tuning.response * h)
      dt -= h
      this.vx += ((cos * right - sin * forward) * v - this.vx) * blend
      this.vz += ((-sin * right - cos * forward) * v - this.vz) * blend
      if (this.canStand(this.x + this.vx * h, this.z)) this.x += this.vx * h
      if (this.canStand(this.x, this.z + this.vz * h)) this.z += this.vz * h
      const floor = this.room.ground(this.x, this.z)
      this.vy -= tuning.gravity * h
      this.y += this.vy * h
      this.grounded = this.y <= floor || (this.vy < 0 && this.y - floor <= tuning.step)
      if (this.grounded) {
        this.y = floor
        this.vy = 0
      }
      this.eye += (this.y + tuning.height - this.eye) * (1 - Math.exp(-19 * h))
    }
    return Math.hypot(this.x - prevX, this.z - prevZ)
  }
}
