import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Player, tuning } from '../src/game/player'
import { rooms } from '../src/world/palace'
import { acrossX, armoury, court, east, entrance, library, stair, wings, type Space } from '../src/world/layout'
import { buildDoors, range } from '../src/world/doors'
import { greatClock, hammer, hammerAngle, hands, mechanisms } from '../src/world/mechanisms'
import type { Moment } from '../src/world/furnish'
import { story } from '../src/game/save'
import { Portals } from '../src/render/portals'
import type { Palette } from '../src/render/materials'
import type { Room } from '../src/world/room'

const mat = new T.MeshBasicMaterial({ side: T.DoubleSide }),
  glow = new T.Texture()
const palette = new Proxy({} as Palette, {
  get: (_, key) =>
    key === 'glow' ? glow : ['seconds', 'pixels', 'charge'].includes(String(key)) ? { value: 0 } : mat,
})
const moment = (now: Partial<Moment>): Moment => ({
  t: 0, dt: 0.05, x: 0, y: 0, z: 0, hour: 9.5, calm: false, emit: () => {}, ...now,
})

test('every sliding door clears a sprinting player at any frame rate', () => {
  for (const dt of [1 / 60, 0.1]) {
    const set = buildDoors(palette)
    for (const d of set.doors)
      for (const [from, to] of [[d.a, d.b], [d.b, d.a]] as [Room, Room][]) {
        const exit = from.connections.find((e) => e.destination === to.id)!
        const sign = exit.edge === 'right' || exit.edge === 'back' ? 1 : -1
        const dx = acrossX(exit.edge) ? sign : 0,
          dz = dx ? 0 : sign
        // Settle with the door shut, then run in from just out of range.
        set.update(moment({ x: -500, z: -500 }), from)
        assert.equal(d.open, 0)
        assert.ok(set.sealed(d.a, d.b) && set.sealed(d.b, d.a))
        let s = -(range.open + 0.4),
          sounds = 0
        const walk = (step: number) => {
          s += step
          set.update(moment({ dt, x: d.x + dx * s, z: d.z + dz * s, emit: () => sounds++ }), s < 0 ? from : to)
        }
        walk(0)
        while (s < -tuning.radius - 0.1) walk(tuning.run * dt)
        assert.equal(d.open, 1, `${from.id} to ${to.id} was ${d.open} open`)
        assert.ok(sounds >= 1)
        while (s < range.close + 1) walk(tuning.run * dt)
        for (let i = 0; i < 2 / dt; i++) walk(0)
        assert.equal(d.open, 0)
      }
  }
})

test('open leaves disappear into the walls and closed leaves meet', () => {
  const set = buildDoors(palette)
  for (const d of set.doors) {
    const along = acrossX(d.a.connections.find((e) => e.destination === d.b.id)!.edge)
    const span = () => {
      set.group.updateMatrixWorld(true)
      return d.root.children.map((leaf) => {
        const b = new T.Box3().setFromObject(leaf)
        const c = along ? d.z : d.x
        return along ? [b.min.z - c, b.max.z - c, b.max.x - b.min.x] : [b.min.x - c, b.max.x - c, b.max.z - b.min.z]
      })
    }
    set.update(moment({ x: -500, z: -500 }), d.a)
    for (const [lo, hi, thick] of span()) {
      assert.ok(Math.min(Math.abs(lo), Math.abs(hi)) < 0.06, 'gap at the seam')
      assert.ok(thick < 0.3, 'thicker than the wall: ' + thick)
    }
    set.update(moment({ x: d.x, z: d.z }), d.a)
    for (const [lo, hi] of span()) assert.ok(Math.min(Math.abs(lo), Math.abs(hi)) > d.half - 0.1, 'leaf left in the opening')
  }
})

test('a sealed door hides the room beyond, and an open one shows it', () => {
  const portals = new Portals(),
    camera = new T.PerspectiveCamera(63, 1.4, 0.1, 70)
  camera.position.set(40.6, 0.9, 38.6)
  camera.rotation.set(0, -Math.PI / 2, 0, 'YXZ')
  camera.updateMatrixWorld()
  const frustum = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  assert.ok(portals.update(east, camera, frustum).has(library))
  assert.ok(!portals.update(east, camera, frustum, (a, b) => a === east && b === library).has(library))
})

test('the great clock is drawn only from places with a line of sight to it', () => {
  const portals = new Portals(),
    camera = new T.PerspectiveCamera(63, 1.4, 0.1, 70)
  const look = (from: Room, x: number, z: number, tx: number, tz: number) => {
    camera.position.set(x, from.ground(x, z) + 1.65, z)
    camera.rotation.set(0, Math.atan2(x - tx, z - tz), 0, 'YXZ')
    camera.updateMatrixWorld()
    const frustum = new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    portals.update(from, camera, frustum)
    return portals.sees(entrance, greatClock.x, greatClock.z, greatClock.radius)
  }
  assert.ok(look(entrance, 30, 62, 37, 62))
  // Down the axis the side wall is hidden; off the axis it comes into view.
  assert.ok(!look(court, 26.6, 79, 26.6, 62))
  assert.ok(!look(stair, 26.6, 46, 26.6, 62))
  assert.ok(look(stair, 23, 52, 32, 59.5))
})

