import * as T from 'three'
import { Kit, polygon, rad } from '../render/kit'
import type { Palette } from '../render/materials'
import { bays, lamps, sides } from './room'
import { throne } from './throne'
import { floors, steps } from './floor'

function sanctuary(m: Palette) {
  const k = new Kit()
  k.box(m.black, 0, 8, -13.9, 23, 18, 0.75)
  for (const s of sides) {
    // Backlit bays and the narrow, raised tracery strips on the forward piers.
    for (const [x, w, h] of [
      [1.62, 3.17, 14.88],
      [4.64, 2.85, 12.54],
      [8.37, 0.67, 10.42],
    ]) {
      const z = -13.42
      k.plane(x < 5 ? m.main : m.jewel, x * s, h * 0.5, z, w, h)
      for (const side of sides) {
        k.box(m.iron, (x + (side * w) / 2) * s, h / 2, z + 0.094, 0.145, h, 0.28)
        k.box(m.bronze, (x + side * (w / 2 + 0.08)) * s, h / 2, z + 0.21, 0.035, h, 0.105)
      }
      for (const f of [0.172, 0.373, 0.487, 0.76])
        k.box(m.iron, s * x, f * h, z + 0.03, w, 0.064, 0.08)
      // Short bevels spring into the inner vertical mullions.
      for (const sign of sides) {
        const foot = s * x + sign * w * 0.33
        k.box(m.iron, foot, 1.36, z + 0.091, 0.102, 2.72, 0.13)
        k.line(
          m.iron,
          [foot, 2.72, z + 0.091],
          [s * x + sign * w * 0.2, 3.16, z + 0.091],
          0.098,
          0.13,
        )
        k.box(m.iron, s * x + sign * w * 0.2, 4.21, z + 0.091, 0.1, 2.16, 0.13)
        k.line(
          m.iron,
          [s * x + sign * w * 0.2, 5.28, z + 0.091],
          [foot, 5.83, z + 0.091],
          0.098,
          0.13,
        )
        k.box(m.iron, foot, (h + 5.83) * 0.5, z + 0.091, 0.102, h - 5.83, 0.13)
      }
    }
    const zone = polygon(
      [
        [0, 0],
        [0.59, 0],
        [2.85, 4.62],
        [2.85, 14],
        [0, 14],
      ].map(([x, y]) => [s * x, y]),
      1.25,
      0.038,
    )
    k.place(zone, m.black, s * 3.68, 2, -12.1)
    for (let i = 0; i < 4; i++)
      k.line(
        i === 0 ? m.bronze : m.iron,
        [s * (4.27 + i * 0.075), 2.06, -11.393],
        [s * (6.53 + i * 0.075), 6.69, -11.393],
        0.063,
        0.08,
      )
    for (const [x, z, h] of [
      [3.72, -11.77, 11.5],
      [6.38, -12.6, 10.3],
      [9.89, -12.99, 9.13],
    ]) {
      k.box(m.black, x * s, 7, z, 1.07, 14, 1.12)
      for (const t of sides) {
        k.box(m.bronze, s * x + t * 0.363, h * 0.5 + 1.1, z + 0.59, 0.059, h, 0.114)
        k.box(m.iron, s * x + t * 0.469, h * 0.5 + 1.1, z + 0.6, 0.091, h + 1, 0.175)
      }
      for (let j = 0; j < 3; j++)
        k.plane(m.jewel, x * s, 1.2 + (h * (j + 0.5)) / 3, z + 0.62, 0.62, h / 3)
      for (let j = 0; j <= 3; j++)
        k.box(m.bronze, x * s, 1.2 + (h * j) / 3, z + 0.663, 0.82, 0.076, 0.15)
      if (x === 3.72) {
        k.box(m.iron, s * x, 1.16, z + 0.22, 1.25, 2.32, 1.94)
        k.box(m.bronze, s * x, 2.29, z + 0.22, 1.28, 0.072, 1.96)
      } else k.box(m.stone, s * x, 0.72, z, 1.29, 1.44, 1.43)
      k.box(m.bronze, s * x, 1.45, z, 1.31, 0.09, 1.45)
    }
  }
  return k.finish()
}

