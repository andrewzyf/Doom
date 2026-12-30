import * as T from 'three'
import { Kit, polygon } from '../render/kit'
import type { Palette } from '../render/materials'
import { courtPosts, entrance, lower as y, returning } from './layout'
import { column, halo, medallion, orb, shell, slab, wall } from './masonry'
import { upper } from './galleryRoom'
import { hanging, theme } from './furnish'
import { sides } from './room'

export function gateHall(k: Kit, base: Palette) {
  const m = theme(base, { stone: base.sandstone, black: base.umber, iron: base.umber })
  shell(k, m, entrance)
  medallion(k, m, 26.6, y, 62, 4.33)
  for (const s of sides) {
    const x = 26.6 + s * 6.83
    for (const z of [58.5, 65.5]) {
      column(k, m, x, y, z, 13.5, 0.89)
      k.line(m.iron, [x, y + 8, z], [26.6 + s * 2.3, y + 13.3, z], 0.72, 0.64)
      k.line(m.gold, [x, y + 7.22, z], [26.6 + s * 2.3, y + 12.52, z], 0.064, 0.68)
      k.cyl(m.iron, x - s * 0.9, y + 3.36, z, 0.48, 0.52, 0.15)
      orb(k, m.lamp, x - s * 0.9, y + 3.61, z, 0.39, 0.2)
      halo(k, m, x - s * 0.98, y + 3.78, z, 3.8)
    }
    for (const e of ['front', 'back'] as const) {
      const w = wall(k, m, entrance, e)
      for (let i = -1; i <= 1; i++)
        w.glass(m.dawn, x + i * 1.66, y + 6, 1.24, i === 0 ? 10.4 : 8.2)
      w.glass(m.dawn, 26.6 + s * 1.72, y + 10.2, 3.22, 4.15)
      const [, v] = w.pos(0, 0.36)
      hanging(k, m, m.pennon, 26.6 + s * 3.42, y + 7.7, v, 1.4, 4.9, w.yaw)
    }
    const flank = wall(k, m, entrance, s < 0 ? 'left' : 'right')
    for (const z of [58.3, 65.7]) flank.glass(m.dawn, z, y + 6, 1.79, 10.4)
  }
  for (let i = 0; i < 3; i++) {
    const r = 2.22 - i * 0.51,
      h = y + 7.75 - i * 0.52
    k.cyl(m.bronze, 26.6, h, 62, r, 0.22, r - 0.22, 36)
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16,
        x = 26.6 + r * Math.sin(a),
        z = 62 + r * Math.cos(a)
      orb(k, j % 2 ? m.amber : m.lamp, x, h - 0.18, z, 0.085, 0.32)
      if (i === 0 && j % 4 === 0) k.line(m.gold, [x, h, z], [26.6, y + 13.5, 62], 0.039)
    }
  }
  halo(k, m, 26.6, y + 6.36, 62, 7, 0xffb356, 0.38)
  // A plinth and rail keep visitors clear of the great pendulum.
  k.box(m.stone, 36.95, y + 0.24, 62, 1.24, 0.48, 3.1)
  k.box(m.gold, 36.95, y + 0.47, 62, 1.27, 0.05, 3.13)
  k.box(m.bronze, 36.36, y + 1.02, 62, 0.07, 0.07, 3.1)
  for (let i = -3; i <= 3; i++) k.cyl(m.bronze, 36.36, y + 0.74, 62 + i * 0.5, 0.026, 0.52)
  halo(k, m, 36.5, y + 7.6, 62, 7.5, 0xffc27a, 0.32)
}

