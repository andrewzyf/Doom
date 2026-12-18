import { hall, type Room } from './room'
import { gallery } from './galleryRoom'
import { acrossX, wings, type Edge } from './layout'

export const rooms: ReadonlyMap<string, Room> = new Map(
  [hall, gallery, ...wings].map((r) => [r.id, r]),
)

// Each move substep is shorter than the player's radius. Reserve that
// clearance on both sides of a doorway, even for oblique approaches.
export function roomAt(room: Room, x: number, z: number, radius: number) {
  const b = room.bounds
  const edge: Edge | null =
    x < b.left + radius
      ? 'left'
      : x > b.right - radius
        ? 'right'
        : z < b.front + radius
          ? 'front'
          : z > b.back - radius
            ? 'back'
            : null
  if (!edge) return room
  for (const exit of room.connections) {
    if (exit.edge !== edge) continue
    const offset = acrossX(edge) ? z - exit.at[1] : x - exit.at[0]
    if (Math.abs(offset) > exit.halfWidth - radius) continue
    if (x >= b.left && x <= b.right && z >= b.front && z <= b.back) return room
    const next = rooms.get(exit.destination)
    if (!next) continue
    const n = next.bounds
    if (x >= n.left && x <= n.right && z >= n.front && z <= n.back) return next
  }
  return null
}
