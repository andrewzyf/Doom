import * as T from 'three'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { halo, orb } from './masonry'
import { sides } from './room'

export type Moment = {
  t: number
  dt: number
  // The viewer, used by doors and by anything that looks back.
  x: number
  y: number
  z: number
  // Local time in hours, for the clocks.
  hour: number
  // Reduce Motion: no lightning, hammer blows or fast spinning.
  calm: boolean
  emit: (sound: 'door' | 'strike' | 'tick', level?: number) => void
}
export type Motion = (now: Moment) => void

// Swap finishes for one room. Everything not named falls through.
export function theme(m: Palette, finishes: Partial<Palette>) {
  return Object.assign(Object.create(m), finishes) as Palette
}

// A hanging cloth, fixed along its top edge. The finish animates the rest.
export function cloth(
  k: Kit,
  mat: T.Material,
  x: number,
  top: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
) {
  const g = k.cached('cloth' + [w, h], () => {
    const p = new T.PlaneGeometry(w, h, 6, 16)
    p.translate(0, -h / 2, 0)
    return p
  })
  k.place(g, mat, x, top, z, yaw)
}
export function hanging(
  k: Kit,
  m: Palette,
  mat: T.Material,
  x: number,
  top: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
) {
  cloth(k, mat, x, top, z, w, h, yaw)
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw)
  k.box(m.bronze, x, top + 0.02, z, w + 0.24, 0.07, 0.07, yaw)
  for (const s of sides)
    orb(k, m.gold, x + s * (w / 2 + 0.13) * cos, top + 0.02, z - s * (w / 2 + 0.13) * sin, 0.065)
}
// Heavy curtains. The pleats are modelled, the sway comes from the finish.
export function curtain(
  k: Kit,
  mat: T.Material,
  x: number,
  top: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
) {
  const g = k.cached('pleats' + [w, h], () => {
    const p = new T.PlaneGeometry(w, h, 28, 8)
    p.translate(0, -h / 2, 0)
    const at = p.getAttribute('position')
    for (let i = 0; i < at.count; i++) {
      const u = at.getX(i) / w,
        v = -at.getY(i) / h
      // Gathered at a tie two thirds of the way down.
      const waist = 1 - 0.42 * Math.exp(-(((v - 0.64) / 0.13) ** 2))
      at.setXYZ(i, u * w * waist, at.getY(i), 0.07 * Math.cos(u * Math.PI * 9) * waist)
    }
    p.computeVertexNormals()
    return p
  })
  k.place(g, mat, x, top, z, yaw)
}

export function gear(k: Kit, radius: number, teeth: number, depth: number, spokes = 5) {
  return k.cached('gear' + [radius, teeth, depth, spokes], () => {
    const s = new T.Shape()
    const root = radius - 0.07,
      tip = radius + 0.055
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2,
        step = (Math.PI * 2) / teeth
      for (const [f, r] of [
        [0, root],
        [0.24, root],
        [0.36, tip],
        [0.62, tip],
        [0.74, root],
      ]) {
        const u = Math.cos(a + f * step) * r,
          v = Math.sin(a + f * step) * r
        if (!i && !f) s.moveTo(u, v)
        else s.lineTo(u, v)
      }
    }
    s.closePath()
    const inner = radius * 0.24,
      outer = radius * 0.78,
      gap = 0.17
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 + gap,
        b = ((i + 1) / spokes) * Math.PI * 2 - gap
      const hole = new T.Path()
      hole.absarc(0, 0, outer, a, b, false)
      hole.absarc(0, 0, inner, b - gap * 0.4, a + gap * 0.4, true)
      hole.closePath()
      s.holes.push(hole)
    }
    return new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }).translate(
      0,
      0,
      -depth / 2,
    )
  })
}

// Shared moving geometry: one build, drawn at many places per finish.
export function copies(source: T.Group, count: number) {
  const group = new T.Group()
  const batches: T.InstancedMesh[] = []
  source.updateMatrixWorld()
  source.traverse((o) => {
    if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh) return
    const mesh = new T.InstancedMesh(o.geometry, o.material, count)
    mesh.frustumCulled = false
    mesh.receiveShadow = o.receiveShadow
    batches.push(mesh)
    group.add(mesh)
  })
  return {
    group,
    set(i: number, matrix: T.Matrix4) {
      for (const b of batches) {
        b.setMatrixAt(i, matrix)
        b.instanceMatrix.needsUpdate = true
      }
    },
  }
}

// Lanterns on chains, each swinging to its own slow period.
export function lanterns(m: Palette, points: number[][], chain: number, parent: T.Group): Motion {
  const k = new Kit()
  k.cyl(m.iron, 0, -chain / 2, 0, 0.016, chain, 0.016, 6)
  k.cyl(m.bronze, 0, -chain - 0.02, 0, 0.17, 0.14, 0.05, 6)
  k.cyl(m.gold, 0, -chain - 0.11, 0, 0.21, 0.04, 0.21, 6)
  k.cyl(m.gold, 0, -chain - 0.62, 0, 0.17, 0.05, 0.17, 6)
  k.cyl(m.bronze, 0, -chain - 0.7, 0, 0.03, 0.14, 0.13, 6)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    k.line(
      m.iron,
      [Math.sin(a) * 0.2, -chain - 0.11, Math.cos(a) * 0.2],
      [Math.sin(a) * 0.16, -chain - 0.62, Math.cos(a) * 0.16],
      0.022,
    )
  }
  k.cyl(m.lamp, 0, -chain - 0.37, 0, 0.09, 0.36, 0.11, 8)
  const set = copies(k.finish(), points.length)
  const glow = new Kit()
  const halos = points.map(() => halo(glow, m, 0, 0, 0, 2.7, 0xffa24a, 0.62))
  set.group.add(glow.finish())
  parent.add(set.group)
  const matrix = new T.Matrix4(),
    turn = new T.Euler()
  const move = (t: number) =>
    points.forEach(([x, y, z], i) => {
      turn.set(0.05 * Math.sin(t * 1.24 + i * 1.9), 0, 0.034 * Math.sin(t * 1.07 + i * 2.7))
      matrix.makeRotationFromEuler(turn).setPosition(x, y, z)
      set.set(i, matrix)
      halos[i].position.set(0, -chain - 0.37, 0).applyMatrix4(matrix)
      halos[i].material.opacity = 0.6 + 0.05 * Math.sin(t * 7.1 + i * 5)
    })
  move(0)
  return ({ t }) => move(t)
}

export function armchair(k: Kit, m: Palette, x: number, y: number, z: number, yaw: number) {
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw)
  const part = (
    mat: T.Material,
    u: number,
    h: number,
    v: number,
    w: number,
    t: number,
    d: number,
    round = 0.06,
  ) => k.box(mat, x + u * cos + v * sin, y + h, z - u * sin + v * cos, w, t, d, yaw, round)
  part(m.crimson, 0, 0.42, 0.04, 0.78, 0.26, 0.76, 0.09)
  part(m.crimson, 0, 0.95, -0.36, 0.84, 1.16, 0.2, 0.09)
  for (const s of sides) {
    part(m.crimson, s * 0.45, 0.5, 0, 0.17, 0.52, 0.84, 0.07)
    part(m.walnut, s * 0.45, 0.78, 0.03, 0.19, 0.06, 0.82, 0.02)
    part(m.gold, s * 0.45, 1.56, -0.36, 0.07, 0.1, 0.12, 0)
    for (const v of [-0.34, 0.34]) part(m.walnut, s * 0.4, 0.12, v, 0.08, 0.24, 0.08, 0)
  }
}
