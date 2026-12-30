import * as T from 'three'
import { Kit, polygon } from '../render/kit'
import type { Palette } from '../render/materials'
import { armoury, lab, lower as y } from './layout'
import { hanging, theme } from './furnish'
import { benchTop, vessels } from './mechanisms'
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
  k.place(plate, m.wine, a, h, b, angle, 0.89, 0.89, 0.72)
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

export function arsenal(k: Kit, base: Palette) {
  const m = theme(base, { stone: base.slate, black: base.soot, iron: base.soot })
  shell(k, m, armoury)
  smithy(k, m)
  const x = 8.6
  const front = wall(k, m, armoury, 'front')
  for (let i = -3; i <= 3; i++)
    front.glass(m.forge, x + i * 1.76, y + 4.5, 1.26, 7.62 - Math.abs(i) * 0.72)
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
    w.glass(m.forge, 46.8, y + 4, 2.08, 6.5)
    if (s < 0) w.glass(m.forge, 51.6, y + 4, 2.08, 6.5)
    const [flag] = w.pos(0, 0.32)
    hanging(k, m, m.pennon, flag, y + 7.1, s < 0 ? 49.2 : 49.5, 1.5, 4.1, w.yaw)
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
    back.glass(m.forge, u + s * 0.35, y + 5.2, 2.2, 5.2)
    halo(k, m, u, y + 4.05, 45, 5, 0xffb75f, 0.46)
  }
}

// Hearth, trip-hammer and wheel. Their moving halves are in mechanisms.ts.
function smithy(k: Kit, m: Palette) {
  const fx = 2.66,
    fz = 54.75
  k.box(m.sandstone, fx, y + 0.46, fz, 1.96, 0.92, 2.1)
  for (let row = 0; row < 3; row++) k.box(m.soot, fx, y + 0.24 + row * 0.27, fz, 1.98, 0.025, 2.12)
  k.box(m.iron, fx, y + 0.95, fz, 2.06, 0.09, 2.2)
  k.box(m.ember, fx, y + 1, fz, 1.3, 0.06, 1.42)
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      d = 0.12 + 0.135 * Math.sqrt(i)
    orb(k, i % 3 ? m.soot : m.ember, fx + Math.sin(a) * d * 0.92, y + 1.05, fz + Math.cos(a) * d, 0.1, 0.07)
  }
  // Hood and flue.
  k.cyl(m.iron, fx, y + 3.66, fz, 1.5, 1.3, 0.52, 4, Math.PI / 4)
  k.box(m.bronze, fx, y + 3.02, fz, 2.16, 0.1, 2.16)
  k.box(m.iron, fx, y + 6.6, fz, 0.76, 4.7, 0.76)
  for (const h of [5, 6.6, 8.2]) k.box(m.bronze, fx, y + h, fz, 0.84, 0.1, 0.84)
  for (const s of sides) k.box(m.iron, 1.76, y + 2, fz + s * 0.98, 0.12, 2.04, 0.12)
  k.box(m.iron, 3.86, y + 3.72, 54.65, 0.06, 0.06, 2.4)
  for (const v of [53.5, 55.8]) k.line(m.iron, [3.86, y + 3.72, v], [2.9, y + 4.3, v], 0.05)
  // Frame for the hammer beam, then the anvil on its block.
  for (const s of sides) {
    k.box(m.walnut, 4.02, y + 0.68, 54.9 + s * 0.24, 0.24, 1.36, 0.14)
    k.box(m.iron, 4.02, y + 1.16, 54.9 + s * 0.325, 0.3, 0.2, 0.03)
  }
  k.box(m.walnut, 4.4, y + 0.07, 54.9, 1.9, 0.14, 0.86)
  k.cyl(m.oak, 5.48, y + 0.3, 54.9, 0.36, 0.6, 0.32, 14)
  k.cyl(m.bronze, 5.48, y + 0.4, 54.9, 0.37, 0.06, 0.37, 14)
  // Waisted anvil: a square heel behind, the horn in front.
  k.place(
    polygon(
      [
        [-0.25, 0],
        [0.25, 0],
        [0.23, 0.07],
        [0.13, 0.12],
        [0.13, 0.18],
        [0.3, 0.22],
        [0.46, 0.26],
        [0.6, 0.31],
        [0.26, 0.32],
        [-0.34, 0.32],
        [-0.34, 0.23],
        [-0.13, 0.18],
        [-0.13, 0.12],
        [-0.23, 0.07],
      ],
      0.26,
    ),
    m.gunmetal,
    5.48,
    y + 0.6,
    54.9,
    -Math.PI / 2,
  )
  k.box(m.ember, 5.48, y + 0.94, 54.9, 0.34, 0.035, 0.09)
  halo(k, m, 5.48, y + 1, 54.9, 0.95, 0xff7a2a, 0.55)
  // Bellows cradle and nozzle.
  for (const s of sides)
    for (const v of [52.6, 53.3]) k.box(m.walnut, fx + s * 0.33, y + 0.42, v, 0.07, 0.84, 0.07)
  k.line(m.iron, [fx, y + 0.86, 53.55], [fx, y + 0.92, 53.95], 0.09)
  // Grindstone trough.
  for (const s of sides) k.line(m.walnut, [13.95 + s * 0.42, y, 55.12], [13.95, y + 1.04, 55.34], 0.1)
  for (const s of sides) k.line(m.walnut, [13.95 + s * 0.42, y, 55.12], [13.95, y + 1.04, 54.9], 0.1)
  k.box(m.iron, 13.95, y + 0.3, 55.12, 1.2, 0.26, 0.46)
}

