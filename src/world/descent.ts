import type { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { flight, lower, returning, stairHeight } from './layout'
import { halo, orb } from './masonry'
import { sides } from './room'

const { x, width, start, solid, foot } = returning
const { count, run } = flight
const end = start + count * run
const outer = width / 2 + 0.1
// Height of the line through every nosing, used by the curbs and rails.
const pitch = (z: number) => stairHeight(Math.max(0, Math.min(count, (z - start) / run)))

// A freestanding flight. Each tread owns one top surface. The court paving
// continues beneath it and forms the lower landing.
export function returnStair(k: Kit, m: Palette) {
  for (let i = 0; i < count; i++) {
    const a = i === 0 ? 76.18 : start + (i - 1) * run
    const b = start + i * run
    const y = stairHeight(i)
    const base = b > solid ? lower : y - 0.36
    k.box(i % 6 ? m.stone : m.limestone, x, (y + base) / 2, (a + b) / 2, width, y - base, b - a)
    k.box(m.bronze, x, y - 0.045, b + 0.009, width, 0.06, 0.018)
  }
  for (const s of sides) {
    const u = x + s * outer
    // Closed curb, a slim inlay on its outer face, then an open balustrade.
    k.line(m.black, [u, pitch(76) - 0.06, 76.1], [u, pitch(end) - 0.06, end + 0.12], 0.2, 0.62)
    k.line(
      m.gold,
      [u + s * 0.107, pitch(76) - 0.02, 76.1],
      [u + s * 0.107, pitch(end) - 0.02, end + 0.12],
      0.014,
      0.05,
    )
    k.line(m.bronze, [u, pitch(76) + 1.06, 76.2], [u, pitch(end) + 1.06, end], 0.17, 0.11)
    for (let i = 1; i < count; i++) {
      const z = start + (i - 0.5) * run
      k.cyl(m.iron, u, pitch(z) + 0.62, z, 0.034, 0.84, 0.052, 8)
      if (i % 4 === 2) orb(k, m.bronze, u, pitch(z) + 0.66, z, 0.085, 0.13)
    }
    // Low cheeks flank the bottom landing and finish in lamp standards.
    k.box(m.black, u, lower + 0.42, (end + foot) / 2 - 0.1, 0.2, 0.84, foot - end - 0.2)
    k.box(m.bronze, u, lower + 0.88, (end + foot) / 2 - 0.1, 0.26, 0.08, foot - end - 0.2)
    const post = u + s * 0.14,
      z = foot - 0.62
    k.box(m.stone, post, lower + 0.62, z, 0.46, 1.24, 0.46)
    k.box(m.gold, post, lower + 1.13, z, 0.48, 0.045, 0.48)
    k.box(m.black, post, lower + 0.1, z, 0.56, 0.2, 0.56)
    k.cyl(m.bronze, post, lower + 1.42, z, 0.09, 0.4, 0.15, 8)
    k.cyl(m.iron, post, lower + 1.7, z, 0.34, 0.2, 0.12, 12)
    orb(k, m.lamp, post, lower + 1.81, z, 0.27, 0.11)
    halo(k, m, post, lower + 1.95, z, 2.7)
  }
  // A braced portal marks the passage beneath the upper steps.
  const clear = pitch(solid) - 0.42 - lower
  k.box(m.iron, x, lower + clear / 2, solid - 0.06, width + 0.5, clear, 0.12)
  for (const s of sides) {
    k.box(m.bronze, x + s * (outer + 0.02), lower + clear / 2, solid - 0.08, 0.3, clear, 0.3)
    k.line(
      m.bronze,
      [x + s * (outer + 0.02), lower + clear - 0.1, solid - 0.3],
      [x + s * (outer + 0.02), pitch(77.6) - 0.42, 77.9],
      0.13,
      0.16,
    )
  }
  const lamp = lower + 1.62
  k.box(m.gold, x, lamp, solid - 0.14, 0.34, 0.74, 0.05)
  orb(k, m.lamp, x, lamp, solid - 0.2, 0.1, 0.28)
  halo(k, m, x, lamp, solid - 0.36, 2.2)
}
