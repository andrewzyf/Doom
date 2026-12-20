import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MeshStandardMaterial, Raycaster, Vector3 } from 'three'
import { steps } from '../src/world/floor'
import { dais, gate, hall } from '../src/world/room'

const surfaces = steps({
  black: new MeshStandardMaterial(),
  stone: new MeshStandardMaterial(),
  bronze: new MeshStandardMaterial(),
  gold: new MeshStandardMaterial(),
})
surfaces.updateMatrixWorld()

// Sample away from triangle seams and ornament. A collision test alone
// cannot catch two different finishes competing at the walkable height.
function checkTread(x: number, z: number) {
  const y = hall.ground(x, z)
  const probe = new Raycaster(new Vector3(x, 3, z), new Vector3(0, -1, 0))
  const hits = probe.intersectObject(surfaces).filter((hit) => Math.abs(hit.point.y - y) < 0.0001)
  assert.equal(hits.length, 1, `Expected one walking surface at (${x}, ${y}, ${z})`)
}

test('octagonal steps and throne platform have one visible top at collision height', () => {
  for (let i = 0; i < dais.steps; ++i) {
    const r = dais.radius - (i + 0.5) * dais.run
    checkTread(0.127, dais.z + r)
    checkTread(r * Math.SQRT1_2 + 0.07, dais.z + r * Math.SQRT1_2 - 0.07)
  }
  checkTread(0.57, dais.z + 1.41)
})

test('entry treads meet each riser and the landing without coincident tops', () => {
  for (let i = 0; i < gate.steps; ++i) {
    const z = gate.z + i * gate.run
    checkTread(0.127, z + gate.run * 0.5)
    checkTread(0.127, z + gate.run - 0.023)
  }
})

test('the diamond landing keeps its visible inlays above the stone without coplanar patches', () => {
  const ray = new Raycaster()
  let layers = 0
  for (let x = -4.107; x < 4.15; x += 0.213)
    for (let z = 11.79; z < 17.73; z += 0.183) {
      ray.set(new Vector3(x, 2, z), new Vector3(0, -1, 0))
      const hits = ray.intersectObject(surfaces)
      assert.ok(hits.length)
      layers = Math.max(layers, hits.length)
      for (let j = 1; j < hits.length; ++j) {
        const gap = hits[j - 1].point.y - hits[j].point.y
        assert.ok(gap > 0.0029, `Inlays too close at ${x}, ${z}`)
      }
    }
  // Sample points inside the stepped border as well as on the plain slab.
  assert.equal(layers, 5)
})
