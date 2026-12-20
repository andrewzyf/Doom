import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { grid, loft } from '../character/rig'
import { flight, procession, stairHeight } from './layout'
import { sides } from './room'

// A single cast of the costume shared by both ranks. The mask, collar,
// cowl lining and pleated mantle use separate finishes in one vertex stream.
function attire() {
  const pieces: T.BufferGeometry[] = []
  function add(g: T.BufferGeometry, tint: number, metal = 0) {
    if (!g.index) g.setIndex(Array.from({ length: g.getAttribute('position').count }, (_, i) => i))
    g.deleteAttribute('uv')
    const n = g.getAttribute('position').count,
      c = new T.Color(tint)
    const finish = new T.BufferAttribute(new Float32Array(4 * n), 4)
    for (let i = 0; i < n; i++) finish.setXYZW(i, c.r, c.g, c.b, metal)
    g.setAttribute('finish', finish)
    pieces.push(g)
  }
  const cloth = 0x282421,
    velvet = 0x181716,
    brass = 0xaf8954
  // Pleats gather at the shoulders and fall outwards near the floor.
  const folds = (from: number, to: number) =>
    grid(30, from === 0 ? 1 : 7, (u, v) => {
      const t = from + (to - from) * v,
        a = (u - 0.5) * Math.PI * 2
      const waist = Math.exp(-((t - 0.78) ** 2) * 33)
      const w = 0.352 - 0.105 * t - 0.044 * waist + 0.025 * Math.sin(t ** 9 * 3.75)
      const pleat =
        0.028 * Math.cos(8 * a + t) + 0.024 * Math.sin(a * 5 - t) + 0.023 * Math.cos(a * 3)
      return [
        (w + pleat) * Math.sin(a),
        0.009 + 1.485 * t - 0.037 * t * Math.sin(a) ** 2,
        (0.81 * w + pleat) * Math.cos(a) - 0.076 * (1 - t),
      ]
    })
  add(folds(0, 0.013), 0x51412d, 0.49)
  add(folds(0.013, 1), cloth)
  add(
    loft(
      [
        [1.31, 0.234, 0.19],
        [1.47, 0.285, 0.192],
        [1.546, 0.255, 0.155],
        [1.6, 0.133, 0.114],
        [1.67, 0.111, 0.08],
      ],
      20,
      0.94,
      0.061,
    ),
    velvet,
  )
  add(
    loft(
      [
        [1.391, 0.243, 0.188],
        [1.448, 0.285, 0.198],
        [1.504, 0.275, 0.19],
        [1.57, 0.186, 0.153],
        [1.62, 0.135, 0.104],
      ],
      25,
      0.94,
      0.076,
    ),
    0x292522,
  )
  // Deep, open hood. The cavity behind the visor stays in shadow.
  const sections = [
    [0.122, 0.157, 0.108],
    [0.134, 0.181, 0.191],
    [0.141, 0.188, 0.197],
    [0.165, 0.22, 0.071],
    [0.15, 0.191, -0.072],
    [0.093, 0.118, -0.13],
    [0, 0, -0.14],
  ]
  const hood = (first: number, last: number) =>
    grid(24, last - first, (u, v) => {
      const [w, h, z] = sections[first + Math.round(v * (last - first))]
      const a = 2 * Math.PI * u,
        d = Math.max(0, -Math.cos(a))
      return [
        w * Math.sin(a) * (1 + 0.88 * d),
        1.677 + h * Math.cos(a) - 0.044 * Math.abs(Math.sin(a)),
        z + 0.023 * Math.cos(a) - 0.058 * d,
      ]
    })
  add(hood(0, 1), 0x090c10)
  add(hood(1, 2), 0x7e522e, 0.86)
  add(hood(2, 6), 0x211e1a)
  add(
    new T.SphereGeometry(0.14, 12, 8).scale(0.88, 1.25, 0.91).translate(0, 1.664, 0.021),
    0x040708,
  )
  // A half relief in millimetres. Each row follows the facial contour
  // from nose to temple. Leave two openings between the cheeks and brow.
  const relief = [
    // y, half width, depths across the face
    [1545, 34, 159, 159, 158, 156, 151, 139],
    [1559, 58, 174, 173, 170, 162, 144, 109],
    [1578, 71, 166, 165, 163, 159, 147, 103],
    [1589, 77, 179, 178, 173, 164, 146, 103],
    [1595, 79, 168, 168, 168, 161, 147, 103],
    [1602, 81, 179, 181, 172, 164, 149, 102],
    [1616, 86, 172, 173, 165, 163, 154, 101],
    [1625, 92, 202, 191, 166, 164, 154, 101],
    [1633, 95, 209, 192, 167, 163, 153, 102],
    [1658, 99, 195, 173, 159, 156, 145, 103],
    [1671, 102, 187, 161, 149, 143, 139, 104],
    [1687, 102, 178, 163, 153, 147, 140, 104],
    [1698, 102, 180, 182, 181, 175, 150, 105],
    [1730, 101, 179, 178, 175, 167, 141, 99],
    [1769, 92, 164, 163, 160, 151, 132, 96],
    [1806, 65, 122, 121, 119, 114, 103, 89],
  ]
  for (const side of sides) {
    const mask = grid(5, relief.length - 1, (u, v) => {
      const [y, w, ...profile] = relief[Math.round(v * (relief.length - 1))]
      const taper = y < 1580 ? 18 : y < 1634 ? 5 : y < 1710 ? 9 : -2
      return [side * u * w * 0.001, (y + u * u * taper) * 0.001, profile[Math.round(5 * u)] * 0.001]
    })
    const ix = mask.index!
    // Retain the nasal bridge and the outer edge of each socket.
    const ids: number[] = []
    for (let i = 0; i < ix.count; i++) {
      const quad = Math.floor(i / 6)
      const row = Math.floor(quad / 5),
        column = quad % 5
      if (row !== 10 || column === 0 || column === 4) ids.push(ix.getX(i))
    }
    mask.setIndex(ids)
    mask.computeVertexNormals()
    add(mask, brass, 1)
    // Two fluted discs secure the drape to the collar.
    const x = 0.169 * side
    add(
      new T.CylinderGeometry(0.047, 0.049, 0.012, 16)
        .rotateX(Math.PI / 2)
        .translate(x, 1.463, 0.18),
      0xa77b41,
      0.94,
    )
    add(new T.TorusGeometry(0.039, 0.004, 5, 16).translate(x, 1.463, 0.189), 0xecd398, 0.97)
    add(new T.OctahedronGeometry(0.026).scale(1, 1, 0.58).translate(x, 1.463, 0.19), brass, 0.94)
    for (const depth of [0.11, 0.157]) {
      add(
        grid(10, 1, (u, v) => [
          u * x,
          1.46 - depth * (1 - u * u) + 0.005 * v,
          0.254 - 0.067 * u * u,
        ]),
        0x997749,
        0.87,
      )
    }
    // Folded front panels fall from the clasps and flare over the hem.
    add(
      grid(9, 6, (u, v) => {
        const gather = 1 - v
        return [
          side * (0.01 + 0.045 * gather + u * (0.235 + 0.05 * gather)),
          0.024 + 1.416 * v - 0.056 * Math.sin(u * 3.14) * v,
          0.263 -
            0.168 * u * u +
            0.026 * Math.cos(u * 13 + v) +
            0.032 * gather -
            0.063 * v +
            0.042 * v ** 5,
        ]
      }),
      0x302925,
    )
  }
  const g = mergeGeometries(pieces)
  pieces.forEach((p) => p.dispose())
  return g
}

