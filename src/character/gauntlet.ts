import * as T from 'three'
import { Rig, loft, metal as f } from './rig'

// The dorsal surface is +Z. Flexion rotates each phalanx away from the
// viewer. The thumb has a separate opposition pivot and two segments.
function digit(r: Rig, x: number, y: number, width: number, lengths: number[], thumb = false) {
  const knuckle = r.joint(r.root, x, y, thumb ? -0.008 : 0.003)
  const bones = [knuckle]
  let bone = knuckle
  lengths.forEach((length, j) => {
    if (j) {
      bone = r.joint(bone, 0, lengths[j - 1], 0)
      bones.push(bone)
    }
    const w = width * (1 - j * 0.085),
      h = length,
      tip = j === lengths.length - 1
    r.orb(bone, f.seam, [0, 0, 0], [w, w * 0.93, w])
    r.add(
      bone,
      f.iron,
      loft(
        [
          [-0.001, w * 0.82, w * 0.85],
          [h * 0.34, w * 0.96, w * 0.99],
          [h * 0.76, w * 0.91, w * 0.87],
          [h, w * 0.74, w * 0.7],
          [h + (tip ? 0.004 : 0), 0.0001, 0.0001],
        ],
        12,
        0.7,
      ),
    )
    r.add(
      bone,
      f.steel,
      loft(
        [
          [0, w * 0.86, w * 0.46, w * 0.48],
          [h * 0.23, w, w * 0.59, w * 0.45],
          [h * 0.75, w * 0.92, w * 0.55, w * 0.47],
          [h, w * 0.67, w * 0.38, w * 0.42],
        ],
        12,
        0.62,
      ),
    )
    r.orb(
      bone,
      j === 0 ? f.silver : f.iron,
      [0, 0.002, w * 0.51],
      [w * 1.04, w * 0.79, w * 0.61],
      10,
    )
    r.rod(
      bone,
      j === 0 ? f.brass : f.silver,
      [-w * 0.72, h * 0.31, w],
      [w * 0.72, h * 0.31, w],
      0.00085,
    )
    r.rod(bone, f.silver, [0, h * 0.36, w * 1.06], [0, h * 0.85, w], 0.00075)
  })
  return bones
}
export function gauntlet() {
  const r = new Rig(),
    b = r.root
  r.add(
    b,
    f.seam,
    loft(
      [
        [-0.31, 0.073, 0.071],
        [-0.04, 0.038, 0.031],
        [0.037, 0.047, 0.027],
        [0.087, 0.046, 0.019],
        [0.094, 0.002, 0.002],
      ],
      16,
      0.72,
    ),
  )
  r.add(
    b,
    f.iron,
    loft(
      [
        [-0.32, 0.076, 0.072],
        [-0.21, 0.079, 0.067],
        [-0.15, 0.068, 0.061],
        [-0.055, 0.047, 0.04],
        [-0.025, 0.041, 0.036],
      ],
      16,
      0.8,
    ),
  )
  for (let i = 0; i < 4; i++) {
    const h = -0.042 - i * 0.045,
      w = 0.049 + i * 0.009
    r.add(
      b,
      i % 2 ? f.iron : f.steel,
      loft(
        [
          [h - 0.06, w + 0.009, w],
          [h - 0.016, w, w * 0.86],
          [h, w + 0.003, w * 0.91],
          [h + 0.004, w - 0.004, w * 0.77],
        ],
        16,
        0.79,
      ),
    )
    r.add(
      b,
      i % 2 ? f.silver : f.brass,
      loft(
        [
          [h - 0.007, w + 0.003, w * 0.92],
          [h - 0.003, w + 0.004, w * 0.93],
        ],
        16,
        0.79,
      ),
    )
  }
  for (let j = 0; j < 3; j++) {
    const h = -0.033 + j * 0.012
    r.add(
      b,
      j === 1 ? f.brass : f.black,
      loft(
        [
          [h - 0.008, 0.045, 0.041],
          [h, 0.046, 0.042],
          [h + 0.003, 0.043, 0.038],
        ],
        16,
        0.76,
      ),
    )
  }
  // Overlapping metacarpal lames, central ridge and enamel setting.
  r.add(
    b,
    f.leather,
    loft(
      [
        [-0.006, 0.037, 0.032],
        [0.043, 0.053, 0.028],
        [0.08, 0.052, 0.021],
        [0.097, 0.037, 0.013],
      ],
      16,
      0.7,
    ),
  )
  for (let i = 0; i < 3; i++) {
    const h = 0.003 + i * 0.025,
      w = 0.035 + 0.0048 * i,
      z = 0.033 - i * 0.0035
    r.plate(
      b,
      f.iron,
      [
        [-w, h],
        [0, h - 0.009],
        [w, h],
        [w + 0.004, h + 0.022],
        [0.001, h + 0.033],
        [-w - 0.004, h + 0.023],
      ],
      z,
      0.009,
      0.002,
    )
    for (const s of [-1, 1]) {
      r.rod(b, f.silver, [0, h + 0.031, z + 0.006], [s * w, h + 0.022, z + 0.006], 0.00145)
      r.rod(
        b,
        f.brass,
        [s * (w - 0.003), h + 0.006, z + 0.006],
        [s * (w + 0.001), h + 0.022, z + 0.006],
        0.00115,
      )
    }
  }
  for (const [i, mat] of [f.black, f.gold, f.iron, f.jade].entries()) {
    const a = 0.022 - 0.0033 * i
    r.plate(
      b,
      mat,
      [
        [0, 0.04 - a * 1.44],
        [a, 0.04],
        [0, 0.04 + a * 1.44],
        [-a, 0.04],
      ],
      0.041 + i * 0.0027,
      0.002,
      0.0006,
    )
  }
  r.add(b, f.gem, new T.OctahedronGeometry(0.006).scale(0.77, 1.6, 0.52), 0, 0.04, 0.052)
  for (const s of [-1, 1])
    for (const h of [0.021, 0.058])
      r.orb(b, f.gold, [s * 0.029, h, 0.039 - (h - 0.02) * 0.15], [0.0024, 0.0024, 0.0024], 8)
  const fingers = [
    digit(r, -0.036, 0.088, 0.0125, [0.043, 0.027, 0.021]),
    digit(r, -0.011, 0.092, 0.0124, [0.046, 0.03, 0.022]),
    digit(r, 0.013, 0.089, 0.0116, [0.042, 0.027, 0.021]),
    digit(r, 0.035, 0.081, 0.0105, [0.033, 0.021, 0.018]),
  ]
  const thumb = digit(r, -0.042, 0.029, 0.016, [0.045, 0.032], true)
  const mesh = r.mesh()
  function pose(open: number, pinch: number) {
    for (let i = 0; i < 4; i++) {
      const [a, b, c] = fingers[i]
      const bend = (1 - open) * (0.54 + 0.16 * i) + 0.09 + pinch * (i === 0 ? 0.24 : 0.77)
      a.rotation.set(-bend, 0, (1.42 - i) * (0.082 + 0.153 * open), 'ZXY')
      b.rotation.x = -bend * 1.31
      c.rotation.x = -bend * 0.74
    }
    thumb[0].rotation.set(-0.83 + 0.59 * open, -0.65, 0.59 + 0.45 * open, 'ZXY')
    thumb[1].rotation.x = -0.55 + 0.36 * open
  }
  return { mesh, pose }
}
