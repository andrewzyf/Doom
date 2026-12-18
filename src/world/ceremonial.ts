import { TorusGeometry, CircleGeometry } from 'three'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { upper } from './galleryRoom'
import { flight, link, lower, piers, stair, stairHeight } from './layout'
import { column, halo, medallion, orb, shell, slab, wall } from './masonry'
import { sides } from './room'

export function highPassage(k: Kit, m: Palette) {
  shell(k, m, link)
  for (const e of ['front', 'back'] as const) {
    const w = wall(k, m, link, e)
    for (let i = 0; i < 5; i++) {
      const x = 6.6 + i * 2
      w.glass(i % 2 ? m.jewel : m.side, x, 1.83, 1.12, 3.66)
      w.box(m.bronze, x - 0.85, 1.83, 0.21, 0.15, 4.6, 0.14)
    }
  }
  for (const s of sides) k.box(m.gold, 10.6, upper + 0.002, 34.95 + 0.52 * s, 10, 0.009, 0.044)
}

export function steps(k: Kit, m: Palette) {
  const { x, start, run, count } = flight,
    b = stair.bounds
  for (let i = 0; i <= count; i++) {
    const a = i === 0 ? b.front : start + (i - 1) * run
    const end = i === count ? b.back : start + i * run
    const y = stairHeight(i)
    slab(k, i === count || !i ? m.black : m.stone, b.left, b.right, a, end, y)
    // Vertical nosings only. No overlays across tread tops.
    if (i < count) {
      k.box(m.bronze, x, y - 0.05, end + 0.009, 16.6, 0.085, 0.029)
      k.box(m.gold, x, y - 0.024, end + 0.027, 16.3, 0.021, 0.012)
    }
  }
  medallion(k, m, x, lower, 52.55, 3.15)
  medallion(k, m, x, upper, 35.2, 2.9)
}

export function ceremony(k: Kit, m: Palette) {
  shell(k, m, stair, true)
  steps(k, m)
  const { x } = flight,
    g = wall(k, m, stair, 'front')
  const top = lower + stair.height
  for (let i = -4; i <= 4; i++) {
    const h = 12.7 - Math.abs(i) * 1.52
    const u = x + i * 1.18
    g.glass(Math.abs(i) <= 1 ? m.main : m.jewel, u, upper + 0.32 + h / 2, i === 0 ? 1.38 : 0.93, h)
  }
  halo(k, m, x, 4.4, 31.5, 17, 0xd6ff90, 0.52)
  halo(k, m, x, 1.95, 32.2, 10, 0xfff5a8, 0.5)
  for (const s of sides) {
    const f = x + s * 3.65
    column(k, m, f, upper, 33.1, 3.8, 0.37)
    k.cyl(m.iron, f, upper + 3.91, 33.1, 0.85, 0.53, 0.28)
    k.cyl(m.gold, f, upper + 4.16, 33.1, 0.89, 0.098)
    k.cyl(m.amber, f, upper + 4.22, 33.1, 0.79, 0.058)
    for (let j = -3; j <= 3; j++) {
      const h = 0.18 + 0.46 * Math.abs(Math.cos(j * 4.6))
      k.cyl(j % 2 ? m.amber : m.lamp, f + j * 0.153, upper + 4.22 + h / 2, 33.1, 0.007, h, 0.117, 7)
    }
    halo(k, m, f, upper + 4.43, 33.1, 5, 0xff9b32, 0.93)
    column(k, m, x + s * 5.68, upper, 31.1, top - upper, 0.89)
    g.glass(m.side, x + s * 7.88, 5.74, 2.46, 11.98)
    k.line(m.iron, [x + s * 5.72, 8.79, 31.1], [x + s * 1.07, 14.65, 31.1], 0.74, 0.91)
    k.line(m.gold, [x + s * 5.72, 8.1, 31.1], [x + s * 1.07, 13.96, 31.1], 0.075, 0.88)
    const w = wall(k, m, stair, s < 0 ? 'left' : 'right')
    for (const z of piers) {
      const u = x + s * 9.67
      column(k, m, u, lower, z, stair.height, 0.9)
      k.line(m.iron, [u, 7.8, z], [x + s * 4.35, 14.84, z], 0.83, 0.8)
      k.line(m.bronze, [u, 7, z], [x + s * 4.35, 14.04, z], 0.091, 0.87)
      const y = stair.ground(u, z) + 2.6
      k.box(m.bronze, u - s * 0.81, y, z, 0.32, 1.5, 0.36)
      orb(k, m.lamp, u - s, y, z, 0.107, 0.38)
      halo(k, m, u - s * 1.17, y, z, 2.8)
    }
    for (const z of [34.95, 41, 47, 52.5]) {
      w.glass(m.side, z, 9.38, 3.51, 9.45)
      for (const j of sides) w.glass(m.jewel, z + j * 1.4, 9.38, 0.36, 9.45, 0.36)
      if (z === 41 || z === 47) {
        const y = stair.ground(x, z) + 2.62
        const [u] = w.pos(z, 0.24)
        k.place(
          k.cached('niche', () => new TorusGeometry(1.47, 0.13, 6, 36)),
          m.bronze,
          u,
          y,
          z,
          w.yaw,
        )
        k.place(
          k.cached('roundel', () => new CircleGeometry(1.43, 36)),
          m.black,
          u,
          y,
          z,
          w.yaw,
        )
        orb(k, m.gold, u - s * 0.11, y, z, 0.38)
        halo(k, m, u - s * 0.32, y, z, 3.7)
      }
    }
    const u = x + s * 8.45
    for (let j = 0; j < flight.count; j++) {
      const z = flight.start + flight.run * (j + 0.5)
      k.box(m.black, u, stairHeight(j) - 0.02, z, 1.04, 1.48, flight.run)
    }
    for (const [mat, h, d] of [
      [m.iron, 0.79, 1.1],
      [m.gold, 0.98, 0.085],
    ] as const)
      k.line(mat, [u, upper + h, 39], [u, lower + h, 49.08], d, 0.22)
    const back = wall(k, m, stair, 'back')
    back.glass(m.main, x + s * 7.4, 3.86, 3.62, 15.6)
    back.glass(m.jewel, x + s * 4.93, 4.6, 0.79, 14.55)
  }
}
