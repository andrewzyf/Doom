import * as T from 'three'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { sides } from './room'
import { acrossX, type Edge, type Space } from './layout'

export function halo(
  k: Kit,
  m: Palette,
  x: number,
  y: number,
  z: number,
  size: number,
  color = 0xffaa43,
  opacity = 0.48,
) {
  const a = new T.Sprite(
    new T.SpriteMaterial({
      map: m.glow,
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
      fog: false,
    }),
  )
  a.position.set(x, y, z)
  a.scale.setScalar(size)
  k.group.add(a)
  return a
}

export function orb(k: Kit, mat: T.Material, x: number, y: number, z: number, r: number, h = r) {
  k.place(
    k.cached('orb', () => new T.SphereGeometry(1, 16, 10)),
    mat,
    x,
    y,
    z,
    0,
    r,
    h,
    r,
  )
}

export function column(k: Kit, m: Palette, x: number, y: number, z: number, h: number, r: number) {
  k.cyl(m.black, x, y + h / 2, z, r * 0.83, h, r * 0.86, 12)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    k.box(
      i % 3 ? m.iron : m.bronze,
      x + Math.sin(a) * r * 0.82,
      y + h / 2,
      z + Math.cos(a) * r * 0.82,
      r * 0.16,
      h - 0.35,
      r * 0.1,
      a,
    )
  }
  for (const d of [0.36, h * 0.69, h - 0.48]) {
    k.cyl(m.stone, x, y + d, z, r, 0.69, r, 12)
    for (const s of sides) k.cyl(m.gold, x, y + d + s * 0.32, z, r * 1.02, 0.064, r * 1.02, 12)
    k.cyl(m.bronze, x, y + d, z, r * 1.025, 0.21, r * 1.025, 12)
  }
}

// One inward-facing wall per edge. Offsets are measured from the shared
// threshold, so adjacent masonry never fills the other side of a door.
export function wall(k: Kit, m: Palette, r: Space, edge: Edge) {
  const b = r.bounds,
    side = acrossX(edge),
    sign = edge === 'left' || edge === 'front' ? 1 : -1
  const start = side ? b.front : b.left,
    end = side ? b.back : b.right
  const yaw = side ? (sign * Math.PI) / 2 : sign === 1 ? 0 : Math.PI
  function pos(u: number, inset: number) {
    const v = b[edge] + sign * inset
    return side ? [v, u] : [u, v]
  }
  function box(
    mat: T.Material,
    u: number,
    y: number,
    inset: number,
    w: number,
    h: number,
    d: number,
  ) {
    const [x, z] = pos(u, inset)
    k.box(mat, x, y, z, w, h, d, yaw)
  }
  function glass(mat: T.Material, u: number, y: number, w: number, h: number, offset = 0.205) {
    const [x, z] = pos(u, offset)
    k.plane(mat, x, y, z, w, h, yaw)
    for (const s of sides) {
      box(m.iron, u + (s * w) / 2, y, offset + 0.02, 0.11, h + 0.2, 0.16)
      box(m.gold, u + (s * w) / 2, y, offset + 0.107, 0.027, h + 0.12, 0.024)
      box(m.bronze, u, y + (s * h) / 2, offset + 0.045, w, 0.125, 0.12)
    }
    for (let i = 1; i < 4; i++) box(m.black, u, y + h * (i / 4 - 0.5), offset + 0.04, w, 0.04, 0.07)
  }
  function build(y: number, top: number) {
    const solid = (a: number, b: number) => {
      if (b - a < 0.001) return
      const w = b - a,
        u = (a + b) / 2
      box(m.stone, u, (y + top) / 2, 0.083, w, top - y, 0.16)
      for (const h of [y + 0.31, top - 0.32]) {
        box(m.black, u, h, 0.19, w, 0.58, 0.1)
        box(m.bronze, u, h + 0.21, 0.245, w, 0.071, 0.06)
      }
    }
    let cursor = start
    const axis = side ? 1 : 0
    const openings = r.connections
      .filter((e) => e.edge === edge)
      .sort((a, b) => a.at[axis] - b.at[axis])
    for (const door of openings) {
      const u = door.at[axis],
        w = door.halfWidth
      const floor = r.ground(...door.at),
        lintel = floor + Math.min(7.5, 3.3 + w * 0.9)
      solid(cursor, u - w)
      box(m.black, u, (lintel + top) / 2, 0.087, w * 2, top - lintel, 0.17)
      if (floor > y) box(m.stone, u, (floor + y) / 2, 0.087, w * 2, floor - y, 0.17)
      for (const s of sides) {
        const j = u + s * (w + 0.11)
        box(m.iron, j, (floor + lintel) / 2, 0.19, 0.22, lintel - floor, 0.21)
        box(m.gold, j, (floor + lintel) / 2, 0.3, 0.047, lintel - floor, 0.027)
        box(m.bronze, j, lintel - 0.3, 0.23, 0.27, 0.34, 0.18)
      }
      box(m.bronze, u, lintel + 0.2, 0.21, 2 * w + 0.54, 0.42, 0.17)
      box(m.gold, u, lintel + 0.04, 0.31, 2 * w + 0.62, 0.06, 0.064)
      box(m.lamp, u, lintel + 0.23, 0.305, 0.66, 0.058, 0.03)
      cursor = u + w
    }
    solid(cursor, end)
  }
  return { box, glass, build, pos, yaw }
}

