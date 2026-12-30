import * as T from 'three'
import { Kit } from '../render/kit'
import { random } from '../render/glass'
import type { Palette } from '../render/materials'
import { upper as y } from './galleryRoom'
import { armchair, curtain, hanging, theme } from './furnish'
import { east, fireside, library, planters, suite, trusses } from './layout'
import { column, halo, medallion, orb, shell, wall } from './masonry'
import { sides } from './room'

function lamp(k: Kit, m: Palette, x: number, h: number, z: number) {
  k.cyl(m.gold, x, h + 0.27, z, 0.04, 0.54, 0.093)
  k.cyl(m.bronze, x, h + 0.61, z, 0.28, 0.26, 0.065)
  orb(k, m.lamp, x, h + 0.76, z, 0.234, 0.19)
  halo(k, m, x, h + 0.84, z, 2.38, 0xffa453, 0.77)
}

export function cloister(k: Kit, base: Palette) {
  const m = theme(base, { stone: base.frostwork, black: base.shade, iron: base.shade })
  shell(k, m, east)
  const x = 40.6
  for (const e of ['left', 'right'] as const) {
    const w = wall(k, m, east, e)
    for (let i = 0; i < 9; i++) {
      const z = 31.6 + 4.24 * i
      if (
        e === 'left'
          ? Math.abs(z - 34.95) < 3
          : Math.min(Math.abs(z - 38.6), Math.abs(z - 55.6)) < 3.45
      )
        continue
      w.glass(m.frost, z, y + 3.98, 2.23, 6.27)
      const [u] = w.pos(z, 0.37)
      halo(k, m, u, y + 3.5, z, 3.9, 0xa9c8ff, 0.24)
    }
    for (const z of trusses) {
      w.box(m.iron, z, y + 4, 0.255, 0.48, 8, 0.12)
      w.box(m.gold, z, y + 4, 0.315, 0.068, 7.7, 0.025)
      const [u] = w.pos(z, 0.28)
      k.line(m.bronze, [u, y + 4.6, z], [x, y + 7.84, z], 0.24, 0.28)
      const [v] = w.pos(z, 0.44)
      hanging(k, m, m.banner, v, y + 4.32, z, 0.86, 2.36, w.yaw)
    }
  }
  const end = wall(k, m, east, 'front')
  for (let i = -1; i <= 1; i++) end.glass(m.frost, x + i * 1.51, y + 3.8, 1.28, 6.4)
  for (let i = 0; i < 6; i++) medallion(k, m, x, y, 34.5 + i * 5.88, 1.89)
  for (const [u, z] of planters) {
    k.cyl(m.stone, u, y + 0.3, z, 0.27, 0.6, 0.35, 8)
    k.cyl(m.bronze, u, y + 0.57, z, 0.37, 0.07, 0.37, 8)
    k.cyl(m.walnut, u, y + 0.72, z, 0.045, 0.3)
    for (const [h, r, t] of [
      [1.02, 0.33, 0.52],
      [1.36, 0.25, 0.46],
      [1.66, 0.17, 0.4],
    ])
      k.cyl(m.leaf, u, y + h, z, r, t, r * 0.24, 9)
    orb(k, m.gold, u, y + 1.92, z, 0.05)
  }
}