function arcade(m: Palette) {
  const k = new Kit(true),
    trim = new Kit()
  for (const s of sides) {
    for (const z of bays) {
      const x = 6.8 * s
      k.box(m.black, x, 7.35, z, 1.38, 15, 1.38)
      for (const [y, w, h, mat] of [
        [0.19, 1.97, 0.38, m.stone],
        [0.425, 1.87, 0.09, m.bronze],
        [0.78, 1.75, 0.63, m.black],
        [1.14, 1.83, 0.085, m.gold],
        [1.27, 1.71, 0.17, m.iron],
        [8.86, 1.7, 0.24, m.bronze],
        [9.1, 1.86, 0.27, m.black],
        [9.34, 2.02, 0.22, m.gold],
        [9.69, 2.16, 0.5, m.stone],
      ] as const)
        k.box(mat, x, y, z, w, h, w, 0, 0.032)
      for (let a = 0; a < 4; a++) {
        const sin = Math.sin((a * Math.PI) / 2),
          cos = Math.cos((a * Math.PI) / 2)
        for (let i = -2; i <= 2; i++) {
          const dx = i * 0.288
          k.box(
            m.iron,
            x + cos * dx + sin * 0.72,
            5.049,
            z + cos * 0.72 - sin * dx,
            0.18,
            7.43,
            0.182,
            (a * Math.PI) / 2,
          )
          trim.box(
            Math.abs(i) === 2 ? m.gold : m.bronze,
            x + cos * dx + sin * 0.817,
            5.06,
            z + cos * 0.817 - sin * dx,
            0.031,
            7.42,
            0.038,
            (a * Math.PI) / 2,
          )
        }
      }
      // The diagonal haunch carries the cross rib.
      for (let i = 0; i < 3; i++) {
        const d = i * 0.24
        k.line(
          i === 2 ? m.bronze : m.black,
          [s * 6.55, 7.7 + d, z],
          [s * 3.49, 13.1 + d, z],
          i === 2 ? 0.065 : 0.32,
          1.06,
        )
      }
      k.line(m.stone, [s * 3.52, 13.19, z], [0, 14.65, z], 0.42, 1.08)
      k.line(m.bronze, [s * 3.52, 12.94, z], [0, 14.4, z], 0.052, 1.12)
      k.line(m.iron, [s * 6.86, 8.62, z], [s * 11, 11.89, z], 0.46, 0.82)
    }
  }
  return [k.finish(), trim.finish()]
}
function walls(m: Palette) {
  const k = new Kit()
  for (const s of sides) {
    k.box(m.black, s * 11.32, 7, 2, 0.6, 16, 32)
    for (let i = 0; i < 5; i++) {
      const z = -10.6 + i * 6
      for (let j = -1; j <= 1; j++) {
        const zz = z + j * 1.42,
          h = j ? 7.25 : 10.45
        for (let t = 0; t < 2; t++)
          k.plane(m.side, 10.96 * s, 1.41 + ((t + 0.5) * h) / 2, zz, 1.185, h * 0.5, -s * rad * 90)
        for (const a of sides) {
          k.box(m.iron, 10.78 * s, h / 2 + 1.4, zz + a * 0.669, 0.43, h + 0.4, 0.155)
          k.box(m.bronze, 10.54 * s, h / 2 + 1.4, zz + a * 0.65, 0.058, h + 0.45, 0.041)
          k.line(m.gold, [10.5 * s, h + 1.58, zz + 0.68 * a], [10.5 * s, h + 2.71, zz], 0.066)
        }
        for (let t = 0; t < 4; t++)
          k.box(m.iron, 10.84 * s, 1.41 + (h * t) / 4, zz, 0.29, 0.069, 1.24)
      }
      k.box(m.stone, s * 10.84, 0.531, z, 0.54, 1.45, 5.96)
      k.box(m.bronze, s * 10.76, 1.304, z, 0.63, 0.08, 5.96)
      k.box(m.iron, s * 10.85, 6.72, z + 2.89, 0.72, 15, 0.98)
    }
    k.box(m.stone, s * 7.77, 6.77, 10.6, 6.5, 16, 1.15)
    k.box(m.black, s * 4.52, 6, 10.5, 1.3, 14, 1.3)
    for (let i = -2; i <= 2; i++)
      k.box(i % 2 ? m.iron : m.bronze, s * (4.52 + i * 0.24), 5, 11.21, 0.144, 12, 0.145)
    k.box(m.iron, s * 4.52, 0, 10.5, 1.45, 1.92, 1.45)
    k.box(m.bronze, s * 4.52, 0.986, 10.5, 1.46, 0.09, 1.46)
    for (const a of sides) {
      k.box(m.iron, s * 8.43, 4.45, 10.59 + a * 0.637, 2.59, 10.62, 0.18)
      k.plane(m.jewel, s * 8.43, 4.85, 10.59 + a * 0.743, 0.95, 7.6, a === 1 ? 0 : Math.PI)
    }
    k.line(m.stone, [s * 4.64, 5.68, 10.5], [0, 10.3, 10.5], 0.69, 1.31)
    k.line(m.gold, [s * 4.64, 5.21, 10.5], [0, 9.85, 10.5], 0.068, 1.32)
    k.box(m.black, s * 7, 12, 2, 8, 0.54, 32)
    k.line(m.iron, [s * 7, 10.6, 2], [0, 15.28, 2], 0.71, 32)
    for (let i = 0; i < 6; i++) k.box(m.bronze, s * i, 14.74 - i * 0.67, 2, 0.07, 0.082, 32)
  }
  // Recessed leaves frame the open passage. The jambs meet the gallery.
  k.box(m.stone, 0, 11.6, 17.92, 22, 7, 0.74)
  for (const s of sides) {
    k.box(m.stone, 7.17 * s, 3.6, 17.92, 7.66, 9, 0.74)
    k.box(m.iron, 5.32 * s, 3.63, 17.49, 3.41, 9.1, 0.235)
    for (let i = 0; i < 7; i++) {
      k.box(i % 2 ? m.iron : m.bronze, s * (3.48 + i * 0.15), 5.56, 17.38, 0.13, 13, 0.27)
      k.line(m.gold, [s * (3.48 + i * 0.15), 7.5, 17.24], [0, 11 + i * 0.15, 17.24], 0.062)
    }
    for (const d of [0, 0.18, 2.91, 3.16])
      k.box(m.bronze, s * (d + 3.69), 3.58, 17.34, 0.08, 9.02, 0.1)
    k.plane(m.jewel, s * 8.36, 4.85, 17.5, 1.08, 9, Math.PI)
    for (let i = 0; i < 3; i++) {
      const y = 0.86 + 2.66 * i
      for (const a of sides)
        for (const t of sides)
          k.line(m.gold, [s * 5.24 + a * 1.2, y, 17.31], [s * 5.24, y + t * 1.31, 17.31], 0.05)
    }
    k.box(m.gold, s * 4.52, 1, 17.26, 0.093, 1.1, 0.163)
  }
  return k.finish()
}
export function standingLamps(m: Palette, positions: number[][], level: (z: number) => number) {
  const k = new Kit()
  for (const [z, u] of positions)
    for (const s of sides) {
      const x = u * s,
        base = level(z)
      for (const [h, r, d, r2, mat] of [
        [0.062, 0.41, 0.124, 0.45, m.iron],
        [0.148, 0.32, 0.055, 0.37, m.gold],
        [0.235, 0.14, 0.142, 0.32, m.bronze],
        [1.08, 0.059, 1.67, 0.091, m.iron],
        [1.875, 0.37, 0.19, 0.129, m.bronze],
        [1.992, 0.47, 0.075, 0.386, m.gold],
        [2.095, 0.475, 0.18, 0.43, m.lamp],
        [2.202, 0.505, 0.043, 0.485, m.bronze],
      ] as const)
        k.cyl(mat, x, base + h, z, r, d, r2, 32)
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          dx = Math.sin(a),
          dz = Math.cos(a)
        k.line(
          m.bronze,
          [x + 0.199 * dx, base + 0.185, z + 0.199 * dz],
          [x + 0.316 * dx, base + 1.971, z + 0.316 * dz],
          0.036,
        )
        const nx = Math.sin(a + 0.24),
          nz = Math.cos(a + 0.24)
        for (const dir of sides) {
          const edge = a + dir * 0.39
          k.line(
            m.bronze,
            [x + 0.283 * dx, base + 1.44, z + 0.283 * dz],
            [x + 0.349 * Math.sin(edge), base + 1.93, z + 0.349 * Math.cos(edge)],
            0.026,
          )
        }
        k.line(
          m.iron,
          [x + 0.439 * dx, base + 2, z + 0.439 * dz],
          [x + 0.488 * nx, base + 2.141, z + 0.488 * nz],
          0.019,
        )
        k.line(
          m.bronze,
          [x + 0.4 * dx, base + 1.961, z + 0.4 * dz],
          [x + 0.49 * dx, base + 2.215, z + 0.49 * dz],
          0.047,
        )
      }
    }
  return k.finish()
}
export function architecture(m: Palette) {
  const room = new T.Group(),
    paving = floors(m)
  const [columns, fillets] = arcade(m)
  room.add(
    paving,
    steps(m),
    columns,
    fillets,
    walls(m),
    sanctuary(m),
    throne(m),
    standingLamps(m, lamps, (z) => (z > 10 ? -0.9 : 0)),
  )
  return { room, paving, fillets }
}
