import * as T from 'three'
import { canvas, random } from '../render/glass'

const w = 2048,
  h = 1024
const horizon = 543
const sunX = 567

// Value noise on a lattice that repeats across the panorama's seam.
function lattice(seed: number) {
  const rng = random(seed)
  const cells = Float32Array.from({ length: 4096 }, () => rng())
  return (x: number, y: number, period: number) => {
    const i = Math.floor(x),
      j = Math.floor(y)
    let u = x - i,
      v = y - j
    u *= u * (3 - 2 * u)
    v *= v * (3 - 2 * v)
    const at = (a: number, b: number) =>
      cells[((((a % period) + period) % period) * 73 + (b & 1023) * 191) & 4095]
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
      (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    )
  }
}

type Tone = [number, number, number]
type Ridge = { base: number; rise: number; cells: number; shade: Tone; lit: Tone; snow: number; mist: number }
// Far to near. Haze takes the distant ranges into the sunset.
const ridges: Ridge[] = [
  { base: 472, rise: 104, cells: 7, shade: [146, 116, 128], lit: [226, 170, 142], snow: 0.62, mist: 0.6 },
  { base: 496, rise: 122, cells: 6, shade: [102, 90, 112], lit: [196, 142, 126], snow: 0.7, mist: 0.52 },
  { base: 528, rise: 128, cells: 8, shade: [64, 66, 88], lit: [142, 108, 108], snow: 0.52, mist: 0.42 },
  { base: 566, rise: 104, cells: 11, shade: [36, 48, 62], lit: [82, 74, 78], snow: 0.2, mist: 0.3 },
  { base: 618, rise: 84, cells: 15, shade: [16, 32, 38], lit: [36, 46, 46], snow: 0, mist: 0.16 },
]
const mist: Tone = [214, 168, 146]
const frost: Tone = [232, 220, 224]

// A seamless alpine panorama. Each range has its own crest line, faces that
// catch the low sun, snow near the summits and mist pooled in the valley
// below. Everything is baked into one texture for a single sky draw.
export function mountains() {
  const rng = random(273)
  const tex = canvas(w, h, (c) => {
    const g = c.createLinearGradient(0, 80, 0, horizon)
    ;['#0a1e31', '#24445e', '#8d8792', '#f2ac72', '#ffe3a2'].forEach((color, i) =>
      g.addColorStop([0, 0.38, 0.69, 0.88, 1][i], color),
    )
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const sun = c.createRadialGradient(sunX, 447, 10, sunX, 447, 233)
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
    paintRidges(c)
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

function paintRidges(c: CanvasRenderingContext2D) {
  const image = c.getImageData(0, 0, w, h)
  const px = image.data
  const crests = ridges.map((r, i) => {
    const noise = lattice(911 + i * 37)
    return Float32Array.from({ length: w }, (_, x) => {
      // Folding each octave about its midpoint gives sharp summits.
      let sum = 0,
        amp = 0.6,
        cells = r.cells
      for (let o = 0; o < 7; o++) {
        const n = noise((x * cells) / w, o * 7.3, cells)
        sum += amp * (1 - Math.abs(2 * n - 1))
        amp *= 0.5
        cells *= 2
      }
      // Open the skyline a little around the sun.
      const gap = Math.exp(-(((x - sunX) / 190) ** 2)) * 34 * (1 - i / ridges.length)
      return r.base - r.rise * 1.45 * (sum - 0.5) + gap
    })
  })
  // Three folded octaves carve gullies down each face.
  const faces = ridges.map((r, i) => {
    const noise = lattice(1407 + i * 53),
      cells = r.cells * 5
    return (x: number, down: number) => {
      let sum = 0,
        amp = 0.6,
        n = cells
      for (let o = 0; o < 3; o++) {
        sum += amp * (1 - Math.abs(2 * noise((x * n) / w, (down * n) / w + o * 11, n) - 1))
        amp *= 0.5
        n *= 2
      }
      return sum
    }
  })
  for (let x = 0; x < w; x++) {
    const side = x < sunX || x > sunX + w / 2 ? 1 : -1
    const near = Math.min(Math.abs(x - sunX), w - Math.abs(x - sunX))
    const warmth = 0.35 + 0.65 * Math.exp(-((near / 520) ** 2))
    // Far ranges first, each stopping just behind the crest in front, so
    // the blended edge pixel always sits over rock and never over sky.
    for (const [i, r] of ridges.entries()) {
      const crest = crests[i][x]
      let end = h
      for (let n = i + 1; n < ridges.length; n++) end = Math.min(end, Math.ceil(crests[n][x]) + 1)
      const start = Math.max(0, Math.floor(crest))
      for (let y = start; y < end; y++) {
        const down = y - crest
        // Slopes splay away from the summits instead of falling vertically.
        const lean = x + Math.sin(x * 0.021 + i) * down * 0.5
        const a = faces[i](lean, down * 0.62),
          b = faces[i](lean + 3, down * 0.62)
        const slope = Math.max(-1, Math.min(1, (b - a) * 5.2 * side))
        const light = (0.4 + slope * 0.6) * warmth
        const cap =
          r.snow * Math.max(0, Math.min(1, 1.5 - down / (r.rise * (0.12 + 0.62 * a)))) *
          (0.7 + 0.3 * slope)
        const pool = r.mist * (1 - Math.exp(-Math.max(0, down - r.rise * 0.2) / (r.rise * 0.7)))
        const cover = Math.max(0, Math.min(1, y + 1 - crest))
        const at = (y * w + x) * 4
        for (let k = 0; k < 3; k++) {
          let v = r.shade[k] + (r.lit[k] - r.shade[k]) * light
          v += (frost[k] * (0.48 + 0.5 * light) - v) * cap
          v += (mist[k] * (0.5 + 0.45 * warmth) - v) * pool
          px[at + k] += (v - px[at + k]) * cover
        }
      }
    }
  }
  c.putImageData(image, 0, 0)
}