function stacks(k: Kit, m: Palette) {
  // Keep the carved frames at every distance. Book spines share a
  // separate batch so distant views through multiple doors can skip them.
  const volumes = new Kit()
  const rng = random(341)
  const covers = [m.midnight, m.wine, m.oak, m.bronze, m.parchment]
  for (const s of sides)
    for (const z of [33.6, 43.4]) {
      const x = 50.1 + s * 6
      k.box(m.oak, x + s * 0.21, y + 3.91, z, 0.49, 7.82, 6.72)
      for (let i = 0; i <= 4; i++) {
        k.box(m.oak, x, y + 3.94, z - 3.32 + i * 1.66, 0.94, 7.88, 0.12)
        k.box(m.gold, x - s * 0.47, y + 3.94, z - 3.32 + i * 1.66, 0.033, 7.91, 0.045)
      }
      for (let i = 0; i <= 10; i++) {
        const h = y + 0.32 + i * 0.73
        k.box(m.oak, x, h, z, 0.95, 0.125, 6.8)
        k.box(m.bronze, x - s * 0.48, h, z, 0.039, 0.05, 6.8)
        if (i === 10) break
        for (let bay = 0; bay < 4; bay++) {
          let a = z - 3.25 + bay * 1.66
          while (a < z - 2 + bay * 1.66) {
            const w = 0.115 + rng() * 0.123,
              bh = 0.36 + rng() * 0.22,
              u = a + w / 2
            const v = x - s * (0.12 + 0.042 * rng())
            volumes.box(
              covers[Math.floor(rng() * covers.length)],
              v,
              h + 0.063 + bh / 2,
              u,
              0.55,
              bh,
              w - 0.009,
            )
            volumes.box(m.gold, v - s * 0.279, h + bh - 0.043, u, 0.017, 0.022, w - 0.025)
            a += w
          }
        }
      }
      k.box(m.bronze, x, y + 7.92, z, 1.08, 0.22, 6.84)
      // The ladder's rail.
      k.box(m.gold, x - s * 0.56, y + 6.24, z, 0.045, 0.045, 6.7)
    }
  const books = volumes.finish()
  books.name = 'book-spines'
  k.group.add(books)
}

