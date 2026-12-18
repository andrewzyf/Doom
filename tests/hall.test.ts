import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hall, top, dais, gate } from '../src/world/room'
import { Player, tuning } from '../src/game/player'
import { focus, interact } from '../src/game/interactions'
import { story } from '../src/game/save'

test('a full sprint from the vestibule climbs every tread and stops at the throne', () => {
  const p = new Player(hall),
    levels = new Set<number>()
  for (let i = 0; i < 210; i++) {
    levels.add(Math.round(p.y / dais.rise))
    p.move(1 / 30, 0, 1, true)
  }
  assert.equal(levels.size, gate.steps + dais.steps + 1)
  assert.equal(p.y, top)
  assert.ok(p.z > -9 && p.z < -8.5)
  assert.equal(focus(p), 'throne')
  // Return to the original landing. Continuing backwards now crosses
  // the open passage, covered by the two-room traversal tests.
  for (let i = 0; i < 160 && p.z < hall.spawn.z; i++) p.move(0.06, 0, -1, true)
  assert.equal(p.room, hall)
  assert.ok(p.z >= hall.spawn.z)
  assert.ok(p.z <= hall.bounds.back - tuning.radius)
  assert.equal(p.y, -gate.steps * gate.rise)
})
test('a diagonal approach clears all clipped corners at low frame rates', () => {
  for (const side of [-1, 1]) {
    const p = new Player(hall)
    p.x = side * 4
    p.z = dais.z + 4
    p.y = 0
    for (let i = 0; i < 9; i++) p.move(0.1, -side, 1, true)
    assert.equal(p.y, top)
    assert.ok(p.grounded)
  }
})
test('column, side wall, entrance pier and recovery', () => {
  const p = new Player(hall)
  p.z = 4.4
  p.y = 0
  for (let i = 0; i < 20; i++) p.move(0.1, 1, 0, true)
  assert.ok(p.x > 5.35 && p.x < 5.6)
  p.z = 2
  for (let i = 0; i < 20; i++) p.move(0.1, 1, 0, true)
  assert.ok(p.x > 9.9 && p.x <= hall.bounds.right - tuning.radius)
  p.reset()
  p.x = 5
  for (let i = 0; i < 25; i++) p.move(0.1, 0, 1, true)
  assert.ok(p.z > 11)
  p.y = -10
  p.move(0.05, 0, 0, false)
  assert.equal(p.z, hall.spawn.z)
})
test('discoveries require proximity and orientation, and work in either visit order', () => {
  const p = new Player(hall)
  assert.equal(focus(p), null)
  p.z = -8
  p.eye = top + 1.65
  interact(focus(p))
  assert.equal(story.awakened, false)
  p.yaw = Math.PI
  assert.equal(focus(p), null)
  p.z = 2.5
  p.eye = 1.65
  assert.equal(focus(p), null)
  p.yaw = 0
  assert.equal(focus(p), 'dial')
  interact(focus(p))
  assert.equal(story.resonant, true)
  p.z = -8
  p.eye = top + 1.65
  interact(focus(p))
  assert.equal(story.awakened, true)
})
