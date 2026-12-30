import * as T from 'three'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import type { Moment } from './furnish'
import { acrossX, armoury, east, entrance, lab, library, stair, suite } from './layout'
import { sides, type Room } from './room'

// Paired leaves slide into the thickness of the wall. They part before a
// sprinting player arrives, so they never need collision of their own.
export const range = { open: 4.6, close: 5.7 }
const travel = { open: 0.62, close: 1.05 }

function leaf(m: Palette, width: number, height: number, side: number) {
  const k = new Kit()
  const mid = height * 0.46
  k.box(m.umber, 0, height / 2, 0, width, height, 0.1)
  for (const f of sides) {
    const face = f * 0.052
    for (const s of sides)
      k.box(m.bronze, s * (width / 2 - 0.06), height / 2, face, 0.12, height, 0.02)
    for (const h of [0.09, height * 0.2, height * 0.74, height - 0.09])
      k.box(m.bronze, 0, h, face, width, 0.11, 0.021)
    // Half of a sun at the meeting edge completes as the leaves close.
    const seam = side * (width / 2)
    for (let i = 0; i <= 6; i++) {
      const a = (i * Math.PI) / 6
      const reach = i % 2 ? 0.66 : 0.84
      const u = Math.sin(a) * width * reach,
        v = Math.cos(a) * width * reach * 0.94
      const from = [seam - side * Math.sin(a) * 0.3, mid + Math.cos(a) * 0.3, face]
      k.line(m.gold, from, [seam - side * u, mid + v, face], i % 2 ? 0.026 : 0.042, 0.024)
    }
    for (const r of [0.3, 0.2])
      k.place(
        new T.RingGeometry(r - 0.03, r, 20, 1, (side * f * Math.PI) / 2, Math.PI).rotateY(
          f < 0 ? Math.PI : 0,
        ),
        m.gold,
        seam,
        mid,
        f * 0.067,
      )
    k.box(m.gold, seam - side * 0.012, height / 2, face, 0.024, height, 0.022)
  }
  return k.finish()
}

export function buildDoors(m: Palette) {
  const group = new T.Group()
  const joins: [Room, Room][] = [
    [east, library],
    [east, suite],
    [library, suite],
    [stair, armoury],
    [armoury, lab],
    [lab, entrance],
  ]
  const doors = joins.map(([a, b]) => {
    const exit = a.connections.find((e) => e.destination === b.id)!
    const [x, z] = exit.at,
      half = exit.halfWidth
    const height = Math.min(7.5, 3.3 + half * 0.9)
    const root = new T.Group()
    root.position.set(x, a.ground(x, z), z)
    root.rotation.y = acrossX(exit.edge) ? Math.PI / 2 : 0
    // Offsets run from each leaf's closed centre towards its pocket.
    const leaves = sides.map((s) => {
      const g = leaf(m, half, height, -s)
      root.add(g)
      return g
    })
    group.add(root)
    const door = { a, b, x, z, half, root, open: 0, target: 0 }
    const set = () => {
      const eased = door.open * door.open * (3 - 2 * door.open)
      leaves.forEach((g, i) => (g.position.x = sides[i] * half * (0.5 + eased * 0.992)))
    }
    set()
    return Object.assign(door, { set })
  })
  let last: { x: number; z: number } | null = null
  return {
    group,
    doors,
    update({ dt, x, z, emit }: Pick<Moment, 'dt' | 'x' | 'z' | 'emit'>, room: Room) {
      // Travel and camera cuts settle at once, with no sound.
      const cut = !last || Math.hypot(x - last.x, z - last.z) > 2
      last = { x, z }
      for (const d of doors) {
        const distance = Math.hypot(x - d.x, z - d.z)
        const near = room === d.a || room === d.b
        const target = near && distance < (d.target ? range.close : range.open) ? 1 : 0
        if (target !== d.target && !cut && near) emit('door')
        d.target = target
        if (d.open === target) continue
        const step = cut ? 1 : dt / (target ? travel.open : travel.close)
        d.open = T.MathUtils.clamp(d.open + (target ? step : -step), 0, 1)
        d.set()
      }
    },
    // A sealed door hides the room behind it from the renderer as well.
    sealed(a: Room, b: Room) {
      return doors.some((d) => d.open === 0 && ((d.a === a && d.b === b) || (d.a === b && d.b === a)))
    },
    show(sees: (room: Room, x: number, z: number, radius: number) => boolean) {
      // Open leaves reach twice the width of the doorway.
      for (const d of doors)
        d.root.visible = [d.a, d.b].some((r) => sees(r, d.x, d.z, d.half * 2 + 0.2))
    },
  }
}
