import * as T from 'three'
import type { Room } from '../world/room'
import { rooms } from '../world/palace'
import { acrossX, outdoors } from '../world/layout'

// Traverse aligned apertures, keeping only overlapping horizontal angles.
// Inside a jamb keep both rooms visible across the camera near plane.
export class Portals {
  private openings = new Map(
    Array.from(rooms.values(), (r) => [
      r,
      r.connections.map((e) => {
        const [x, z] = e.at,
          side = acrossX(e.edge),
          dx = side ? 0 : e.halfWidth,
          dz = side ? e.halfWidth : 0
        const y = r.ground(x, z)
        const box = new T.Box3(
          new T.Vector3(x - dx - 0.6, y - 0.4, z - dz - 0.6),
          new T.Vector3(x + dx + 0.6, y + 10, z + dz + 0.6),
        )
        const direction = e.edge === 'front' || e.edge === 'left' ? -1 : 1
        return { box, x, z, dx, dz, direction, next: rooms.get(e.destination)! }
      }),
    ]),
  )
  private visible = new Set<Room>()
  private path = new Set<Room>()
  update(room: Room, camera: T.Camera, frustum: T.Frustum) {
    this.visible.clear()
    const { x, z } = camera.position
    const walk = (r: Room, start: number, end: number) => {
      this.visible.add(r)
      this.path.add(r)
      for (const o of this.openings.get(r)!) {
        if (this.path.has(o.next) || !frustum.intersectsBox(o.box)) continue
        if (o.box.containsPoint(camera.position)) {
          walk(o.next, start, end)
          continue
        }
        // A straight ray cannot cross an outward face from its back.
        if (o.direction * (o.dx === 0 ? o.x - x : o.z - z) < 0) continue
        const a = Math.atan2(o.x - o.dx - x, o.z - o.dz - z)
        let b = Math.atan2(o.x + o.dx - x, o.z + o.dz - z)
        if (b - a > Math.PI) b -= 2 * Math.PI
        if (a - b > Math.PI) b += 2 * Math.PI
        const offset = Number.isFinite(start)
          ? Math.round((start + end - a - b) / (4 * Math.PI)) * 2 * Math.PI
          : 0
        const lo = Math.max(start, Math.min(a, b) + offset - 0.001)
        const hi = Math.min(end, Math.max(a, b) + offset + 0.001)
        if (lo < hi) walk(o.next, lo, hi)
      }
      this.path.delete(r)
    }
    walk(room, -Infinity, Infinity)
    // The court, terrace and the stair between them share an exterior. Check
    // every sightline when outdoors, without adding a path across the drop.
    if (outdoors.includes(room))
      for (const other of outdoors) if (other !== room) walk(other, -Infinity, Infinity)
    return this.visible
  }
}
