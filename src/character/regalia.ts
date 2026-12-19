import * as T from 'three'
import { grid, loft, metal as f, Rig } from './rig'

const sides = [-1, 1]

function mask(r: Rig, b: T.Bone) {
  r.orb(b, f.seam, [0, -0.004, 0.017], [0.118, 0.164, 0.122], 22)
  // Fold the outer edges of every faceplate around the cheekbones.
  function plate(material: typeof f.pewter, profile: number[][], z: number) {
    const shape = new T.Shape(profile.map(([x, y]) => new T.Vector2(x, y)))
    const g = new T.ExtrudeGeometry(shape, {
      depth: 0.003,
      bevelSize: 0.0016,
      bevelThickness: 0.002,
      bevelSegments: 1,
    })
    const p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i)
      p.setZ(i, p.getZ(i) + z - 4.3 * x * x - 0.45 * y * y)
    }
    g.computeVertexNormals()
    r.add(b, material, g)
  }
  plate(
    f.iron,
    [
      [-0.1, 0.054],
      [-0.09, 0.098],
      [0, 0.131],
      [0.09, 0.098],
      [0.1, 0.054],
      [0, 0.029],
    ],
    0.134,
  )
  plate(
    f.black,
    [
      [-0.09, 0.053],
      [-0.087, -0.07],
      [-0.038, -0.129],
      [0.038, -0.129],
      [0.087, -0.07],
      [0.09, 0.053],
    ],
    0.138,
  )
  for (const s of sides) {
    const panel = (mat: typeof f.iron, p: number[][], z: number) =>
      plate(
        mat,
        p.map(([x, y]) => [x * s, y]),
        z,
      )
    panel(
      f.seam,
      [
        [0.009, 0.042],
        [0.084, 0.065],
        [0.086, 0.009],
        [0.026, -0.004],
      ],
      0.145,
    )
    panel(
      f.pewter,
      [
        [0.006, 0.069],
        [0.076, 0.088],
        [0.094, 0.051],
        [0.06, 0.045],
        [0.014, 0.028],
      ],
      0.151,
    )
    panel(
      f.steel,
      [
        [0.018, 0.008],
        [0.079, 0.026],
        [0.092, 0.006],
        [0.066, -0.023],
        [0.041, -0.017],
      ],
      0.15,
    )
    panel(
      f.iron,
      [
        [0.045, -0.022],
        [0.091, 0.001],
        [0.082, -0.066],
        [0.055, -0.101],
      ],
      0.145,
    )
    panel(
      f.pewter,
      [
        [0.018, 0.002],
        [0.049, -0.025],
        [0.055, -0.094],
        [0.036, -0.059],
        [0, -0.054],
        [0, -0.03],
      ],
      0.153,
    )
    panel(
      f.iron,
      [
        [0.002, 0.056],
        [0.019, 0.019],
        [0.024, -0.024],
        [0, -0.036],
      ],
      0.163,
    )
    panel(
      f.pewter,
      [
        [0, -0.072],
        [0.033, -0.074],
        [0.047, -0.11],
        [0.024, -0.127],
        [0, -0.126],
      ],
      0.151,
    )
    r.rod(b, f.brass, [s * 0.035, 0.021, 0.147], [s * 0.051, 0.026, 0.142], 0.0019)
    for (const h of [0.056, -0.025, -0.06])
      r.orb(b, f.steel, [s * 0.077, h, 0.123], [0.003, 0.003, 0.003], 7)
  }
  plate(
    f.seam,
    [
      [-0.037, -0.061],
      [0, -0.057],
      [0.037, -0.061],
      [0.041, -0.074],
      [0, -0.069],
      [-0.041, -0.074],
    ],
    0.156,
  )
  for (let i = -3; i <= 3; i++)
    r.rod(b, f.iron, [i * 0.009, -0.07, 0.161], [i * 0.009, -0.059, 0.161], 0.001)
  r.add(
    b,
    f.steel,
    grid(2, 2, (u, v) => [
      (u - 0.5) * (0.038 - 0.027 * v),
      -0.028 + 0.094 * v,
      0.169 + 0.026 * (1 - Math.abs(2 * u - 1)) * (1 - v),
    ]),
  )
}

function hood(r: Rig, b: T.Bone) {
  const sections = [
    [0.113, 0.156, 0.126],
    [0.117, 0.165, 0.171],
    [0.123, 0.173, 0.187],
    [0.131, 0.182, 0.186],
    [0.15, 0.202, 0.14],
    [0.168, 0.222, 0.028],
    [0.158, 0.21, -0.09],
    [0.117, 0.156, -0.154],
    [0.004, 0.003, -0.168],
  ]
  const surface = (first: number, last: number) =>
    grid(56, last - first, (u, v) => {
      const i = first + Math.round((last - first) * v)
      const [w, h, z] = sections[i]
      const a = 2 * Math.PI * u,
        down = Math.max(0, -Math.cos(a))
      const fold = (0.005 + down * 0.009) * Math.sin(10 * a + i * 0.32)
      const edge = Math.max(0, 1 - i / 5)
      const drape = Math.max(0, 1.25 - Math.cos(a))
      return [
        (w + fold) * Math.sin(a) * (1 + down * 0.93 + drape * 0.18),
        h * Math.cos(a) - 0.059 * Math.abs(Math.sin(a)) - 0.021,
        z + fold + 0.026 * Math.cos(a) - 0.051 * down + edge * 0.018,
      ]
    })
  r.add(b, f.seam, surface(0, 2))
  r.add(b, f.fold, surface(2, 3))
  r.add(b, f.wool, surface(3, 8))
}