export function study(k: Kit, base: Palette) {
  const m = theme(base, {
    stone: base.parchment,
    black: base.walnut,
    iron: base.umber,
    velvet: base.wine,
    wine: base.crimson,
  })
  shell(k, m, library)
  stacks(k, m)
  const x = 50.1
  const front = wall(k, m, library, 'front')
  for (let i = -3; i <= 3; i++) {
    front.glass(m.honey, x + 1.4 * i, y + 4.5, 1.04, 7.28 - 0.83 * Math.abs(i))
  }
  for (const s of sides) {
    wall(k, m, library, 'back').glass(m.honey, x + s * 3.64, y + 4.5, 2.36, 7.16)
    for (const j of sides) {
      k.box(m.oak, x + s * 1.81, y + 0.49, 37.45 + j * 0.55, 0.34, 0.98, 0.32, 0, 0.045)
      k.box(m.bronze, x + s * 1.81, y + 0.12, 37.45 + j * 0.55, 0.38, 0.18, 0.36)
    }
    lamp(k, m, x + 1.8 * s, y + 1.1, 37.45)
    k.box(m.oak, x + s * 1.63, y + 0.53, 37.45, 1.02, 1, 1.37)
    for (let i = 0; i < 3; i++) {
      k.box(m.black, x + s * 1.63, y + 0.23 + i * 0.28, 38.155, 0.87, 0.231, 0.061)
      orb(k, m.gold, x + s * 1.63, y + 0.23 + i * 0.28, 38.21, 0.057)
    }
  }
  k.box(m.oak, x, y + 1, 37.45, 4.5, 0.21, 1.6, 0, 0.039)
  k.box(m.gold, x, y + 1.01, 37.45, 4.52, 0.047, 1.62)
  k.box(m.wine, x, y + 0.56, 35.6, 1.36, 0.96, 1.34, 0, 0.08)
  k.box(m.velvet, x, y + 1.4, 35, 1.38, 2.65, 0.22, 0, 0.09)
  for (const s of sides) {
    k.box(m.oak, x + s * 0.272, y + 1.15, 37.82, 0.54, 0.083, 0.67)
    k.box(m.linen, x + s * 0.272, y + 1.22, 37.82, 0.52, 0.09, 0.65)
    for (let i = 0; i < 8; i++)
      k.box(m.oak, x + s * 0.28, y + 1.272, 37.58 + i * 0.063, 0.345, 0.012, 0.017)
  }
  medallion(k, m, x, y, 42, 3.47)
  // Coffers follow the ceiling beams laid by the shell.
  for (let i = -4; i <= 4; i++) k.box(m.walnut, x + i * 1.44, y + 8.86, 38.5, 0.16, 0.26, 17)
  for (let i = 0; i < 12; i++) k.box(m.walnut, x, y + 8.88, 31.1 + i * 1.42, 13, 0.2, 0.14)
  // A rug anchors the desk and stops short of the floor star.
  k.box(m.wine, x, y + 0.012, 36.55, 6.1, 0.02, 3.72)
  for (const s of sides) {
    k.box(m.gold, x + s * 2.86, y + 0.024, 36.55, 0.05, 0.006, 3.36)
    k.box(m.gold, x, y + 0.024, 36.55 + s * 1.68, 5.67, 0.006, 0.05)
  }
  // Globe stand.
  k.cyl(m.walnut, 46.7, y + 0.06, 32.3, 0.6, 0.12, 0.54, 12)
  k.cyl(m.walnut, 46.7, y + 0.4, 32.3, 0.13, 0.66, 0.07, 12)
  k.place(new T.TorusGeometry(0.79, 0.032, 7, 60), m.gold, 46.7, y + 1.42, 32.3)
  k.place(new T.TorusGeometry(0.86, 0.045, 7, 60).rotateX(Math.PI / 2), m.walnut, 46.7, y + 1.42, 32.3)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4,
      u = Math.sin(a),
      v = Math.cos(a)
    k.line(
      m.walnut,
      [46.7 + u * 0.46, y + 0.1, 32.3 + v * 0.46],
      [46.7 + u * 0.84, y + 1.4, 32.3 + v * 0.84],
      0.055,
    )
  }
  // The clock case is open below its dial, so the pendulum shows.
  const cz = 38.5
  k.box(m.oak, 56.42, y + 2.1, cz, 0.3, 4.2, 1.5)
  for (const s of sides) {
    k.box(m.walnut, 56.18, y + 2.1, cz + s * 0.71, 0.62, 4.2, 0.13)
    k.cyl(m.gold, 55.88, y + 2.1, cz + s * 0.71, 0.045, 3.9)
  }
  for (const [h, t] of [
    [0.26, 0.52],
    [2.46, 0.09],
    [4.24, 0.22],
  ])
    k.box(m.walnut, 56.16, y + h, cz, 0.7, t, 1.56)
  k.line(m.walnut, [56.16, y + 4.3, cz - 0.78], [56.16, y + 4.92, cz], 0.6, 0.14)
  k.line(m.walnut, [56.16, y + 4.3, cz + 0.78], [56.16, y + 4.92, cz], 0.6, 0.14)
  orb(k, m.gold, 56.1, y + 5, cz, 0.1)
  // Candle ring over the floor star.
  for (const [r, h] of [
    [1.9, 5.3],
    [1.15, 6],
  ]) {
    k.place(new T.TorusGeometry(r, 0.045, 7, 56).rotateX(Math.PI / 2), m.gold, x, y + h, 42)
    const n = r > 1.5 ? 12 : 8
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        u = x + Math.sin(a) * r,
        v = 42 + Math.cos(a) * r
      k.cyl(m.linen, u, y + h + 0.13, v, 0.034, 0.2)
      orb(k, m.lamp, u, y + h + 0.28, v, 0.03, 0.062)
      if (i % 4 === 0) k.line(m.bronze, [u, y + h, v], [x, y + 8.9, 42], 0.022)
    }
  }
  halo(k, m, x, y + 5.7, 42, 6.6, 0xffb45e, 0.4)
}

