import * as T from 'three'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { story } from '../game/save'
import { lab, library, court, lower, type Space } from './layout'
import { upper } from './galleryRoom'
import { halo, orb } from './masonry'

// Effects belong to their room's visibility group. They can be revisited
// independently, and the laboratory changes the instrument in the court.
export function discoveries(space: Space, m: Palette, parent: T.Group) {
  if (space !== lab && space !== library && space !== court) return
  const k = new Kit()
  if (space === library) {
    let prev: number[] = []
    for (let j = 0; j < 11; j++) {
      const p = [Math.sin(j * 1.54) * 0.72, j * 0.12, Math.cos(j * 0.85) * 0.47]
      orb(k, m.lamp, p[0], p[1], p[2], 0.039)
      if (j) k.line(m.amber, prev, p, 0.009)
      prev = p
    }
    halo(k, m, 0, 0.67, 0, 2.53)
    const stars = k.finish()
    parent.add(stars)
    stars.position.set(50.1, upper + 1.34, 37.82)
    return (t: number) => {
      stars.visible = story.atlas
      stars.rotation.y = t * 0.47
    }
  }
  if (space === lab) {
    orb(k, m.green, 0, 0, 0, 0.56)
    for (let i = 0; i < 3; i++)
      k.place(
        new T.TorusGeometry(1.23 + i * 0.24, 0.033, 6, 48).rotateX(i * 0.94),
        m.green,
        0,
        0,
        0,
        i * 0.63,
      )
    halo(k, m, 0, 0, 0, 7.2, 0x77ffdc, 0.82)
    const core = k.finish()
    core.position.set(8.6, lower + 3.12, 62)
    parent.add(core)
    return (t: number) => {
      core.visible = story.core
      core.rotation.set(t * 0.7, t * 0.87, t * 0.16)
    }
  }
  const orbital = (r: number, mat: T.Material) => {
    const ring = new Kit()
    ring.place(new T.TorusGeometry(r, 0.024, 6, 56), mat, 0, 0, 0)
    orb(ring, mat, r, 0, 0, 0.187)
    halo(ring, m, r, 0, 0, 1.63, mat === m.green ? 0x7bfaca : 0xffc573)
    const o = ring.finish()
    o.position.set(26.6, lower + 2.63, 82)
    parent.add(o)
    return o
  }
  const inner = orbital(1.92, m.lamp),
    outer = orbital(2.37, m.green)
  return (t: number) => {
    inner.visible = story.solar
    outer.visible = story.solar && story.core
    inner.rotation.set(0.52, t * 0.3, t * 0.66)
    outer.rotation.set(-0.8, -t * 0.2, -t * 0.86)
  }
}
