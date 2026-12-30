import * as T from 'three'
import { Kit, polygon } from '../render/kit'
import { arcs, burst, plume } from '../render/plume'
import type { Palette } from '../render/materials'
import { story } from '../game/save'
import { brazier } from './lancet'
import { copies, gear, lanterns, type Motion } from './furnish'
import {
  armoury,
  east,
  entrance,
  lab,
  library,
  link,
  lower,
  suite,
  trusses,
  type Space,
} from './layout'
import { halo, orb } from './masonry'
import { upper } from './galleryRoom'
import { sides } from './room'

const ease = (from: number, to: number, dt: number, rate: number) =>
  from + (to - from) * (1 - Math.exp(-rate * dt))
// Build a moving part around its own pivot.
function part(parent: T.Object3D, x: number, y: number, z: number, build: (k: Kit) => void) {
  const k = new Kit()
  build(k)
  const g = k.finish()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

// Hands measured clockwise from twelve, in radians.
export function hands(hour: number) {
  const turn = Math.PI * 2
  return {
    hour: ((hour % 12) / 12) * turn,
    minute: (hour % 1) * turn,
    second: ((hour * 60) % 1) * turn,
  }
}

// A wall clock facing local +Z. It keeps the visitor's own local time.
function timepiece(m: Palette, r: number, drop: number, train: boolean) {
  const group = new T.Group()
  const face = new Kit()
  const disc = (mat: T.Material, radius: number, d: number, z: number) =>
    face.place(new T.CylinderGeometry(radius, radius, d, 60).rotateX(Math.PI / 2), mat, 0, 0, z)
  disc(m.umber, r, r * 0.07, 0)
  disc(m.midnight, r * 0.66, r * 0.05, r * 0.03)
  const torus = (radius: number, w: number, mat: T.Material, z: number) =>
    face.place(new T.TorusGeometry(radius, w, 6, 72), mat, 0, 0, z)
  torus(r, r * 0.045, m.gold, r * 0.03)
  torus(r * 0.93, r * 0.012, m.bright, r * 0.05)
  torus(r * 0.68, r * 0.02, m.gold, r * 0.06)
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30,
      major = i % 5 === 0
    const from = r * (major ? 0.72 : 0.86),
      to = r * 0.905
    face.line(
      major ? m.bright : m.bronze,
      [Math.sin(a) * from, Math.cos(a) * from, r * 0.05],
      [Math.sin(a) * to, Math.cos(a) * to, r * 0.05],
      r * (major ? 0.034 : 0.01),
      r * 0.016,
    )
  }
  group.add(face.finish())
  // A slower inner dial carries the sun and moon round once a day.
  const day = part(group, 0, 0, r * 0.075, (k) => {
    orb(k, m.amber, 0, r * 0.45, 0, r * 0.1, r * 0.1)
    orb(k, m.linen, 0, -r * 0.45, 0, r * 0.075, r * 0.075)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      if (i % 6) orb(k, m.gold, Math.sin(a) * r * 0.45, Math.cos(a) * r * 0.45, 0, r * 0.018)
    }
    k.place(new T.TorusGeometry(r * 0.28, r * 0.01, 5, 48), m.gold, 0, 0, 0)
  })
  const hand = (length: number, w: number, z: number, mat: T.Material) =>
    part(group, 0, 0, z, (k) =>
      k.place(
        polygon(
          [
            [-w, -length * 0.16],
            [-w * 1.7, length * 0.5],
            [0, length],
            [w * 1.7, length * 0.5],
            [w, -length * 0.16],
          ],
          r * 0.016,
          0,
        ),
        mat,
        0,
        0,
        0,
      ),
    )
  const hourHand = hand(r * 0.52, r * 0.024, r * 0.12, m.gold)
  const minuteHand = hand(r * 0.82, r * 0.018, r * 0.15, m.bright)
  const secondHand = hand(r * 0.88, r * 0.006, r * 0.18, m.ember)
  part(group, 0, 0, r * 0.18, (k) => orb(k, m.gold, 0, 0, 0, r * 0.055))
  const bob = part(group, 0, 0, train ? 0.04 : -r * 0.02, (k) => {
    k.cyl(m.bronze, 0, -drop / 2, 0, r * 0.012, drop, r * 0.012, 6)
    k.place(
      new T.CylinderGeometry(r * 0.17, r * 0.17, r * 0.06, 28).rotateX(Math.PI / 2),
      m.gold,
      0,
      -drop,
      0,
    )
    k.place(new T.TorusGeometry(r * 0.17, r * 0.02, 6, 32), m.bright, 0, -drop, 0)
  })
  // A meshed train beside the dial. Each wheel's speed follows its teeth.
  const wheels: { g: T.Group; ratio: number; phase: number }[] = []
  if (train) {
    // Radius, teeth and the bearing from the wheel before.
    const layout: [number, number, number][] = [
      [0.76, 30, 0],
      [0.42, 16, -0.55],
      [0.94, 38, -0.2],
      [0.5, 20, 0.35],
      [0.5, 20, 0.75],
    ]
    let x = -1.9,
      y = -2.75,
      ratio = 1
    layout.forEach(([radius, teeth, bearing], i) => {
      if (i) {
        const [before, count] = layout[i - 1]
        x += Math.cos(bearing) * (before + radius)
        y += Math.sin(bearing) * (before + radius)
        ratio *= -count / teeth
      }
      const g = part(group, x, y, -0.14 + (i % 2) * 0.012, (k) => {
        k.place(gear(k, radius, teeth, 0.09, radius > 0.6 ? 6 : 4), i % 2 ? m.bronze : m.gold, 0, 0, 0)
        orb(k, m.steel, 0, 0, 0.05, 0.085)
      })
      wheels.push({ g, ratio, phase: i * 0.21 })
    })
  }
  let ticked = -1
  return {
    group,
    // Returns true once per swing, for the sound of the escapement.
    update(t: number, now: number) {
      const at = hands(now)
      hourHand.rotation.z = -at.hour
      minuteHand.rotation.z = -at.minute
      // The seconds hand steps and settles, like a real escapement.
      const s = (now * 3600) % 60,
        whole = Math.floor(s),
        f = Math.min(1, (s - whole) * 7)
      secondHand.rotation.z = -((whole - 1 + f + 0.16 * Math.sin(f * Math.PI)) / 60) * Math.PI * 2
      day.rotation.z = -((now % 24) / 24) * Math.PI * 2 + Math.PI
      const beat = train ? Math.PI / 2 : Math.PI
      bob.rotation.z = (train ? 0.12 : 0.17) * Math.sin(t * beat)
      for (const w of wheels) w.g.rotation.z = w.phase + t * 0.16 * w.ratio
      const n = Math.floor((t * beat) / Math.PI)
      const swung = n !== ticked
      ticked = n
      return swung
    },
  }
}

