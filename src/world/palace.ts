import { hall, type Room } from './room'
import { gallery } from './galleryRoom'

export const rooms: ReadonlyMap<string, Room> = new Map([hall, gallery].map((r) => [r.id, r]))

// Resolve a swept player centre against the shared opening. Both rooms
// reserve the same jamb clearance, including during diagonal approaches.
export function roomAt(room: Room, x: number, z: number, radius: number) {
  const b = room.bounds
  if (x < b.left + radius || x > b.right - radius) return null
  if (z >= b.front + radius && z <= b.back - radius) return room
  const edge = z < b.front + radius ? 'front' : 'back'
  for (const exit of room.connections) {
    if (exit.edge !== edge || Math.abs(x - exit.at[0]) > exit.halfWidth - radius) continue
    if (z >= b.front && z <= b.back) return room
    const next = rooms.get(exit.destination)
    if (next && z >= next.bounds.front && z <= next.bounds.back) return next
  }
  return null
}
