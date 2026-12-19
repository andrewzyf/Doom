import * as T from 'three'
import { grid, loft, metal as f, Rig } from './rig'

export function leg(r: Rig, s: number) {
  const hip = r.joint(r.root),
    knee = r.joint(hip, 0, -0.49, 0),
    foot = r.joint(knee, 0, -0.5, 0)
  r.add(
    hip,
    f.wool,
    loft(
      [
        [-0.48, 0.106, 0.112],
        [-0.39, 0.116, 0.126],
        [-0.17, 0.136, 0.139],
        [0.068, 0.115, 0.125],
      ],
      32,
      0.91,
      0.039,
    ),
  )
  // Three overlapping tassets curve around the outer thigh.
  for (let i = 0; i < 3; i++) {
    const panel = (start: number, span: number) =>
      grid(19, 4, (u, v) => {
        const t = start + span * v,
          a = (u - 0.4) * 2.96
        const y = -0.392 + 0.09 * i + 0.124 * t + 0.05 * (u - 0.6) ** 2
        const radius = 0.138 + 0.007 * i - 0.011 * t + 0.006 * Math.sin(Math.PI * t)
        return [s * radius * Math.sin(a), y, 0.014 + radius * Math.cos(a)]
      })
    r.add(hip, i === 2 ? f.woven : f.black, panel(0.06, 0.94))
    r.add(hip, i === 2 ? f.brass : f.iron, panel(0, 0.06))
  }
  r.add(
    knee,
    f.leather,
    loft(
      [
        [-0.503, 0.063, 0.074],
        [-0.302, 0.087, 0.088],
        [-0.157, 0.104, 0.11],
        [0, 0.093, 0.101],
      ],
      18,
    ),
  )
  r.add(
    knee,
    f.iron,
    loft(
      [
        [-0.431, 0.069, 0.093, 0.014],
        [-0.32, 0.081, 0.106, 0.016],
        [-0.121, 0.111, 0.124, 0.012],
        [-0.064, 0.106, 0.124, 0.014],
      ],
      12,
      0.66,
    ),
  )
  r.orb(knee, f.black, [0, -0.01, 0.038], [0.112, 0.117, 0.097])
  r.add(knee, f.steel, new T.OctahedronGeometry(1, 1).scale(0.101, 0.116, 0.059), 0, -0.03, 0.103)
  for (const a of [-1, 1])
    r.rod(knee, f.silver, [a * 0.049, -0.125, 0.137], [a * 0.019, -0.418, 0.108], 0.005)
  r.rod(knee, f.brass, [0, -0.14, 0.14], [0, -0.427, 0.11], 0.004)
  for (const y of [-0.456, -0.421])
    r.add(
      knee,
      f.steel,
      loft(
        [
          [y, 0.074, 0.1, 0.013],
          [y + 0.018, 0.075, 0.096, 0.013],
        ],
        16,
        0.72,
      ),
    )
  r.add(
    foot,
    f.seam,
    loft(
      [
        [-0.102, 0, 0, 0.077],
        [-0.101, 0.086, 0.188, 0.078],
        [-0.068, 0.087, 0.187, 0.078],
      ],
      22,
      0.66,
    ),
  )
  r.add(
    foot,
    f.iron,
    loft(
      [
        [-0.071, 0.086, 0.19, 0.075],
        [-0.025, 0.088, 0.181, 0.073],
        [0.021, 0.078, 0.142, 0.044],
        [0.076, 0.065, 0.084],
      ],
      22,
      0.68,
    ),
  )
  for (let i = 0; i < 4; i++)
    r.orb(
      foot,
      i === 3 ? f.steel : f.black,
      [0, 0.026 - i * 0.019, 0.099 + i * 0.034],
      [0.081, 0.045, 0.063],
    )
  return { hip, knee, foot }
}

export function arm(r: Rig, s: number) {
  const shoulder = r.joint(r.root),
    elbow = r.joint(shoulder, 0, -0.354, 0),
    wrist = r.joint(elbow, 0, -0.321, 0)
  r.add(
    shoulder,
    f.woven,
    loft(
      [
        [-0.371, 0.066, 0.07],
        [-0.239, 0.088, 0.092],
        [-0.124, 0.101, 0.102],
        [0, 0.094, 0.095],
      ],
      24,
      0.95,
      0.05,
    ),
  )
  for (let i = 0; i < 3; i++) {
    const y = -0.147 + 0.043 * i,
      w = 0.118 - 0.006 * i
    r.add(
      shoulder,
      i === 2 ? f.iron : f.black,
      loft(
        [
          [y, w, w + 0.016],
          [y + 0.074, w * 0.92, w + 0.015],
          [y + 0.121, w * 0.61, w * 0.77],
          [y + 0.143, 0, 0],
        ],
        16,
        0.85,
      ),
    )
    r.add(
      shoulder,
      i === 1 ? f.brass : f.steel,
      loft(
        [
          [y, w + 0.002, w + 0.018],
          [y + 0.008, w + 0.001, w + 0.019],
        ],
        16,
        0.85,
      ),
    )
  }
  for (const h of [-0.31, -0.283, -0.219])
    r.add(
      shoulder,
      f.iron,
      loft([
        [h, 0.084, 0.087],
        [h + 0.011, 0.087, 0.089],
      ]),
    )
  r.orb(elbow, f.black, [0, 0, 0], [0.084, 0.09, 0.09])
  r.add(
    elbow,
    f.iron,
    loft(
      [
        [-0.333, 0.054, 0.054],
        [-0.254, 0.059, 0.058],
        [-0.086, 0.085, 0.083],
        [-0.034, 0.089, 0.078],
      ],
      14,
      0.77,
    ),
  )
  for (let i = 0; i < 4; i++) {
    const h = -0.31 + i * 0.066,
      w = 0.059 + 0.009 * i
    r.add(
      elbow,
      i % 2 ? f.iron : f.steel,
      loft(
        [
          [h, w, w],
          [h + 0.052, w + 0.009, w + 0.007],
          [h + 0.061, w + 0.005, w + 0.003],
        ],
        12,
        0.74,
      ),
    )
    r.add(
      elbow,
      i % 2 ? f.brass : f.silver,
      loft(
        [
          [h, w + 0.002, w + 0.002],
          [h + 0.007, w + 0.003, w + 0.003],
        ],
        12,
        0.74,
      ),
    )
  }
  r.orb(wrist, f.black, [0, -0.047, 0], [0.066, 0.091, 0.047])
  r.orb(wrist, f.steel, [0, -0.051, 0.02], [0.064, 0.065, 0.039])
  r.orb(wrist, f.jade, [0, -0.046, 0.056], [0.022, 0.029, 0.008])
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.028
    r.orb(wrist, f.steel, [x, -0.106, -0.006], [0.016, 0.048, 0.021])
    r.orb(wrist, f.iron, [x, -0.142, -0.016], [0.015, 0.031, 0.021])
  }
  r.orb(wrist, f.iron, [-s * 0.059, -0.074, 0.023], [0.024, 0.056, 0.027])
  return { shoulder, elbow, wrist }
}
