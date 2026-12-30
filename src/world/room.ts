export type Solid = { x: number; z: number; halfX: number; halfZ: number }
export interface Room {
  id: string
  name: string
  bounds: { left: number; right: number; front: number; back: number }
  spawn: { x: number; z: number; yaw: number; pitch?: number }
  connections: {
    at: [number, number]
    halfWidth: number
    edge: 'front' | 'back' | 'left' | 'right'
    destination: string
    // The opening stands inside this room instead of on its boundary.
    inner?: boolean
  }[]
  solids: Solid[]
  ground: (x: number, z: number) => number
  lighting: { fog: number; sky: number; ground: number }
  // Echo is the reverberant share of the mix. Open air stays nearly dry.
  ambience: { wind: number; drone: number; echo: number }
  objects: {
    id: 'dial' | 'throne' | 'mural' | 'atlas' | 'core' | 'solar'
    x: number
    y: number
    z: number
    range: number
  }[]
}
export const dais = { z: -9.8, radius: 4.73, steps: 8, rise: 0.18, run: 0.34 }
export const top = dais.rise * dais.steps
export const gate = { z: 10, steps: 5, rise: 0.18, run: 0.42 }
export const bays = [-7.6, -1.6, 4.4, 10.4]
export const lamps = [
  [-5.35, 5.35],
  [6.85, 5.35],
  [13.5, 3.8],
]
export const sides = [-1, 1]
const solids: Solid[] = []
function block(x: number, z: number, halfX: number, halfZ = halfX) {
  solids.push({ x, z, halfX, halfZ })
}
for (const s of sides) {
  for (const z of bays) block(s * 6.8, z, 0.98)
  for (const [z, x] of lamps) block(s * x, z, 0.39)
  block(s * 7.75, 10.65, 3.25, 0.82)
  block(s * 3.72, -11.59, 0.65, 1.19)
  block(s * 6.38, -12.6, 0.66, 0.74)
  block(s * 9.89, -12.99, 0.66, 0.74)
  block(s * 4.52, 10.5, 0.72)
}
block(0, -10.05, 1.41, 0.51)
block(0, -9.47, 0.92, 0.41)
block(0, -11.83, 1, 1.45)
export const passage = { at: [0, 17.8] as [number, number], halfWidth: 3.34, end: 18.3 }
export const landingY = -gate.steps * gate.rise
for (const s of sides) block(7.17 * s, 17.74, 3.83, 0.39)
export const hall: Room = {
  id: 'audience',
  name: 'Throne Room',
  bounds: { left: -10.36, right: 10.36, front: -13.05, back: passage.at[1] },
  spawn: { x: 0, z: 14.6, yaw: 0 },
  connections: [{ ...passage, edge: 'back', destination: 'gallery' }],
  lighting: { fog: 0.027, sky: 0xffefcf, ground: 0x729486 },
  ambience: { wind: 380, drone: 54, echo: 0.31 },
  objects: [
    { id: 'throne', x: 0, y: top + 1.18, z: dais.z, range: 3.65 },
    { id: 'dial', x: 0, y: 0.15, z: 0, range: 3.85 },
  ],
  solids,
  ground(x, z) {
    if (z > gate.z) return -Math.min(gate.steps, Math.ceil((z - gate.z) / gate.run)) * gate.rise
    const a = Math.abs(x),
      b = Math.abs(z - dais.z)
    const r = Math.max(a, b, (a + b) * Math.SQRT1_2)
    return Math.min(dais.steps, Math.max(0, Math.ceil((dais.radius - r) / dais.run))) * dais.rise
  },
}
