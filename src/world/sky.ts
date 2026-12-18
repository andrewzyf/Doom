import * as T from 'three'
import { canvas, random } from '../render/glass'

// A seamless alpine panorama. Periodic noise provides a series of distinct
// ridgelines, with atmospheric perspective baked into a single sky draw.
export function mountains() {
  const w = 2048,
    h = 1024,
    rng = random(273)
  const tex = canvas(w, h, (c) => {
    const g = c.createLinearGradient(0, 80, 0, 543)
    ;['#0a1e31', '#24445e', '#8d8792', '#f2ac72', '#ffe3a2'].forEach((color, i) =>
      g.addColorStop([0, 0.38, 0.69, 0.88, 1][i], color),
    )
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const sun = c.createRadialGradient(567, 447, 10, 567, 447, 233)
    sun.addColorStop(0, '#fffeda')
    sun.addColorStop(0.01, '#ffdb7b')
    sun.addColorStop(0.16, '#ffbc5a95')
    sun.addColorStop(1, '#ff993300')
    c.fillStyle = sun
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1750; i++) {
      const x = rng() * w,
        y = 280 + 190 * rng()
      c.fillStyle = i % 2 ? '#ffdeaa15' : '#3b2f440e'
      for (const u of [x, x - w, x + w]) {
        c.beginPath()
        c.ellipse(
          u,
          y,
          15 + 44 * Math.abs(Math.sin(x)),
          0.4 + 2.8 * Math.abs(Math.sin(y)),
          0,
          0,
          Math.PI * 2,
        )
        c.fill()
      }
    }
    for (const [i, color] of ['#987078', '#775c66', '#4f4959', '#303846', '#152933'].entries()) {
      const a = new Float32Array(w)
      for (let n = 8; n <= w; n *= 2) {
        const knots = Float32Array.from({ length: n }, () => rng() - 0.5)
        for (let j = 0; j < w; j++) {
          const t = (j * n) / w,
            k = Math.floor(t),
            f = t - k
          a[j] += (knots[k] * (1 - f) + knots[(k + 1) % n] * f) * 180 * Math.pow(8 / n, 0.72)
        }
      }
      for (let j = 0; j < w; j++) {
        const y = Math.floor(
          454 + i * 23 + a[j] * 0.68 + 38 * Math.cos(((j - 567) * 4 * Math.PI) / w),
        )
        c.fillStyle = color
        c.fillRect(j, y, 1, h - y)
        if (i < 3 && a[(j + 1) % w] < a[j]) {
          c.fillStyle = '#ffe0c00a'
          c.fillRect(j, y, 1, Math.max(0, -a[j] * 0.36))
        }
      }
    }
  })
  tex.wrapS = T.RepeatWrapping
  const sky = new T.Mesh(
    new T.SphereGeometry(61, 48, 32),
    new T.MeshBasicMaterial({
      side: T.BackSide,
      map: tex,
      toneMapped: false,
      fog: false,
      depthWrite: false,
    }),
  )
  sky.renderOrder = -100
  return sky
}
