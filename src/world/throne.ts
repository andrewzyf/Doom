import * as T from 'three'
import { Kit, polygon } from '../render/kit'
import type { Palette } from '../render/materials'
import { dais, top, sides } from './room'

export function throne(m: Palette) {
  const k = new Kit(true)
  const profile = (mat: T.Material, p: number[][], z: number, d: number, b = 0.015) =>
    k.place(polygon(p, d, b), mat, 0, 0, z)
  const bar = (
    mat: T.Material,
    x: number,
    y: number,
    x1: number,
    y1: number,
    z: number,
    w: number,
    d = w,
  ) => k.line(mat, [x, y, z], [x1, y1, z], w, d)
  const outline = (mat: T.Material, p: number[][], z: number, w: number) => {
    for (let i = 0; i < p.length; i++) {
      const [x, y] = p[i],
        [next, h] = p[(i + 1) % p.length]
      bar(mat, x, y, next, h, z, w)
    }
  }
  // A spine shared with the wall of light behind the seat.
  profile(
    m.iron,
    [
      [-0.81, 0],
      [-1.04, 3.4],
      [-0.99, 9.4],
      [0, 12.93],
      [0.99, 9.4],
      [1.04, 3.4],
      [0.81, 0],
    ],
    -0.88,
    0.78,
    0.062,
  )
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const x = s * (0.984 - i * 0.064)
      bar(i === 0 ? m.bronze : m.iron, s * (0.75 - i * 0.064), 0, x, 3.39, -0.418, 0.053, 0.16)
      bar(i === 0 ? m.bronze : m.iron, x, 3.39, x, 9.38, -0.418, 0.053, 0.16)
      bar(m.iron, x, 9.38, 0, 12.82 - i * 0.26, -0.418, 0.054, 0.165)
    }
    k.box(m.bronze, s * 0.164, 6.78, -0.372, 0.17, 9.38, 0.21)
    k.box(m.bright, s * 0.083, 6.78, -0.248, 0.024, 9.41, 0.045)
    k.box(m.iron, s * 0.32, 6.21, -0.401, 0.084, 8.64, 0.23)
  }
  // The near-continuous slit reads through the haze above the squared seat.
  k.box(m.amber, 0, 6.79, -0.328, 0.097, 9.27, 0.086)
  for (const y of [3.62, 6.82, 10.02]) k.box(m.iron, 0, y, -0.264, 0.15, 0.063, 0.048)
  const back = [
    [-0.74, 0.1],
    [-0.61, 1.64],
    [-0.412, 1.98],
    [-0.412, 2.38],
    [0, 2.385],
    [0.412, 2.38],
    [0.412, 1.98],
    [0.61, 1.64],
    [0.74, 0.1],
  ]
  profile(m.bronze, back, -0.27, 0.3, 0.045)
  outline(m.bright, back, -0.075, 0.033)
  profile(
    m.velvet,
    back.map(([x, y]) => [x * 0.84, y * 0.957]),
    -0.086,
    0.12,
    0.032,
  )
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      bar(m.gold, s * (0.13 + i * 0.085), 0.68, s * (0.17 + i * 0.072), 1.55, 0.016, 0.016)
      bar(m.gold, s * (0.17 + i * 0.072), 1.55, 0, 1.84 + i * 0.074, 0.016, 0.016)
    }
    // Open, swept arm with a faceted metal edge and a sculpted front pedestal.
    const arm = [
      [0.45, 0.82],
      [1.36, 0.98],
      [1.41, 1.08],
      [1.4, 1.15],
      [0.46, 1],
    ].map(([x, y]) => [s * x, y])
    profile(m.iron, arm, 0.21, 0.55, 0.032)
    outline(m.gold, arm, 0.523, 0.035)
    bar(m.bright, 0.52 * s, 0.985, 1.38 * s, 1.139, 0.22, 0.02, 0.58)
    bar(m.bronze, s * 0.56, 0.25, s * 1.34, 1, 0.09, 0.1, 0.18)
    bar(m.gold, s * 0.56, 0.25, s * 1.34, 1, 0.196, 0.026, 0.039)
    const leg = [
      [0.49, 0.04],
      [0.89, 0.04],
      [0.75, 0.31],
      [0.82, 0.86],
      [0.54, 0.94],
    ].map(([x, y]) => [s * x, y])
    profile(m.iron, leg, 0.37, 0.69, 0.032)
    outline(m.gold, leg, 0.749, 0.025)
    k.box(m.bronze, s * 0.68, 0.07, 0.33, 0.49, 0.14, 0.97, 0, 0.04)
    k.box(m.gold, s * 0.68, 0.135, 0.33, 0.48, 0.025, 0.95)
    for (let i = 0; i < 3; i++)
      bar(m.bronze, s * (0.59 + i * 0.049), 0.17, s * (0.605 + i * 0.049), 0.79, 0.756, 0.022)
    k.box(m.jade, s * 0.68, 0.94, 0.445, 0.275, 0.145, 0.74, 0, 0.055)
    k.box(m.bright, s * 0.68, 0.887, 0.796, 0.285, 0.037, 0.06)
    const cx = s * 0.682
    // Continuous pinstripe along the flared outer cantilever.
    bar(m.bronze, s * 0.84, 0.954, s * 1.33, 1.043, 0.532, 0.038, 0.036)
    bar(m.bright, s * 0.84, 0.968, s * 1.33, 1.057, 0.556, 0.008, 0.015)
    for (const size of [0.095, 0.069]) {
      outline(
        size > 0.07 ? m.gold : m.bright,
        [
          [cx - size, 0.595],
          [cx, 0.595 + size * 1.58],
          [cx + size, 0.595],
          [cx, 0.595 - size * 1.58],
        ],
        0.792,
        0.015,
      )
    }
    k.place(new T.OctahedronGeometry(0.057), m.jade, cx, 0.595, 0.799, 0, 1, 1.35, 0.58)
    bar(m.bright, s * 0.51, 0.137, s * 0.89, 0.137, 0.819, 0.015)
    for (let i = 0; i < 5; i++) {
      const cx = s * (0.09 + i * 0.098)
      bar(m.gold, cx, 0.205, cx, 0.334, 0.704, 0.011)
    }
  }
  k.box(m.iron, 0, 0.22, 0.205, 1.28, 0.42, 0.92, 0, 0.065)
  for (let i = 0; i < 4; i++) k.box(m.bronze, 0, 0.12 + i * 0.066, 0.677, 1.16, 0.021, 0.038)
  k.box(m.gold, 0, 0.443, 0.25, 1.34, 0.056, 1, 0, 0.024)
  k.box(m.velvet, 0, 0.533, 0.297, 1.13, 0.17, 0.917, 0, 0.076)
  k.box(m.bronze, 0, 0.51, 0.747, 1.03, 0.014, 0.017)
  for (const d of [0.376, 0.337]) {
    outline(
      d > 0.35 ? m.bright : m.gold,
      [
        [-d, 1.21],
        [-d, 1.92],
        [-d + 0.036, 1.96],
        [-d + 0.036, 2.31],
        [d - 0.036, 2.31],
        [d - 0.036, 1.96],
        [d, 1.92],
        [d, 1.21],
      ],
      0.03,
      0.019,
    )
  }
  k.place(new T.OctahedronGeometry(0.063), m.jade, 0, 2.21, 0.061, 0, 0.75, 1.1, 0.46)
  for (const r of [2.24, 2.18, 1.96]) {
    const a = r * Math.tan(Math.PI / 8)
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4
      k.box(
        r === 2.18 ? m.gold : m.bronze,
        Math.sin(t) * r,
        0.006,
        Math.cos(t) * r,
        a * 2,
        0.009,
        0.021,
        t,
      )
    }
  }
  const group = k.finish()
  group.position.set(0, top, dais.z)
  return group
}
