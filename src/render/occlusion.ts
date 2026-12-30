import * as T from 'three'

// Contact shading for High. A half-resolution depth pass of the solid
// scene drives a small spiral kernel, then two depth-aware blurs. Panes of
// light, smoke and flames live on their own layer and never cast it.
export const luminousLayer = 1

const vertexShader = `
varying vec2 v;
void main() { v=uv; gl_Position=vec4(position.xy,0.,1.); }`
const gather = `
varying vec2 v;
uniform sampler2D depth;
uniform mat4 lens, inverseLens;
uniform vec2 texel;
const float radius=1.05;
vec3 at(vec2 uv){
  vec4 p=inverseLens*vec4(vec3(uv,texture2D(depth,uv).r)*2.-1.,1.);
  return p.xyz/p.w;
}
void main(){
  if(texture2D(depth,v).r>.99999){ gl_FragColor=vec4(1.); return; }
  vec3 p=at(v);
  // Choose the nearer neighbour on each axis, so edges keep clean normals.
  vec3 r=at(v+vec2(texel.x,0.))-p, l=p-at(v-vec2(texel.x,0.));
  vec3 u=at(v+vec2(0.,texel.y))-p, d=p-at(v-vec2(0.,texel.y));
  vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l, abs(u.z)<abs(d.z)?u:d));
  float spin=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float reach=min(.22,radius*lens[1][1]*.5/-p.z);
  float sum=0.;
  for(int i=0;i<12;i++){
    float f=(float(i)+.5)/12.;
    float a=spin+float(i)*2.3999632;
    vec3 q=at(v+vec2(cos(a)*texel.x/texel.y,sin(a))*f*reach)-p;
    float dist=dot(q,q);
    float range=max(0.,1.-dist/(radius*radius));
    sum+=range*range*max(0.,dot(n,q)-.012-.0022*-p.z)/(sqrt(dist)+.02);
  }
  float open=pow(clamp(1.-sum*.34,0.,1.),1.7);
  gl_FragColor=vec4(vec3(mix(open,1.,smoothstep(16.,34.,-p.z))),1.);
}`
const smooth = `
varying vec2 v;
uniform sampler2D depth, source;
uniform vec2 stepSize;
uniform vec2 planes;
float away(vec2 uv){
  float z=texture2D(depth,uv).r*2.-1.;
  return 2.*planes.x*planes.y/(planes.y+planes.x-z*(planes.y-planes.x));
}
void main(){
  float z=away(v), sum=0., weight=0.;
  for(int i=-3;i<=3;i++){
    vec2 uv=v+stepSize*float(i);
    float w=exp(-float(i*i)*.16)*max(0.,1.-abs(away(uv)-z)/(.05+.03*z));
    sum+=texture2D(source,uv).r*w;
    weight+=w;
  }
  gl_FragColor=vec4(vec3(sum/max(weight,.0001)),1.);
}`

export class Occlusion {
  enabled = false
  private solid = new T.WebGLRenderTarget(2, 2, {
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthTexture: new T.DepthTexture(2, 2, T.UnsignedIntType),
  })
  private raw = new T.WebGLRenderTarget(2, 2, { depthBuffer: false })
  private soft = new T.WebGLRenderTarget(2, 2, { depthBuffer: false })
  private flat = new T.MeshBasicMaterial({ colorWrite: false, fog: false })
  private gather = this.pass(gather, {
    lens: { value: new T.Matrix4() },
    inverseLens: { value: new T.Matrix4() },
    texel: { value: new T.Vector2() },
  })
  private smooth = this.pass(smooth, {
    source: { value: null },
    stepSize: { value: new T.Vector2() },
    planes: { value: new T.Vector2() },
  })
  private quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.gather)
  private eye = new T.Camera()
  constructor() {
    this.quad.frustumCulled = false
  }
  private pass(fragmentShader: string, uniforms: Record<string, T.IUniform>) {
    return new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { depth: { value: this.solid.depthTexture }, ...uniforms },
      depthTest: false,
      depthWrite: false,
    })
  }
  get texture() {
    return this.enabled ? this.raw.texture : null
  }
  resize(width: number, height: number, enabled: boolean) {
    this.enabled = enabled
    const w = enabled ? Math.max(2, Math.round(width / 2)) : 2,
      h = enabled ? Math.max(2, Math.round(height / 2)) : 2
    for (const t of [this.solid, this.raw, this.soft]) t.setSize(w, h)
  }
  draw(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
    if (!this.enabled) return
    const mask = camera.layers.mask
    camera.layers.set(0)
    scene.overrideMaterial = this.flat
    renderer.setRenderTarget(this.solid)
    renderer.render(scene, camera)
    scene.overrideMaterial = null
    camera.layers.mask = mask

    const { width, height } = this.solid
    const g = this.gather.uniforms,
      s = this.smooth.uniforms
    g.lens.value.copy(camera.projectionMatrix)
    g.inverseLens.value.copy(camera.projectionMatrixInverse)
    g.texel.value.set(1 / width, 1 / height)
    s.planes.value.set(camera.near, camera.far)
    const run = (material: T.ShaderMaterial, target: T.WebGLRenderTarget) => {
      this.quad.material = material
      renderer.setRenderTarget(target)
      renderer.render(this.quad, this.eye)
    }
    run(this.gather, this.raw)
    s.source.value = this.raw.texture
    s.stepSize.value.set(1 / width, 0)
    run(this.smooth, this.soft)
    s.source.value = this.soft.texture
    s.stepSize.value.set(0, 1 / height)
    run(this.smooth, this.raw)
    renderer.setRenderTarget(null)
  }
  dispose() {
    this.solid.depthTexture?.dispose()
    for (const t of [this.solid, this.raw, this.soft]) t.dispose()
    for (const m of [this.flat, this.gather, this.smooth]) m.dispose()
    this.quad.geometry.dispose()
  }
}
