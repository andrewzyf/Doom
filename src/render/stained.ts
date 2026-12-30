import { canvas, random } from './glass'

// One leaded design per wing. Each is drawn in units of the pane's width,
// four units tall, so every room reads differently from across a threshold.
export type Design = 'honey' | 'rose' | 'forge' | 'flux' | 'frost' | 'dawn'
type Look = { sky: string[]; line: string; edge: string; draw: (d: Draw) => void }
type Draw = {
  c: CanvasRenderingContext2D
  rng: () => number
  lead: (path: string, weight: number, fill?: string) => void
  at: (x: number, y: number, turn: number, paint: () => void) => void
}

const looks: Record<Design, Look> = {
  // Library: honeycomb quarries around a compass star.
  honey: {
    sky: ['#7a3f12', '#e29a35', '#ffe2a0', '#e8a640', '#6b3714'],
    line: '#1d120a',
    edge: '#ffe7ae',
    draw({ rng, lead, at }) {
      const tones = ['#fff0c4b8', '#f2b34ea8', '#c8742299', '#8f4a1c99', '#ffd98390']
      const r = 0.145,
        dx = r * Math.sqrt(3)
      for (let j = -1; j * r * 1.5 < 4.2; j++)
        for (let i = -1; i < 6; i++)
          at((i + (j & 1) / 2) * dx, j * r * 1.5, 0, () =>
            lead(
              `M0 ${-r}L${dx / 2} ${-r / 2}V${r / 2}L0 ${r}L${-dx / 2} ${r / 2}V${-r / 2}Z`,
              0.013,
              tones[Math.floor(rng() * tones.length)],
            ),
          )
      for (let y = 0.5; y < 4; y++) {
        at(0.5, y, 0, () => lead('M.3 0A.3 .3 0 1 1 -.3 0A.3 .3 0 1 1 .3 0Z', 0.022, '#5b2a10e8'))
        for (let i = 0; i < 8; i++)
          at(0.5, y, (i * Math.PI) / 4, () =>
            lead(i % 2 ? 'M0 -.2L.045 0L0 .05L-.045 0Z' : 'M0 -.285L.06 0L0 .06L-.06 0Z', 0.011, i % 2 ? '#f0a83a' : '#fff1c9'),
          )
      }
    },
  },
  // Chamber: climbing stems and open flowers against a night sky.
  rose: {
    sky: ['#1a1f4a', '#4a2a62', '#a34a68', '#5a2c5e', '#191c42'],
    line: '#140d18',
    edge: '#f5c3b4',
    draw({ rng, lead, at }) {
      for (let j = 0; j < 14; j++)
        lead(`M0 ${j * 0.3}L1 ${j * 0.3 + 0.17}M0 ${j * 0.3 + 0.17}L1 ${j * 0.3}`, 0.007)
      for (const s of [1, -1])
        at(0.5, 0, 0, () => {
          let path = 'M0 0'
          for (let i = 0; i < 4; i++)
            path += `C${s * 0.55} ${i + 0.25} ${s * 0.55} ${i + 0.25} 0 ${i + 0.5}S${-s * 0.55} ${i + 0.75} 0 ${i + 1}`
          lead(path, 0.026)
        })
      for (let i = 0; i < 8; i++)
        for (const s of [1, -1])
          at(0.5 + s * 0.33, i * 0.5 + 0.1 + rng() * 0.05, s * 0.8, () =>
            lead('M0 -.13Q.1 0 0 .13Q-.1 0 0 -.13ZM0 -.1V.1', 0.011, '#3f8a6cd0'),
          )
      for (let y = 0.5; y < 4; y++) {
        for (const [n, r, tone] of [
          [8, 0.25, '#c23a58e6'],
          [6, 0.17, '#ee7f86ee'],
          [4, 0.095, '#ffd2b8'],
        ] as const)
          for (let i = 0; i < n; i++)
            at(0.5, y, (i / n) * Math.PI * 2 + r * 9, () =>
              lead(`M0 0C${-r * 0.75} ${-r * 0.5} ${-r * 0.4} ${-r * 1.15} 0 ${-r}C${r * 0.4} ${-r * 1.15} ${r * 0.75} ${-r * 0.5} 0 0Z`, 0.012, tone),
            )
      }
    },
  },
  // Armoury: stacked chevrons, riveted borders and a cold central blade.
  forge: {
    sky: ['#17202c', '#3a536d', '#9db7c9', '#4b637a', '#151b25'],
    line: '#0c0f14',
    edge: '#dfeaf2',
    draw({ rng, lead, at }) {
      const tones = ['#c9dbe6a8', '#6f90abaa', '#a02a24d8', '#38506aaa', '#e2a24ec0']
      for (let j = -2; j < 14; j++) {
        const y = j * 0.31
        for (const [k, tone] of [tones[(j + 10) % 5], tones[Math.floor(rng() * 2)]].entries())
          lead(
            `M0 ${y + k * 0.155}L.5 ${y + 0.36 + k * 0.155}L1 ${y + k * 0.155}V${y + 0.155 + k * 0.155}L.5 ${y + 0.515 + k * 0.155}L0 ${y + 0.155 + k * 0.155}Z`,
            0.014,
            tone,
          )
      }
      lead('M.41 .55L.5 .2L.59 .55V3.3H.41ZM.5 .3V3.2', 0.022, '#e8f3f8d0')
      lead('M.22 3.3H.78L.72 3.43H.28Z', 0.02, '#e2a24e')
      lead('M.45 3.43H.55V3.8H.45Z', 0.02, '#6b2a20')
      for (const s of [0.05, 0.95])
        for (let j = 0; j < 20; j++) at(s, 0.1 + j * 0.2, 0.78, () => lead('M-.02 -.02H.02V.02H-.02Z', 0.008, '#e2a24e'))
    },
  },
  // Laboratory: field lines between poles, with current running down.
  flux: {
    sky: ['#120f38', '#1b4f78', '#49d2c5', '#275a94', '#1b1244'],
    line: '#080d18',
    edge: '#c6fff4',
    draw({ lead, at }) {
      for (let y = 0.5; y < 4; y++) {
        for (const [r, tone] of [
          [0.46, '#29308a78'],
          [0.36, '#2f8fb088'],
          [0.26, '#6a49c0a0'],
          [0.15, '#7dfbe0dc'],
        ] as const)
          at(0.5, y, 0, () => lead(`M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`, 0.014, tone))
        for (let i = 0; i < 6; i++)
          at(0.5, y, (i * Math.PI) / 3, () => lead('M0 -.15V-.46M-.04 -.31L0 -.36L.04 -.31', 0.011))
        at(0.5, y, Math.PI / 4, () => lead('M-.06 -.06H.06V.06H-.06Z', 0.014, '#ffffff'))
      }
      for (const x of [0.12, 0.88])
        for (let j = 0; j < 8; j++)
          lead(`M${x} ${j * 0.5}V${j * 0.5 + 0.2}L${1 - x < 0.5 ? x - 0.07 : x + 0.07} ${j * 0.5 + 0.27}V${j * 0.5 + 0.43}L${x} ${j * 0.5 + 0.5}`, 0.012)
    },
  },
  // Cloister and passage: six-fold ice crystals over pale quarries.
  frost: {
    sky: ['#2a3a6a', '#7f9fcb', '#eef6ff', '#9db8dc', '#33457a'],
    line: '#171d2b',
    edge: '#ffffff',
    draw({ rng, lead, at }) {
      const tones = ['#ffffff70', '#b9d3f068', '#7f9fd666', '#dfe9ff60', '#a99bdc5c']
      for (let j = -1; j < 17; j++)
        for (let i = 0; i < 5; i++)
          at((i + (j & 1) / 2) * 0.25, j * 0.25, 0, () =>
            lead('M0 -.25L.125 0L0 .25L-.125 0Z', 0.009, tones[Math.floor(rng() * tones.length)]),
          )
      for (let y = 0.5; y < 4; y++) {
        const scale = y % 2 < 1 ? 1 : 0.8
        for (let i = 0; i < 6; i++)
          at(0.5, y, (i * Math.PI) / 3, () => {
            const v = (n: number) => (n * scale).toFixed(3)
            lead(`M0 0L${v(0.05)} ${v(-0.09)}L0 ${v(-0.18)}L${v(-0.05)} ${v(-0.09)}Z`, 0.012, '#fdfeff')
            lead(`M0 ${v(-0.18)}V${v(-0.43)}M0 ${v(-0.25)}L${v(0.1)} ${v(-0.34)}M0 ${v(-0.25)}L${v(-0.1)} ${v(-0.34)}M0 ${v(-0.34)}L${v(0.06)} ${v(-0.4)}M0 ${v(-0.34)}L${v(-0.06)} ${v(-0.4)}`, 0.017)
          })
      }
    },
  },
  // Gate hall: a rising sun, fanned across each pair of panels.
  dawn: {
    sky: ['#23407a', '#6f7fae', '#f0a487', '#ffd98a', '#c4563a'],
    line: '#1b1512',
    edge: '#ffeec4',
    draw({ lead, at }) {
      for (const base of [2, 4]) {
        const tones = ['#ffcf6ac8', '#e8765aa8', '#7f98d0a0', '#fff0c0b8']
        for (let i = 0; i < 13; i++) {
          const a = Math.PI + (i * Math.PI) / 13,
            b = a + Math.PI / 13,
            r = i % 2 ? 1.9 : 1.6
          at(0.5, base, 0, () =>
            lead(`M0 0L${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}L${(Math.cos(b) * r).toFixed(3)} ${(Math.sin(b) * r).toFixed(3)}Z`, 0.015, tones[i % 4]),
          )
        }
        at(0.5, base, 0, () => lead('M.27 0A.27 .27 0 1 0 -.27 0Z', 0.024, '#fff3cd'))
        at(0.5, base, 0, () => lead('M.4 0A.4 .4 0 1 0 -.4 0H-.27A.27 .27 0 1 1 .27 0Z', 0.018, '#f59f45'))
        lead(`M0 ${base - 0.1}L.22 ${base - 0.24}L.4 ${base - 0.1}L.62 ${base - 0.2}L1 ${base - 0.04}V${base}H0Z`, 0.018, '#3b4a78e0')
      }
    },
  },
}