export function slab(
  k: Kit,
  mat: T.Material,
  l: number,
  r: number,
  a: number,
  b: number,
  y: number,
) {
  k.box(mat, (l + r) / 2, y - 0.14, (a + b) / 2, r - l, 0.28, b - a)
}
export function shell(k: Kit, m: Palette, r: Space, customFloor = false) {
  const { left: l, right: h, front: a, back: b } = r.bounds
  const y = r.ground(l, b),
    top = y + r.height,
    x = (l + h) / 2,
    z = (a + b) / 2
  if (!customFloor) slab(k, m.black, l, h, a, b, y)
  slab(k, m.black, l, h, a, b, top + 0.28)
  for (const edge of ['left', 'right', 'front', 'back'] as const) wall(k, m, r, edge).build(y, top)
  const n = Math.ceil((b - a) / 5)
  for (let i = 1; i < n; i++) {
    const v = a + ((b - a) * i) / n
    k.box(m.iron, x, top - 0.18, v, h - l, 0.37, 0.38)
    k.box(m.bronze, x, top - 0.372, v, h - l, 0.04, 0.16)
  }
  for (const s of sides) {
    k.box(m.bronze, x + s * (h - l) * 0.33, top - 0.075, z, 0.17, 0.16, b - a)
    if (customFloor) continue
    for (const inset of [0.48, 0.62]) {
      k.box(m.bronze, x + s * ((h - l) / 2 - inset), y + 0.002, z, 0.042, 0.008, b - a - 2 * inset)
      k.box(
        m.bronze,
        x,
        y + 0.002,
        z + s * ((b - a) / 2 - inset),
        h - l - 2 * inset - 0.042,
        0.008,
        0.042,
      )
    }
  }
}

export function medallion(k: Kit, m: Palette, x: number, y: number, z: number, r: number) {
  for (const f of [0.99, 0.95, 0.74, 0.31, 0.24])
    k.ring(m.bronze, x, y + 0.009, z, r * f, 0.043, 64)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      sn = Math.sin(a),
      cs = Math.cos(a)
    k.box(
      m.gold,
      x + r * 0.85 * sn,
      y + 0.013,
      z + r * 0.85 * cs,
      r * 0.092,
      0.008,
      r * 0.092,
      a + Math.PI / 4,
    )
    for (const s of sides) {
      const dx = r * (0.71 * sn - 0.31 * Math.sin(a + (s * Math.PI) / 12))
      const dz = r * (0.71 * cs - 0.31 * Math.cos(a + (s * Math.PI) / 12))
      k.box(
        m.bronze,
        x + r * 0.71 * sn - dx / 2,
        y + 0.011,
        z + r * 0.71 * cs - dz / 2,
        0.041,
        0.008,
        Math.hypot(dx, dz),
        Math.atan2(dx, dz),
      )
    }
  }
}