// Dial and gear train share this footprint for visibility checks.
export const greatClock = { x: 37.16, z: 62, radius: 3 }
function gateHall(m: Palette, g: T.Group): Motion {
  const clock = timepiece(m, 2.5, 5.1, true)
  clock.group.position.set(greatClock.x, lower + 7.6, greatClock.z)
  clock.group.rotation.y = -Math.PI / 2
  g.add(clock.group)
  return ({ t, hour, x, z, emit }) => {
    if (clock.update(t, hour)) emit('tick', 1 / (1 + 0.05 * ((x - 37) ** 2 + (z - 62) ** 2)))
  }
}

function libraryLife(m: Palette, g: T.Group): Motion {
  const clock = timepiece(m, 0.62, 1.42, false)
  clock.group.position.set(56.02, upper + 3.28, 38.5)
  clock.group.rotation.y = -Math.PI / 2
  g.add(clock.group)

  const globe = new T.Group()
  globe.position.set(46.7, upper + 1.42, 32.3)
  globe.rotation.z = 0.41
  g.add(globe)
  const sphere = part(globe, 0, 0, 0, (k) => {
    k.place(new T.SphereGeometry(0.68, 40, 26), m.midnight, 0, 0, 0)
    for (const turn of [0, Math.PI / 3, (2 * Math.PI) / 3])
      k.place(new T.TorusGeometry(0.684, 0.007, 5, 60), m.gold, 0, 0, 0, turn)
    k.place(new T.TorusGeometry(0.686, 0.013, 5, 60).rotateX(Math.PI / 2), m.bright, 0, 0, 0)
    // Invented constellations: short chains of stars over the surface.
    for (let c = 0; c < 9; c++) {
      let prev: number[] | null = null
      for (let i = 0; i < 4 + (c % 3); i++) {
        const a = c * 2.4 + i * 0.24 + 0.1 * Math.sin(i * 5 + c),
          b = 0.85 * Math.sin(c * 1.7) + 0.17 * Math.cos(i * 2.6 + c)
        const p = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)].map((v) => v * 0.69)
        orb(k, m.lamp, p[0], p[1], p[2], i % 3 ? 0.013 : 0.021)
        if (prev) k.line(m.gold, prev, p, 0.004)
        prev = p
      }
    }
  })

  // The ladder runs along a rail on the east stacks.
  const ladder = part(g, 0, upper, 43.4, (k) => {
    for (const s of sides) k.line(m.walnut, [54.98, 0, s * 0.27], [55.5, 6.24, s * 0.27], 0.075, 0.055)
    for (let i = 1; i < 17; i++) {
      const f = i / 17
      k.line(m.oak, [54.98 + 0.52 * f, 6.24 * f, -0.27], [54.98 + 0.52 * f, 6.24 * f, 0.27], 0.04)
    }
    for (const s of sides) {
      k.place(new T.TorusGeometry(0.07, 0.02, 6, 16), m.gold, 55.0, 0.07, s * 0.27, Math.PI / 2)
      orb(k, m.gold, 55.51, 6.2, s * 0.27, 0.055)
    }
  })

  // Loose volumes circle the room and draw in when the atlas is open.
  const count = 9
  const board = copies(
    part(new T.Group(), 0, 0, 0, (k) => {
      k.box(m.wine, 0.17, 0, 0, 0.34, 0.018, 0.46)
      k.box(m.linen, 0.16, 0.022, 0, 0.3, 0.028, 0.42)
      k.box(m.gold, 0.31, -0.001, 0, 0.022, 0.021, 0.465)
    }),
    count * 2,
  )
  g.add(board.group)
  const body = new T.Object3D(),
    half = new T.Object3D()
  body.add(half)
  body.rotation.order = 'YXZ'
  let gathered = 0
  let orbit = 0

  // The owl stands on the desk and watches whoever is in the room.
  const owl = new T.Group()
  owl.position.set(51.02, upper + 1.105, 37.12)
  g.add(owl)
  const plumage = part(owl, 0, 0, 0, (k) => {
    k.cyl(m.walnut, 0, 0.025, 0, 0.15, 0.05, 0.13, 20)
    k.place(new T.SphereGeometry(1, 20, 14), m.bronze, 0, 0.235, 0, 0, 0.115, 0.17, 0.1)
    for (let row = 0; row < 4; row++)
      for (let i = -2; i <= 2; i++) {
        const a = (i + (row % 2) / 2) * 0.36
        k.box(m.gold, Math.sin(a) * 0.112, 0.31 - row * 0.05, Math.cos(a) * 0.1, 0.032, 0.04, 0.008, a)
      }
    for (const s of sides) k.box(m.gold, s * 0.045, 0.06, 0.05, 0.04, 0.03, 0.07)
    k.box(m.bronze, 0, 0.1, -0.12, 0.09, 0.12, 0.02)
  })
  const wings = sides.map((s) =>
    part(owl, s * 0.1, 0.33, 0, (k) => {
      for (let i = 0; i < 4; i++)
        k.box(i % 2 ? m.gold : m.bronze, s * 0.016, -0.1 - i * 0.014, 0.05 - i * 0.034, 0.016, 0.2 + i * 0.02, 0.034)
    }),
  )
  const head = part(owl, 0, 0.42, 0, (k) => {
    k.place(new T.SphereGeometry(1, 20, 14), m.bronze, 0, 0.03, 0, 0, 0.098, 0.082, 0.088)
    for (const s of sides) {
      k.place(new T.TorusGeometry(0.036, 0.009, 6, 24), m.gold, s * 0.04, 0.036, 0.08)
      orb(k, m.amber, s * 0.04, 0.036, 0.074, 0.026)
      k.cyl(m.gold, s * 0.062, 0.115, 0, 0.026, 0.07, 0.002, 5)
    }
    k.cyl(m.bright, 0, 0.004, 0.093, 0.002, 0.045, 0.014, 4)
  })
  const lids = part(head, 0, 0.036, 0.083, (k) => {
    for (const s of sides) k.box(m.bronze, s * 0.04, 0, 0.016, 0.062, 0.058, 0.012)
  })
  plumage.name = 'owl'
  let gaze = 0,
    tip = 0,
    spread = 0

  return ({ t, dt, hour, x, y, z, emit, calm }) => {
    if (clock.update(t, hour)) emit('tick', 0.55 / (1 + 0.09 * ((x - 56) ** 2 + (z - 38.5) ** 2)))
    sphere.rotation.y = t * 0.11
    // Glide, rest at either end, then return.
    const f = T.MathUtils.smoothstep(Math.sin(t * 0.17) * 0.72 + 0.5, 0, 1)
    ladder.position.z = 41.2 + 4.4 * f

    gathered = ease(gathered, story.atlas ? 1 : 0, dt, 1.3)
    orbit += dt * (calm ? 0.05 : 0.11 + 0.3 * gathered)
    for (let i = 0; i < count; i++) {
      const a = orbit + (i * Math.PI * 2) / count
      const ring = T.MathUtils.lerp(3.5 + 0.55 * Math.sin(i * 2.4), 1.55, gathered)
      body.position.set(
        50.1 + Math.cos(a) * ring,
        upper + T.MathUtils.lerp(4.7, 3.7, gathered) + 0.42 * Math.sin(t * 0.53 + i * 1.9),
        T.MathUtils.lerp(41.4, 37.8, gathered) + Math.sin(a) * ring * 0.86,
      )
      body.rotation.set(0.16 * Math.sin(t * 0.7 + i), -a, 0.13 * Math.sin(t * 0.61 + i * 2))
      const flap = 0.34 + 0.38 * Math.sin(t * (1.9 + 0.13 * i) + i * 2.2)
      for (const [j, s] of sides.entries()) {
        half.rotation.set(0, s > 0 ? 0 : Math.PI, flap)
        body.updateMatrixWorld(true)
        board.set(i * 2 + j, half.matrixWorld)
      }
    }

    const dx = x - owl.position.x,
      dz = z - owl.position.z,
      far = Math.hypot(dx, dz)
    // Beyond its reach it looks ahead again instead of spinning past.
    const wanted = Math.atan2(dx, dz)
    gaze = ease(gaze, far < 11 && Math.abs(wanted) < 2.5 ? wanted : 0, dt, 5)
    tip = ease(tip, T.MathUtils.clamp(Math.atan2(owl.position.y + 0.45 - y, far), -0.6, 0.4), dt, 5)
    head.rotation.set(tip, gaze, 0.12 * Math.max(0, Math.sin(t * 0.43)) ** 6, 'YXZ')
    const blink = Math.max(0, 1 - Math.abs(((t + 0.6 * Math.sin(t * 0.31)) % 4.3) - 0.14) / 0.12)
    lids.scale.y = Math.max(0.001, blink)
    lids.visible = blink > 0
    const stir = Math.max(0, Math.sin(t * 0.29)) ** 40
    spread = ease(spread, Math.max(story.atlas ? 0.55 : 0, stir), dt, 6)
    wings.forEach((w, i) => (w.rotation.z = sides[i] * spread * (1.25 + 0.22 * Math.sin(t * 13) * stir)))
  }
}

