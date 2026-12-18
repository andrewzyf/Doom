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
      [-0.71, 7.9],
      [0, 10.5],
      [0.71, 7.9],
      [1.04, 3.4],
      [0.81, 0],
    ],
    -0.88,
    0.78,
    0.062,
  )
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const t = i * 0.083
      bar(i === 0 ? m.gold : m.bronze, s * (1 - t), 3.38, s * (0.68 - t), 7.9, -0.445, 0.031, 0.08)
      bar(m.bronze, s * (0.68 - t), 7.9, 0, 10.37 - t * 3, -0.445, 0.032, 0.08)
      bar(m.bronze, s * (0.78 - t), 0, s * (1 - t), 3.38, -0.445, 0.031, 0.075)
    }
    k.box(m.gold, s * 0.091, 5.36, -0.397, 0.033, 5.5, 0.052)
  }
  k.box(m.amber, 0, 5.3, -0.4, 0.068, 5.68, 0.05)
  for (const y of [3.3, 4.84, 6.38, 7.92]) {
    outline(
      m.gold,
      [
        [0, y - 0.32],
        [-0.15, y],
        [0, y + 0.32],
        [0.15, y],
      ],
      -0.344,
      0.038,
    )
    k.box(m.gold, 0, y, -0.34, 0.13, 0.13, 0.07, 0, 0.02)
  }
  const back = [
    [-0.74, 0.1],
    [-0.61, 1.64],
    [-0.35, 2.02],
    [-0.35, 2.59],
    [0, 2.78],
    [0.35, 2.59],
    [0.35, 2.02],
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
      bar(m.gold, s * (0.17 + i * 0.072), 1.55, 0, 1.9 + i * 0.105, 0.016, 0.016)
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
    // Jewel bosses and engraved kite patterns catch the edge light at eye level.
    for (let i = 0; i < 4; i++) {
      const ax = s * (0.87 + i * 0.139),
        ay = 0.949 + i * 0.039
      outline(
        m.bright,
        [
          [ax - 0.06, ay],
          [ax, ay + 0.043],
          [ax + 0.06, ay],
          [ax, ay - 0.043],
        ],
        0.536,
        0.009,
      )
    }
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
  for (const s of [1, 0.71, 0.51]) {
    outline(
      s === 0.71 ? m.bronze : m.bright,
      [
        [0, 2.21 + s * 0.357],
        [s * 0.22, 2.21],
        [0, 2.21 - s * 0.357],
        [-s * 0.22, 2.21],
      ],
      0.022,
      0.025,
    )
  }
  k.place(new T.OctahedronGeometry(0.126), m.green, 0, 2.21, 0.048, 0, 0.72, 1.28, 0.6)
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
