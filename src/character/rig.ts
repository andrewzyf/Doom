import * as T from 'three'
import { polygon } from '../render/kit'

// A rigid skin for articulated plate armour. Bake every piece into the bind
// pose and draw a single mesh per rig, including all the finger segments.
type Finish = [color: number, metal: number, roughness: number, glow?: number]
export const metal = {
  pewter: [0x68706e, 0.88, 0.32],
  steel: [0x899599, 0.87, 0.28],
  silver: [0xc3ccca, 0.93, 0.21],
  iron: [0x475259, 0.82, 0.36],
  black: [0x1b2226, 0.77, 0.45],
  brass: [0xb58948, 0.84, 0.32],
  gold: [0xf3d398, 0.89, 0.25],
  leather: [0x211b1a, 0.04, 0.86],
  seam: [0x080c0e, 0.08, 0.82],
  wool: [0x0f3025, 0.01, 0.9],
  fold: [0x163d2d, 0.01, 0.8],
  trim: [0x396245, 0.08, 0.71],
  woven: [0x223632, 0.2, 0.73],
  jade: [0x167452, 0.42, 0.27, 0.45],
  gem: [0x81ffcd, 0.18, 0.16, 1],
} satisfies Record<string, Finish>

type Point = [number, number, number]
type Section = [y: number, rx: number, rz: number, cz?: number, cx?: number]

// Rows go upwards, columns run from the left to the right of the front face.
export function grid(u: number, v: number, sample: (s: number, t: number) => Point) {
  const coords: number[] = [],
    indices: number[] = []
  for (let j = 0; j <= v; j++)
    for (let i = 0; i <= u; i++) {
      coords.push(...sample(i / u, j / v))
      const a = j * (u + 1) + i
      if (j < v && i < u) indices.push(a, a + 1, a + u + 1, a + 1, a + u + 2, a + u + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
export function loft(rows: Section[], n = 20, round = 1, pleat = 0) {
  const shape = (f: number) => Math.sign(f) * Math.pow(Math.abs(f), round)
  return grid(n, rows.length - 1, (u, v) => {
    const [y, x, z, cz = 0, cx = 0] = rows[Math.round(v * (rows.length - 1))]
    const a = (u - 0.5) * Math.PI * 2,
      r = 1 + pleat * Math.cos(12 * a + y * 6)
    return [cx + x * r * shape(Math.sin(a)), y, cz + z * r * shape(Math.cos(a))]
  })
}

export class Rig {
  root = new T.Bone()
  private bones = [this.root]
  private pos: number[] = []
  private normal: number[] = []
  private tone: number[] = []
  private finish: number[] = []
  private weights: number[] = []
  private joints: number[] = []
  private indices: number[] = []
  joint(parent: T.Bone, x = 0, y = 0, z = 0) {
    const bone = new T.Bone()
    bone.position.set(x, y, z)
    parent.add(bone)
    this.bones.push(bone)
    return bone
  }
  add(bone: T.Bone, f: Finish, g: T.BufferGeometry, x = 0, y = 0, z = 0) {
    bone.updateWorldMatrix(true, false)
    g.translate(x, y, z).applyMatrix4(bone.matrixWorld)
    const p = g.getAttribute('position'),
      n = g.getAttribute('normal')
    const base = this.pos.length / 3,
      id = this.bones.indexOf(bone),
      color = new T.Color(f[0])
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i))
      this.normal.push(n.getX(i), n.getY(i), n.getZ(i))
      this.tone.push(color.r, color.g, color.b)
      this.finish.push(f[1], f[2], f[3] ?? 0)
      this.joints.push(id, 0, 0, 0)
      this.weights.push(1, 0, 0, 0)
    }
    const index = g.getIndex()
    for (let j = 0; j < (index?.count ?? p.count); j++)
      this.indices.push(base + (index ? index.getX(j) : j))
    g.dispose()
  }
  orb(b: T.Bone, f: Finish, p: Point, size: Point, n = 12) {
    this.add(b, f, new T.SphereGeometry(1, n, Math.max(5, n / 2)).scale(...size), ...p)
  }
  plate(b: T.Bone, f: Finish, shape: number[][], z: number, d = 0.003, bevel = 0.001) {
    this.add(b, f, polygon(shape, d, bevel), 0, 0, z)
  }
  rod(b: T.Bone, f: Finish, a: Point, end: Point, w: number, n = 7) {
    const v = new T.Vector3(...a),
      dir = new T.Vector3(...end).sub(v)
    const mid = v.addScaledVector(dir, 0.5)
    const g = new T.CylinderGeometry(w, w, dir.length(), n)
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()),
    )
    this.add(b, f, g, mid.x, mid.y, mid.z)
  }
  disc(b: T.Bone, f: Finish, x: number, y: number, z: number, r: number, d: number, n = 24) {
    this.add(b, f, new T.CylinderGeometry(r, r, d, n).rotateX(Math.PI / 2), x, y, z)
  }
  mesh() {
    const g = new T.BufferGeometry()
    for (const [key, values] of [
      ['position', this.pos],
      ['normal', this.normal],
      ['tint', this.tone],
      ['finish', this.finish],
    ] as const)
      g.setAttribute(key, new T.Float32BufferAttribute(values, 3))
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.joints, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weights, 4))
    g.setIndex(this.indices)
    const mesh = new T.SkinnedMesh(g, costumeMaterial())
    mesh.frustumCulled = false
    mesh.add(this.root)
    mesh.updateMatrixWorld()
    mesh.bind(new T.Skeleton(this.bones))
    return mesh
  }
}

