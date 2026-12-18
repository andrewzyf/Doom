import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
type Mat = T.Material
export const rad = Math.PI / 180
const up = new T.Vector3(0, 1, 0)
export function polygon(points: number[][], depth: number, bevel = 0.015) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSegments: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  })
  return geo.translate(0, 0, -depth / 2)
}
// Batch repeated geometry, and merge unique profiles per finish. UVs for
// textured panes stay local. Stone surfaces sample in room coordinates.
export class Kit {
  group = new T.Group()
  private shapes = new Map<string, T.BufferGeometry>()
  private batches = new Map<Mat, Map<T.BufferGeometry, T.Matrix4[]>>()
  constructor(private cast = false) {}
  cached(key: string, create: () => T.BufferGeometry) {
    if (!this.shapes.has(key)) this.shapes.set(key, create())
    return this.shapes.get(key)!
  }
  place(
    geo: T.BufferGeometry,
    mat: Mat,
    x: number,
    y: number,
    z: number,
    rotation = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ) {
    const transform = new T.Matrix4()
      .makeRotationY(rotation)
      .scale(new T.Vector3(sx, sy, sz))
      .setPosition(x, y, z)
    this.put(geo, mat, transform)
  }
  private put(geo: T.BufferGeometry, mat: Mat, m: T.Matrix4) {
    if (!this.batches.has(mat)) this.batches.set(mat, new Map())
    const list = this.batches.get(mat)!
    if (!list.has(geo)) list.set(geo, [])
    list.get(geo)!.push(m)
  }
  box(m: Mat, x: number, y: number, z: number, w: number, h: number, d: number, rot = 0, b = 0) {
    if (b)
      this.place(
        this.cached([w, h, d, b].join(), () => new RoundedBoxGeometry(w, h, d, 1, b)),
        m,
        x,
        y,
        z,
        rot,
      )
    else
      this.place(
        this.cached('box', () => new T.BoxGeometry()),
        m,
        x,
        y,
        z,
        rot,
        w,
        h,
        d,
      )
  }
  plane(m: Mat, x: number, y: number, z: number, w: number, h: number, rot = 0) {
    this.place(
      this.cached('plane', () => new T.PlaneGeometry()),
      m,
      x,
      y,
      z,
      rot,
      w,
      h,
      1,
    )
  }
  cyl(m: Mat, x: number, y: number, z: number, r: number, h: number, r2 = r, n = 24, rot = 0) {
    this.place(
      this.cached('c' + [n, r2 / r], () => new T.CylinderGeometry(1, r2 / r, 1, n)),
      m,
      x,
      y,
      z,
      rot,
      r,
      h,
      r,
    )
  }
  ring(m: Mat, x: number, y: number, z: number, r: number, w: number, n = 96) {
    this.place(
      this.cached('r' + [r, w, n], () => new T.RingGeometry(r - w, r, n).rotateX(-Math.PI / 2)),
      m,
      x,
      y,
      z,
    )
  }
  line(m: Mat, a: number[], b: number[], width: number, depth = width) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b)
    const q = new T.Quaternion().setFromUnitVectors(up, B.clone().sub(A).normalize())
    this.put(
      this.cached('box', () => new T.BoxGeometry()),
      m,
      new T.Matrix4().compose(A.clone().lerp(B, 0.5), q, new T.Vector3(width, A.distanceTo(B), depth)),
    )
  }
  finish() {
    const add = (obj: T.Mesh) => {
      const m = obj.material as T.Material
      obj.castShadow = this.cast && !m.transparent && m instanceof T.MeshStandardMaterial
      obj.receiveShadow = m instanceof T.MeshStandardMaterial
      this.group.add(obj)
    }
    for (const [mat, list] of this.batches) {
      const pieces: T.BufferGeometry[] = []
      for (const [shape, matrices] of list) {
        if (matrices.length >= 12) {
          const batch = new T.InstancedMesh(shape, mat, matrices.length)
          matrices.forEach((m, i) => batch.setMatrixAt(i, m))
          add(batch)
        } else
          for (const matrix of matrices)
            pieces.push((shape.index ? shape.toNonIndexed() : shape.clone()).applyMatrix4(matrix))
      }
      if (pieces.length) add(new T.Mesh(mergeGeometries(pieces), mat))
      for (const g of pieces) g.dispose()
    }
    this.shapes.clear()
    this.batches.clear()
    return this.group
  }
}