function chamberLife(m: Palette, g: T.Group): Motion {
  const flame = brazier(m)
  const tongues = [-0.52, 0, 0.49].map((dz, i) => {
    const s = new T.Sprite(flame)
    s.position.set(56.02 - (i % 2) * 0.12, upper + 0.93 + (i % 2) * 0.09, 55.6 + dz)
    s.scale.set(i % 2 ? 1.15 : 0.86, i % 2 ? 1.16 : 0.84, 1)
    g.add(s)
    return s
  })
  const k = new Kit()
  const glow = halo(k, m, 55.5, upper + 0.86, 55.6, 5.2, 0xff7a2a, 0.62)
  g.add(k.finish())
  g.add(
    plume(m, [[56, upper + 0.7, 55.6]], {
      count: 34,
      spread: [0.2, 0.1, 1.3],
      rise: 1.6,
      speed: 0.42,
      sway: 0.16,
      size: 0.016,
      tint: 0xff9a3c,
    }),
  )
  return ({ t }) => {
    glow.material.opacity = 0.55 + 0.07 * Math.sin(t * 8.7) + 0.05 * Math.sin(t * 14.9)
    tongues.forEach((s, i) => (s.scale.y = (i % 2 ? 1.16 : 0.84) * (1 + 0.09 * Math.sin(t * 6.1 + i * 2))))
  }
}