export function chamber(k: Kit, base: Palette) {
  const m = theme(base, {
    stone: base.plum,
    black: base.midnight,
    iron: base.midnight,
    velvet: base.indigo,
  })
  shell(k, m, suite)
  const x = 50.1,
    z = 64
  const back = wall(k, m, suite, 'back')
  for (let i = -3; i <= 3; i++)
    back.glass(m.rose, x + 1.79 * i, y + 4.25, 1.25, 7.09)
  for (const s of sides) {
    wall(k, m, suite, 'front').glass(m.rose, x + s * 3.76, y + 4.5, 1.3, 6.8)
    const side = wall(k, m, suite, s < 0 ? 'left' : 'right')
    for (const v of [51, 60.3, 64.6]) {
      side.glass(m.rose, v, y + 4.5, 2.6, 7.04)
      if (v === 51) continue
      const [a] = side.pos(v, 0.5)
      k.box(m.gold, a, y + 8.18, v, 0.07, 0.07, 3.7)
      for (const j of sides) curtain(k, m.drape, a, y + 8.14, v + j * 1.42, 0.98, 7.9, side.yaw)
    }
    const u = x + s * 3.68
    k.cyl(m.oak, u, y + 0.47, 64.35, 0.59, 0.94, 0.63, 8)
    lamp(k, m, u, y + 0.94, 64.35)
    k.box(m.oak, x + s * 4.9, y + 1.94, 50.6, 1.61, 3.88, 3.6, 0, 0.069)
    for (let i = -1; i <= 1; i++) {
      k.box(m.black, x + s * 4.09, y + 1.94, 50.6 + i * 1.13, 0.071, 3.58, 1)
      k.box(m.bronze, x + s * 4.03, y + 1.94, 50.6 + i * 1.13, 0.064, 3.21, 0.13)
    }
    k.box(m.linen, x + s * 1.03, y + 1.08, z + 1.69, 1.69, 0.44, 1.02, 0, 0.19)
    for (const j of sides) {
      column(k, m, x + s * 2.39, y, z + 2.79 * j, 4.76, 0.184)
      for (let i = 0; i < 8; i++) {
        k.cyl(
          m.velvet,
          x + s * (2.27 + 0.113 * (i % 2)),
          y + 2.36,
          z + j * (2.79 - i * 0.158),
          0.129,
          4.46,
          0.121,
          10,
        )
        k.cyl(
          m.gold,
          x + s * (2.27 + 0.113 * (i % 2)),
          y + 0.39,
          z + j * (2.79 - i * 0.158),
          0.136,
          0.058,
          0.136,
          10,
        )
      }
    }
    k.box(m.bronze, x + s * 1.79, y + 0.33, 59.45, 0.19, 0.66, 1.02)
  }
  k.box(m.oak, x, y + 0.31, z, 4.86, 0.62, 5.77, 0, 0.083)
  k.box(m.linen, x, y + 0.76, z, 4.42, 0.37, 5.36, 0, 0.15)
  k.box(m.wine, x, y + 0.89, z - 0.78, 4.49, 0.236, 3.78, 0, 0.1)
  for (const v of [-2.4, -2.28, 0.68]) k.box(m.gold, x, y + 1.014, z + v, 4.38, 0.024, 0.056)
  k.box(m.velvet, x, y + 4.71, z, 5.2, 0.39, 6.17)
  k.box(m.gold, x, y + 4.68, z, 5.24, 0.09, 6.2)
  for (let i = -7; i <= 7; i++) orb(k, m.velvet, x + 0.324 * i, y + 4.54, z - 3, 0.192, 0.35)
  k.box(m.wine, x, y + 0.66, 59.45, 3.84, 0.33, 1.16, 0, 0.1)
  medallion(k, m, x, y, 54.39, 3.94)
  // Hearth, with a tapering breast that carries on to the ceiling.
  const fz = fireside.z
  k.box(m.black, 56.44, y + 0.98, fz, 0.2, 1.96, 2.5)
  k.box(m.sandstone, 55.95, y + 0.06, fz, 1.34, 0.12, 3.76)
  for (const s of sides) {
    k.box(m.sandstone, 56.06, y + 1.02, fz + s * 1.44, 0.96, 1.92, 0.66)
    k.box(m.bronze, 55.57, y + 1.02, fz + s * 1.44, 0.04, 1.6, 0.42)
    k.cyl(m.gold, 55.56, y + 1.02, fz + s * 1.44, 0.03, 1.6)
    k.cyl(m.iron, 55.72, y + 0.42, fz + s * 0.86, 0.035, 0.6)
    orb(k, m.gold, 55.72, y + 0.76, fz + s * 0.86, 0.065)
  }
  k.box(m.sandstone, 56.03, y + 2.16, fz, 1.02, 0.4, 3.56)
  k.box(m.walnut, 55.96, y + 2.42, fz, 1.2, 0.13, 3.84)
  for (let i = 0; i < 8; i++)
    k.box(m.sandstone, 56.3 + i * 0.012, y + 2.88 + i * 0.8, fz, 0.6 - i * 0.024, 0.8, 2.9 - i * 0.13)
  k.place(new T.TorusGeometry(0.82, 0.05, 7, 48), m.gold, 55.95, y + 4.1, fz, Math.PI / 2)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      r = i % 2 ? 0.52 : 0.7
    k.line(
      m.gold,
      [55.95, y + 4.1 + Math.cos(a) * 0.22, fz + Math.sin(a) * 0.22],
      [55.95, y + 4.1 + Math.cos(a) * r, fz + Math.sin(a) * r],
      0.04,
    )
  }
  orb(k, m.bright, 55.94, y + 4.1, fz, 0.17)
  for (const [a, h, d] of [
    [-0.26, 0.24, 0.9],
    [0.22, 0.24, 0.86],
    [0, 0.42, 0.8],
  ])
    k.line(m.walnut, [55.96 + a * 0.6, y + h, fz - d], [55.96 + a * 0.4, y + h + 0.03, fz + d], 0.19)
  k.box(m.ember, 55.98, y + 0.16, fz, 0.5, 0.05, 1.5)
  for (const s of sides) {
    k.cyl(m.linen, 55.7, y + 2.62, fz + s * 1.56, 0.05, 0.28)
    orb(k, m.lamp, 55.7, y + 2.8, fz + s * 1.56, 0.035, 0.07)
    halo(k, m, 55.6, y + 2.8, fz + s * 1.56, 1.1)
    armchair(k, m, fireside.x, y, fz + s * fireside.spread, Math.PI / 2 + s * 0.42)
  }
  k.cyl(m.walnut, fireside.x, y + 0.3, fz, 0.05, 0.6, 0.05)
  k.cyl(m.walnut, fireside.x, y + 0.62, fz, 0.27, 0.05, 0.27, 16)
  k.cyl(m.gold, fireside.x, y + 0.02, fz, 0.2, 0.04, 0.16, 16)
  k.cyl(m.bright, fireside.x + 0.07, y + 0.72, fz - 0.05, 0.03, 0.15, 0.05, 12)
  // A deep carpet around the bed.
  k.box(m.midnight, x, y + 0.012, 62.7, 7.1, 0.02, 8.5)
  for (const s of sides) {
    k.box(m.gold, x + s * 3.38, y + 0.024, 62.7, 0.055, 0.006, 8.1)
    k.box(m.gold, x, y + 0.024, 62.7 + s * 4.05, 6.7, 0.006, 0.055)
  }
  k.place(new T.TorusGeometry(1.85, 0.05, 7, 52).rotateX(Math.PI / 2), m.gold, x, y + 5.24, 54.39)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      u = x + Math.sin(a) * 1.85,
      v = 54.39 + Math.cos(a) * 1.85
    orb(k, m.lamp, u, y + 5.07, v, 0.087, 0.31)
    if (i % 3 === 0) k.line(m.bronze, [u, y + 5.24, v], [x, y + 9, 54.39], 0.037)
  }
  halo(k, m, x, y + 5.12, 54.39, 6.2)
}
