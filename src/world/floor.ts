import { Kit, rad } from '../render/kit'
import type { Palette } from '../render/materials'
import { dais, gate, landingY, passage, sides } from './room'

export function floors(m: Palette) {
  const k = new Kit()
  const back = -13.8
  k.box(m.black, 0, -0.13, (back + gate.z) / 2, 22, 0.18, gate.z - back)
  for (let i = -6; i < 6; i++)
    for (let j = -7; j < 5; j++)
      k.box((i + j) % 2 === 0 ? m.floor : m.inset, i * 2 + 1, -0.05, j * 2 + 1, 1.989, 0.1, 1.989)
  for (const s of sides) {
    for (const d of [4.38, 4.5, 4.78, 8.86, 9.02])
      k.box(
        d === 4.5 ? m.gold : m.bronze,
        s * d,
        0.003,
        -1.8,
        d === 4.5 ? 0.075 : 0.028,
        0.008,
        23.6,
      )
    for (let i = -6; i < 5; i++) {
      k.box(m.bronze, s * 4.62, 0.008, i * 2, 0.22, 0.011, 0.22, Math.PI / 4)
      k.box(m.gold, s * 4.62, 0.016, i * 2, 0.1, 0.01, 0.1, Math.PI / 4)
    }
  }
  // Compass inlaid flush with the paving.
  k.cyl(m.inset, 0, 0.003, 0, 4.12, 0.012, 4.12, 128)
  for (const r of [4.14, 4.05, 3.95, 3.62, 3.53, 3.22, 2.77, 2.68, 1.43, 0.96, 0.8, 0.51, 0.38]) {
    k.ring(
      r > 3.65 ? m.bronze : m.gold,
      0,
      0.013,
      0,
      r,
      [3.95, 2.77, 0.96].includes(r) ? 0.095 : 0.029,
      128,
    )
  }
  // Rotate horizontal inlays only about Y. A general 3D line can roll a
  // corner through a ring or a crossing strip as its bearing changes.
  function strip(
    mat: typeof m.gold,
    y: number,
    width: number,
    a: number,
    r: number,
    b: number,
    s: number,
  ) {
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    const dx = Math.sin(b) * s - x,
      dz = Math.cos(b) * s - z
    k.box(
      mat,
      x + dx / 2,
      y - 0.005,
      z + dz / 2,
      width,
      0.01,
      Math.hypot(dx, dz),
      Math.atan2(dx, dz),
    )
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    // One chord per vertex. The reverse chord used to retrace it exactly.
    strip(m.bronze, 0.019, 0.04, a, 3.6, a + Math.PI / 4, 3.6)
    for (const s of sides) {
      strip(m.gold, 0.026, 0.023, a, i % 2 ? 2.66 : 3.51, a + (s * Math.PI) / 4, 0.81)
      strip(m.bronze, 0.019, 0.03, a, 3.9, a + (s * Math.PI) / 16, 3.62)
    }
    k.box(m.gold, 3.76 * Math.sin(a), 0.02, 3.76 * Math.cos(a), 0.13, 0.009, 0.13, a + rad * 45)
    for (let j = 0; j < 8; j++) {
      const t = a + (j * Math.PI) / 64
      k.box(
        m.bronze,
        3.04 * Math.sin(t),
        0.014,
        3.04 * Math.cos(t),
        0.02,
        0.012,
        j % 2 ? 0.086 : 0.22,
        t,
      )
    }
  }
  k.cyl(m.bronze, 0, 0.027, 0, 0.32, 0.04, 0.32, 8)
  k.cyl(m.jade, 0, 0.054, 0, 0.256, 0.035, 0.256, 8)
  k.cyl(m.green, 0, 0.077, 0, 0.11, 0.016, 0.15, 8)
  return k.finish()
}
export function steps(m: Pick<Palette, 'black' | 'stone' | 'bronze' | 'gold'>) {
  const k = new Kit()
  const oct = (material: typeof m.gold, r: number, y: number, h: number) => {
    const rr = r / Math.cos(Math.PI / 8)
    k.cyl(material, 0, y, dais.z, rr, h, rr, 8, Math.PI / 8)
  }
  for (let i = 0; i < dais.steps; i++) {
    const r = dais.radius - i * dais.run,
      y = (i + 1) * dais.rise
    // Stack the riser beneath the cap. Only stone reaches the walking plane.
    const cap = 0.064
    const riser = dais.rise - cap
    oct(m.black, r, y - cap - riser / 2, riser)
    oct(m.stone, r + 0.012, y - cap / 2, cap)
    oct(m.bronze, r + 0.021, y - 0.056, 0.027)
    k.box(m.gold, 0, y - 0.054, dais.z + r + 0.026, r * 0.8, 0.028, 0.016)
    for (const s of sides) {
      k.box(m.bronze, s * r * 0.37, y + 0.002, dais.z + r - 0.155, 0.032, 0.007, 0.35, -s * 0.345)
    }
  }
  const edge = 0.045
  for (let j = 0; j < gate.steps; j++) {
    const y = -gate.rise * j,
      z = gate.z + j * gate.run
    k.box(m.stone, 0, y - gate.rise / 2, z + edge / 2, 9.3, gate.rise, edge)
    k.box(m.gold, 0, y - 0.025, z + edge + 0.005, 9.3, 0.03, 0.025)
    if (j < gate.steps - 1) {
      k.box(m.black, 0, y - gate.rise - 0.05, z + (gate.run + edge) / 2, 9.3, 0.1, gate.run - edge)
    }
  }
  // The landing itself forms the bottom tread.
  const base = landingY
  const start = gate.z + (gate.steps - 1) * gate.run + edge
  k.box(m.black, 0, base - 0.08, (start + passage.end) / 2, 22, 0.16, passage.end - start)
  // Cream and black lozenges of the outer landing. A single course fits
  // entirely between the bottom riser and the gallery threshold.
  for (let i = -3; i <= 3; i++) {
    const x = i * 3.22,
      z = 14.92
    k.box(m.bronze, x, base + 0.001, z, 2.235, 0.006, 2.235, rad * 45)
    k.box(i % 2 ? m.stone : m.black, x, base + 0.004, z, 2.125, 0.008, 2.125, rad * 45)
    if (!i) {
      k.box(m.gold, x, base + 0.008, z, 1.54, 0.008, 1.54, rad * 45)
      k.box(m.black, x, base + 0.012, z, 1.47, 0.008, 1.47, rad * 45)
    }
    for (const a of sides) {
      const w = (i + 0.5) * 3.22
      if (Math.abs(w) > 10.5) continue
      k.box(m.bronze, w, base + 0.001, z + a * 1.61, 2.18, 0.007, 2.18, rad * 45)
      k.box(m.stone, w, base + 0.004, z + a * 1.61, 2.093, 0.009, 2.093, rad * 45)
    }
  }
  return k.finish()
}