function facade(k: Kit, m: Palette) {
  const x = 26.6
  // A stepped roof with a deep central gable, inset ridge and finials.
  // Keep the overhang above the route from the cloister to the terrace.
  for (const [u, w, h, rise] of [
    [x, 22, 20, 6.5],
    [7.3, 11.4, 14, 3.7],
    [47.1, 19, 14, 3.7],
  ]) {
    const roof = polygon(
      [
        [-w / 2, 0],
        [-w * 0.34, rise * 0.69],
        [0, rise],
        [w * 0.34, rise * 0.69],
        [w / 2, 0],
      ],
      2.6,
    )
    k.place(roof, m.iron, u, y + h, 66.77)
    k.box(m.black, u, y + h - 0.38, 68.16, w, 0.85, 0.66)
    k.box(m.bronze, u, y + h + 0.04, 68.17, w + 0.19, 0.11, 0.83)
    k.box(m.gold, u, y + h - 0.68, 68.35, w, 0.063, 0.36)
    for (const s of sides) {
      const a = [u + s * w * 0.34, y + h + rise * 0.69, 68.22]
      k.line(m.bronze, [u + s * w * 0.5, y + h, 68.22], a, 0.19, 0.28)
      k.line(m.bronze, a, [u, y + h + rise, 68.22], 0.19, 0.28)
    }
    for (let i = -5; i <= 5; i++) {
      const high = rise * (0.87 - 0.115 * Math.abs(i))
      k.box(m.bronze, u + (i * w) / 15, y + h + high / 2, 68.14, 0.079, high, 0.14)
      k.box(m.bronze, u + (i * w) / 15, y + h - 1.06, 68.15, 0.28, 0.63, 0.31)
    }
  }
  for (const u of [6.7, 16.2, 37.02, 48.9]) {
    k.box(m.black, u, y + 9.76, 68.11, 0.62, 19.52, 0.32)
    k.cyl(m.bronze, u, y + 20.86, 68.14, 0.03, 2.88, 0.61, 4, Math.PI / 4)
    for (const h of [1.6, 9.63, 13.21, 19.36]) k.box(m.bronze, u, y + h, 68.19, 0.77, 0.41, 0.46)
  }
  // Two opening leaves lead into the court. The wings step up towards
  // the gatehouse, leaving the upper east portal clear for the terrace.
  for (const s of sides) {
    const u = x + s * 3.54
    k.box(m.iron, x + s * 4.5, y + 2.21, 68.16, 0.24, 3.45, 0.3)
    k.cyl(m.gold, x + s * 4.5, y + 3.9, 68.42, 0.47, 0.36, 0.16)
    orb(k, m.lamp, x + s * 4.5, y + 4.14, 68.42, 0.36, 0.21)
    halo(k, m, x + s * 4.5, y + 4.18, 68.69, 4.3)
    k.box(m.black, u, y + 3, 69.6, 0.53, 6, 3.19)
    for (const a of sides) {
      k.box(m.bronze, u + a * 0.29, y + 3, 69.6, 0.062, 5.52, 2.86)
      k.box(m.iron, u + a * 0.34, y + 3, 69.6, 0.061, 5.28, 2.61)
      for (const j of sides) {
        k.line(
          m.gold,
          [u + a * 0.385, y + 0.4, 69.6],
          [u + a * 0.385, y + 3, 69.6 + j * 1.2],
          0.069,
        )
        k.line(
          m.gold,
          [u + a * 0.385, y + 5.6, 69.6],
          [u + a * 0.385, y + 3, 69.6 + j * 1.2],
          0.069,
        )
      }
      orb(k, m.bright, u + a * 0.39, y + 3, 69.6, 0.24)
    }
    k.box(m.stone, x + s * 7.05, y + 10, 67.96, 7.9, 20, 0.112)
    if (s < 0) k.box(m.stone, x + s * 16.65, y + 7, 67.96, 11.3, 14, 0.114)
    else {
      k.box(m.stone, 50.1, y + 7, 67.96, 13, 14, 0.114)
      k.box(m.black, 40.6, y + 2.16, 67.96, 6, 4.32, 0.114)
      k.box(m.black, 40.6, upper + 7.165, 67.96, 6, 5.03, 0.114)
      for (const j of sides) k.box(m.stone, 40.6 + j * 2.25, upper + 2.325, 67.96, 1.5, 4.65, 0.114)
      // Stepped lights over the cloister door face the top of the Sun Stair.
      for (let j = -2; j <= 2; j++) {
        const h = 3.7 - Math.abs(j) * 0.62,
          u = 40.6 + j * 1.02
        k.plane(j ? m.jewel : m.main, u, upper + 5.35 + h / 2, 68.05, 0.72, h)
        for (const e of sides)
          k.box(m.bronze, u + e * 0.4, upper + 5.35 + h / 2, 68.09, 0.075, h + 0.2, 0.15)
        k.box(m.gold, u, upper + 5.4 + h, 68.1, 0.88, 0.07, 0.17)
      }
      k.box(m.bronze, 40.6, upper + 5.18, 68.12, 5.6, 0.2, 0.24)
      // Wall lamps keep the passage under the terrace readable.
      for (const j of sides) {
        const u = 40.6 + j * 1.5
        k.box(m.bronze, u, y + 2.1, 68.07, 0.3, 1.1, 0.12)
        orb(k, m.lamp, u, y + 2.15, 68.19, 0.1, 0.33)
        halo(k, m, u, y + 2.15, 68.4, 2.7)
      }
    }
    for (const v of [x + s * 6.08, s > 0 ? 45 : 13]) {
      const h = Math.abs(v - x) < 10 ? 24 : 17
      k.box(m.black, v, y + h / 2, 68.49, 2, h, 1.2)
      for (let j = -2; j <= 2; j++) k.box(m.iron, v + j * 0.33, y + h / 2, 69.11, 0.2, h, 0.26)
      for (const p of [0.12, 0.64, 0.96]) {
        k.box(m.stone, v, y + p * h, 68.61, 2.22, 0.97, 1.52)
        k.box(m.gold, v, y + p * h + 0.4, 68.63, 2.24, 0.089, 1.56)
      }
      k.cyl(m.iron, v, y + h + 2.3, 68.6, 0.08, 4.62, 1.52, 4, Math.PI / 4)
      k.cyl(m.gold, v, y + h + 4.99, 68.6, 0.02, 1.03, 0.16)
    }
    for (const v of [7.91, 10.66, 18.12]) {
      if (s === 1 && v === 18.12) continue
      const h = v > 11 ? 12 : 17
      k.box(m.iron, x + s * v, y + h / 2, 68.08, 0.29, h, 0.144)
      k.box(m.bronze, x + s * v, y + h / 2, 68.18, 0.067, h, 0.113)
    }
    for (const [v, h] of [
      [4.33, 17],
      [8.5, 14],
      [10.19, 14],
      [16.22, 10],
      [19.5, 9],
      [21.3, 9],
    ]) {
      if (s > 0 && v === 16.22) continue
      k.plane(m.side, x + s * v, y + h / 2 + 1.38, 68.05, 1.19, h)
      for (const a of sides)
        k.box(m.bronze, x + s * v + a * 0.62, y + h / 2 + 1.38, 68.09, 0.087, h, 0.16)
      for (let j = 1; j < 6; j++)
        k.box(m.iron, x + s * v, y + (h * j) / 6 + 1.38, 68.09, 1.22, 0.08, 0.1)
    }
    k.line(m.gold, [x + s * 4, y + 16.55, 68.14], [x, y + 20.03, 68.14], 0.144)
  }
  k.box(m.black, x, y + 13.21, 67.96, 6.2, 14.24, 0.116)
  k.box(m.bronze, x, y + 6.36, 68.08, 6.8, 0.49, 0.27)
  k.box(m.gold, x, y + 6.14, 68.16, 7, 0.08, 0.34)
  for (let j = -2; j <= 2; j++) {
    const h = 10 - Math.abs(j) * 1.57
    k.plane(j === 0 ? m.main : m.jewel, x + j * 1.09, y + 7.35 + h / 2, 68.08, 0.85, h)
  }
}

