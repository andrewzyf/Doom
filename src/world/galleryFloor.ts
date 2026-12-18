import { Kit, rad } from '../render/kit'
import type { Palette } from '../render/materials'
import { base, center, climb, drop, upper, windowZ } from './galleryRoom'
import { sides } from './room'

type Finishes = Pick<Palette, 'black' | 'stone' | 'iron' | 'bronze' | 'gold' | 'limestone'>

export function galleryFloor(m: Finishes) {
  const k = new Kit()
  // The hall slab ends at the first riser. Each successive slab owns
  // exactly one tread. A narrow band is set into the vertical face.
  function flight(start: number, count: number, run: number, rise: number, direction: number) {
    for (let i = 0; i < count; i++) {
      const z = start + run * i
      const y = base + rise * (direction > 0 ? i + 1 : count - i)
      k.box(m.bronze, 0, y - 0.035, z - direction * 0.003, 7.4, 0.036, 0.018)
      if (i < count - 1)
        k.box(m.stone, 0, y - 0.16 - (direction < 0 ? rise : 0), z + run / 2, 7.4, 0.32, run)
    }
  }
  flight(drop.start, drop.count, drop.run, drop.rise, -1)
  flight(climb.start, climb.count, climb.run, climb.rise, 1)
  const near = drop.start + (drop.count - 1) * drop.run
  const far = climb.start + (climb.count - 1) * climb.run
  const span = climb.start - near
  k.box(m.black, 0, base - 0.19, near + span / 2, 12.6, 0.32, span)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++)
      k.box(
        (i + j) % 2 ? m.limestone : m.stone,
        (i - 2.5) * 2,
        base - 0.08,
        near + ((j + 0.5) * span) / 6,
        1.994,
        0.16,
        span / 6 - 0.006,
      )
  // Keep only the passage strip clear for the adjoining slab.
  for (const [a, b] of [
    [far, 33.45],
    [36.45, windowZ],
  ])
    k.box(m.black, 5.95, upper - 0.16, (a + b) / 2, 0.7, 0.32, b - a)
  k.box(m.black, -0.35, upper - 0.16, (far + windowZ) / 2, 11.9, 0.32, windowZ - far)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      k.box(
        i === 1 ? m.gold : m.iron,
        s * (3.04 + 0.18 * i),
        upper + 0.002,
        (far + windowZ) / 2,
        0.052,
        0.008,
        windowZ - far,
      )
      k.box(m.bronze, s * (4.18 + i * 0.1), base + 0.002, center, 0.047, 0.008, 10.7)
    }
  }
  // Inlaid compass rose. Each finish has a distinct depth, including
  // where a long spoke meets one of the nested circles.
  k.cyl(m.black, 0, base + 0.002, center, 3.98, 0.01, 3.98, 128)
  for (const r of [3.94, 3.72, 3.61, 3.11, 2.83, 2.71, 1.04, 0.82, 0.33])
    k.ring(m.bronze, 0, base + 0.012, center, r, r === 3.72 || r === 2.83 ? 0.09 : 0.034, 128)
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5 * rad,
      x = Math.sin(a),
      z = Math.cos(a)
    k.box(m.gold, x * 3.83, base + 0.016, center + z * 3.83, 0.11, 0.01, 0.11, a + 45 * rad)
    const r = i % 2 ? 2.12 : 2.58
    for (const s of sides) {
      const bx = Math.sin(a + s * 0.394) * 0.92,
        bz = Math.cos(a + s * 0.394) * 0.92
      k.box(
        m.limestone,
        (r * x + bx) / 2,
        base + 0.017,
        center + (r * z + bz) / 2,
        0.087,
        0.01,
        Math.hypot(r * x - bx, r * z - bz),
        Math.atan2(r * x - bx, r * z - bz),
      )
    }
    k.box(m.bronze, x * 3.21, base + 0.016, center + z * 3.21, 0.34, 0.009, 0.34, a + 45 * rad)
    k.box(m.iron, x * 3.21, base + 0.023, center + z * 3.21, 0.27, 0.008, 0.27, a + 45 * rad)
  }
  return k.finish()
}
