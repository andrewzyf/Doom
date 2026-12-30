import { gallery, upper } from './galleryRoom'
import type { Room } from './room'

export const flight = { x: 26.6, start: 39, count: 24, run: 0.42, rise: 0.18 }
export const procession = { offset: 7.26, width: 1.31, rows: flight.count / 2 }
export const lower = upper - flight.count * flight.rise
export const stairHeight = (step: number) => upper - step * flight.rise
export type Edge = keyof Room['bounds']
export const acrossX = (edge: Edge) => edge === 'left' || edge === 'right'
export function block(r: Room, x: number, z: number, w: number, d = w) {
  r.solids.push({ x, z, halfX: w / 2, halfZ: d / 2 })
}

function space(
  id: string,
  name: string,
  bounds: [number, number, number, number],
  y: number,
  spawn: [number, number, number],
  height: number,
) {
  const [left, right, front, back] = bounds,
    [x, z, yaw] = spawn
  const r: Room & { height: number } = {
    id,
    name,
    height,
    bounds: { left, right, front, back },
    spawn: { x, z, yaw },
    ground: () => y,
    solids: [],
    connections: [],
    objects: [],
    lighting: { fog: 0.02, sky: 0xffedc5, ground: 0x452f23 },
    ambience: { wind: 460, drone: 64, echo: 0.24 },
  }
  return r
}
// The same aperture drives masonry, camera visibility and player clearance.
function connect(
  a: Room,
  b: Room,
  edge: 'right' | 'back',
  at: number,
  width: number,
  inner = false,
) {
  const point: [number, number] = edge === 'right' ? [a.bounds.right, at] : [at, a.bounds.back]
  const link = { at: point, halfWidth: width / 2 }
  a.connections.push({ ...link, edge, destination: b.id })
  b.connections.push({
    ...link,
    edge: edge === 'right' ? 'left' : 'front',
    destination: a.id,
    ...(inner && { inner }),
  })
}

export const link = space(
  'passage',
  'High Passage',
  [5.6, 15.6, 33.45, 36.45],
  upper,
  [7.8, 34.95, -Math.PI / 2],
  5.5,
)
export const stair = space(
  'stair',
  'Grand Staircase',
  [15.6, 37.6, 30, 56],
  lower,
  [flight.x, 54.8, 0],
  20,
)
stair.spawn.pitch = 0.26
stair.ground = (_, z) =>
  stairHeight(Math.max(0, Math.min(flight.count, Math.ceil((z - flight.start) / flight.run))))
connect(gallery, link, 'right', 34.95, 2.34)
connect(link, stair, 'right', 34.95, 2.55)
export const piers = [32, 38, 44, 50, 55]
for (const s of [-1, 1]) {
  block(stair, flight.x + s * 3.65, 33.1, 1.15)
  for (const z of piers) block(stair, flight.x + s * 9.67, z, 1.85)
  block(
    stair,
    flight.x + s * procession.offset,
    flight.start + (flight.count * flight.run) / 2,
    procession.width,
    flight.count * flight.run,
  )
  block(stair, flight.x + s * 8.45, 44, 1.12, 11.6)
}

export const entrance = space(
  'entrance',
  'Gate Hall',
  [15.6, 37.6, 56, 68],
  lower,
  [26.6, 66, 0],
  13.5,
)
export const court = space('court', 'Sun Court', [5, 49, 68, 96], lower, [26.6, 92, 0], 0)
court.spawn.pitch = 0.345
connect(stair, entrance, 'back', 26.6, 4)
connect(entrance, court, 'back', 26.6, 3.1)
court.ambience = { wind: 845, drone: 48, echo: 0.05 }
export const courtPosts = [72, 79, 86, 93]
for (const s of [-1, 1]) {
  for (const z of [58.5, 65.5]) block(entrance, 26.6 + s * 6.83, z, 1.8)
  block(court, 26.6 + s * 3.54, 69.6, 0.82, 3.24)
  for (const z of courtPosts) block(court, 27 + s * 20.9, z, 1.52)
  for (const x of [26.6 + s * 6.08, s > 0 ? 45 : 13]) block(court, x, 68.64, 2.1, 1.32)
}
for (const x of [6.7, 16.2, 37.02, 48.9]) block(court, x, 68.18, 0.78, 0.48)
block(court, 26.6, 82, 6.62)
export const east = space(
  'east',
  'East Cloister',
  [37.6, 43.6, 30, 68],
  upper,
  [40.6, 32, Math.PI],
  8,
)
export const library = space(
  'library',
  'Royal Library',
  [43.6, 56.6, 30, 47],
  upper,
  [50.1, 45.6, 0],
  9,
)
export const suite = space(
  'suite',
  'Royal Chamber',
  [43.6, 56.6, 47, 68],
  upper,
  [50.1, 49, Math.PI],
  9,
)
export const terrace = space(
  'terrace',
  'Sun Terrace',
  [37.6, 43.6, 68, 76],
  upper,
  [40.6, 70.4, Math.PI * 0.74],
  0,
)
connect(stair, east, 'right', 34.95, 2.55)
connect(east, library, 'right', 38.6, 3)
connect(east, suite, 'right', 55.6, 3)
connect(east, terrace, 'back', 40.6, 3)
connect(library, suite, 'back', 50.1, 3.4)
terrace.spawn.pitch = -0.11
terrace.ambience = court.ambience
library.ambience = { wind: 245, drone: 44, echo: 0.09 }
suite.ambience = { wind: 290, drone: 52, echo: 0.11 }
// The Sun Stair stands in the court and returns from the terrace. Its upper
// steps span a passage. The lower ones rest on solid masonry.
export const returning = { x: 42.1, width: 2.6, start: 76.3, solid: 80, foot: 88 }
export const descent = space(
  'descent',
  'Sun Stair',
  [
    returning.x - returning.width / 2,
    returning.x + returning.width / 2,
    terrace.bounds.back,
    returning.foot,
  ],
  lower,
  [returning.x, 87.1, 0],
  0,
)
descent.spawn.pitch = 0.2
descent.ambience = court.ambience
descent.ground = (_, z) =>
  stairHeight(Math.max(0, Math.min(flight.count, Math.ceil((z - returning.start) / flight.run))))