// Analytic softbox reflections keep the silhouette legible against bright
// glass. Light is in camera space. Brushed detail follows the bind pose.
function costumeMaterial() {
  return new T.ShaderMaterial({
    uniforms: { charge: { value: 0 }, detail: { value: 1 } },
    side: T.DoubleSide,
    vertexShader: `
      #include <skinning_pars_vertex>
      attribute vec3 tint,finish;
      varying vec3 vTint,vFinish,vN,vEye,vLocal;
      void main(){
        vTint=tint;
        vFinish=finish;
        vLocal=position;
        #include <skinbase_vertex>
        mat4 bone=bindMatrixInverse*boneMatX*bindMatrix;
        vec4 view=modelViewMatrix*bone*vec4(position,1.);
        vN=normalMatrix*mat3(bone)*normal;
        vEye=-view.xyz;
        gl_Position=projectionMatrix*view;
      }
    `,
    fragmentShader: `
      varying vec3 vTint,vFinish,vN,vEye,vLocal;
      uniform float charge,detail;
      void main(){
        vec3 V=normalize(vEye),N=normalize(vN);
        if(dot(N,V)<0.) N=-N;
        vec3 R=reflect(-V,N);
        float m=vFinish.x,rough=vFinish.y;
        float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
        float grain=0.;
        if(detail>.1){
          vec3 p=fract(vLocal*vec3(390.,1810.,621.));
          grain=(fract(52.982*fract(dot(p,vec3(.067,.0058,.33))))-.5)*detail;
        }
        vec3 key=normalize(vec3(-.53,.75,.47));
        float sun=max(0.,dot(N,key));
        float back=max(0.,dot(N,normalize(vec3(.67,.37,-.74))));
        vec3 base=vTint*(1.+grain*.22);
        vec3 diffuse=base*(vec3(.22,.26,.3)+vec3(1.16,1.08,.8)*sun+vec3(.46,.83,.64)*back);
        float band=smoothstep(.14,.41,R.y);
        vec3 env=mix(vec3(.085,.071,.061),vec3(.44,.6,.71),band);
        env+=vec3(.98,.64,.29)*smoothstep(.5,.94,-R.x);
        float lobe=pow(max(dot(R,key),0.),mix(80.,6.,rough));
        float panel=pow(max(0.,1.-abs(R.x-.62)),mix(32.,6.,rough));
        float sliver=pow(max(0.,1.-abs(R.y+.41)),32.);
        env+=vec3(2.6,2.54,2.18)*lobe+vec3(1.9,1.58,.99)*panel+vec3(.38,.7,.67)*sliver;
        vec3 light=mix(diffuse,base*(env+.31*sun),m);
        light+=edge*(.06+.42*back)*vec3(.8,.94,.73)*(.63+m);
        light+=vec3(.09,1.,.57)*(vFinish.z*(.24+charge*2.8)+charge*(.015+.57*m)*max(0.,N.y+.24)*(.31+edge));
        gl_FragColor=vec4(light,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}
export type Costume = ReturnType<Rig['mesh']>
export function disposeRig(mesh: Costume) {
  mesh.skeleton.dispose()
  mesh.material.dispose()
  mesh.geometry.dispose()
}