export function stained(design: Design) {
  const w = 256,
    h = 1024
  const { sky, line, edge, draw } = looks[design]
  const rng = random(design.length * 211 + design.charCodeAt(0))
  return canvas(w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    sky.forEach((color, i) => g.addColorStop(i / (sky.length - 1), color))
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.scale(w, w)
    c.lineJoin = 'round'
    draw({
      c,
      rng,
      lead(path, weight, fill) {
        const p = new Path2D(path)
        if (fill) {
          c.fillStyle = fill
          c.fill(p)
        }
        c.lineWidth = weight + 0.008
        c.strokeStyle = edge + '77'
        c.stroke(p)
        c.lineWidth = weight
        c.strokeStyle = line
        c.stroke(p)
      },
      at(x, y, turn, paint) {
        c.save()
        c.translate(x, y)
        c.rotate(turn)
        paint()
        c.restore()
      },
    })
    c.resetTransform()
    // Hand-poured variation, with the lead shadow at the reveal.
    const image = c.getImageData(0, 0, w, h),
      d = image.data
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        const reveal = 0.42 + 0.58 * Math.min(1, Math.min(x, w - x) / 30)
        const v =
          (0.92 + (rng() - 0.5) * 0.11 + 0.09 * Math.sin(y * 0.021 + x * 0.047) * Math.sin(x * 0.11 - y * 0.05)) *
          reveal
        for (let j = 0; j < 3; j++) d[i + j] *= v
      }
    c.putImageData(image, 0, 0)
  })
}

