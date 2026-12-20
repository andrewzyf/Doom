import * as T from 'three'
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function canvas(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
// The throne light is a broad field of folded lines. Reserve the more
// intricate linked amber settings for the narrow pier and stair lights.
export function glass(slim: boolean, side = false) {
  const rng = random(108)
  const w = 384,
    h = 1536
  return canvas(w, h, (c) => {
    const gradient = c.createLinearGradient(0, 0, 0, h)
    const colors = slim
      ? ['#176c63', '#83ad70', '#f6bb50', '#66b695', '#2a776d']
      : side
        ? ['#0d433f', '#2d7956', '#a3a555', '#41916b', '#184548']
        : ['#addfcb', '#ffffdb', '#c6ead0', '#ffed9c', '#5bb49b']
    colors.forEach((color, i) => gradient.addColorStop(i / 4, color))
    c.fillStyle = gradient
    c.fillRect(0, 0, w, h)
    c.scale(w, w)
    c.lineJoin = 'round'
    function lead(path: string, weight: number, fill = '') {
      const p = new Path2D(path)
      if (fill) {
        c.fillStyle = fill
        c.fill(p)
      }
      c.lineWidth = weight + 0.007
      c.strokeStyle = '#f8da80aa'
      c.stroke(p)
      c.strokeStyle = '#101c1b'
      c.lineWidth = weight
      c.stroke(p)
    }
    for (const dir of [1, -1]) {
      c.save()
      c.translate(dir < 0 ? 1 : 0, 0)
      c.scale(dir, 1)
      lead('M0 0H.09V4H0Z', 0.018, '#0f574286')
      if (!slim && !side) {
        lead('M.17 0V1.1L.31 1.24V2.83L.16 3V4H.09V0Z', 0.021, '#33756547')
        lead('M.27 0V1.01L.4 1.15 M.4 1.58V3.09L.21 3.26V4', 0.012)
        lead('M.09 3.56L.39 3.28H.5M.09 .87H.27M0 1.45H.31M0 2.65H.31', 0.019)
        lead('M.5 .34L.35 .56V.95Q.5 1.14 .5 1.44 M.39 3.28L.5 3.19', 0.013)
        for (let j = 0; j < 13; j++) lead('M0 ' + j * 0.32 + 'h.17', 0.009)
      } else {
        lead('M.18 0V4H.09V0Z', 0.028, '#12725abd')
        for (let i = 0; i < 4; i++) {
          c.save()
          c.translate(0, i)
          lead('M.5 0L.22 .21V.78L.5 1L.17 .89V.11Z', 0.025, '#dfa03893')
          lead('M.5 .04L.31 .23V.77L.5 .96L.4 .68V.32Z', 0.019, '#ffdc728f')
          lead('M0 .18H.18L.31 .3M0 .82H.18L.31 .7 M.09 .41L.19 .5L.09 .59', 0.018)
          lead('M.18 .41L.41 .5L.18 .59Z', 0.015, '#faa633')
          c.restore()
        }
      }
      c.restore()
    }
    if (slim || side) {
      for (let y = 0; y <= 4; y++) {
        c.save()
        c.translate(0.5, y)
        for (let i = 0; i < 8; i++) {
          c.rotate(Math.PI / 4)
          lead('M0 0Q-.13 .115 0 .29Q.13 .115 0 0', 0.016, i % 2 ? '#b35e28ce' : '#ffc552e6')
        }
        lead('M0 -.142L.098 0L0 .142L-.098 0Z', 0.02, '#ffea77')
        c.restore()
      }
      for (let y = 0; y < 4; y++) {
        c.save()
        c.translate(0.5, y + 0.5)
        lead(
          'M0 -.275L.128 -.13V.13L0 .275L-.128 .13V-.13Z',
          0.027,
          y === 1 || y === 2 ? '#ffb936' : '#9fdb9a',
        )
        lead('M0 -.22V.22M-.12 -.12H.12M-.12 .12H.12', 0.011)
        c.restore()
      }
    }
    c.resetTransform()
    // Subtle mottling and a lead shadow at the reveal, baked once.
    const image = c.getImageData(0, 0, w, h),
      d = image.data
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        const edge = Math.min(1, Math.min(x, w - x) / 48)
        const v =
          0.89 +
          (rng() - 0.5) * 0.13 +
          0.065 * Math.sin(0.071 * x + Math.sin(0.04 * y)) * Math.sin(0.11 * y + x * 0.132) +
          0.08 * Math.sin(y * 0.014 + x * 0.032)
        for (let j = 0; j < 3; j++) d[i + j] *= v * (0.38 + 0.62 * edge)
      }
    c.putImageData(image, 0, 0)
  })
}
