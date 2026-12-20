import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, PerspectiveCamera } from 'three'
import { Tour, views } from '../src/game/tour'
import { Player, tuning } from '../src/game/player'
import { roomAt } from '../src/world/palace'
import { flight, procession, stair } from '../src/world/layout'
import { attendants } from '../src/world/procession'

test('tour remains still until played, wraps on manual cuts and rests on its final frame', () => {
  const tour = new Tour()
  tour.select(-1)
  assert.equal(tour.index, views.length - 1)
  tour.select(tour.index + 1)
  assert.equal(tour.index, 0)
  const progress = tour.progress
  tour.advance(30)
  assert.equal(tour.progress, progress)
  assert.equal(tour.fade, 0)
  tour.playing = true
  tour.select(0)
  for (let i = 0; i < views.length; i++) {
    assert.equal(tour.shot, views[i])
    assert.equal(tour.fade, 1)
    tour.advance(4)
    assert.equal(tour.fade, 0)
    for (const aspect of [1180 / 820, 820 / 1180, 16 / 9]) {
      const c = new PerspectiveCamera(60, aspect)
      tour.frame(c)
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
      assert.ok(c.matrixWorld.elements.every(Number.isFinite))
      assert.ok(c.projectionMatrix.elements.every(Number.isFinite))
      assert.ok(c.fov > 20 && c.fov <= 90)
    }
    tour.advance(4)
  }
  assert.equal(tour.playing, false)
  assert.equal(tour.progress, 1)
  assert.equal(tour.fade, 0)
  assert.equal(tour.shot.room, stair)
})

test('every Explore here location has clearance and a walkable first step', () => {
  for (const {
    room,
    entry: [x, z, yaw],
  } of views) {
    const p = new Player(room)
    Object.assign(p, { x, z, yaw, y: room.ground(x, z) })
    assert.equal(roomAt(room, x, z, tuning.radius), room)
    for (const o of room.solids)
      assert.ok(
        Math.abs(o.x - x) > o.halfX + tuning.radius || Math.abs(o.z - z) > o.halfZ + tuning.radius,
        room.name,
      )
    for (let i = 0; i < 4; i++) p.move(0.05, 0, 1, false)
    assert.ok(Math.hypot(x - p.x, z - p.z) > 0.24, room.name)
    assert.equal(p.room, room)
  }
})

test('both ranks stand on blocked terraces clear of the central staircase', () => {
  const { mesh } = attendants()
  assert.equal(mesh.count, procession.rows * 2)
  const matrix = new Matrix4()
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, matrix)
    assert.ok(matrix.elements.every(Number.isFinite))
    const [x, y, z] = matrix.elements.slice(12)
    const side = Math.sign(x - flight.x)
    const p = new Player(stair)
    Object.assign(p, { x: flight.x, z, y: stair.ground(flight.x, z), yaw: 0 })
    assert.ok(y - p.y > -0.15 && y - p.y < 0.26)
    for (let j = 0; j < 22; j++) p.move(0.1, side, 0, true)
    const distance = side * (x - p.x)
    assert.ok(Math.abs(distance - procession.width * 0.5 - tuning.radius) < 0.07)
  }
  mesh.geometry.dispose()
  mesh.material.dispose()
  mesh.dispose()
})