connect(terrace, descent, 'back', returning.x, returning.width)
connect(descent, court, 'back', returning.x, returning.width, true)
// Stop just short of the foot, where a player's own radius still clears it.
block(
  court,
  returning.x,
  (returning.solid + returning.foot - 0.34) / 2,
  returning.width + 0.94,
  returning.foot - 0.34 - returning.solid,
)
for (const s of [-1, 1]) {
  block(court, 40.6 + s * 2.56, 75.3, 1.13)
  for (const z of [33.6, 43.4]) block(library, 50.1 + 6 * s, z, 1, 6.85)
  block(suite, 50.1 + s * 3.68, 64.35, 1.26, 1.32)
  block(suite, 50.1 + s * 4.9, 50.6, 1.65, 3.6)
}
block(library, 50.1, 37.45, 4.52, 1.61)
block(library, 50.1, 35.6, 1.46, 1.69)
block(suite, 50.1, 63.88, 5.24, 6.49)
block(suite, 50.1, 59.45, 3.84, 1.16)
// Globe, longcase clock and the strip the ladder travels along.
block(library, 46.7, 32.3, 1.7)
block(library, 56.25, 38.5, 0.9, 1.7)
block(library, 55.3, 43.4, 0.7, 6.85)
// Hearth, a pair of chairs and the table between them.
export const fireside = { x: 53.75, z: 55.6, spread: 1.45 }
block(suite, 56.1, fireside.z, 1.1, 3.9)
block(suite, fireside.x, fireside.z, 0.56)
for (const s of [-1, 1]) block(suite, fireside.x, fireside.z + s * fireside.spread, 1.1)
export const trusses = [32.88, 41, 45.6, 50.2, 58.1, 63.25]
// Clipped evergreens stand against the piers, clear of all three doors.
export const planters: [number, number][] = [
  [38.18, 41],
  [38.18, 50.2],
  [38.18, 58.1],
  [38.18, 63.25],
  [43.02, 32.88],
  [43.02, 45.6],
  [43.02, 50.2],
  [43.02, 63.25],
]
for (const [x, z] of planters) block(east, x, z, 0.74)
block(entrance, 36.9, 62, 1.3, 3.2)
export const armoury = space('armoury', 'Armoury', [1.6, 15.6, 44, 56], lower, [8.6, 54.6, 0], 9)
export const lab = space('lab', 'Laboratory', [1.6, 15.6, 56, 68], lower, [8.6, 66.45, 0], 10)
connect(armoury, stair, 'right', 52.5, 2.71)
connect(armoury, lab, 'back', 8.6, 3.04)
connect(lab, entrance, 'right', 62, 3.62)
lab.spawn.pitch = 0.24
lab.ambience = { wind: 288, drone: 85, echo: 0.2 }
stair.ambience.echo = 0.36
entrance.ambience.echo = 0.3
for (const s of [-1, 1]) {
  block(armoury, 8.6 + s * 3.52, 49.7, 1.96, 5.64)
  block(lab, 8.6 + s * 3.92, 57.1, 1.78, 2.13)
  block(lab, 8.6 + s * 3.92, 66.9, 1.78, 2.13)
}
block(armoury, 8.6, 44.65, 6.42, 1.34)
block(armoury, 2.65, 54.2, 2.1, 3.5)
block(armoury, 4.8, 54.8, 2.3, 1.5)
block(armoury, 13.95, 55.12, 1.5, 0.96)
block(lab, 8.6, 62, 4.46)
block(lab, 2.4, 62, 1.56, 6.9)
for (const s of [-1, 1]) block(lab, 15.05, 62 + s * 3.98, 1.06, 1.6)
library.objects.push({ id: 'atlas', x: 50.1, y: upper + 1.35, z: 37.82, range: 3.84 })
lab.objects.push({ id: 'core', x: 8.6, y: lower + 2.42, z: 62, range: 4.65 })
court.objects.push({ id: 'solar', x: 26.6, y: lower + 2.63, z: 82, range: 5.74 })
export const wings = [
  link,
  stair,
  entrance,
  court,
  east,
  library,
  suite,
  terrace,
  descent,
  armoury,
  lab,
]
export const outdoors: readonly Room[] = [court, terrace, descent]
export type Space = typeof stair
