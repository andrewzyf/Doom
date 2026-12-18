import * as T from 'three'
import { Kit, rad } from '../render/kit'
import type { Palette } from '../render/materials'
import { standingLamps } from './hall'
import { galleryFloor } from './galleryFloor'
import { galleryLight } from '../render/galleryLight'
import { mural } from './mural'
import { sides } from './room'
import { base, center, galleryPiers, stems, upper, windowZ } from './galleryRoom'

function enclosure(m: Palette) {
  const k = new Kit()
  k.box(m.black, 0, 12.4, 28.5, 13, 0.55, 22)
  k.box(m.black, 0, 5.6, windowZ + 0.28, 13, 14.6, 0.55)
  for (const s of sides) {
    // Open one bay at the pendant landing into the high passage.
    if (s < 0) k.box(m.black, s * 6.38, 5.3, 28.5, 0.68, 15, 22)
    else {
      for (const [a, b] of [
        [17.5, 33.78],
        [36.12, 39.5],
      ])
        k.box(m.black, 6.38, 5.3, (a + b) / 2, 0.68, 15, b - a)
      k.box(m.black, 6.38, 8.22, 34.95, 0.68, 9.16, 2.34)
      for (const d of sides) k.box(m.gold, 5.62, 1.46, 34.95 + d * 1.22, 0.13, 4.36, 0.1)
      k.box(m.gold, 5.62, 3.64, 34.95, 0.13, 0.1, 2.54)
      k.plane(m.jewel, 5.84, 6.05, 34.95, 1.72, 4.1, -Math.PI / 2)
    }
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < 5; i++) {
        if (s > 0 && j === 5 && i < 2) continue
        const trim = s > 0 && j === 6 && i < 2 ? 0.12 : 0
        k.box(
          m.limestone,
          s * 6.11,
          base + 1.45 + 2.9 * i,
          19.5 + j * 3 + trim / 2,
          0.28,
          2.88,
          2.98 - trim,
        )
      }
    }
    for (const h of [base + 0.23, 8.58, 8.92, 11.46]) {
      k.box(m.iron, s * 5.94, h, 28.55, 0.3, 0.34, 21)
      k.box(m.bronze, s * 5.75, h + 0.14, 28.55, 0.09, 0.056, 21)
    }
    k.box(m.stone, 4.8 * s, 4.45, 19.24, 2.9, 12.5, 1.95)
    k.box(m.stone, 4.8 * s, 4.45, 32.4, 2.48, 12.5, 2.65)
    // Fins clothe the piers on all four faces of each shaft.
    for (const z of galleryPiers) {
      const x = s * 4.38
      k.box(m.black, x, 4.98, z, 1.12, 13.6, 1.12)
      for (let j = -2; j <= 2; j++) {
        k.box(j % 2 ? m.iron : m.black, s * 3.78, 4.89, z + 0.221 * j, 0.23, 13.4, 0.155)
        k.box(m.bronze, s * 3.65, 4.89, z + 0.221 * j, 0.034, 13.4, 0.024)
        for (const a of sides)
          k.box(j % 2 ? m.iron : m.black, x + j * 0.221, 4.78, z + a * 0.59, 0.172, 13.2, 0.21)
      }
      for (const y of [base + 0.38, 7.62, 10.7]) {
        k.box(m.stone, x, y, z, 1.51, 0.8, 1.51, 0, 0.035)
        k.box(m.bronze, x, y + 0.4, z, 1.54, 0.082, 1.54)
        k.box(m.gold, x, y + 0.54, z, 1.46, 0.052, 1.46)
      }
      k.line(m.black, [x, 6.35, z], [s * 1.8, 11.45, z], 0.59, 0.77)
      k.line(m.bronze, [x, 5.64, z], [s * 1.8, 10.74, z], 0.07, 0.81)
      k.line(m.iron, [s * 1.8, 11.34, z], [0, 12, z], 0.64, 0.78)
      k.line(m.gold, [s * 1.8, 10.79, z], [0, 11.45, z], 0.059, 0.82)
    }
    for (let i = 0; i < 4; i++)
      k.box(m.bronze, s * (0.6 + 1.32 * i), 12.08, 28.5, 0.064, 0.21, 21.4)
    // Leaded end wall, with angled ribs framing the luminous central bay.
    for (const [x, w, h] of [
      [1.04, 1.97, 11.62],
      [2.84, 1.45, 9.54],
      [4.96, 1.58, 7.38],
    ]) {
      k.plane(m.main, s * x, upper + 0.14 + h / 2, windowZ - 0.1, w, h, Math.PI)
      for (const d of sides) {
        k.box(m.iron, s * (x + (d * w) / 2), 5.4, windowZ - 0.18, 0.125, 12.5, 0.2)
        k.box(m.bronze, s * (x + (d * w) / 2), 5.4, windowZ - 0.31, 0.033, 12.5, 0.066)
      }
      for (let i = 1; i < 5; i++)
        k.box(m.black, x * s, upper + (h * i) / 5, windowZ - 0.16, w, 0.062, 0.085)
    }
    k.box(m.black, s * 3.89, 5.4, windowZ - 0.31, 0.68, 12.6, 0.43)
    k.plane(m.jewel, s * 3.89, 4.5, windowZ - 0.54, 0.51, 8.35, Math.PI)
    k.line(m.iron, [s * 3.62, 4.32, windowZ - 0.4], [s * 2.03, 9.12, windowZ - 0.4], 0.3, 0.24)
    k.box(m.bronze, s * 3, upper + 0.094, windowZ - 0.21, 6, 0.19, 0.41)
    if (s < 0) k.plane(m.side, s * 5.94, 4.26, 35.13, 2.59, 8.4, (-s * Math.PI) / 2)
  }
  // A dark recessed arcade opposite the painting.
  for (let i = -1; i <= 1; i++) {
    const z = center + i * 2.36
    const h = i ? 5.41 : 7.56
    k.box(m.black, 5.92, base + h / 2 + 0.8, z, 0.18, h + 1.04, 2.17)
    k.plane(m.side, 5.802, base + h / 2 + 1.05, z, 1.62, h, -Math.PI / 2)
    for (const s of sides) {
      k.box(m.bronze, 5.71, base + h / 2 + 1.05, z + s * 0.87, 0.12, h, 0.06)
      k.line(m.gold, [5.67, base + h + 0.98, z + s * 0.87], [5.67, base + h + 2.15, z], 0.045)
    }
  }
  return k.finish()
}