export function attendants() {
  const uniforms = { time: { value: 0 }, visitor: { value: new T.Vector3() } }
  const material = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `
      attribute vec4 finish;
      uniform float time;
      uniform vec3 visitor;
      varying vec4 vFinish;
      varying vec3 vNormal,vEye;
      void main(){
        vec3 p=position;
        vec3 anchor=instanceMatrix[3].xyz;
        float variation=sin(anchor.x*5.32+anchor.z*11.77);
        float proximity=1.-smoothstep(1.32,4.88,abs(visitor.z-anchor.z));
        float bow=proximity*(1.-smoothstep(7.5,10.,abs(visitor.x-anchor.x)));
        float turn=bow*(.22+.29*smoothstep(1.38,1.78,p.y))*smoothstep(.83,1.4,p.y);
        turn+=.008*sin(time*1.7+variation*9.)*smoothstep(1.12,1.73,p.y);
        mat2 lean=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
        p.yz=lean*(p.yz-vec2(1.2,0.))+vec2(1.2,0.);
        vec3 n=normal;
        n.yz=lean*n.yz;
        vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);
        vNormal=normalize(mat3(modelMatrix*instanceMatrix)*n);
        vEye=cameraPosition-world.xyz;
        vFinish=finish;
        vFinish.rgb*=vec3(.92+.19*variation,1.,.98-.34*variation);
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      varying vec4 vFinish;
      varying vec3 vNormal,vEye;
      void main(){
        vec3 n=normalize(vNormal),v=normalize(vEye);
        if(dot(n,v)<0.)n=-n;
        vec3 r=reflect(-v,n);
        float edge=pow(1.-clamp(dot(v,n),0.,1.),3.);
        float light=max(dot(n,normalize(vec3(.34,.75,-.9))),0.);
        float key=pow(max(0.,dot(r,normalize(vec3(-.4,.8,-.22)))),16.);
        float strip=pow(max(0.,1.-abs(abs(r.x)-.74)),17.);
        float bounce=pow(max(0.,dot(n,normalize(vec3(-.61,.42,.54)))),3.);
        vec3 cloth=vFinish.rgb*(.38+.91*light+.8*bounce)
          +vec3(.046,.105,.081)*edge*light+vec3(.014,.009,.003)*bounce;
        vec3 metal=vFinish.rgb*(.069+.23*light+key*3.+strip*1.38)+vec3(.76,.99,.7)*edge*.42;
        vec3 color=mix(cloth,metal,vFinish.w);
        color+=vec3(.003,.004,.004)*(1.-vFinish.w);
        color+=vec3(.007,.023,.016)*smoothstep(5.,24.,length(vEye));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.InstancedMesh(attire(), material, procession.rows * 2)
  const transform = new T.Object3D()
  let index = 0
  for (const s of sides)
    for (let j = 0; j < procession.rows; j++) {
      const { x, start, run } = flight
      transform.position.set(
        x + s * procession.offset,
        stairHeight(2 * j + 1) + 0.056,
        start + run * (2 * j + 1),
      )
      transform.rotation.y = -s * (1.22 + 0.095 * Math.sin(7.92 * j + 3 * s))
      transform.scale.set(1, 0.968 + 0.033 * Math.cos(j * 3.34 + s), 1)
      transform.updateMatrix()
      mesh.setMatrixAt(index++, transform.matrix)
    }
  mesh.name = 'Procession'
  return {
    mesh,
    update(time: number, eye: T.Vector3) {
      uniforms.time.value = time
      uniforms.visitor.value.copy(eye)
    },
  }
}