// Woven hangings with an eight-point star over a mountain line.
export function weave(field: string, border: string) {
  return canvas(256, 704, (c) => {
    c.fillStyle = field
    c.fillRect(0, 0, 256, 704)
    c.globalAlpha = 0.13
    for (let y = 0; y < 704; y += 4) {
      c.fillStyle = y % 8 ? '#000' : '#fff'
      c.fillRect(0, y, 256, 2)
    }
    c.globalAlpha = 1
    c.strokeStyle = border
    c.fillStyle = border
    for (const [inset, line] of [
      [12, 7],
      [25, 2],
    ]) {
      c.lineWidth = line
      c.strokeRect(inset, inset, 256 - inset * 2, 704 - inset * 2)
    }
    c.save()
    c.translate(128, 270)
    c.lineWidth = 5
    for (const r of [82, 70]) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.stroke()
    }
    for (let i = 0; i < 8; i++) {
      c.beginPath()
      c.moveTo(0, i % 2 ? -42 : -64)
      c.lineTo(11, -14)
      c.lineTo(0, 0)
      c.lineTo(-11, -14)
      c.fill()
      c.rotate(Math.PI / 4)
    }
    c.restore()
    c.lineWidth = 6
    c.beginPath()
    for (const [x, y] of [
      [42, 446],
      [92, 392],
      [116, 418],
      [150, 376],
      [214, 446],
    ])
      c.lineTo(x, y)
    c.stroke()
    for (let i = 0; i < 5; i++) c.fillRect(42, 478 + i * 30, 172, 3)
    for (let i = 0; i < 9; i++) {
      c.save()
      c.translate(48 + i * 20, 652)
      c.rotate(Math.PI / 4)
      c.fillRect(-5, -5, 10, 10)
      c.restore()
    }
  })
}
