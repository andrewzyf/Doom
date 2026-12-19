import * as T from 'three'
import { top, dais } from '../world/room'
import { duration, type PerformanceState } from '../game/performance'
import type { Quality } from '../game/save'
import { Rig, loft, metal as f } from './rig'
import { leg, arm } from './armour'
import { regalia, mantle } from './regalia'

const { lerp, smoothstep: smooth, clamp } = T.MathUtils

// Ground the animated figure without regenerating the palace shadow map.
// Both boot contacts fit in one transparent pass on the flat top tread.
function contact() {
  const plane = new T.Mesh(
    new T.PlaneGeometry(1.66, 2.38),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { left: { value: new T.Vector3() }, right: { value: new T.Vector3() } },
      vertexShader: `
      varying vec2 local;
      void main(){
        local=vec2(position.x,-position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 local;
      uniform vec3 left,right;
      float shadow(vec3 foot){
        vec2 d=(local-foot.xy)*vec2(7.3,4.4);
        return foot.z*exp(-dot(d,d));
      }
      void main(){
        float shade=.28*exp(-dot(local,local)*5.)+.77*(shadow(left)+shadow(right));
        gl_FragColor=vec4(.008,.011,.01,min(.93,shade));
      }`,
    }),
  )
  plane.rotation.x = -Math.PI / 2
  plane.position.y = 0.004
  return plane
}

function build() {
  const r = new Rig(),
    torso = r.joint(r.root)
  const head = regalia(r, torso),
    cape = mantle(r)
  r.add(
    torso,
    f.wool,
    loft(
      [
        [-0.166, 0.212, 0.148],
        [-0.087, 0.222, 0.157],
        [0.07, 0.169, 0.12],
      ],
      48,
      0.96,
      0.05,
    ),
  )
  const limbs = [-1, 1].map((side) => ({ side, ...leg(r, side), ...arm(r, side) }))
  const mesh = r.mesh(),
    shadow = contact()
  mesh.add(shadow)
  return { mesh, shadow, torso, head, cape, limbs }
}

