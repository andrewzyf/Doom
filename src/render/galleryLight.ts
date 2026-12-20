import { wingWash } from './wingLight'
import * as T from 'three'
import { base, center, stems, windowZ } from '../world/galleryRoom'
import { passage, sides } from '../world/room'
import { canvas } from './glass'
import type { Palette } from './materials'

// Static window spill, lamp pools and contact shading in world space.
// The Low path shares this approximation without extra real-time lights.
export const galleryWash = `
${wingWash}
const float galleryStart = ${passage.at[1].toFixed(3)};
vec3 galleryWash(vec3 p, vec3 albedo, vec3 incoming) {
  if(p.z>39.55 || (p.x>6.22 && p.z>29.7)) return wingWash(p,albedo,incoming);
  vec3 q = vec3(abs(p.x),p.y-(${base.toFixed(3)}),p.z-${center.toFixed(3)});
  float edge = max(0., 5.94-q.x);
  vec3 toLamp = vec3(q.x-4.81,q.y-2.14,abs(q.z)-3.84);
  float lamp = 1./(1.+1.65*dot(toLamp,toLamp));
  float sun = exp(-.19*abs(q.z-11.))*(1.-smoothstep(2.,5.5,q.x));
  float beam = .32+.68*smoothstep(.04,.49,abs(sin(p.x*1.97-.25*q.z)));
  vec2 pool=vec2((p.x+4.9)*.7,q.z*.51);
  float painting=exp(-dot(pool,pool))*(1.-smoothstep(.2,2.3,q.y));
  vec3 gold = vec3(1.,.37,.126);
  vec3 wash = gold*(lamp*4.6+painting*2.13)
    + vec3(1.,.88,.38)*sun*beam*1.55
    + vec3(.07,.39,.26)*exp(-.51*abs(p.x-6.)-.35*abs(q.z));
  float shade=mix(.46,1.,smoothstep(0.,1.6,edge+max(0.,q.y)));
  shade*=mix(.28,1.,smoothstep(.38,.83,length(toLamp.xz)+max(0.,q.y)) );
  return shade*(incoming*.196 + albedo*(.045+wash));
}
`

export function galleryLight(m: Palette) {
  const group = new T.Group(),
    shafts = new T.Group()
  group.add(shafts)
  function glow(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    tint: number,
    intensity: number,
  ) {
    const a = new T.Sprite(
      new T.SpriteMaterial({
        map: m.glow,
        color: tint,
        opacity: intensity,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        toneMapped: false,
        fog: false,
      }),
    )
    a.position.set(x, y, z)
    a.scale.set(w, h, 1)
    group.add(a)
    return a
  }
  for (const s of sides) {
    for (const z of stems) {
      glow(s * 4.81, base + 2.1, z, 3.9, 4.1, 0xff8432, 0.42)
      glow(s * 4.81, base + 2.1, z, 1.58, 1.46, 0xffbf62, 0.71)
    }
    glow(s * 1.02, 5.91, windowZ - 0.72, 9, 17, 0xffe688, 0.57)
    glow(s * 2, 1.37, windowZ - 1.33, 9.12, 9.84, 0x86ffc6, 0.28)
  }
  glow(0, 5, 34.28, 7, 6, 0xffb742, 0.32)
  const aura = glow(-5.41, base + 2.05, center, 5, 5, 0xffa432, 0.12)
  const ray = canvas(256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0)
    for (const [at, v] of [
      [0, 0],
      [0.32, 0.54],
      [0.4, 0.32],
      [0.47, 1],
      [0.66, 0.21],
      [0.77, 0.52],
      [1, 0],
    ])
      g.addColorStop(at, 'rgba(255,255,255,' + v + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 512)
    const mask = c.createLinearGradient(0, 0, 0, 512)
    mask.addColorStop(0, '#ffffff00')
    mask.addColorStop(0.26, '#ffffff')
    mask.addColorStop(1, '#ffffff00')
    c.fillStyle = mask
    c.globalCompositeOperation = 'destination-in'
    c.fillRect(0, 0, 256, 512)
  })
  const veil = new T.MeshBasicMaterial({
    map: ray,
    color: 0xffce61,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    opacity: 0.34,
  })
  for (const [x, y, z, w] of [
    [-1, 3.85, 32.8, 4.1],
    [-2.03, 3.46, 32.8, 1.53],
    [0.86, 3.96, 33.23, 1.79],
    [-2.55, 3.94, 31.81, 0.74],
  ]) {
    const a = new T.Mesh(new T.PlaneGeometry(w, 19), veil)
    a.rotation.set(0.86, -0.24, -0.33)
    a.position.set(x, y, z)
    shafts.add(a)
  }
  return {
    group,
    shafts,
    update(t: number, pulse: number) {
      aura.material.opacity = 0.096 + 0.024 * Math.sin(t) + pulse * 0.45
    },
  }
}
