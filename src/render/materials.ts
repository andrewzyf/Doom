import { galleryWash } from './galleryLight'
import * as T from 'three'
import { canvas, glass, random } from './glass'
function stoneMap() {
  const n = 512,
    rng = random(2046),
    field = new Float32Array(n * n)
  for (let s = 4; s <= n; s *= 2) {
    const cells = Float32Array.from({ length: s * s }, () => rng() - 0.5)
    const at = (x: number, y: number) => cells[(y % s) * s + (x % s)]
    const a = 0.35 * Math.pow(4 / s, 0.32)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = (i * s) / n,
          y = (j * s) / n,
          k = x | 0,
          l = y | 0,
          dx = x - k,
          dy = y - l
        field[j * n + i] +=
          a *
          ((1 - dy) * (at(k, l) * (1 - dx) + at(k + 1, l) * dx) +
            dy * (at(k, l + 1) * (1 - dx) + at(k + 1, l + 1) * dx))
      }
  }
  const bytes = new Uint8Array(n * n * 4)
  for (let i = 0; i < field.length; i++) {
    const value = field[i]
    bytes[4 * i] = 128 + value * 230
    bytes[4 * i + 1] = 255 * Math.pow(Math.max(0, 1 - Math.abs(value - 0.08) * 28), 2)
    bytes[4 * i + 2] = rng() * 254
    bytes[4 * i + 3] = 255
  }
  const tex = new T.DataTexture(bytes, n, n)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  // DataTexture defaults to nearest magnification, which makes close-up
  // roughness and reflection distortion jump at texel boundaries.
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.needsUpdate = true
  return tex
}
export function palette() {
  const noise = stoneMap()
  const mirror = { value: null as T.Texture | null },
    matrix = { value: new T.Matrix4() },
    reflect = { value: 0 },
    energy = { value: 0 }
  function surface(color: number, roughness: number, metalness: number, floor = false) {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness })
    m.customProgramCacheKey = () => (floor ? 'polished' : 'stone')
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, {
        uGrain: { value: noise },
        uMirror: mirror,
        uVP: matrix,
        uReflection: reflect,
        uEnergy: energy,
      })
      s.vertexShader =
        'varying vec3 vRoom;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `
        vec4 roomVertex = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          roomVertex = instanceMatrix * roomVertex;
        #endif
        vRoom = (modelMatrix * roomVertex).xyz;
        #include <project_vertex>`,
        )
      s.fragmentShader =
        `varying vec3 vRoom;
        uniform sampler2D uGrain,uMirror;
        uniform mat4 uVP;
        uniform float uReflection, uEnergy;
        ${galleryWash}
      ` +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
        #include <color_fragment>
        vec3 p = vRoom;
        vec2 uvRock = (p.xz + p.y*vec2(.73,.92))*.24;
        vec3 grain=texture2D(uGrain,uvRock).rgb;
        vec3 fleck=texture2D(uGrain,uvRock*5.31).rgb;
        float patina=(grain.r-.5)*.76+(fleck.r-.5)*.32+(grain.b-.5)*.16;
        diffuseColor.rgb*=1.+patina+grain.g*(.24+fleck.r);
      `,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+patina*.36,.18,1.);
      `,
          )
          .replace(
            '#include <normal_fragment_maps>',
            `
        #include <normal_fragment_maps>
        normal=normalize(normal+(fleck.rgb-.45)*vec3(.046,.025,.038));
      `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
        if(p.z>galleryStart) {
          outgoingLight=galleryWash(p,diffuseColor.rgb,outgoingLight);
        } else {
        vec3 ap=vec3(abs(p.x),p.y,p.z);
        vec2 col=vec2(ap.x-6.8,mod(p.z+10.6,6.)-3.);
        float nearFloor=smoothstep(-.03,.75,p.y);
        float occlusion=mix(.57+.43*smoothstep(.8,2.0,length(col)),1.,nearFloor);
        float backWash=exp(-.08*abs(p.z+10.)-.16*ap.x);
        float glow=exp(-.6*length(vec3(ap.x-5.35,p.y-2.1,min(abs(p.z+5.35),abs(p.z-6.85)))));
        glow+=exp(-.68*length(ap-vec3(3.8,1.2,13.5)));
        glow+=.65*exp(-.55*length(ap-vec3(3.72,3.25,-10.9)));
        float wall=exp(-.45*abs(ap.x-10.8))*smoothstep(0.,2.,p.y);
        outgoingLight+=diffuseColor.rgb*(vec3(1.,.46,.115)*glow*.93+vec3(.15,.44,.3)*wall);
        outgoingLight*=occlusion*(.46+.3*backWash);
        float recess=length(vec2(ap.x,ap.z+9.72));
        float foot=length(vec2(max(0.,ap.x-.82),max(0.,abs(ap.z+9.6)-.4)));
        if(p.y<1.45){
          outgoingLight*=mix(.27,1.,smoothstep(0.,.76,foot));
          outgoingLight*=mix(.58,1.,smoothstep(0.,1.2,abs(recess-4.85)));
        }
        outgoingLight+=vec3(.014,.099,.052)*uEnergy*backWash/(1.+1.6*dot(ap-vec3(0.,3.65,-9.5),ap-vec3(0.,3.65,-9.5)));
        ${
          floor
            ? `
        vec4 proj = uVP*vec4(p,1.);
        vec2 st=proj.xy/proj.w*.5+.5;
        vec2 distort=(grain.rb+fleck.rb-1.)*vec2(.003,.014);
        vec3 reflected=texture2D(uMirror,clamp(st+distort,.002,.998)).rgb;
        float grazing=1.-abs(normalize(cameraPosition-p).y);
        outgoingLight+=reflected*uReflection*(.095+.58*pow(grazing,3.))*(.9+patina);
        float d=length(p.xz);
        float ripple=pow(max(0.,sin(d*6.8+grain.r*4.)*.5+.5),4.)*(1.-smoothstep(3.,4.,d));
        outgoingLight+=vec3(.12,.75,.28)*ripple*(.055+.54*uEnergy)*fleck.r;
        `
            : ''
        }
        }
        #include <opaque_fragment>`,
          )
    }
    return m
  }
  function pane(slim: boolean, side: boolean, brightness: number) {
    return new T.MeshBasicMaterial({
      map: glass(slim, side),
      color: new T.Color().setScalar(brightness),
      toneMapped: false,
    })
  }
  const glow = canvas(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [f, a] of [
      [0, 1],
      [0.12, 0.74],
      [0.3, 0.34],
      [0.6, 0.095],
      [1, 0],
    ])
      g.addColorStop(f, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const solid = (color: number) => new T.MeshBasicMaterial({ color, toneMapped: false })
  return {
    oak: surface(0x60341f, 0.47, 0.09),
    wine: surface(0x772532, 0.75, 0.08),
    linen: surface(0xd8c197, 0.87, 0.02),
    steel: surface(0xa3b7bc, 0.25, 0.78),
    limestone: surface(0x92806a, 0.55, 0.09),
    stone: surface(0x424744, 0.69, 0.12),
    black: surface(0x182625, 0.42, 0.28),
    iron: surface(0x293530, 0.32, 0.72),
    jade: surface(0x125044, 0.37, 0.38),
    velvet: surface(0x0a3229, 0.8, 0.06),
    bronze: surface(0x795e39, 0.39, 0.73),
    gold: surface(0xc79c56, 0.29, 0.77),
    bright: surface(0xffd590, 0.27, 0.64),
    floor: surface(0x28312f, 0.37, 0.22, true),
    inset: surface(0x162324, 0.36, 0.26, true),
    amber: solid(0xffbc50),
    lamp: solid(0xffedac),
    green: solid(0x70e6ad),
    main: pane(false, false, 1.36),
    side: pane(false, true, 0.65),
    jewel: pane(true, false, 1.23),
    glow,
    noise,
    reflect,
    mirror,
    matrix,
    energy,
  }
}
export type Palette = ReturnType<typeof palette>