function pendant(m: Palette) {
  const k = new Kit(),
    z = 34.35
  const crystal = new T.SphereGeometry(1, 7, 5)
  for (let i = 0; i < 4; i++) {
    const r = 1.87 - i * 0.31,
      y = 5.24 - i * 0.23
    k.cyl(m.iron, 0, y, z, r, 0.17, r - 0.07, 48)
    k.cyl(m.gold, 0, y + 0.096, z, r + 0.022, 0.044, r, 48)
    k.cyl(m.bronze, 0, y - 0.13, z, r - 0.075, 0.104, r - 0.1, 48)
    k.cyl(m.gold, 0, y - 0.197, z, r - 0.11, 0.035, r - 0.11, 48)
    for (let j = 0; j < 40; j++) {
      const a = j * 9 * rad,
        x = Math.sin(a) * r,
        d = Math.cos(a) * r
      k.place(crystal, j % 3 ? m.amber : m.lamp, x, y - 0.062, z + d, a, r * 0.059, 0.113, 0.063)
      k.place(crystal, m.bright, x, y + 0.072, z + d, a, 0.046, 0.043, 0.045)
      if (i === 0 && j % 5 === 0) k.line(m.bronze, [x, y, z + d], [0, 9.21, z], 0.042)
    }
  }
  k.cyl(m.iron, 0, 10.48, z, 0.083, 3.34)
  k.cyl(m.gold, 0, 4.29, z, 0.75, 0.46, 0.1, 32)
  k.cyl(m.lamp, 0, 3.97, z, 0.15, 0.34, 0.03)
  return k.finish()
}

export function buildGallery(m: Palette, art: T.Texture) {
  const room = new T.Group()
  const painting = mural(m, art),
    light = galleryLight(m)
  room.add(
    galleryFloor(m),
    enclosure(m),
    pendant(m),
    painting.group,
    light.group,
    standingLamps(
      m,
      stems.map((z) => [z, 4.81]),
      () => base,
    ),
  )
  return {
    room,
    shafts: light.shafts,
    update(t: number, discovered: boolean, pulse: number) {
      painting.update(t, discovered, pulse)
      light.update(t, pulse)
    },
  }
}