export function parapet(
  k: Kit,
  m: Palette,
  l: number,
  r: number,
  b: number,
  front: number,
  y: number,
  gap?: [number, number],
) {
  for (const s of sides) {
    const x = s < 0 ? l : r
    k.box(m.stone, x, y + 0.28, (front + b) / 2, 0.43, 0.56, b - front)
    k.box(m.bronze, x, y + 1.12, (front + b) / 2, 0.48, 0.17, b - front)
    for (let z = front + 0.37; z < b; z += 0.68) k.cyl(m.iron, x, y + 0.78, z, 0.096, 0.6, 0.16, 8)
  }
  for (const [a, c] of gap ? [[l, gap[0]], [gap[1], r]] : [[l, r]]) {
    // The side rail already covers a remainder thinner than itself.
    if (c - a < 0.25) continue
    k.box(m.stone, (a + c) / 2, y + 0.28, b, c - a, 0.56, 0.43)
    k.box(m.bronze, (a + c) / 2, y + 1.12, b, c - a, 0.17, 0.48)
    for (let x = a + 0.37; x < c; x += 0.68) k.cyl(m.iron, x, y + 0.78, b, 0.096, 0.6, 0.16, 8)
  }
}

export function sunCourt(k: Kit, m: Palette) {
  facade(k, m)
  parapet(k, m, 5, 49, 96, 68, y)
  slab(k, m.black, 4.7, 49.3, 68, 96.35, y - 0.03)
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 14; j++) {
      const x = 6 + i * 2,
        z = 69 + j * 2
      k.box(
        Math.abs(x - 27) < 4 || Math.abs(z - 82) < 4 ? m.stone : m.black,
        x,
        y - 0.1,
        z,
        1.986,
        0.2,
        1.986,
      )
    }
  for (const s of sides) {
    const x = 27 + s * 20.9
    for (const z of courtPosts) {
      column(k, m, x, y, z, 4.51, 0.74)
      k.cyl(m.bronze, x, y + 4.66, z, 0.92, 0.38, 0.45)
      orb(k, m.lamp, x, y + 4.92, z, 0.77, 0.18)
      halo(k, m, x, y + 5.07, z, 4)
    }
    for (const z of [72, 79, 86]) {
      k.line(m.iron, [x, y + 3, z], [x, y + 6, z + 3.5], 0.41, 0.36)
      k.line(m.iron, [x, y + 3, z + 7], [x, y + 6, z + 3.5], 0.41, 0.36)
    }
    k.box(m.iron, x, y + 6.08, 82.5, 0.53, 0.4, 21.4)
  }
  // Polished reflecting basin with an astronomical instrument.
  for (const [r, h, mat] of [
    [3.31, 0.24, m.black],
    [3.08, 0.44, m.bronze],
    [2.99, 0.53, m.iron],
    [2.84, 0.548, m.jade],
    [1.1, 0.84, m.gold],
    [0.94, 1.18, m.black],
  ] as const)
    k.cyl(mat, 26.6, y + h / 2, 82, r, h, r, 24)
  for (let i = 0; i < 3; i++) k.ring(m.bright, 26.6, y + 0.56, 82, 1.66 + i * 0.38, 0.024, 72)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const x = 26.6 + Math.sin(a) * 3,
      z = 82 + Math.cos(a) * 3
    k.cyl(m.gold, x, y + 0.59, z, 0.098, 0.19)
  }
  for (let i = 0; i < 3; i++) {
    const a = new T.TorusGeometry(1.61 - i * 0.22, 0.065, 8, 52)
    a.rotateX(i * 0.58)
    k.place(a, i % 2 ? m.bright : m.gold, 26.6, y + 2.63, 82, i * 1.15)
  }
  orb(k, m.amber, 26.6, y + 2.63, 82, 0.58)
  halo(k, m, 26.6, y + 2.63, 82, 5.7)
}

export function balcony(k: Kit, m: Palette) {
  slab(k, m.stone, 37.48, 43.72, 68, 76.18, upper)
  const half = returning.width / 2
  parapet(k, m, 37.6, 43.6, 76, 68, upper, [returning.x - half - 0.2, returning.x + half])
  for (const s of sides) {
    column(k, m, 40.6 + s * 2.56, y, 75.3, 4.04, 0.54)
    k.box(m.bronze, 40.6 + s * 2.29, upper + 0.003, 72, 0.08, 0.009, 8)
  }
  medallion(k, m, 40.6, upper, 72.35, 2.17)
}
