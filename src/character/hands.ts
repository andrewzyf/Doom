import * as T from 'three'
import type { Quality } from '../game/save'
import { gauntlet } from './gauntlet'
import { disposeRig } from './rig'
import { sigil } from './sigil'
import { duration, type PerformanceState } from '../game/performance'

const smooth = T.MathUtils.smoothstep
export class Hands {
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(58, 1, 0.035, 2)
  private right = gauntlet()
  private left = gauntlet()
  private spell = sigil()
  constructor() {
    this.left.mesh.scale.x = -1
    this.scene.add(this.left.mesh, this.right.mesh, this.spell)
  }
  configure(q: Quality) {
    for (const h of [this.left, this.right])
      h.mesh.material.uniforms.detail.value = q === 'low' ? 0 : q === 'medium' ? 0.7 : 1
    this.spell.material.uniforms.detail.value = q === 'low' ? 0 : 1
  }
  pose(state: PerformanceState, aspect: number, t: number) {
    const cam = this.camera
    cam.aspect = aspect
    cam.fov = aspect < 1 ? 72 : 58
    cam.updateProjectionMatrix()
    const narrow = aspect < 1
    const lift = smooth(state.cast, 0, 0.42) * (1 - smooth(state.cast, 0.94, duration.cast))
    const touch = smooth(state.reach, 0, 0.29) * (1 - smooth(state.reach, 0.42, duration.reach))
    const release = smooth(state.cast, 0.76, 1.35)
    const energy = smooth(state.cast, 0.18, 0.59) * (1 - smooth(state.cast, 0.94, 1.4))
    for (const s of [-1, 1]) {
      const h = s === 1 ? this.right : this.left
      const raised = s === 1 ? lift : touch,
        power = s === 1 ? energy : touch
      const swing = Math.sin(state.stride + s * 1.57) * state.motion
      const x = T.MathUtils.clamp(aspect * (narrow ? 0.163 : 0.122), 0.096, 0.32)
      h.mesh.position.set(
        s * (x * (1 - raised) + (narrow ? 0.086 : 0.125) * raised + 0.005 * swing),
        T.MathUtils.lerp(narrow ? -0.33 : -0.234, narrow ? -0.139 : -0.116, raised) +
          swing * 0.009 +
          0.0028 * Math.sin(t * 1.96),
        T.MathUtils.lerp(narrow ? -0.37 : -0.345, s === 1 ? -0.391 : -0.45, raised) + swing * 0.013,
      )
      h.mesh.rotation.set(
        -0.87 + 0.58 * raised + 0.05 * swing,
        -s * (0.28 + 0.08 * raised),
        s * (0.61 - 0.35 * raised),
        'YXZ',
      )
      h.pose(0.27 + 0.73 * raised, s === 1 ? lift * release : touch * 0.7)
      h.mesh.material.uniforms.charge.value = power
    }
    const spell = this.spell
    spell.visible = energy > 0.001
    if (spell.visible) {
      const base = narrow ? 0.066 : 0.098
      spell.position.set(base * (1 - release), 0.055 * (1 - release), -0.585 - 0.74 * release)
      spell.scale.setScalar((0.06 + energy * 0.21 + release * 0.64) * (narrow ? 0.84 : 1))
      spell.rotation.set(0.1 * (1 - release), -0.23 * (1 - release), state.cast * 0.54)
      spell.material.uniforms.age.value = state.cast
      spell.material.uniforms.strength.value = energy
    }
  }
  draw(renderer: T.WebGLRenderer) {
    const previous = renderer.autoClear
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(this.scene, this.camera)
    renderer.autoClear = previous
  }
  dispose() {
    disposeRig(this.left.mesh)
    disposeRig(this.right.mesh)
    this.spell.geometry.dispose()
    this.spell.material.dispose()
  }
}
