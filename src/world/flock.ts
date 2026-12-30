import * as T from 'three'
import { random } from '../render/glass'
import type { Palette } from '../render/materials'

// Birds wheel over the towers. Path, banking and wingbeat run in the shader.
export function flock(m: Palette, count = 26) {
  const rng = random(619)
  const bird = [
    // Body, then a two-part wing on each side. The last value is the span.
    [0, 0, 0.3, 0], [-0.05, 0, -0.12, 0], [0.05, 0, -0.12, 0],
    [-0.05, 0, -0.1, 0], [0, 0, -0.34, 0], [0.05, 0, -0.1, 0],
    ...[-1, 1].flatMap((s) => [
      [0, 0, 0.13, 0], [s * 0.34, 0, 0.1, 0.45], [0, 0, -0.1, 0],
      [0, 0, -0.1, 0], [s * 0.34, 0, 0.1, 0.45], [s * 0.32, 0, -0.1, 0.45],
      [s * 0.34, 0, 0.1, 0.45], [s * 0.78, 0, -0.08, 1], [s * 0.32, 0, -0.1, 0.45],
    ]),
  ]
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(bird.flatMap((p) => p.slice(0, 3)), 3))
  g.setAttribute('span', new T.Float32BufferAttribute(bird.map((p) => p[3]), 1))
  const seed = Float32Array.from({ length: count * 4 }, () => rng())
  g.setAttribute('seed', new T.InstancedBufferAttribute(seed, 4))
  g.instanceCount = count
  const mesh = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: { seconds: m.seconds },
      side: T.DoubleSide,
      transparent: true,
      vertexShader: `
attribute float span;
attribute vec4 seed;
uniform float seconds;
varying float far;
void main(){
  float dir=seed.w>.28?1.:-1.;
  float radius=9.+seed.x*15.;
  float a=dir*seconds*(.13+.09*seed.y)*14./radius+seed.z*6.2832;
  vec3 center=vec3(26.6+(seed.y-.5)*17.,13.+seed.x*9.+1.4*sin(seconds*.23+seed.z*9.),70.+(seed.w-.5)*18.);
  vec3 at=center+vec3(cos(a),0.,sin(a)*.8)*radius;
  // Beat in short runs, then glide on a shallow raised wing.
  float run=smoothstep(-.1,.4,sin(seconds*.62+seed.y*20.));
  float lift=mix(.17,.72*sin(seconds*(8.4+2.*seed.x)-span*.8),run);
  vec3 p=position*1.6;
  p.y+=abs(position.x)*lift;
  float bank=-dir*.42;
  p.xy=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*p.xy;
  vec2 fwd=normalize(dir*vec2(-sin(a),cos(a)*.8));
  vec3 world=at+vec3(fwd.y*p.x+fwd.x*p.z,p.y,-fwd.x*p.x+fwd.y*p.z);
  vec4 view=viewMatrix*vec4(world,1.);
  far=-view.z;
  gl_Position=projectionMatrix*view;
}`,
      fragmentShader: `
varying float far;
void main(){
  gl_FragColor=vec4(vec3(.055,.06,.085)+vec3(.12,.1,.12)*smoothstep(15.,60.,far),1.-.4*smoothstep(30.,62.,far));
}`,
    }),
  )
  mesh.frustumCulled = false
  return mesh
}