export function regalia(r: Rig, torso: T.Bone) {
  const head = r.joint(torso, 0, 0.749, 0.012)
  mask(r, head)
  hood(r, head)
  r.add(
    torso,
    f.black,
    loft(
      [
        [-0.058, 0.153, 0.12],
        [0.118, 0.162, 0.113],
        [0.33, 0.222, 0.144],
        [0.437, 0.245, 0.159],
        [0.548, 0.237, 0.125],
        [0.609, 0.101, 0.081],
      ],
      28,
      0.8,
    ),
  )
  // Individual repoussé panels follow the chest curvature.
  for (let i = 0; i < 5; i++) {
    const y = 0.157 + i * 0.067,
      w = 0.145 + i * 0.012
    for (let j = -3; j <= 3; j++) {
      const a = j * 0.244,
        z = 0.132 + i * 0.009
      const tile = grid(4, 4, (u, v) => {
        const angle = a + (u - 0.5) * 0.231,
          raised = 0.008 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)
        return [Math.sin(angle) * w * 1.24, y + (v - 0.5) * 0.058, (z + raised) * Math.cos(angle)]
      })
      r.add(torso, f.woven, tile)
      const x = Math.sin(a) * w * 1.24
      r.orb(torso, f.brass, [x, y - 0.013, z * Math.cos(a) + 0.009], [0.003, 0.003, 0.002], 6)
    }
  }
  r.add(
    torso,
    f.leather,
    loft(
      [
        [0.019, 0.169, 0.127],
        [0.042, 0.177, 0.141],
        [0.112, 0.171, 0.138],
        [0.124, 0.164, 0.134],
      ],
      24,
      0.76,
    ),
  )
  for (const h of [0.035, 0.07, 0.107])
    r.add(
      torso,
      f.iron,
      loft(
        [
          [h, 0.178, 0.143],
          [h + 0.008, 0.179, 0.145],
        ],
        24,
        0.72,
      ),
    )
  r.plate(
    torso,
    f.brass,
    [
      [-0.086, 0.037],
      [-0.069, 0.013],
      [0.069, 0.013],
      [0.086, 0.037],
      [0.086, 0.111],
      [0.06, 0.131],
      [-0.06, 0.131],
      [-0.086, 0.111],
    ],
    0.146,
    0.012,
    0.003,
  )
  r.plate(
    torso,
    f.seam,
    [
      [-0.066, 0.033],
      [0.066, 0.033],
      [0.066, 0.111],
      [-0.066, 0.111],
    ],
    0.154,
  )
  for (const h of [0.055, 0.087]) r.rod(torso, f.gold, [-0.054, h, 0.16], [0.054, h, 0.16], 0.004)
  // Overlapping cowl folds and chain.
  for (let j = 0; j < 3; j++) {
    const y = 0.523 + j * 0.03
    r.add(
      torso,
      j === 0 ? f.fold : f.wool,
      grid(52, 7, (u, v) => {
        const a = u * 2 * Math.PI,
          rad = 1 - 0.41 * v + 0.08 * Math.sin(v * Math.PI) - j * 0.041
        return [
          Math.sin(a) * 0.384 * rad,
          y + 0.076 * v - 0.045 * Math.cos(a) + 0.019 * Math.sin(a * 3 + j),
          0.206 * rad * Math.cos(a),
        ]
      }),
    )
  }
  for (const s of sides) {
    const x = s * 0.21
    r.disc(torso, f.iron, x, 0.466, 0.139, 0.072, 0.048)
    r.disc(torso, f.brass, x, 0.466, 0.168, 0.068, 0.018)
    r.disc(torso, f.gold, x, 0.466, 0.18, 0.06, 0.007)
    r.disc(torso, f.iron, x, 0.466, 0.185, 0.054, 0.004)
    // Concentric raised shoulders around the inset radial design.
    r.disc(torso, f.brass, x, 0.466, 0.188, 0.047, 0.004)
    r.disc(torso, f.pewter, x, 0.466, 0.191, 0.033, 0.003)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      r.rod(
        torso,
        f.brass,
        [x, 0.466, 0.191],
        [x + 0.05 * Math.sin(a), 0.466 + 0.05 * Math.cos(a), 0.19],
        i % 3 ? 0.0028 : 0.005,
      )
    }
    r.disc(torso, f.gold, x, 0.466, 0.196, 0.018, 0.008)
    r.disc(torso, f.jade, x, 0.466, 0.202, 0.011, 0.008)
  }
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.018
    r.add(
      torso,
      i % 2 ? f.gold : f.brass,
      new T.TorusGeometry(0.009, 0.0026, 5, 10).scale(1.39, 0.78, 1).rotateX(i % 2 ? 0.95 : -0.48),
      x,
      0.413 + 1.93 * x * x,
      0.204 - 0.84 * x * x,
    )
  }
  return head
}

export function mantle(r: Rig) {
  const bone = r.joint(r.root)
  const cloth = (bottom: number, height: number) =>
    grid(64, 18, (u, v) => {
      const a = (u - 0.5) * 2
      const t = bottom + v * height
      const folds = Math.cos(a * 26 + 0.6 * t) * (0.038 - 0.023 * t) + Math.cos(a * 13) * 0.021
      const hem = 0.036 + 0.024 * Math.cos(7 * a)
      return [
        a * (0.647 - 0.324 * t) + folds * a,
        hem + t * (1.59 - hem),
        -0.436 + 0.309 * t + folds + 0.154 * a * a,
      ]
    })
  r.add(bone, f.wool, cloth(0.016, 0.984))
  r.add(bone, f.trim, cloth(0, 0.016))
  return bone
}
