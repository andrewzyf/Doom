import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Player, tuning } from '../src/game/player'
import { rooms } from '../src/world/palace'
import { court, descent, flight, lower, outdoors, returning, terrace } from '../src/world/layout'
import { upper } from '../src/world/galleryRoom'
import { returnStair } from '../src/world/descent'
import { balcony, sunCourt } from '../src/world/court'
import { Portals } from '../src/render/portals'
import { Kit } from '../src/render/kit'
import type { Palette } from '../src/render/materials'

function place(room: typeof court, x: number, z: number) {
  const p = new Player(room)
  Object.assign(p, { x, z, yaw: 0, y: room.ground(x, z) })
  p.eye = p.y + tuning.height
  return p
}
const model = (...builders: ((k: Kit, m: Palette) => void)[]) => {
  const mat = new T.MeshBasicMaterial({ side: T.DoubleSide }),
    glow = new T.Texture()
  const root = new T.Group()
  for (const build of builders) {
    const k = new Kit()
    build(k, new Proxy({} as Palette, { get: (_, key) => (key === 'glow' ? glow : mat) }))
    root.add(k.finish())
  }
  root.updateMatrixWorld()
  const meshes: T.Mesh[] = []
  root.traverse((o) => {
    if (o instanceof T.Mesh) meshes.push(o)
  })
  return meshes
}

test('the terrace, stair and court form a loop at a sprint and at low frame rates', () => {
  for (const dt of [1 / 60, 0.1]) {
    const p = place(terrace, returning.x, 73)
    const levels = new Set<number>()
    for (let t = 0; t < 6 && p.z < 90; t += dt) {
      p.move(dt, 0, -1, true)
      levels.add(Math.round((upper - p.room.ground(p.x, p.z)) / flight.rise))
    }
    assert.equal(p.room, court)
    assert.equal(p.y, lower)
    if (dt < 0.05) assert.equal(levels.size, flight.count + 1)
    for (let t = 0; t < 6 && p.z > 73; t += dt) p.move(dt, 0, 1, true)
    assert.equal(p.room, terrace)
    assert.equal(p.y, upper)
  }
})

test('nobody enters the flight from the side or falls off it', () => {
  // Sprint at both flanks of the solid half and the landing, from the court.
  for (const s of [-1, 1])
    for (let z = returning.solid + 0.1; z < returning.foot; z += 0.23) {
      const p = place(court, returning.x + s * 3, z)
      for (let i = 0; i < 20; i++) p.move(0.1, -s, 0, true)
      assert.equal(p.room, court, 'z=' + z)
      assert.ok((p.x - returning.x) * s > returning.width / 2, 'z=' + z + ' x=' + p.x)
    }
  // Then at both balustrades from every tread.
  for (const s of [-1, 1])
    for (let z = 76.5; z < returning.foot - 0.1; z += 0.21) {
      const p = place(descent, returning.x, z)
      for (let i = 0; i < 12; i++) p.move(0.1, s, 0, true)
      assert.equal(p.room, descent)
      assert.ok(Math.abs(p.x - returning.x) <= returning.width / 2 - tuning.radius)
      assert.equal(p.y, descent.ground(p.x, p.z))
    }
})

test('the lower route passes under the upper steps with headroom', () => {
  const z = 78.6
  const p = place(court, 39.4, z)
  for (let i = 0; i < 25 && p.x < 45; i++) p.move(0.1, 1, 0, true)
  assert.equal(p.room, court)
  assert.ok(p.x >= 45, 'stopped at ' + p.x)
  assert.equal(p.y, lower)
  const solid = model(returnStair, balcony)
  const ray = new T.Raycaster()
  for (let x = 39.4; x < 45; x += 0.2)
    for (let v = 76.6; v < returning.solid - tuning.radius; v += 0.2) {
      ray.set(new T.Vector3(x, lower + 0.05, v), new T.Vector3(0, 1, 0))
      const hit = ray.intersectObjects(solid, false)[0]
      assert.ok(!hit || hit.distance > tuning.height + 0.25, x + ',' + v + ' ' + hit?.distance)
    }
})

test('one floor surface per tread, meeting the terrace and the court paving', () => {
  const solid = model(returnStair, balcony, sunCourt)
  const ray = new T.Raycaster()
  for (const x of [returning.x - 0.913, returning.x + 0.137, returning.x + 0.931])
    for (let z = 75.013; z < 89; z += 0.0937) {
      const room = z < 76 ? terrace : z < returning.foot ? descent : court
      const y = room.ground(x, z)
      ray.set(new T.Vector3(x, y + 1.9, z), new T.Vector3(0, -1, 0))
      const hits = ray.intersectObjects(solid, false).filter((h) => Math.abs(h.point.y - y) < 0.004)
      assert.ok(hits.length >= 1, 'no floor at ' + x + ',' + z)
      const levels = hits.map((h) => h.point.y)
      assert.ok(Math.max(...levels) - Math.min(...levels) < 0.0005 && hits.length === 1, x + ',' + z)
    }
})

test('the exterior stays visible from every outdoor position', () => {
  const portals = new Portals(),
    frustum = new T.Frustum(),
    camera = new T.PerspectiveCamera(63, 1.4, 0.1, 70)
  for (const room of outdoors)
    for (let yaw = 0; yaw < 6.3; yaw += 0.7) {
      const { x, z } = room.spawn
      camera.position.set(x, room.ground(x, z) + tuning.height, z)
      camera.rotation.set(0, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(
        new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      )
      const seen = portals.update(room, camera, frustum)
      for (const other of outdoors) assert.ok(seen.has(other), room.id + ' lost ' + other.id)
    }
  assert.ok(rooms.has('descent'))
})
