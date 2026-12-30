import * as T from 'three'
import { random } from './glass'
import type { Palette } from './materials'

// Small particle effects whose motion runs entirely in the vertex shader.
// Each is one draw call and needs no per-frame uploads.
const pointFragment = `
uniform vec3 tint;
varying float fade;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float a=fade*pow(max(0.,1.-dot(q,q)),1.4);
  if(a<.004) discard;
  gl_FragColor=vec4(tint*a,a);
}`
const sizing = `
  float scale=pixels*projectionMatrix[1][1]/max(.3,-view.z);
  gl_PointSize=clamp(size*scale,1.,pixels*.05);
  fade*=min(1.,size*scale);`

function points(
  geometry: T.BufferGeometry,
  vertexShader: string,
  tint: number,
  uniforms: Record<string, T.IUniform>,
) {
  const mesh = new T.Points(
    geometry,
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: pointFragment,
      uniforms: { tint: { value: new T.Color(tint).convertLinearToSRGB() }, ...uniforms },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  return mesh
}

// Embers above a fire, or bubbles in a vessel.
export function plume(
  m: Palette,
  origins: number[][],
  o: {
    count: number
    spread: [number, number, number]
    rise: number
    speed: number
    sway: number
    size: number
    tint: number
  },
) {
  const rng = random(o.count * 7 + origins.length)
  const at: number[] = [],
    seed: number[] = []
  for (let i = 0; i < o.count; i++) {
    const base = origins[i % origins.length]
    for (let j = 0; j < 3; j++) at.push(base[j] + (rng() - 0.5) * o.spread[j])
    seed.push(rng(), rng())
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('seed', new T.Float32BufferAttribute(seed, 2))
  return points(
    g,
    `
attribute vec2 seed;
uniform float seconds,pixels,size,rise,speed,sway;
varying float fade;
void main(){
  float life=fract(seed.x+seconds*speed*(.6+.8*seed.y));
  vec3 p=position;
  p.y+=life*rise;
  p.xz+=sway*life*vec2(sin(seconds*1.9+seed.x*40.),cos(seconds*1.5+seed.y*40.));
  vec4 view=viewMatrix*modelMatrix*vec4(p,1.);
  fade=smoothstep(0.,.12,life)*(1.-life);
  gl_Position=projectionMatrix*view;
  ${sizing}
}`,
    o.tint,
    {
      seconds: m.seconds,
      pixels: m.pixels,
      size: { value: o.size },
      rise: { value: o.rise },
      speed: { value: o.speed },
      sway: { value: o.sway },
    },
  )
}

// Sparks thrown from one spot. Set since to the seconds after the strike.
export function burst(m: Palette, origin: number[], count: number, tint: number) {
  const rng = random(count * 31)
  const at: number[] = [],
    velocity: number[] = []
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2,
      v = 0.7 + rng() * 2.3
    at.push(...origin)
    velocity.push(Math.cos(a) * v, 1 + rng() * 2.4, Math.sin(a) * v)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('velocity', new T.Float32BufferAttribute(velocity, 3))
  const since = { value: 9 }
  const mesh = points(
    g,
    `
attribute vec3 velocity;
uniform float since,pixels,size;
varying float fade;
void main(){
  vec3 p=position+velocity*since+vec3(0.,-4.4*since*since,0.);
  vec4 view=viewMatrix*modelMatrix*vec4(p,1.);
  fade=max(0.,1.-since*1.35);
  gl_Position=projectionMatrix*view;
  ${sizing}
}`,
    tint,
    { since, pixels: m.pixels, size: { value: 0.022 } },
  )
  return { mesh, since }
}

// Crackling ribbons between pairs of points, re-struck many times a second.
export function arcs(m: Palette, pairs: [number[], number[]][]) {
  const steps = 20
  const place: number[] = [],
    from: number[] = [],
    to: number[] = [],
    index: number[] = []
  pairs.forEach(([a, b], n) => {
    for (let i = 0; i <= steps; i++)
      for (const s of [-1, 1]) {
        place.push(i / steps, s, n)
        from.push(...a)
        to.push(...b)
      }
    for (let i = 0; i < steps; i++) {
      const v = (n * (steps + 1) + i) * 2
      index.push(v, v + 1, v + 2, v + 2, v + 1, v + 3)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(place, 3))
  g.setAttribute('from', new T.Float32BufferAttribute(from, 3))
  g.setAttribute('to', new T.Float32BufferAttribute(to, 3))
  g.setIndex(index)
  const mesh = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: { seconds: m.seconds, power: m.charge, pixels: m.pixels },
      vertexShader: `
attribute vec3 from,to;
uniform float seconds,power,pixels;
varying float edge,glow;
float h(float n){return fract(sin(n*127.1)*43758.5453)*2.-1.;}
vec3 bolt(float f,float n){
  float beat=floor(seconds*17.+n*3.);
  float k=f*9., i=floor(k), u=fract(k);
  vec3 jag=mix(vec3(h(i+beat*7.+n),h(i+beat*13.+n*2.),h(i+beat*3.+n*5.)),
    vec3(h(i+1.+beat*7.+n),h(i+1.+beat*13.+n*2.),h(i+1.+beat*3.+n*5.)),u);
  return mix(from,to,f)+jag*.52*sin(3.14159*clamp(f,0.,1.));
}
void main(){
  float f=position.x,n=position.z;
  vec4 a=modelViewMatrix*vec4(bolt(f,n),1.);
  vec4 b=modelViewMatrix*vec4(bolt(f+.02,n),1.);
  vec2 d=normalize(b.xy-a.xy+vec2(1e-5));
  edge=position.y;
  float on=step(.34,fract(sin(floor(seconds*5.+n*1.7)*91.7+n*37.)*4375.5));
  glow=power*on;
  // Never thinner than about three pixels, or distant bolts break into dashes.
  float px=-a.z*2./(projectionMatrix[1][1]*max(pixels,1.));
  a.xy+=vec2(-d.y,d.x)*position.y*max(.062,1.7*px);
  gl_Position=projectionMatrix*a;
}`,
      fragmentShader: `
varying float edge,glow;
void main(){
  float core=1.-abs(edge);
  float a=glow*(pow(core,2.)*.55+smoothstep(.7,1.,core));
  if(a<.004) discard;
  gl_FragColor=vec4(mix(vec3(.24,.78,.95),vec3(.93,1.,1.),smoothstep(.6,1.,core))*a,a);
}`,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 6
  return mesh
}
