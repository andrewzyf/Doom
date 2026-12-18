import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MeshStandardMaterial, Raycaster, Vector3 } from 'three'
import { Player, tuning } from '../src/game/player'
import { focus, interact } from '../src/game/interactions'
import { story } from '../src/game/save'
import { hall, passage, top } from '../src/world/room'
import { gallery, base, center, climb, drop, upper, stems } from '../src/world/galleryRoom'
import { galleryFloor } from '../src/world/galleryFloor'
import { steps } from '../src/world/floor'

test('walk from the throne room through the passage and back without a height jump', () => {
  for (const x of [0, -2.93, 2.93]) {
    const p = new Player(hall)
    p.x = x
    const levels = new Set<number>()
    for (const sign of [-1, 1]) {
      const target = sign < 0 ? gallery : hall
      let crossings = 0
      for (let i = 0; i < 320; i++) {
        const initialRoom = p.room
        const y = p.y
        p.move(1 / 30, 0, sign, true)
        if (p.room !== initialRoom) {
          crossings++
          assert.equal(p.room, target)
          assert.ok(Math.abs(y - p.y) < 0.001)
        }
        if (p.room === gallery) levels.add(Math.round((p.y - base) / climb.rise))
        assert.ok(p.grounded)
        if (sign > 0 && p.z <= hall.spawn.z) break
      }
      assert.equal(crossings, 1)
      assert.equal(p.room, target)
      if (sign < 0) {
        assert.equal(p.y, upper)
        assert.ok(p.z > 37.7 && p.z <= gallery.bounds.back - tuning.radius)
      }
    }
    assert.equal(levels.size, climb.count + 1)
    if (x === 0) {
      for (let i = 0; i < 150; i++) p.move(0.1, 0, 1, true)
      assert.equal(p.y, top)
      assert.equal(focus(p), 'throne')
    }
  }
})

test('solid jambs, gallery piers, lamps and mural wall hold at low frame rates', () => {
  for (const side of [-1, 1]) {
    const p = new Player(hall)
    p.x = side * 5
    for (let i = 0; i < 10; i++) p.move(0.1, 0, -1, true)
    assert.equal(p.room, hall)
    assert.ok(p.z < passage.at[1] - tuning.radius)
    const g = new Player(gallery)
    g.yaw = 0
    for (const [z, limit] of [
      [center, 5.28],
      [stems[0], 4.04],
      [31.5, 4.8 - 1.24 - tuning.radius],
    ]) {
      g.stop()
      g.x = 0
      g.z = z
      g.y = gallery.ground(0, z)
      for (let i = 0; i < 20; i++) g.move(0.1, side, 0, true)
      assert.ok(Math.abs(g.x) <= limit + 0.001 && Math.abs(g.x) > limit - 0.09)
    }
    g.y = -20
    g.move(0.1, 0, 0, false)
    assert.equal(g.z, gallery.spawn.z)
  }
})
test('mural discovery respects the frame and leaves seal progress independent', () => {
  const p = new Player(gallery)
  p.z = center
  p.yaw = -Math.PI / 2
  assert.equal(focus(p), null)
  p.yaw = Math.PI / 2
  p.pitch = 1.34
  assert.equal(focus(p), null)
  p.pitch = 0.7
  assert.equal(focus(p), 'mural')
  const { awakened, resonant } = story
  interact(focus(p))
  assert.equal(story.mural, true)
  assert.equal(story.awakened, awakened)
  assert.equal(story.resonant, resonant)
})
test('single walking surface at matching height on both gallery flights and doorway', () => {
  const m = new MeshStandardMaterial()
  const materials = { black: m, stone: m, bronze: m, gold: m, limestone: m, iron: m }
  const meshes = [steps(materials), galleryFloor(materials)]
  for (const mesh of meshes) mesh.updateMatrixWorld()
  for (const flight of [drop, climb]) {
    for (let i = -1; i < flight.count; i++) {
      const z = flight.start + (i + 0.5) * flight.run
      const hits = new Raycaster(new Vector3(0.128, 3, z), new Vector3(0, -1, 0)).intersectObjects(
        meshes,
      )
      assert.equal(
        hits.filter((hit) => Math.abs(hit.point.y - gallery.ground(0.128, z)) < 0.0001).length,
        1,
      )
    }
  }
})
