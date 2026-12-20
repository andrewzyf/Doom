import * as T from 'three'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { sides } from './room'

// Recessed leaded strips with a pointed head. Carry the texture through
// the narrowing crown without stretching the last rows of glass.
export function lancet(
  k: Kit,
  m: Palette,
  glass: T.Material,
  x: number,
  z: number,
  sill: number,
  width: number,
  h: number,
) {
  const tip = Math.min(h * 0.32, width * 2.62)
  const outline = [
    [width * 0.5, 0],
    [width * 0.5, h - tip],
    [width * 0.465, h - tip * 0.69],
    [width * 0.37, h - tip * 0.41],
    [0, h],
  ]
  const g = k.cached('lancet' + [width, h].join(), () => {
    const face = new T.Shape()
    for (const [i, [u, y]] of outline.entries())
      if (!i) face.moveTo(u, y)
      else face.lineTo(u, y)
    for (let i = outline.length - 2; i >= 0; i--) face.lineTo(-outline[i][0], outline[i][1])
    const shape = new T.ShapeGeometry(face),
      p = shape.getAttribute('position')
    for (let i = 0; i < p.count; i++)
      shape.getAttribute('uv').setXY(i, 0.5 + p.getX(i) / width, p.getY(i) / h)
    return shape
  })
  k.place(g, glass, x, sill, z)
  for (const s of sides) {
    for (let j = 1; j < outline.length; j++) {
      const [a, b] = outline[j - 1],
        [c, d] = outline[j]
      for (const [finish, w, depth, offset] of [
        [m.iron, 0.118, 0.28, -0.02],
        [m.bronze, 0.038, 0.038, 0.136],
      ] as const) {
        k.line(
          finish,
          [x + s * a, sill + b, z + offset],
          [x + s * c, sill + d, z + offset],
          w,
          depth,
        )
      }
    }
    k.box(
      m.iron,
      x + s * (width / 2 + 0.112),
      sill + (h - tip) * 0.5,
      z - 0.067,
      0.105,
      h - tip,
      0.146,
    )
  }
  for (let j = 1; j * 1.82 < h - tip; j++)
    k.box(m.iron, x, sill + j * 1.82, z + 0.022, width, 0.054, 0.068)
  k.box(m.bronze, x, sill, z, width + 0.172, 0.117, 0.38)
}

// Local flicker confined to each fire, without a whole-room brightness change.
export function brazier(m: Palette) {
  const flame = new T.SpriteMaterial({
    map: m.glow,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
  })
  flame.onBeforeCompile = (s) => {
    s.uniforms.seconds = m.seconds
    s.fragmentShader =
      'uniform float seconds;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec2 p=vMapUv;
      float t=seconds*4.7;
      float u=p.x-.5+.051*p.y*sin(7.*p.y-t)+.021*cos(p.y*11.-t*1.7);
      float h=1.-abs(u)*1.77;
      h*=.69+.18*sin(28.*u-t)+.143*cos(55.*u+t*.93)+.06*sin(83.*u-2.*t);
      float heat=smoothstep(-.1,.34,h-p.y)*(1.-smoothstep(.31,.5,abs(u)));
      diffuseColor=vec4(mix(vec3(1.,.23,.014),vec3(1.,.94,.41),heat),heat*smoothstep(0.,.13,p.y));
    `,
      )
  }
  return flame
}
