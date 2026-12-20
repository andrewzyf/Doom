import * as T from 'three'
import type { Palette } from './materials'
import { canvas, random } from './glass'
import { lamps, sides, top, dais, type Room } from '../world/room'

export function illuminate(scene: T.Scene, room: Room, m: Palette) {
  const { sky, ground, fog } = room.lighting
  scene.background = new T.Color(0x0b1a19)
  const hazeColor = new T.FogExp2(0x25433a, fog)
  scene.fog = hazeColor
  const hemisphere = new T.HemisphereLight(sky, ground, 0.86)
  const skyColor = hemisphere.color.clone(),
    groundColor = hemisphere.groundColor.clone()
  const target = new T.Color()
  const sun = new T.DirectionalLight(0xffe1a3, 3.5)
  sun.position.set(6.4, 11, -9.6)
  sun.target.position.set(0, 0, -2)
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 14,
    bottom: -10,
    near: 0.2,
    far: 39,
  })
  sun.shadow.normalBias = 0.028
  sun.shadow.bias = -0.0003
  const key = new T.PointLight(0xffd482, 25, 10, 1.8)
  key.position.set(-1.6, 4.7, -7.35)
  const glow = new T.PointLight(0x65de94, 0, 10)
  glow.position.set(0, 1.35, 0)
  const rim = new T.DirectionalLight(0x9fcfc4, 0.59)
  rim.position.set(-6, 5, 4)
  scene.add(hemisphere, sun, sun.target, key, rim, glow)
  // A small light probe supplies broad reflections on metal and marble.
  const env = canvas(512, 256, (c) => {
    c.fillStyle = '#424f48'
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 10; i++) {
      c.fillStyle = i % 3 ? '#b0d2bb' : '#fff0bc'
      c.fillRect(i * 51, 35, i % 3 ? 8 : 22, 94)
    }
    c.fillStyle = '#a58355'
    c.fillRect(0, 173, 512, 18)
  })
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  scene.environmentIntensity = 0.49
  const effects = new T.Group()
  scene.add(effects)
  const haze = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    tint: number,
    opacity: number,
  ) => {
    const a = new T.Sprite(
      new T.SpriteMaterial({
        map: m.glow,
        color: tint,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      }),
    )
    a.scale.set(w, h, 1)
    a.position.set(x, y, z)
    a.renderOrder = 4
    effects.add(a)
    return a
  }
  for (const s of sides) {
    for (const [z, x] of lamps) {
      const y = z > 10 ? 1.26 : 2.16
      haze(s * x, y, z, 4.4, 4.4, 0xff8623, 0.59)
      haze(s * x, y, z, 1.55, 1.14, 0xffb139, 0.77)
    }
    haze(s * 2.16, 6.5, -10.94, 8, 15, 0xffe58e, 0.29)
    haze(s * 3.21, 2.89, -9.93, 7, 9, 0x6affb9, 0.19)
    for (const z of [-10.6, -4.6, 1.4, 7.4, 13.4]) haze(s * 10.35, 4.9, z, 7, 12, 0x55d79e, 0.21)
    haze(s * 3.12, 1.76, -7.65, 7.1, 5.86, 0x54c991, 0.18)
    haze(s * 1.52, 7.12, -9.11, 5.9, 9.9, 0xffec91, 0.17)
    haze(s * 3.38, 1.28, -6.32, 9, 4.4, 0x37ba78, 0.18)
    haze(s * 1.92, 3.93, -9.48, 6.5, 11, 0xf4f6c3, 0.1)
    haze(s * 0.072, 6.9, -9.81, 0.69, 9, 0xf6a741, 0.36)
  }
  const shafts = new T.Group()
  const ray = canvas(256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0)
    for (const [f, a] of [
      [0, 0],
      [0.22, 0.37],
      [0.37, 0.82],
      [0.5, 0.6],
      [0.61, 0.96],
      [0.83, 0.21],
      [1, 0],
    ])
      g.addColorStop(f, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 512)
    const mask = c.createLinearGradient(0, 0, 0, 512)
    mask.addColorStop(0, '#ffffff00')
    mask.addColorStop(0.3, 'white')
    mask.addColorStop(1, '#ffffff00')
    c.globalCompositeOperation = 'destination-in'
    c.fillStyle = mask
    c.fillRect(0, 0, 256, 512)
  })
  for (const [x, y, z, width, length] of [
    [3.85, 4.6, -7.36, 3.8, 14],
    [3.42, 4.53, -7.48, 0.87, 14],
    [4.71, 4.05, -7.42, 1.25, 14],
    [1.32, 5.79, -7.74, 0.86, 12],
    [5.7, 4, -4, 2, 14],
    [6.8, 4, 2, 4, 15],
    [6.3, 5, 8, 3, 17],
  ]) {
    const a = new T.Mesh(
      new T.PlaneGeometry(width, length),
      new T.MeshBasicMaterial({
        map: ray,
        color: 0xffe49b,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        opacity: 0.234,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    )
    a.position.set(x, y, z)
    a.rotation.set(-0.34, -0.23, -0.84)
    shafts.add(a)
  }
  effects.add(shafts)
  const rng = random(428)
  const geometry = new T.BufferGeometry()
  const motes = new Float32Array(3 * 1350)
  for (let i = 0; i < motes.length; i += 3) {
    motes[i] = (rng() - 0.5) * 19
    motes[i + 1] = rng() * 10
    motes[i + 2] = rng() * 25 - 11
  }
  geometry.setAttribute('position', new T.BufferAttribute(motes, 3))
  const dust = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: 0.063,
      map: m.glow,
      color: 0xffdc8a,
      transparent: true,
      depthWrite: false,
      opacity: 0.74,
      blending: T.AdditiveBlending,
    }),
  )
  effects.add(dust)
  const sigil = new T.Group()
  for (let i = 0; i < 3; i++) {
    const circle = new T.Mesh(new T.RingGeometry(1.32 + i * 0.076, 1.329 + i * 0.076, 96), m.green)
    circle.rotation.x = -Math.PI / 2
    sigil.add(circle)
  }
  sigil.position.y = 0.035
  effects.add(sigil)
  // The seal lifts a small brass armillary from the jewel after binding.
  const orbits = new T.Group()
  const orb = new T.Mesh(new T.IcosahedronGeometry(0.107, 1), m.green)
  orbits.add(orb)
  for (let i = 0; i < 3; i++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(0.24 + i * 0.07, 0.011, 6, 48),
      i === 1 ? m.amber : m.bright,
    )
    ring.rotation.x = i * 1.07
    orbits.add(ring)
  }
  const aura = haze(0, top + 2.21, dais.z + 0.43, 1.7, 1.7, 0x55ffad, 0)
  effects.add(orbits)
  return {
    sun,
    effects,
    env,
    dust,
    shafts,
    blend(profile: Room['lighting'], weight: number) {
      hazeColor.density = T.MathUtils.lerp(fog, profile.fog, weight)
      hemisphere.color.lerpColors(skyColor, target.setHex(profile.sky), weight)
      hemisphere.groundColor.lerpColors(groundColor, target.setHex(profile.ground), weight)
    },
    tick(t: number, power: number, bound = false) {
      orbits.visible = bound
      orbits.position.set(0, top + 2.21 + 0.065 * Math.sin(t * 1.6), dais.z + 0.44)
      orbits.rotation.set(t * 0.67, t * 0.91, t * 0.26)
      aura.material.opacity = bound ? 0.45 + 0.1 * Math.sin(t * 3) : power * 0.42
      glow.intensity = power * (9 + Math.sin(t) * 4)
      m.energy.value = power
      sigil.visible = power > 0.01
      sigil.scale.setScalar(0.3 + power * (1.17 + 0.085 * Math.sin(t * 1.7)))
      dust.position.y = 0.23 * Math.sin(t * 0.36)
      dust.position.x = 0.15 * Math.cos(t * 0.48)
      key.intensity = 25 + 2 * Math.sin(t * 4)
      m.seconds.value = t
    },
  }
}
