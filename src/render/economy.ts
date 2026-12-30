import { caustics } from './caustics'
import { galleryWash } from './galleryLight'
import * as T from 'three'
import { sway, type Palette } from './materials'

// A single diffuse/Blinn pass for Low. No environment lookup, shadow
// samples or offscreen reflection buffer. Keep the same artwork and scale.
export function economy(root: T.Object3D, palette: Palette) {
  const substitutes = new Map<T.MeshStandardMaterial, T.MeshBasicMaterial>()
  const originals = new Map<T.Mesh, T.MeshStandardMaterial>()
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || !(obj.material instanceof T.MeshStandardMaterial)) return
    const mat = obj.material
    originals.set(obj, mat)
    if (substitutes.has(mat)) return
    const cloth = mat.userData.cloth === true
    const basic = new T.MeshBasicMaterial({ color: mat.color, map: mat.map, side: mat.side })
    basic.customProgramCacheKey = () => (cloth ? 'plain-cloth' : 'plain')
    basic.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, {
        grain: { value: palette.noise },
        windowPattern: { value: palette.jewel.map },
        energy: palette.energy,
        charge: palette.charge,
        seconds: palette.seconds,
        metal: { value: mat.metalness },
      })
      if (cloth)
        s.vertexShader =
          'uniform float seconds;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + sway)
      s.vertexShader =
        'varying vec3 roomP, roomN;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `
        vec4 pos=vec4(transformed,1.);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          pos=instanceMatrix*pos;
          n=mat3(instanceMatrix)*n;
        #endif
        roomP=(modelMatrix*pos).xyz;
        roomN=normalize(mat3(modelMatrix)*n);
        #include <project_vertex>`,
        )
      s.fragmentShader =
        'varying vec3 roomP, roomN; uniform sampler2D grain; uniform float metal,energy;\n' +
        galleryWash +
        caustics +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 lit=normalize(vec3(5.,10.,-6.));
        vec3 halfway=normalize(lit+normalize(cameraPosition-roomP));
        float spec=pow(max(0.,dot(halfway,roomN)),18.)*metal;
        vec3 patina=texture2D(grain,.32*(roomP.xz+roomP.y*vec2(.75,.92))).rgb;
        float lambert=max(dot(roomN,lit),0.);
        vec3 p=vec3(abs(roomP.x),roomP.y,roomP.z);
        float f=length(p-vec3(0.,3.,-8.));
        float pool=1./(1.+.28*f*f);
        outgoingLight=diffuseColor.rgb*(.58+.7*patina.x+.17*patina.y)*
          (.32+vec3(.68,.6,.46)*lambert+vec3(.85,.48,.17)*pool+spec*1.6)
          + vec3(.02,.21,.12)*energy/(1.+.28*dot(p,p));
        if(roomP.z>galleryStart) outgoingLight=galleryWash(roomP,diffuseColor.rgb,outgoingLight*1.6);
        else {
          outgoingLight=throneWash(roomP,outgoingLight);
          if(roomP.y<.013 && roomP.y>=0. && dot(roomP.xz,roomP.xz)<17.) {
            vec2 detail=roomP.xz*.24;
            outgoingLight+=sealLight(roomP.xz,texture2D(grain,detail).rgb,texture2D(grain,detail*5.31).rgb,energy);
          }
        }
        #include <opaque_fragment>`,
        )
    }
    substitutes.set(mat, basic)
  })
  return {
    apply(low: boolean) {
      for (const [mesh, mat] of originals) mesh.material = low ? substitutes.get(mat)! : mat
    },
    dispose() {
      substitutes.forEach((m) => m.dispose())
      originals.forEach((m) => m.dispose())
    },
  }
}