test('walk between every pair of doors in each room around the new furniture', () => {
  // Flood a grid at the walking radius, then require each exit and the spawn
  // to share one connected region.
  const step = 0.2,
    r = tuning.radius
  for (const room of wings as Space[]) {
    const b = room.bounds
    const free = (x: number, z: number) =>
      room.solids.every(
        (o) =>
          Math.hypot(
            Math.max(Math.abs(x - o.x) - o.halfX, 0),
            Math.max(Math.abs(z - o.z) - o.halfZ, 0),
          ) >= r,
      )
    const nx = Math.floor((b.right - b.left - 2 * r) / step),
      nz = Math.floor((b.back - b.front - 2 * r) / step)
    const at = (i: number, j: number) => [b.left + r + i * step, b.front + r + j * step]
    const cell = (x: number, z: number) => [
      Math.max(0, Math.min(nx, Math.round((x - b.left - r) / step))),
      Math.max(0, Math.min(nz, Math.round((z - b.front - r) / step))),
    ]
    const seen = new Set<string>(),
      queue = [cell(room.spawn.x, room.spawn.z)]
    while (queue.length) {
      const [i, j] = queue.pop()!
      const key = i + ',' + j
      if (i < 0 || j < 0 || i > nx || j > nz || seen.has(key) || !free(...(at(i, j) as [number, number]))) continue
      seen.add(key)
      queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
    }
    // The foot of a freestanding stair is approached from outside its line.
    for (const e of room.connections)
      assert.ok(seen.has(cell(e.at[0], e.at[1] + (e.inner ? 0.4 : 0)).join()), room.id + ' cannot reach ' + e.destination)
  }
})

test('clock hands follow local time', () => {
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, a + ' ' + b)
  near(hands(3).hour, Math.PI / 2)
  near(hands(15).hour, Math.PI / 2)
  near(hands(6.5).minute, Math.PI)
  near(hands(6.5).hour, (6.5 / 12) * Math.PI * 2)
})

test('Reduce Motion stills the forge and hides the lightning', () => {
  const hall = new T.Group(),
    move = mechanisms(armoury, palette, hall)!
  let sounds = 0
  const pose = () => {
    const out: number[] = []
    hall.children.slice(0, 3).forEach((o) => out.push(o.rotation.z))
    return out.join()
  }
  move(moment({ t: 1, calm: true }))
  const first = pose()
  for (let t = 1; t < 9; t += 0.05) {
    move(moment({ t, calm: true, x: 6, z: 54, emit: () => sounds++ }))
    assert.equal(pose(), first)
  }
  assert.equal(sounds, 0)
  for (let t = 9; t < 15; t += 0.05) move(moment({ t, x: 6, z: 54, emit: () => sounds++ }))
  assert.ok(sounds >= 2)
})

test('the hammer rises, falls and rests on the anvil without a jump', () => {
  let previous = hammerAngle(0),
    top = 0
  for (let t = 0; t < hammer.period * 2; t += 1 / 240) {
    const a = hammerAngle(t)
    assert.ok(a > -0.06 && a <= hammer.lift + 1e-6)
    assert.ok(Math.abs(a - previous) < 0.06, 'jump at ' + t)
    previous = a
    top = Math.max(top, a)
  }
  assert.ok(top > hammer.lift * 0.99)
})

test('moving parts stay finite, inside their room and clear of the exits', () => {
  for (const active of [false, true]) {
    story.atlas = story.core = active
    for (const space of wings) {
      const root = new T.Group()
      const move = mechanisms(space, palette, root)
      if (!move) continue
      const { left, right, front, back } = space.bounds
      for (let t = 0; t < 24; t += 0.37) {
        move(moment({ t, dt: 0.37, x: space.spawn.x, y: space.ground(space.spawn.x, space.spawn.z) + 1.65, z: space.spawn.z }))
        root.updateMatrixWorld(true)
        root.traverse((o) => {
          assert.ok(o.matrixWorld.elements.every(Number.isFinite), space.id)
          if (!(o instanceof T.Mesh) || o.material instanceof T.ShaderMaterial) return
          const box = new T.Box3()
          if (o instanceof T.InstancedMesh) {
            o.computeBoundingBox()
            box.copy(o.boundingBox!).applyMatrix4(o.matrixWorld)
          } else box.setFromObject(o)
          assert.ok(
            box.min.x > left - 0.05 && box.max.x < right + 0.05 && box.min.z > front - 0.05 && box.max.z < back + 0.05,
            `${space.id} ${o.name} leaves the room at t=${t}`,
          )
          // Anything low enough to touch a visitor must sit over a solid.
          const floor = space.ground(space.spawn.x, space.spawn.z)
          if (box.min.y > floor + 2.2) return
          const x = (box.min.x + box.max.x) / 2,
            z = (box.min.z + box.max.z) / 2
          assert.ok(
            space.solids.some((s) => Math.abs(x - s.x) <= s.halfX + 0.1 && Math.abs(z - s.z) <= s.halfZ + 0.1),
            `${space.id} has a loose part at ${x.toFixed(2)}, ${z.toFixed(2)}`,
          )
        })
      }
    }
  }
  story.atlas = story.core = false
})

test('players spawn clear of the furniture and doors never trap them', () => {
  for (const room of rooms.values()) {
    const p = new Player(room)
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      p.reset()
      p.yaw = 0
      assert.ok(p.move(0.2, x, z, false) > 0.02, room.id)
    }
  }
})
