import * as T from 'three'
import { Kit, polygon } from '../render/kit'
import type { Palette } from '../render/materials'
import { armoury, lab, lower as y } from './layout'
import { column, halo, medallion, orb, shell, wall } from './masonry'
import { sides } from './room'

function shield(k: Kit, m: Palette, x: number, h: number, z: number, angle: number) {
  const plate = k.cached('heater', () =>
    polygon(
      [
        [-0.7, 0.62],
        [0, 0.83],
        [0.7, 0.62],
        [0.59, -0.22],
        [0, -1],
        [-0.59, -0.22],
      ],
      0.094,
    ),
  )
  const at = (d: number) => [x + d * Math.sin(angle), z + d * Math.cos(angle)]
  k.place(plate, m.gold, x, h, z, angle)
  const [a, b] = at(0.076)
  k.place(plate, m.jade, a, h, b, angle, 0.89, 0.89, 0.72)
  const [u, v] = at(0.14)
  k.place(
    k.cached('crest', () =>
      polygon(
        [
          [0, 0.62],
          [0.29, 0.12],
          [0, -0.62],
          [-0.29, 0.12],
        ],
        0.05,
      ),
    ),
    m.bright,
    u,
    h,
    v,
    angle,
  )
  const [i, j] = at(0.2)
  orb(k, m.iron, i, h, j, 0.143)
}

export function arsenal(k: Kit, m: Palette) {
  shell(k, m, armoury)
  const x = 8.6
  const front = wall(k, m, armoury, 'front')
  for (let i = -3; i <= 3; i++)
    front.glass(i % 2 ? m.side : m.jewel, x + i * 1.76, y + 4.5, 1.26, 7.62 - Math.abs(i) * 0.72)
  k.box(m.iron, x, y + 0.38, 44.65, 6.42, 0.76, 1.32)
  k.box(m.bronze, x, y + 0.73, 44.65, 6.42, 0.095, 1.34)
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 1.09,
      h = y + 1.22
    k.cyl(m.gold, u, h, 44.79, 0.065, 1)
    orb(k, m.bright, u, h - 0.39, 44.79, 0.136)
    k.box(m.bronze, u, h + 0.27, 44.79, 0.94, 0.092, 0.2)
    const blade = k.cached('blade', () =>
      polygon(
        [
          [-0.117, 0],
          [0.117, 0],
          [0.09, 2.18],
          [0, 2.59],
          [-0.09, 2.18],
        ],
        0.063,
      ),
    )
    k.place(blade, m.steel, u, h + 0.3, 44.79, 0, 1, 1.38 - Math.abs(i) * 0.21, 1)
    k.box(m.bronze, u, h + 1.17, 44.84, 0.032, 1.72, 0.036)
  }
  medallion(k, m, x, y, 49.85, 2.34)
  for (const s of sides) {
    const w = wall(k, m, armoury, s < 0 ? 'left' : 'right')
    w.glass(m.jewel, 46.8, y + 4, 2.08, 6.5)
    if (s < 0) w.glass(m.jewel, 52.5, y + 4, 2.08, 6.5)
    const u = x + 3.52 * s
    k.box(m.stone, u, y + 0.19, 49.7, 1.95, 0.38, 5.64)
    k.box(m.gold, u, y + 0.36, 49.7, 1.97, 0.044, 5.65)
    for (let j = -1; j <= 1; j++) {
      const z = 49.7 + j * 1.81
      k.cyl(m.iron, u, y + 1.64, z, 0.07, 2.54, 0.28)
      k.cyl(m.bronze, u, y + 0.58, z, 0.42, 0.42, 0.62, 8)
      k.cyl(m.steel, u, y + 2.8, z, 0.23, 0.54, 0.14, 12)
      orb(k, m.steel, u, y + 3.07, z, 0.231, 0.213)
      k.cyl(m.black, u, y + 2.94, z, 0.242, 0.078)
      shield(k, m, u - s * 0.33, y + 1.75, z, (-s * Math.PI) / 2)
      for (const a of sides) {
        const v = z + a * 0.68
        k.cyl(m.bronze, u, y + 2.09, v, 0.048, 3.45)
        k.cyl(m.steel, u, y + 4.2, v, 0.007, 0.86, 0.136, 4)
      }
    }
    shield(k, m, u, y + 1.8, 50.2 + 1.81, 0)
    const back = wall(k, m, armoury, 'back')
    back.glass(m.side, u, y + 4, 2.9, 6.86)
    halo(k, m, u, y + 4.05, 45, 5, 0xffb75f, 0.46)
  }
}

export function laboratory(k: Kit, m: Palette) {
  shell(k, m, lab)
  const x = 8.6,
    z = 62
  for (const s of sides) {
    for (const v of [57.1, 66.9]) {
      const u = x + s * 3.92
      column(k, m, u, y, v, 10, 0.87)
      for (let i = -2; i <= 2; i++)
        k.cyl(m.green, u + i * 0.21, y + 3.41, v + (62 - v) * 0.157, 0.049, 4.36, 0.049, 8)
      k.line(m.iron, [u, y + 7, v], [x, y + 9.8, z], 0.51, 0.59)
    }
    const side = wall(k, m, lab, s < 0 ? 'left' : 'right')
    for (const j of sides) side.glass(m.side, z + j * 3.92, y + 4.82, 1.59, 7.5)
    const end = wall(k, m, lab, s < 0 ? 'front' : 'back')
    if (s > 0) end.glass(m.jewel, x, y + 5, 2.94, 8.1)
  }
  const rear = wall(k, m, lab, 'left')
  for (let i = -1; i <= 1; i++) rear.glass(m.side, z + i * 1.38, y + 4.86, 1.12, 8.45)
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const r = 2.22 - i * 0.24,
        h = y + (s < 0 ? 0.19 + i * 0.27 : 9.78 - i * 0.27)
      k.cyl(i % 2 ? m.steel : m.iron, x, h, z, r, 0.35, r, 12)
      k.cyl(m.green, x, h + s * 0.143, z, r + 0.02, 0.047, r + 0.02, 12)
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      u = x + Math.sin(a) * 1.75,
      v = z + Math.cos(a) * 1.75
    k.box(m.iron, u, y + 1.23, v, 0.33, 1.76, 0.28, a)
    k.box(m.green, u, y + 2.15, v, 0.29, 0.12, 0.26, a)
  }
  for (let i = 0; i < 5; i++) {
    const ring = new T.TorusGeometry(1.33 - 0.15 * i, 0.059, 7, 48).rotateX(i * 0.86)
    k.place(ring, i % 2 ? m.steel : m.gold, x, y + 3.12, z, i * 0.67)
  }
  orb(k, m.jade, x, y + 3.12, z, 0.49)
  halo(k, m, x, y + 3.12, z, 5.5, 0x40fecf, 0.37)
}
