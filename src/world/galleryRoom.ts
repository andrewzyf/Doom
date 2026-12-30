import { landingY, passage, sides, type Room, type Solid } from './room'

// All levels are in the same coordinate system as the audience hall.
// Walking along +Z descends to the painting, then ascends to the glass.
export const drop = { start: passage.end, count: 5, run: 0.42, rise: 0.18 }
export const base = landingY - drop.count * drop.rise
export const center = 25.8
export const climb = { start: 31.2, count: 6, run: 0.41, rise: 0.18 }
export const upper = base + climb.rise * climb.count
export const windowZ = 38.8
export const stems = [center - 3.84, center + 3.84]
export const muralX = -5.78
export const painting = { width: 5.24, height: 7.86, y: base + 4.86 }
export const galleryPiers = [20.1, 31.5, 36.9]
const solids: Solid[] = []
for (const side of sides) {
  for (const z of galleryPiers) solids.push({ x: 4.38 * side, z, halfX: 0.76, halfZ: 0.76 })
  for (const z of stems) solids.push({ x: 4.81 * side, z, halfX: 0.46, halfZ: 0.46 })
  solids.push({ x: 4.8 * side, z: 19.1, halfX: 1.45, halfZ: 1.35 })
  solids.push({ x: 4.8 * side, z: 32.4, halfX: 1.24, halfZ: 1.3 })
}
export const gallery: Room = {
  id: 'gallery',
  name: 'Mural Gallery',
  bounds: { left: -5.6, right: 5.6, front: passage.at[1], back: windowZ - 0.6 },
  spawn: { x: 0, z: 21.6, yaw: Math.PI },
  connections: [{ ...passage, edge: 'front', destination: 'audience' }],
  lighting: { fog: 0.02, sky: 0xffedc5, ground: 0x452f23 },
  ambience: { wind: 525, drone: 72, echo: 0.33 },
  objects: [{ id: 'mural', x: muralX, y: painting.y, z: center, range: 6.7 }],
  solids,
  ground(_x, z) {
    const down = Math.min(drop.count, Math.max(0, Math.ceil((z - drop.start) / drop.run)))
    const up = Math.min(climb.count, Math.max(0, Math.ceil((z - climb.start) / climb.run)))
    return base + (drop.count - down) * drop.rise + up * climb.rise
  },
}