export function laboratory(k: Kit, base: Palette) {
  const m = theme(base, { stone: base.tile, black: base.hull, iron: base.hull })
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
    for (const j of sides) side.glass(m.flux, z + j * 3.92, y + 5.4, 1.59, 6.3)
    const end = wall(k, m, lab, s < 0 ? 'front' : 'back')
    if (s > 0) end.glass(m.flux, x, y + 5, 2.94, 8.1)
  }
  const rear = wall(k, m, lab, 'left')
  for (let i = -1; i <= 1; i++) rear.glass(m.flux, z + i * 1.38, y + 5.3, 1.12, 7.4)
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
  // Workbench of drawers and glassware along the west wall.
  const bx = 2.4
  k.box(m.hull, bx, benchTop - 0.55, z, 1.3, 0.92, 6.7)
  k.box(m.steel, bx, benchTop - 0.04, z, 1.5, 0.08, 6.9)
  for (let i = 0; i < 8; i++) {
    const v = z - 2.92 + i * 0.835
    for (const h of [0.28, 0.64]) {
      k.box(m.tile, bx + 0.66, y + h, v, 0.03, 0.29, 0.75)
      k.box(m.gold, bx + 0.69, y + h + 0.04, v, 0.03, 0.03, 0.26)
    }
  }
  vessels.forEach(({ z: v, r, h }, i) => {
    const liquid = [m.cyan, m.violet, m.green][i % 3]
    const tall = h > 0.8
    k.cyl(m.iron, bx, benchTop + 0.03, v, r * 0.9, 0.06, r * 0.8, 20)
    if (tall) {
      k.cyl(liquid, bx, benchTop + 0.06 + h * 0.31, v, r * 0.8, h * 0.62, r * 0.8, 20)
      k.cyl(m.vessel, bx, benchTop + 0.06 + h / 2, v, r, h, r, 24)
    } else {
      orb(k, liquid, bx, benchTop + 0.05 + r * 0.92, v, r * 0.86, r * 0.76)
      orb(k, m.vessel, bx, benchTop + 0.06 + r, v, r)
      k.cyl(m.vessel, bx, benchTop + 0.06 + (h + r * 1.7) / 2, v, r * 0.28, h - r * 1.7 + 0.1, r * 0.28, 16)
    }
    k.cyl(m.steel, bx, benchTop + 0.08 + h, v, tall ? r * 1.04 : r * 0.36, 0.04, tall ? r * 1.04 : r * 0.36, 20)
    halo(k, m, bx + 0.2, benchTop + 0.34, v, 1.5, [0x6fe9ff, 0x9d7bff, 0x70e6ad][i % 3], 0.4)
    // Tubing loops from each vessel to its neighbour.
    const next = vessels[i + 1]
    if (next) {
      const a = new T.Vector3(bx, benchTop + 0.1 + h, v),
        b = new T.Vector3(bx, benchTop + 0.1 + next.h, next.z)
      const lift = Math.max(a.y, b.y) + 0.2
      k.place(
        new T.TubeGeometry(
          new T.CatmullRomCurve3([
            a,
            new T.Vector3(bx - 0.08, lift, v + (next.z - v) * 0.3),
            new T.Vector3(bx + 0.08, lift, v + (next.z - v) * 0.7),
            b,
          ]),
          18,
          0.017,
          6,
        ),
        m.gold,
        0,
        0,
        0,
      )
    }
  })
  // Two consoles face the core from the east wall.
  for (const s of sides) {
    const v = z + s * 3.98
    k.box(m.hull, 15.08, y + 0.56, v, 0.92, 1.12, 1.5)
    k.box(m.tile, 15.0, y + 1.46, v, 0.72, 0.78, 1.5)
    k.box(m.steel, 14.98, y + 1.88, v, 0.84, 0.07, 1.6)
    k.box(m.steel, 14.86, y + 1.1, v, 0.5, 0.06, 1.6)
    for (let i = -1; i <= 1; i++) {
      const u = v + i * 0.43
      k.place(new T.CylinderGeometry(0.19, 0.19, 0.03, 28).rotateZ(Math.PI / 2), m.gold, 14.62, y + 1.52, u)
      k.place(new T.CylinderGeometry(0.168, 0.168, 0.04, 28).rotateZ(Math.PI / 2), m.linen, 14.61, y + 1.52, u)
      for (let j = 0; j < 7; j++) {
        const a = -1.15 + (j * 2.3) / 6
        k.box(m.iron, 14.585, y + 1.52 + Math.cos(a) * 0.14, u + Math.sin(a) * 0.14, 0.01, 0.024, 0.012)
      }
      k.box([m.green, m.amber, m.cyan][i + 1], 14.59, y + 0.96, u, 0.05, 0.07, 0.17)
    }
  }
  // Conduits run up from the bench and cross to the columns.
  for (const s of sides)
    for (let i = 0; i < 3; i++) {
      const v = z + s * (3.02 + i * 0.13)
      k.cyl(m.steel, 1.92, y + 4.6, v, 0.045, 7.2)
      k.line(m.steel, [1.92, y + 8.2, v], [4.7, y + 8.2, z + s * 4.72], 0.08)
    }
}
