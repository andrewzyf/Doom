import { focus, interact, prompt } from '../src/game/interactions'
import { story } from '../src/game/save'
import { buildWings } from '../src/world/wings'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Player, tuning } from '../src/game/player'
import { rooms, roomAt } from '../src/world/palace'
import { flight, lower, stair, acrossX, procession } from '../src/world/layout'
import { upper, gallery } from '../src/world/galleryRoom'
import { steps } from '../src/world/ceremonial'
import { Kit } from '../src/render/kit'
import type { Palette } from '../src/render/materials'

test('every threshold can be walked in both directions, but not through the jamb', () => {
  for (const r of rooms.values()) {
    assert.equal(roomAt(r, r.spawn.x, r.spawn.z, tuning.radius), r)
    for (const e of r.connections) {
      const [x, z] = e.at,
        sign = e.edge === 'back' || e.edge === 'right' ? 1 : -1
      const dx = acrossX(e.edge) ? sign : 0,
        dz = dx ? 0 : sign
      const p = new Player(r)
      p.yaw = 0
      p.x = x - dx
      p.z = z - dz
      p.y = r.ground(p.x, p.z)
      for (let i = 0; i < 7; i++) p.move(0.1, dx, -dz, false)
      assert.equal(p.room.id, e.destination, r.id + ' → ' + e.destination)
      assert.equal(roomAt(r, x + dz * e.halfWidth, z + dx * e.halfWidth, tuning.radius), null)
      assert.equal(p.room.ground(x, z), r.ground(x, z))
    }
  }
})

test('walk from the mural to the grand stair and climb every riser in reverse', () => {
  const p = new Player(gallery)
  p.yaw = 0
  function walk(x: number, z: number) {
    const levels = new Set<number>()
    p.stop()
    for (let i = 0; i < 240 && Math.hypot(x - p.x, z - p.z) > 0.11; i++) {
      p.move(0.05, x - p.x, p.z - z, true)
      levels.add(Math.round((upper - p.y) / flight.rise))
    }
    assert.ok(Math.hypot(x - p.x, z - p.z) <= 0.11, p.room.id + ' stopped at ' + p.x + ',' + p.z)
    return levels
  }
  walk(0, 34.95)
  walk(flight.x, 34.95)
  assert.equal(p.room, stair)
  assert.equal(walk(flight.x, 53).size, 25)
  assert.equal(p.y, lower)
  assert.equal(walk(flight.x, 35).size, 25)
  assert.equal(p.y, upper)
  walk(0, 34.95)
  assert.equal(p.room, gallery)
})

test('one floor hit per step at the walking height, including both landings', () => {
  const k = new Kit(),
    mat = new T.MeshBasicMaterial()
  steps(k, new Proxy({} as Palette, { get: () => mat }))
  const surface = k.finish()
  surface.updateMatrixWorld()
  const ray = new T.Raycaster()
  for (let z = 30.113; z < 56; z += 0.137) {
    const x = flight.x + 0.141
    ray.set(new T.Vector3(x, 4, z), new T.Vector3(0, -1, 0))
    const y = stair.ground(x, z)
    assert.equal(
      ray.intersectObject(surface).filter((hit) => Math.abs(hit.point.y - y) < 0.0001).length,
      1,
      'z=' + z,
    )
  }
})

test('the full network is reachable and every travel spawn has clearance', () => {
  const seen = new Set([gallery])
  for (const r of seen) {
    for (const e of r.connections) seen.add(rooms.get(e.destination)!)
    for (const o of r.solids)
      assert.ok(
        Math.abs(o.x - r.spawn.x) > o.halfX + tuning.radius ||
          Math.abs(o.z - r.spawn.z) > o.halfZ + tuning.radius,
        r.id,
      )
  }
  assert.equal(seen.size, 12)
  assert.equal(seen.size, rooms.size)
})
test('lab, library and court respond independently of seal progress', () => {
  for (const [id, action] of [
    ['library', 'atlas'],
    ['lab', 'core'],
    ['court', 'solar'],
  ] as const) {
    const p = new Player(rooms.get(id)!),
      o = p.room.objects[0]
    p.x = o.x
    p.z = o.z + o.range - 0.1
    p.yaw = 0
    assert.equal(focus(p), action)
    assert.ok(prompt(action))
    assert.ok(interact(action))
    assert.ok(story[action])
    assert.equal(story.resonant, false)
    p.yaw = Math.PI
    assert.equal(focus(p), null)
    p.yaw = 0
    p.z += 0.3
    assert.equal(focus(p), null)
  }
  assert.match(interact('solar'), /rest/)
  assert.match(interact('solar'), /second orbit/)
})

test('principal furnishings, terrace rails and court instrument stop a sprint', () => {
  for (const [room, x, z, dx, dz, limit] of [
    ['library', 50.1, 44, 0, -1, 38.55],
    ['suite', 50.1, 55, 0, 1, 58.56],
    ['armoury', 8.6, 50, 1, 0, 10.83],
    ['lab', 8.6, 66, 0, -1, 64.55],
    ['court', 26.6, 77, 0, 1, 78.37],
    ['terrace', 40.6, 73, 0, 1, 75.68],
    [
      'stair',
      flight.x,
      44,
      1,
      0,
      flight.x + procession.offset - procession.width / 2 - tuning.radius,
    ],
  ] as const) {
    const p = new Player(rooms.get(room)!)
    p.x = x
    p.z = z
    p.y = p.room.ground(x, z)
    p.yaw = 0
    for (let i = 0; i < 25; i++) p.move(0.1, dx, -dz, true)
    assert.ok(Math.abs((dx ? p.x : p.z) - limit) < 0.07, room + ' ' + p.x + ',' + p.z)
  }
})
test('rendered openings in the wings are clear at foot and eye level', () => {
  const mat = new T.MeshBasicMaterial({ side: T.DoubleSide }),
    texture = new T.Texture()
  const parts = buildWings(
    new Proxy({} as Palette, { get: (_, key) => (key === 'glow' ? texture : mat) }),
  )
  const ray = new T.Raycaster()
  ray.far = 1.8
  for (const { group, space } of parts) {
    group.updateMatrixWorld()
    const meshes: T.Mesh[] = []
    group.traverse((o) => {
      if (o instanceof T.Mesh) meshes.push(o)
    })
    for (const e of space.connections) {
      const [x, z] = e.at,
        sign = e.edge === 'back' || e.edge === 'right' ? 1 : -1
      const dx = acrossX(e.edge) ? sign : 0,
        dz = dx ? 0 : sign
      for (const f of [-0.7, 0, 0.7])
        for (const height of [0.16, tuning.height]) {
          const shift = f * (e.halfWidth - tuning.radius)
          const point = new T.Vector3(
            x - dx * 1.5 + dz * shift,
            space.ground(x, z) + height,
            z - dz * 1.5 + dx * shift,
          )
          ray.set(point, new T.Vector3(dx, 0, dz))
          const hits = ray.intersectObjects(meshes, false)
          assert.equal(
            hits.length,
            0,
            space.name + ' towards ' + e.destination + ' at ' + height + 'm',
          )
        }
    }
  }
})