export class Audience {
  private rig = build()
  private rotation = new T.Euler()
  private orientation = new T.Quaternion()
  private inverse = new T.Quaternion()
  get mesh() {
    return this.rig.mesh
  }
  configure(q: Quality) {
    this.mesh.material.uniforms.detail.value = q === 'low' ? 0 : 1
  }
  pose(state: PerformanceState, camera: T.PerspectiveCamera, time: number) {
    const { mesh, shadow, torso, head, cape, limbs } = this.rig
    const up = state.phase === 'rise'
    const t = state.phase === 'seated' ? duration.approach : state.elapsed
    const walk = up ? 1 : smooth(t, 0.29, 1.51)
    const turn = up ? 1 : smooth(t, 1.47, 2.32)
    const sit = up ? 1 - smooth(t, 0.09, 1.14) : smooth(t, 2.32, 3.49)
    const hold = up ? 1 - smooth(t, 0.35, 1.2) : smooth(t, 2.08, 3.15)
    const forward = up ? smooth(t, 1.05, 1.85) : 0
    const bob = Math.pow(Math.sin(walk * 2 * Math.PI), 2)
    const lean = 0.32 * Math.sin(Math.PI * sit) - 0.044 * sit
    const breath = 0.005 * Math.sin(time * 2)
    const h = lerp(1.055, 0.755, sit) - bob * 0.017
    const yaw = (1 - turn) * Math.PI
    mesh.position.set(0, top, dais.z + lerp(lerp(2.04, 1.075, walk), 0.374, sit) + 0.54 * forward)
    mesh.rotation.y = yaw
    torso.position.set(0, h, 0)
    torso.rotation.set(
      lean + breath,
      -0.11 * Math.sin(turn * Math.PI),
      0.02 * Math.sin(walk * Math.PI * 2),
    )
    head.rotation.set(
      0.18 + 0.17 * Math.sin(Math.PI * sit) - 0.125 * sit - breath * 2,
      -0.3 * Math.sin(turn * Math.PI) + sit * Math.sin(time * 0.49) * 0.044,
      0,
    )
    cape.scale.set(1 - 0.19 * sit, (h + 0.54) / 1.59, 1 - 0.39 * sit)
    cape.rotation.y = 0.2 * Math.sin(turn * Math.PI) + 0.047 * Math.sin(walk * Math.PI * 2)
    for (const { side: s, hip, knee, foot, shoulder, elbow, wrist } of limbs) {
      // Alternate the anchored and swinging feet. Solve the two segments
      // from the ankle back to the pelvis so the soles meet the platform.
      // A short lead step and a full stride, then bring the trailing
      // boot level. Only one boot lifts at a time, even in the turn.
      const progress =
        s < 0 ? smooth(walk, 0, 0.25) + smooth(walk, 0.75, 1) : smooth(walk, 0.25, 0.75)
      const lift = Math.abs(Math.sin(progress * Math.PI))
      const pivot = s < 0 ? smooth(turn, 0, 0.5) : smooth(turn, 0.5, 1)
      const step = 0.965 * (progress * (s < 0 ? 0.5 : 1) - walk)
      const swing = step * (1 - sit) + forward * (s * 0.33)
      const ankleZ = swing + sit * (0.626 + s * 0.028)
      const ankleHeight =
        0.102 +
        0.089 * lift +
        0.074 * Math.sin(pivot * Math.PI) ** 2 +
        (s > 0 ? 0.091 * Math.sin(forward * Math.PI) : 0)
      const spot = s < 0 ? shadow.material.uniforms.left : shadow.material.uniforms.right
      spot.value.set(s * (0.112 + 0.15 * sit), ankleZ + 0.08, 1 - 5 * (ankleHeight - 0.102))
      const drop = h - ankleHeight
      const reach = clamp(Math.hypot(drop, ankleZ), 0.08, 0.98995)
      const bend = Math.acos((reach * reach - 0.49 ** 2 - 0.5 ** 2) / (2 * 0.49 * 0.5))
      const thigh =
        -Math.atan2(ankleZ, drop) - Math.atan2(0.5 * Math.sin(bend), 0.49 + 0.5 * Math.cos(bend))
      hip.position.set(s * (0.112 + 0.024 * sit), h, 0)
      hip.rotation.set(thigh, s * 0.181 * sit, 0, 'YXZ')
      knee.rotation.x = bend
      foot.rotation.y = s * 0.135 + 0.5 * (turn - pivot)
      foot.rotation.x = -thigh - bend + 0.16 * lift
      shoulder.position.set(0.279 * s, h + 0.537, 0.55 * Math.sin(lean) + 0.015)
      shoulder.rotation.set(0.12 + 0.19 * hold + swing * 0.75, 0, s * (0.088 + 0.54 * hold), 'ZXY')
      // Keep the hands over the pads as the torso leans and settles.
      this.orientation.setFromEuler(
        this.rotation.set(lerp(-0.29 + swing * 0.71, -1.715, hold), s * 0.54 * hold, 0, 'YXZ'),
      )
      elbow.quaternion.copy(shoulder.quaternion).invert().multiply(this.orientation)
      this.orientation.setFromEuler(
        this.rotation.set(
          lerp(-0.08 + swing * 0.52, -1.37, hold),
          s * 0.06,
          (1 - hold) * s * 0.92,
          'YXZ',
        ),
      )
      wrist.quaternion
        .copy(elbow.quaternion)
        .invert()
        .multiply(this.inverse.copy(shoulder.quaternion).invert())
        .multiply(this.orientation)
    }
    const track = up ? 1 - smooth(t, 0.1, 1.92) * 0.55 : smooth(t, 0.23, 3.64)
    const portrait = Math.max(0, 1 - camera.aspect)
    const camX = 2.39 * (1 - track) + 0.48
    camera.position.set(
      camX,
      top + lerp(1.54, 1.05, track),
      dais.z + lerp(4.54, 3.85, track) + portrait * 2.3,
    )
    camera.lookAt(0, top + lerp(1.11, 0.84, track), dais.z + lerp(1.57, 0.34, track))
    camera.fov = lerp(41, 37.4, track) + portrait * 16
  }
}
