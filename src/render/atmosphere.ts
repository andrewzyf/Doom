import * as T from 'three'
import type { Quality } from '../game/save'
import { random } from './glass'
import { passage } from '../world/room'
import { court } from '../world/layout'

// Drifting motes in a box that wraps around the camera. The particles hold
// their place in the world, so walking moves through them. One draw each.
const vertexShader = `
uniform float seconds, pixels, near, far, size;
uniform vec3 extent, drift;
varying float fade;
void main() {
  vec3 sway=vec3(sin(seconds*.61+position.y*37.),sin(seconds*.43+position.x*29.),cos(seconds*.52+position.z*31.));
  vec3 p=position*extent+drift*seconds+sway*.16;
  p=cameraPosition+mod(p-cameraPosition+extent*.5,extent)-extent*.5;
  vec4 view=viewMatrix*vec4(p,1.);
  float depth=-view.z;
  float inside=step(near,p.z)*step(p.z,far);
  fade=inside*smoothstep(.35,1.3,depth)*(1.-smoothstep(extent.x*.32,extent.x*.5,depth));
  float grain=.55+.9*fract(position.x*91.7+position.z*47.3);
  gl_Position=projectionMatrix*view;
  gl_PointSize=fade>0.?clamp(size*grain*pixels*projectionMatrix[1][1]/max(depth,.3),1.,pixels*.03):0.;
  // Sub-pixel motes dim instead of shimmering.
  fade*=min(1.,size*grain*pixels*projectionMatrix[1][1]/max(depth,.3));
}`
const fragmentShader = `
uniform vec3 tint;
uniform float strength;
varying float fade;
void main() {
  vec2 q=gl_PointCoord*2.-1.;
  float a=fade*strength*pow(max(0.,1.-dot(q,q)),1.6);
  if(a<.004) discard;
  gl_FragColor=vec4(tint*a,a);
}`

function field(
  count: number,
  extent: T.Vector3Tuple,
  drift: T.Vector3Tuple,
  size: number,
  tint: number,
  strength: number,
  near: number,
  far: number,
) {
  const rng = random(count + 77)
  const geometry = new T.BufferGeometry()
  const seeds = Float32Array.from({ length: count * 3 }, () => rng())
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const points = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms: {
        seconds: { value: 0 },
        pixels: { value: 1 },
        near: { value: near },
        far: { value: far },
        size: { value: size },
        extent: { value: new T.Vector3(...extent) },
        drift: { value: new T.Vector3(...drift) },
        tint: { value: new T.Color(tint).convertLinearToSRGB() },
        strength: { value: strength },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    }),
  )
  points.frustumCulled = false
  points.renderOrder = 5
  return points
}

const share = { low: 0.25, medium: 0.6, high: 1 }
export class Atmosphere {
  group = new T.Group()
  private threshold = court.bounds.front
  // Light snow settles over the court. It never crosses the gate.
  private snow = field(
    2600,
    [26, 15, 26],
    [0.42, -0.74, 0.27],
    0.021,
    0xffe9d6,
    0.8,
    this.threshold + 0.45,
    1000,
  )
  // Fine dust hangs in the wings. The main hall keeps its own lit motes.
  private dust = field(
    900,
    [13, 8, 13],
    [0.022, 0.014, -0.018],
    0.0075,
    0xffd699,
    0.5,
    passage.at[1] + 0.5,
    this.threshold - 0.2,
  )
  constructor() {
    this.group.add(this.snow, this.dust)
  }
  configure(q: Quality) {
    for (const p of [this.snow, this.dust])
      p.geometry.setDrawRange(
        0,
        Math.round(p.geometry.getAttribute('position').count * share[q]),
      )
  }
  update(time: number, pixels: number, outside: boolean, inside: boolean) {
    this.snow.visible = outside
    this.dust.visible = inside
    for (const p of [this.snow, this.dust]) {
      p.material.uniforms.seconds.value = time
      p.material.uniforms.pixels.value = pixels
    }
  }
}
