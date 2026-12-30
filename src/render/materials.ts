import { caustics } from './caustics'
import { galleryWash } from './galleryLight'
import * as T from 'three'
import { canvas, glass, random } from './glass'
import { stained, weave, type Design } from './stained'

// Hangings pivot at the top edge of their own UVs. Shared with Low.
export const sway = `
        float hang=1.-uv.y;
        float phase=position.x*1.3+position.z*1.7+float(gl_InstanceID)*2.1;
        transformed+=normal*hang*(.05*sin(seconds*1.15+phase*.6)+.045*sin(seconds*2.3-uv.y*6.+phase+uv.x*2.6));`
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
    seconds = { value: 0 },
    energy = { value: 0 },
    charge = { value: 0 },
    pixels = { value: 1 }
  function surface(
    color: number,
    roughness: number,
    metalness: number,
    floor = false,
    cloth?: T.Texture,
  ) {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness })
    if (cloth) {
      m.map = cloth
      m.side = T.DoubleSide
      m.userData.cloth = true
    }
    m.customProgramCacheKey = () => (floor ? 'polished' : cloth ? 'cloth' : 'stone')
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, {
        uGrain: { value: noise },
        windowPattern: { value: jewel.map },
        uMirror: mirror,
        uVP: matrix,
        uReflection: reflect,
        uEnergy: energy,
        seconds,
        charge,
      })
      if (cloth)
        s.vertexShader =
          'uniform float seconds;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + sway)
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
        ${caustics}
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

        float wall=exp(-.45*abs(ap.x-10.8))*smoothstep(0.,2.,p.y);
        outgoingLight+=diffuseColor.rgb*(vec3(1.,.46,.115)*glow*.93+vec3(.15,.44,.3)*wall);
        outgoingLight*=occlusion*(.46+.3*backWash);
        outgoingLight=throneWash(p,outgoingLight);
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
        outgoingLight+=reflected*uReflection*(.083+.43*pow(grazing,3.))*(.9+patina);
        outgoingLight+=sealLight(p.xz,grain,fleck,uEnergy);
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
  const stain = (design: Design, brightness: number) =>
    new T.MeshBasicMaterial({
      map: stained(design),
      color: new T.Color().setScalar(brightness),
      toneMapped: false,
    })
  const vessel = new T.MeshBasicMaterial({
    color: 0xbdf4ee,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    toneMapped: false,
  })
  const solid = (color: number) => new T.MeshBasicMaterial({ color, toneMapped: false })
  const jewel = pane(true, false, 0.89)
  const crown = jewel.clone(),
    verde = jewel.clone()
  crown.color.setRGB(1.86, 1.32, 0.38)
  verde.color.setRGB(0.62, 1.21, 0.72)
  return {
    crown,
    verde,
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
    floor: surface(0x202c2b, 0.34, 0.22, true),
    inset: surface(0x112220, 0.34, 0.26, true),
    // One family of finishes per wing.
    walnut: surface(0x3a2013, 0.5, 0.06),
    parchment: surface(0x7d6340, 0.82, 0.02),
    plum: surface(0x46263c, 0.78, 0.04),
    midnight: surface(0x171a30, 0.5, 0.14),
    slate: surface(0x46525e, 0.72, 0.1),
    soot: surface(0x17191e, 0.55, 0.26),
    tile: surface(0x5f787e, 0.36, 0.16),
    hull: surface(0x13242e, 0.38, 0.42),
    frostwork: surface(0x66727f, 0.6, 0.08),
    shade: surface(0x1d2534, 0.44, 0.22),
    sandstone: surface(0x83684e, 0.68, 0.05),
    umber: surface(0x2c1d18, 0.46, 0.2),
    gunmetal: surface(0x4b545b, 0.42, 0.5),
    crimson: surface(0x5a1f22, 0.76, 0.05),
    indigo: surface(0x262b45, 0.86, 0.04),
    leaf: surface(0x2c5a34, 0.86, 0.02),
    drape: surface(0xffffff, 0.9, 0.02, false, weave('#5a1d33', '#d9a55c')),
    banner: surface(0xffffff, 0.88, 0.02, false, weave('#22315e', '#d8b06a')),
    pennon: surface(0xffffff, 0.88, 0.02, false, weave('#7a211c', '#d9a24c')),
    honey: stain('honey', 0.92),
    rose: stain('rose', 0.95),
    forge: stain('forge', 0.86),
    flux: stain('flux', 0.86),
    frost: stain('frost', 0.84),
    dawn: stain('dawn', 0.94),
    vessel,
    ember: solid(0xff6a22),
    violet: solid(0x9d7bff),
    cyan: solid(0x6fe9ff),
    charge,
    pixels,
    amber: solid(0xffbc50),
    lamp: solid(0xffedac),
    green: solid(0x70e6ad),
    main: pane(false, false, 1.08),
    side: pane(false, true, 0.59),
    jewel,
    glow,
    noise,
    reflect,
    mirror,
    matrix,
    energy,
    seconds,
  }
}
export type Palette = ReturnType<typeof palette>
