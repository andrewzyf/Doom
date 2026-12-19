import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { PerformanceState, duration } from '../src/game/performance'
import { Audience } from '../src/character/audience'
import { Hands } from '../src/character/hands'
import { disposeRig } from '../src/character/rig'
import { hall, dais, top } from '../src/world/room'
import { Player } from '../src/game/player'
import { focus, prompt } from '../src/game/interactions'

test('channel, reach and throne transitions share a resettable clock', () => {
  const state = new PerformanceState()
  assert.equal(state.busy, false)
  assert.equal(state.channel(), true)
  state.advance(0.44, 0.72)
  assert.ok(state.motion > 0 && state.stride > 0)
  assert.equal(state.channel(), false)
  state.advance(duration.cast, 0)
  state.activate()
  assert.equal(state.channel(), false)
  state.advance(duration.reach, 0)
  assert.equal(state.channel(), true)
  state.sit()
  assert.equal(state.cast, 0)
  state.stand()
  assert.equal(state.phase, 'approach')
  assert.equal(state.channel(), false)
  state.advance(0.23, 0)
  assert.ok(state.inShot)
  assert.equal(state.veil, 1)
  state.advance(duration.approach, 0)
  state.advance(120, 0)
  assert.equal(state.phase, 'seated')
  assert.equal(state.veil, 0)
  state.stand()
  state.advance(1.7, 0)
  assert.equal(state.inShot, false)
  assert.equal(state.veil, 1)
  assert.equal(state.channel(), false)
  state.advance(0.3, 0)
  assert.equal(state.active, false)
  assert.equal(state.channel(), true)
  state.sit()
  state.advance(0.23, 0)
  state.reset()
  assert.deepEqual(state, new PerformanceState())
})

test('the approach starts in front of the chair, independent of the floor puzzle', () => {
  const player = new Player(hall)
  player.y = top
  player.eye = top + 1.65
  player.z = dais.z + 1.4
  assert.equal(prompt(focus(player)), 'Take the throne')
  player.x = 1.99
  player.z = dais.z
  player.yaw = Math.PI / 2
  assert.equal(focus(player), null)
})

test('the staged walk stays on the top tread and renders finite poses across presets', () => {
  const state = new PerformanceState()
  const audience = new Audience(),
    hands = new Hands()
  const camera = new PerspectiveCamera()
  const aim = new Vector3()
  for (const q of ['low', 'medium', 'high'] as const) {
    hands.configure(q)
    audience.configure(q)
    state.reset()
    state.channel()
    state.advance(0.68, 0)
    camera.aspect = q === 'medium' ? 0.69 : 1.44
    hands.pose(state, camera.aspect, 0)
    state.sit()
    let landings = 0
    for (let i = 0; i < 190; i++) {
      if (state.phase === 'seated') state.stand()
      if (state.advance(1 / 30, 0)) landings++
      if (!state.inShot) continue
      audience.pose(state, camera, i / 30)
      audience.mesh.updateMatrixWorld()
      const p = audience.mesh.position
      assert.equal(p.y, hall.ground(p.x, p.z))
      assert.ok(camera.getWorldDirection(aim).z < 0)
      for (const bone of audience.mesh.skeleton.bones)
        assert.ok(bone.matrixWorld.elements.every(Number.isFinite))
    }
    assert.equal(landings, 5)
    assert.equal(state.active, false)
  }
  hands.dispose()
  disposeRig(audience.mesh)
})
