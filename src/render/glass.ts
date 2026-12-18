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
// Lead cames, amber jewels and graded cathedral glass. All coordinates
// are fractions of panel width to keep the repeat in proportion.
export function glass(slim: boolean, side = false) {
  const rng = random(108)
  const w = 384,
    h = 1536
  return canvas(w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    const colors = slim
      ? ['#409783', '#f7c256', '#ffc858', '#7ed29d', '#1e655b']
      : side
        ? ['#195c60', '#5b9c76', '#a9c582', '#4aa382', '#154442']
        : ['#61ae89', '#fffabe', '#fff6b5', '#b6ecaa', '#317e75']
    colors.forEach((a, i) => g.addColorStop(i / 4, a))
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.scale(w, w)
    const line = (path: string, size = 0.014, fill = '', shade = '#16221b') => {
      const p = new Path2D(path)
      if (fill) {
        c.fillStyle = fill
        c.fill(p)
      }
      c.lineWidth = size + 0.006
      c.strokeStyle = '#fff7a059'
      c.stroke(p)
      c.strokeStyle = shade
      c.lineWidth = size
      c.stroke(p)
    }
    for (const dir of [1, -1]) {
      c.save()
      c.translate(dir < 0 ? 1 : 0, 0)
      c.scale(dir, 1)
      line('M0 0H.18V4H0Z', 0.016, '#0b806643')
      line('M.24 4V2.83 Q.24 2.68 .5 2.5 M.11 4V2.75L.39 2.48V1.57L.24 1.42V.54L.5 .15', 0.022)
      line('M0 .26L.27 .64V1.22L.5 1.46 M.29 4V2.9L.5 2.63 M0 2.51H.29L.5 2.3', 0.009)
      for (let i = 0; i < 12; i++) {
        c.save()
        c.translate(0, i / 3)
        line('M0 0H.18 M.24 0H.39', 0.009)
        if (slim || side) line('M.05 0L.16 .16L.05 .33Z', 0.008, i % 2 ? '#e5b444aa' : '#22725fa6')
        c.restore()
      }
      c.restore()
    }
    line('M.5 0V4 M0 1.52H1 M0 2.48H1 M0 1.58H1 M0 2.42H1', 0.014)
    for (const y of slim || side ? [0.055, 1.05, 2.03, 3.02] : [2.03]) {
      c.save()
      c.translate(0.5, y)
      line('M0 -.54L.33 -.24V.24L0 .54L-.33 .24V-.24Z', 0.021, '#ffb43a66')
      line('M0 -.51L.21 0L0 .51L-.21 0Z', 0.015, '#ffe077ae')
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4)
        line('M0 0Q-.16 .16 0 .29Q.16 .16 0 0', 0.009, i % 2 ? '#ffc13d8a' : '#efffa942')
      }
      line('M0 -.14L.08 0L0 .14L-.08 0Z', 0.014, '#fff7af')
      c.restore()
    }
    c.resetTransform()
    const img = c.getImageData(0, 0, w, h),
      d = img.data
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = 4 * (y * w + x)
        const a =
          0.96 +
          (rng() - 0.5) * 0.21 +
          Math.sin(x * 0.08 + Math.sin(y * 0.04)) * Math.sin(y * 0.15 + x * 0.13) * 0.043
        for (let k = 0; k < 3; k++) d[i + k] *= a
      }
    c.putImageData(img, 0, 0)
  })
}
