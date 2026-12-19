import * as T from 'three'

// Radial signed-distance engraving. One transparent draw for the core,
// travelling light, nested rings, moving points and the pointed seal.
export function sigil() {
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { age: { value: 0 }, strength: { value: 0 }, detail: { value: 1 } },
    vertexShader: `
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 v;
      uniform float age,strength,detail;
      float stroke(float d,float w){
        float a=max(.003,fwidth(d));
        return 1.-smoothstep(w-a,w+a,abs(d));
      }
      float poly(float r,float a,float n){
        float s=6.2831853/n;
        return r*cos(mod(a+.5*s,s)-.5*s);
      }
      void main(){
        float a=atan(v.y,v.x),r=length(v);
        float t=age*1.9;
        float oct=poly(r,a+t*.18,8.);
        float marking=stroke(oct-.554,.005)+stroke(oct-.523,.004);
        float wheel=stroke(r-.654,.009)+stroke(r-.404,.006)+stroke(r-.275,.008);
        float glyph=stroke(poly(r,a-t*.46,4.)-.329,.006)+stroke(poly(r,a-t*.46+.7854,4.)-.329,.006);
        float sparks=pow(max(0.,cos(13.*a+t*3.)),42.)*stroke(r-.604-.126*sin(6.*a+t),.014);
        float tick=stroke(sin(32.*a+t),.081)*stroke(r-.705,.025);
        float rune=stroke(abs(sin(6.*a-t))*.13+abs(r-.638)-.099,.006);
        vec3 green=vec3(.15,1.,.61),gold=vec3(1.,.69,.26);
        vec3 rgb=green*(.35*exp(-3.*r*r)+exp(-12.*r*r)+wheel+glyph*.78+sparks*2.);
        rgb+=gold*(marking+detail*(tick+rune))*.81;
        rgb+=vec3(1.3)*exp(-94.*r*r);
        gl_FragColor=vec4(rgb,strength*(1.-smoothstep(.77,.98,r)));
      }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), material)
  mesh.renderOrder = 2
  return mesh
}