export const hammer = { period: 2.6, lift: 0.5 }
// Raised by the cam over most of the cycle, then dropped onto the anvil.
export function hammerAngle(t: number) {
  const f = (((t / hammer.period) % 1) + 1) % 1
  if (f < 0.72) return hammer.lift * T.MathUtils.smoothstep(f, 0.12, 0.72)
  if (f < 0.8) return hammer.lift * (1 - ((f - 0.72) / 0.08) ** 2)
  return 0.045 * Math.sin((f - 0.8) * 60) * Math.exp(-(f - 0.8) * 42)
}
function forgeLife(m: Palette, g: T.Group): Motion {
  const floor = lower
  const beam = part(g, 4.02, floor + 1.16, 54.9, (k) => {
    k.box(m.walnut, 0.62, 0, 0, 1.9, 0.17, 0.19)
    for (const u of [-0.2, 0.35, 1.05]) k.box(m.iron, u, 0, 0, 0.09, 0.2, 0.22)
    // The face lands just clear of the work on the anvil.
    k.box(m.gunmetal, 1.46, 0.06, 0, 0.32, 0.3, 0.3, 0, 0.05)
    k.box(m.gunmetal, 1.46, -0.15, 0, 0.2, 0.12, 0.2)
    k.box(m.gold, 1.46, 0.06, 0, 0.335, 0.05, 0.315)
  })
  const cam = part(g, 4.02, floor + 0.62, 54.4, (k) => {
    k.place(gear(k, 0.48, 18, 0.1, 5), m.bronze, 0, 0, 0)
    k.place(new T.CylinderGeometry(0.06, 0.06, 0.8, 10).rotateX(Math.PI / 2), m.gunmetal, 0, 0, 0.3)
  })
  const wheel = part(g, 13.95, floor + 1.02, 55.12, (k) => {
    k.place(new T.CylinderGeometry(0.56, 0.56, 0.2, 40).rotateX(Math.PI / 2), m.limestone, 0, 0, 0)
    k.place(new T.CylinderGeometry(0.06, 0.06, 0.62, 10).rotateX(Math.PI / 2), m.gunmetal, 0, 0, 0)
    for (let i = 0; i < 4; i++)
      k.box(m.iron, 0, 0, 0.11, 0.9, 0.05, 0.014, 0)
  })
  const bellows = part(g, 2.66, floor + 0.86, 53.02, (k) => {
    k.place(
      polygon(
        [
          [-0.62, -0.03],
          [0.62, -0.17],
          [0.62, 0.17],
          [-0.62, 0.03],
        ],
        0.54,
      ),
      m.oak,
      0,
      0,
      0,
      Math.PI / 2,
    )
    for (let i = 0; i < 4; i++) k.box(m.bronze, 0, 0, 0.3 - i * 0.27, 0.6, 0.12 + i * 0.075, 0.03)
  })
  const flame = brazier(m)
  const fire = new T.Sprite(flame)
  fire.position.set(2.66, floor + 1.5, 54.75)
  g.add(fire)
  const k = new Kit()
  const glow = halo(k, m, 2.9, floor + 1.35, 54.75, 4.6, 0xff6a1e, 0.7)
  g.add(k.finish())
  g.add(
    plume(m, [[2.66, floor + 1.08, 54.75]], {
      count: 46,
      spread: [1, 0.1, 1.1],
      rise: 2.7,
      speed: 0.36,
      sway: 0.24,
      size: 0.018,
      tint: 0xff8a2e,
    }),
  )
  const sparks = burst(m, [5.48, floor + 0.99, 54.9], 64, 0xffc766)
  g.add(sparks.mesh)

  // Chains and tongs hang from a rail over the hearth.
  const chains = [0, 1, 2, 3].map((i) =>
    part(g, 3.86, floor + 3.7, 53.75 + i * 0.6, (c) => {
      const n = 10 + (i % 2) * 3
      for (let j = 0; j < n; j++)
        c.place(
          c.cached('link', () => new T.TorusGeometry(0.05, 0.014, 5, 12).scale(0.72, 1.25, 1)),
          m.gunmetal,
          0,
          -0.05 - j * 0.092,
          0,
          j % 2 ? Math.PI / 2 : 0,
        )
      c.line(m.iron, [0, -n * 0.092, 0], [0.09, -n * 0.092 - 0.34, 0], 0.03)
      c.line(m.iron, [0, -n * 0.092, 0], [-0.09, -n * 0.092 - 0.34, 0], 0.03)
    }),
  )
  let struck = 9,
    cycle = -1
  return ({ t, dt, x, z, emit, calm }) => {
    // At rest the hammer sits on the work.
    beam.rotation.z = calm ? 0 : hammerAngle(t)
    cam.rotation.z = calm ? 0 : -(t / hammer.period) * Math.PI * 2
    wheel.rotation.z = calm ? 0 : -t * 2.6
    const breath = 0.5 + 0.5 * Math.sin(t * 1.5)
    bellows.scale.y = 0.42 + 0.72 * breath
    fire.scale.set(1.5, 1.05 + 0.42 * (1 - breath), 1)
    glow.material.opacity = 0.56 + 0.2 * (1 - breath) + 0.04 * Math.sin(t * 13)
    const n = Math.floor(t / hammer.period - 0.8)
    if (n !== cycle) {
      // Ignore the first sample after a pause or a visit elsewhere.
      if (!calm && cycle >= 0 && n === cycle + 1) {
        struck = 0
        emit('strike', 1 / (1 + 0.06 * ((x - 5.5) ** 2 + (z - 54.9) ** 2)))
      }
      cycle = n
    } else struck += dt
    sparks.since.value = Math.min(9, struck)
    sparks.mesh.visible = struck < 0.8
    chains.forEach((c, i) => {
      c.rotation.x = 0.07 * Math.sin(t * 1.9 + i * 1.3) + 0.05 * Math.exp(-struck * 2) * Math.sin(struck * 17 + i)
      c.rotation.z = 0.05 * Math.sin(t * 1.6 + i * 2.1)
    })
  }
}

