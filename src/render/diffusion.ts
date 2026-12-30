import * as T from 'three'
import type { Quality } from '../game/save'

// Work on the resolved display image. This preserves hardware MSAA, the
// existing PBR tone curve and the independent exposure of the leaded glass.
// Each successive, smaller light field spreads a wider band of highlights.
const vertexShader = `
varying vec2 v;
void main() {
  v=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`
const fragmentShader = `
varying vec2 v;
uniform sampler2D source;
uniform vec2 stepSize;
uniform bool threshold;
vec3 sampleLight(vec2 offset){
  vec3 c=texture2D(source, v+stepSize*offset).rgb;
  if(!threshold) return c;
  float l=dot(c,vec3(.25,.63,.12));
  return c*c*smoothstep(.52,.98,l);
}
void main(){
  vec3 sum=sampleLight(vec2(0.))*4.;
  sum+=sampleLight(vec2(-1.,-1.))+sampleLight(vec2(1.,1.));
  sum+=sampleLight(vec2(-1.,1.))+sampleLight(vec2(1.,-1.));
  sum+=2.*(sampleLight(vec2(-1.,0.))+sampleLight(vec2(1.,0.)));
  sum+=2.*(sampleLight(vec2(0.,1.))+sampleLight(vec2(0.,-1.)));
  gl_FragColor=vec4(sum/16.,1.);
}`
const composite = `
varying vec2 v;
uniform sampler2D frame, core, halo, air, contact;
uniform float intensity, shade;
void main() {
  vec3 c=texture2D(frame,v).rgb;
  // Contact shading yields to lit glass and lamps, which emit their own light.
  if(shade>0.) c*=mix(1.,texture2D(contact,v).r,shade*(1.-smoothstep(.46,.86,dot(c,vec3(.24,.67,.09)))));
  vec3 light=texture2D(core,v).rgb*.26+texture2D(halo,v).rgb*.46+texture2D(air,v).rgb*.52;
  light*=vec3(1.,.94,.71)*intensity;
  float l=dot(c,vec3(.24,.67,.09));
  // A cooler toe and warm highlights, with headroom around the lamps.
  c=mix(vec3(l),c,.93);
  c*=mix(vec3(.89,.97,1.02),vec3(1.05,1.01,.94),smoothstep(.04,.84,l));
  c+=light*(1.-c)*(.84+.53*smoothstep(.0,.38,l));
  vec2 q=v*2.-1.;
  // Less than one display level of noise hides banding in the dark vaults.
  float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor=vec4(c*(1.-.103*dot(q,q))+(n-.5)/255.,1.);
}`

function buffer() {
  return new T.WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false })
}

export class Diffusion {
  private camera = new T.Camera()
  private screen = new T.FramebufferTexture(1, 1)
  private fields = [buffer(), buffer(), buffer()]
  private filter = new T.ShaderMaterial({
    uniforms: {
      source: { value: null as T.Texture | null },
      stepSize: { value: new T.Vector2() },
      threshold: { value: true },
    },
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  })
  private mix = new T.ShaderMaterial({
    uniforms: {
      frame: { value: this.screen },
      core: { value: this.fields[0].texture },
      halo: { value: this.fields[1].texture },
      air: { value: this.fields[2].texture },
      intensity: { value: 1 },
      contact: { value: null as T.Texture | null },
      shade: { value: 0 },
    },
    vertexShader,
    fragmentShader: composite,
    depthTest: false,
    depthWrite: false,
  })
  private quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.filter)
  private enabled = false
  private width = 0
  private height = 0
  constructor() {
    this.quad.frustumCulled = false
  }
  resize(width: number, height: number, quality: Quality) {
    this.enabled = quality !== 'low'
    if (!this.enabled) {
      this.disposeTargets()
      this.width = this.height = 0
      return
    }
    if (width !== this.width || height !== this.height) {
      this.screen.dispose()
      this.screen = new T.FramebufferTexture(width, height)
      this.screen.minFilter = this.screen.magFilter = T.LinearFilter
      this.mix.uniforms.frame.value = this.screen
      this.width = width
      this.height = height
    }
    const scale = quality === 'high' ? 3 : 4
    this.fields.forEach((target, i) => {
      const divisor = scale * 3 ** i
      target.setSize(
        Math.max(2, Math.round(width / divisor)),
        Math.max(2, Math.round(height / divisor)),
      )
    })
  }
  draw(renderer: T.WebGLRenderer, strength: number, contact: T.Texture | null) {
    if (!this.enabled) return
    this.mix.uniforms.contact.value = contact
    this.mix.uniforms.shade.value = contact ? 0.92 : 0
    this.mix.uniforms.intensity.value = strength
    renderer.copyFramebufferToTexture(this.screen)
    this.quad.material = this.filter
    let source: T.Texture = this.screen
    for (const dest of this.fields) {
      const u = this.filter.uniforms
      u.source.value = source
      u.threshold.value = source === this.screen
      u.stepSize.value.set(0.49 / dest.width, 0.49 / dest.height)
      renderer.setRenderTarget(dest)
      renderer.render(this.quad, this.camera)
      source = dest.texture
    }
    renderer.setRenderTarget(null)
    this.quad.material = this.mix
    renderer.render(this.quad, this.camera)
  }
  private disposeTargets() {
    this.fields.forEach((t) => t.dispose())
    this.screen.dispose()
  }
  dispose() {
    this.disposeTargets()
    this.quad.geometry.dispose()
    this.filter.dispose()
    this.mix.dispose()
  }
}
