import * as T from 'three'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { painting, center, muralX } from './galleryRoom'
import { sides } from './room'

// One local XY frame facing into the room. Keep the image, ornament and
// light response together so a later survey can move the whole work.
export function mural(m: Palette, art: T.Texture) {
  const k = new Kit(),
    group = new T.Group()
  const { width: w, height: h } = painting
  const paint = new T.MeshBasicMaterial({ map: art, toneMapped: false, fog: false })
  // A pool of light grazes the centre of the varnish, falling away
  // under the frame. Sample a single mipmapped texture at every quality.
  paint.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      vec2 edge = abs(2.0 * vMapUv - 1.0);
      diffuseColor.rgb *= 1.0 - .73 * smoothstep(.42, 1.24, length(edge*vec2(.98,.69)));
    `,
    )
  }
  k.box(m.black, 0, 0, -0.092, w + 0.77, h + 0.77, 0.16)
  k.plane(paint, 0, 0, 0, w, h)
  for (const side of sides) {
    for (const [offset, thickness, depth, mat] of [
      [0.012, 0.044, 0.046, m.bright],
      [0.067, 0.065, 0.052, m.bronze],
      [0.115, 0.023, 0.062, m.gold],
      [0.31, 0.038, 0.055, m.bronze],
      [0.365, 0.076, 0.082, m.iron],
      [0.418, 0.023, 0.07, m.gold],
    ] as const) {
      k.box(mat, (w / 2 + offset) * side, 0, 0.014, thickness, h + 2 * offset + thickness, depth)
      k.box(mat, 0, (h / 2 + offset) * side, 0.014, w + 2 * offset - thickness, thickness, depth)
    }
  }
  // Gilt foliate frieze with repeating raised leaves and bosses.
  const leaf = new T.SphereGeometry(1, 8, 5)
  const right = leaf.clone().scale(0.04, 0.097, 0.021).rotateZ(-0.7)
  const left = leaf.clone().scale(0.04, 0.097, 0.021).rotateZ(0.7)
  for (const side of sides) {
    for (let i = -13; i <= 13; i++) {
      const y = i * 0.309,
        x = side * (w / 2 + 0.214)
      k.place(leaf, m.gold, x, y, 0.018, 0, 0.048, 0.048, 0.026)
      for (const a of sides) k.place(a > 0 ? right : left, m.bronze, x + a * 0.043, y + 0.128, 0.02)
    }
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.31,
        y = side * (h / 2 + 0.214)
      k.place(leaf, m.gold, x, y, 0.018, 0, 0.048, 0.048, 0.026)
      for (const a of sides) k.place(a > 0 ? right : left, m.bronze, x + 0.135, y + a * 0.046, 0.02)
    }
  }
  group.add(k.finish())
  group.position.set(muralX, painting.y, center)
  group.rotation.y = Math.PI / 2
  // A hidden arc of pin lights rises from the painted globe on inspection.
  const stars: T.Sprite[] = []
  for (let i = 0; i < 11; i++) {
    const a = -1.28 + i * 0.256
    const star = new T.Sprite(
      new T.SpriteMaterial({
        map: m.glow,
        color: 0xffcf70,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        toneMapped: false,
      }),
    )
    star.position.set(Math.sin(a) * 2.05, Math.cos(a) * 2.05 - 0.54, 0.055)
    group.add(star)
    stars.push(star)
  }
  return {
    group,
    update(t: number, discovered: boolean, pulse: number) {
      paint.color.setScalar(0.59 + pulse * 0.51 + (discovered ? 0.13 : 0))
      stars.forEach((star, i) => {
        star.visible = discovered
        if (!discovered) return
        const f = Math.max(0, 1 - Math.abs(11 * (1 - pulse) - i) * 0.53) * pulse
        star.material.opacity = 0.56 + 0.23 * Math.sin(t * 1.5 + i) + f
        star.scale.setScalar(0.22 + 0.42 * f)
      })
    },
  }
}
