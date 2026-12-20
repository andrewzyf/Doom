import { MathUtils, type PerspectiveCamera } from 'three'
import { gallery } from '../world/galleryRoom'
import { stair, flight, lower, stairHeight } from '../world/layout'
import { hall, type Room } from '../world/room'

// Each shot has independent lens, camera and target tracks. Walking always
// resumes from a grounded point in that room, never from a crane position.
type Frame = [x: number, y: number, z: number, tx: number, ty: number, tz: number, fov: number]
type Shot = {
  name: string
  bell: number
  room: Room
  from: Frame
  to: Frame
  entry: [x: number, z: number, yaw: number, pitch: number]
}
const axis = flight.x
// The tracking shot follows the slope of the flight without bobbing on each tread.
const eye = (z: number) => stairHeight((z - flight.start) / flight.run + 0.5) + 1.64
export const views: Shot[] = [
  {
    name: 'The Royal Approach',
    bell: 81,
    room: hall,
    from: [-1.43, 4.27, 17.25, 0.38, -0.56, 2.6, 55],
    to: [-0.48, 2.85, 14.19, 0.15, 0.84, 1.05, 48],
    entry: [0, 14.6, 0, 0.06],
  },
  {
    name: hall.name,
    bell: 108,
    room: hall,
    from: [0, 1.12, 8.94, 0, 1.78, -9.8, 38],
    to: [0, 1.47, 4.46, 0, 2.02, -9.8, 35],
    entry: [0, 5.62, 0, 0.038],
  },
  {
    name: gallery.name,
    bell: 162,
    room: gallery,
    from: [3.4, 3.48, 21.03, -2.04, 2.1, 27.65, 63],
    to: [3.18, 2.3, 22.46, -2.8, 2.28, 27.84, 66],
    entry: [1.88, 21.54, 2.4, 0.27],
  },
  {
    name: 'The Procession',
    bell: 121.5,
    room: stair,
    from: [21.26, eye(47.25), 47.25, 19.37, eye(47.25) + 0.45, 45.38, 50],
    to: [21.56, eye(43.65), 43.65, 19.38, eye(43.65) + 0.76, 39.67, 58],
    entry: [21.41, 45.45, 0.62, 0.15],
  },
  {
    name: stair.name,
    bell: 81,
    room: stair,
    from: [axis, lower + 1.61, 55.78, axis, 0.79, 31, 65],
    to: [axis, lower + 1.18, 53.21, axis, 0.82, 31, 54],
    entry: [axis, 54.8, 0, 0.21],
  },
]
const duration = 8
export class Tour {
  index = 0
  elapsed = 0
  playing = false
  get shot() {
    return views[this.index]
  }
  get progress() {
    return (this.index + this.elapsed / duration) / views.length
  }
  get fade() {
    if (!this.playing) return 0
    const remaining = this.index === views.length - 1 ? duration : duration - this.elapsed
    return 1 - MathUtils.smoothstep(Math.min(this.elapsed, remaining), 0.065, 0.53)
  }
  select(index: number) {
    this.index = MathUtils.euclideanModulo(index, views.length)
    this.elapsed = this.playing ? 0 : duration * 0.5
  }
  advance(dt: number) {
    if (!this.playing) return
    this.elapsed += dt
    if (this.elapsed >= duration) {
      if (this.index === views.length - 1) {
        this.playing = false
        this.elapsed = duration
      } else this.select(this.index + 1)
    }
  }
  frame(c: PerspectiveCamera) {
    const { from, to } = this.shot
    const t = this.elapsed / duration
    const at = (i: number) => MathUtils.lerp(from[i], to[i], t * t * (3 - 2 * t))
    c.position.set(at(0), at(1), at(2))
    c.rotation.order = 'YXZ'
    c.lookAt(at(3), at(4), at(5))
    c.fov = Math.min(90, at(6) * MathUtils.clamp(1.28 / c.aspect, 1, 1.76))
  }
}