// Vessels along the bench: position, radius and height of the liquid.
export const vessels = [
  { z: 59.9, r: 0.24, h: 0.62 },
  { z: 60.75, r: 0.17, h: 1.02 },
  { z: 61.6, r: 0.31, h: 0.56 },
  { z: 62.55, r: 0.17, h: 1.2 },
  { z: 63.35, r: 0.23, h: 0.66 },
  { z: 64.15, r: 0.17, h: 0.9 },
]
export const benchTop = lower + 1.02
function laboratoryLife(m: Palette, g: T.Group): Motion {
  const heart = [8.6, lower + 3.12, 62]
  const rings = [0, 1, 2, 3, 4].map((i) =>
    part(g, heart[0], heart[1], heart[2], (k) => {
      const r = 1.33 - 0.15 * i
      k.place(new T.TorusGeometry(r, 0.055, 7, 52), i % 2 ? m.steel : m.gold, 0, 0, 0)
      for (const s of sides) orb(k, m.bright, s * r, 0, 0, 0.092)
    }),
  )
  const seed = part(g, heart[0], heart[1], heart[2], (k) =>
    k.place(new T.IcosahedronGeometry(0.46, 1), m.hull, 0, 0, 0),
  )
  const k = new Kit()
  const idle = halo(k, m, heart[0], heart[1], heart[2], 4.2, 0x3bd8ff, 0.24)
  g.add(k.finish())
  const bolts = arcs(
    m,
    sides.flatMap((s) =>
      [57.1, 66.9].map((v): [number[], number[]] => [
        heart,
        [8.6 + s * 3.92, lower + 5.72, v + (62 - v) * 0.157],
      ]),
    ),
  )
  g.add(bolts)
  g.add(
    plume(
      m,
      vessels.map((v) => [2.45, benchTop + 0.1, v.z]),
      { count: 108, spread: [0.2, 0.04, 0.2], rise: 0.62, speed: 0.5, sway: 0.03, size: 0.017, tint: 0xd8fff6 },
    ),
  )
  const needles: T.Group[] = []
  for (const s of sides)
    for (let i = -1; i <= 1; i++)
      needles.push(
        part(g, 14.55, lower + 1.52, 62 + s * 3.98 + i * 0.43, (n) => {
          n.box(m.ember, 0, 0.062, 0, 0.014, 0.13, 0.012)
          orb(n, m.steel, 0, 0, 0, 0.022)
        }),
      )
  for (const n of needles) n.rotation.order = 'YXZ'
  const spinner = part(g, 2.36, benchTop + 0.16, 58.98, (n) => {
    n.cyl(m.steel, 0, 0, 0, 0.05, 0.22, 0.05, 10)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      n.line(m.steel, [0, 0.08, 0], [Math.sin(a) * 0.22, 0.03, Math.cos(a) * 0.22], 0.022)
      n.cyl(i % 2 ? m.violet : m.cyan, Math.sin(a) * 0.24, 0.01, Math.cos(a) * 0.24, 0.028, 0.14, 0.028, 8)
    }
  })
  let power = story.core ? 1 : 0,
    spin = 0
  return ({ t, dt, calm }) => {
    power = ease(power, story.core ? 1 : 0, dt, story.core ? 0.9 : 2.2)
    if (power < 0.002) power = 0
    m.charge.value = power
    spin += dt * (0.14 + (calm ? 0.1 : 1.55) * power)
    rings.forEach((r, i) => r.rotation.set(spin * (0.7 + i * 0.13) + i * 0.86, i * 0.67 + spin * (i % 2 ? -0.5 : 0.42), 0))
    seed.rotation.set(spin * 0.6, spin, 0)
    seed.scale.setScalar(1 + 0.07 * Math.sin(t * 1.4) * (1 - power))
    idle.material.opacity = 0.2 + 0.05 * Math.sin(t * 1.4) + 0.1 * power
    bolts.visible = !calm && power > 0.01
    spinner.rotation.y = t * (calm ? 0.4 : 5.5)
    needles.forEach((n, i) => {
      const load = 0.2 + 0.62 * power + 0.07 * Math.sin(t * (1.1 + i * 0.23) + i) + 0.05 * power * Math.sin(t * 31 + i * 4)
      n.rotation.set(0, -Math.PI / 2, 1.15 - 2.3 * load)
    })
  }
}

export function mechanisms(space: Space, m: Palette, g: T.Group): Motion | undefined {
  if (space === entrance) return gateHall(m, g)
  if (space === library) return libraryLife(m, g)
  if (space === suite) return chamberLife(m, g)
  if (space === armoury) return forgeLife(m, g)
  if (space === lab) return laboratoryLife(m, g)
  if (space === east) return lanterns(m, trusses.map((z) => [40.6, upper + 7.6, z]), 2.75, g)
  if (space === link)
    return lanterns(m, [7.6, 10.6, 13.6].map((x) => [x, upper + 5.4, 34.95]), 1.35, g)
}
