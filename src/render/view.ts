import type { Tour } from '../game/tour'
import { Atmosphere } from './atmosphere'
import { Diffusion } from './diffusion'
import { luminousLayer, Occlusion } from './occlusion'
import { Audience } from '../character/audience'
import { Hands } from '../character/hands'
import { PerformanceState } from '../game/performance'
import { mountains } from '../world/sky'
import { outdoors } from '../world/layout'
import * as T from 'three'
import { buildDoors } from '../world/doors'
import { flock } from '../world/flock'
import type { Moment } from '../world/furnish'
import { buildWings } from '../world/wings'
import { Portals } from './portals'
import { architecture } from '../world/hall'
import { buildGallery } from '../world/gallery'
import { gallery } from '../world/galleryRoom'
import { gate, hall, passage } from '../world/room'
import { settings, story, type Quality } from '../game/save'
import { economy } from './economy'
import { palette } from './materials'
import { illuminate } from './lighting'
import type { Player } from '../game/player'
const presets = {
  low: { ratio: 0.8, pixels: 570000, shadow: 0, reflection: 0 },
  medium: { ratio: 1.15, pixels: 1130000, shadow: 1024, reflection: 320 },
  high: { ratio: 2, pixels: 2750000, shadow: 2048, reflection: 720 },
}
export class View {
  scene = new T.Scene()
  performance = new PerformanceState()
  private diffusion = new Diffusion()
  private occlusion = new Occlusion()
  private atmosphere = new Atmosphere()
  private spread = 1
  private audience = new Audience()
  private hands = new Hands()
  private showHands = false
  // Reserve more depth precision for shallow-angle inlays across the hall.
  camera = new T.PerspectiveCamera(62, 1, 0.1, 70)
  mirrorCamera = new T.PerspectiveCamera()
  target = new T.WebGLRenderTarget(4, 4, { samples: 4 })
  mats = palette()
  model = architecture(this.mats)
  gallery: ReturnType<typeof buildGallery>
  private economy: ReturnType<typeof economy>
  private frustum = new T.Frustum()
  private clip = new T.Matrix4()
  private wings = buildWings(this.mats)
  private sky = mountains()
  private doors = buildDoors(this.mats)
  private birds = flock(this.mats)
  private clock = 0
  private calm = matchMedia('(prefers-reduced-motion: reduce)')
  // Sounds raised by the scenery, played by whoever drives the view.
  onSound: Moment['emit'] = () => {}
  private portals = new Portals()
  private pavingBounds = new T.Box3(new T.Vector3(-11, 0, -14), new T.Vector3(11, 0.09, gate.z))
  private reflectivity = 0
  light = illuminate(this.scene, hall, this.mats)
  renderer: T.WebGLRenderer
  width = 0
  height = 0
  scale = 1
  elapsed = 0
  frames = 0
  private previous = new T.Matrix4()
  private oldLens = new T.Matrix4()
  private dirty = true
  private reflectedEnergy = -1
  constructor(canvas: HTMLCanvasElement, art: T.Texture) {
    this.gallery = buildGallery(this.mats, art)
    const architecture = new T.Group()
    architecture.add(this.model.room, this.gallery.room, this.doors.group, ...this.wings.map((w) => w.group))
    this.economy = economy(architecture, this.mats)
    this.renderer = new T.WebGLRenderer({
      canvas,
      powerPreference: 'high-performance',
      antialias: true,
      alpha: false,
    })
    // Keep per-frame metrics including the reflection and viewmodel passes.
    this.renderer.info.autoReset = false
    this.renderer.toneMapping = T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 0.98
    this.scene.add(architecture, this.sky, this.audience.mesh, this.atmosphere.group, this.birds)
    this.camera.layers.enable(luminousLayer)
    this.scene.traverse((o) => {
      if (!(o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite)) return
      if (o.material.transparent || !o.material.depthWrite) o.layers.set(luminousLayer)
    })
    // The procession bends in its own vertex shader, which a depth override
    // cannot follow. Leave it out instead of outlining the upright pose.
    for (const w of this.wings) w.rank?.mesh.layers.set(luminousLayer)
    this.audience.mesh.visible = false
    this.renderer.shadowMap.type = T.PCFShadowMap
    this.renderer.shadowMap.autoUpdate = false
    this.configure(settings.quality)
  }
  configure(q: Quality) {
    const p = presets[q]
    this.audience.configure(q)
    this.hands.configure(q)
    this.atmosphere.configure(q)
    this.economy.apply(q === 'low')
    this.renderer.shadowMap.type = q === 'high' ? T.PCFShadowMap : T.PCFSoftShadowMap
    const sun = this.light.sun
    this.renderer.shadowMap.enabled = sun.castShadow = p.shadow > 0
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    sun.shadow.mapSize.set(p.shadow, p.shadow)
    this.renderer.shadowMap.needsUpdate = true
    this.light.dust.geometry.setDrawRange(0, q === 'high' ? 1350 : q === 'low' ? 185 : 680)
    this.model.fillets.visible = q !== 'low'
    this.gallery.shafts.visible = this.light.shafts.visible = q !== 'low'
    this.reflectivity = q === 'high' ? 1 : q === 'low' ? 0 : 0.8
    this.mats.mirror.value = this.target.texture
    this.scale = 1
    this.frames = this.elapsed = 0
    this.resize()
  }
  resize() {
    const w = (this.width = window.innerWidth),
      h = (this.height = window.innerHeight)
    const p = presets[settings.quality]
    const ratio = Math.min(devicePixelRatio, p.ratio, Math.sqrt(p.pixels / (w * h))) * this.scale
    this.renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    this.diffusion.resize(
      this.renderer.domElement.width,
      this.renderer.domElement.height,
      settings.quality,
    )
    this.occlusion.resize(
      this.renderer.domElement.width,
      this.renderer.domElement.height,
      settings.quality === 'high',
    )
    this.mats.pixels.value = this.renderer.domElement.height
    this.target.setSize(Math.max(4, p.reflection), Math.max(4, Math.round((p.reflection * h) / w)))
    this.dirty = true
  }
  adapt(seconds: number) {
    this.elapsed += seconds
    this.frames++
    if (this.elapsed < 3) return
    const fps = this.frames / this.elapsed
    const next = T.MathUtils.clamp(
      this.scale + (fps < 14 ? -0.23 : fps < 27 ? -0.09 : fps > 53 ? 0.04 : 0),
      0.5,
      1,
    )
    if (next !== this.scale) {
      this.scale = next
      this.resize()
    }
    this.elapsed = this.frames = 0
    return fps
  }
  compose(player: Player, menu: boolean, time = 0, pulse = 0, tour?: Tour) {
    const c = this.camera,
      w = this.width,
      h = this.height
    c.clearViewOffset()
    c.aspect = w / h
    if (tour) tour.frame(c)
    else if (menu) {
      const narrow = w / h < 0.97
      c.position.set(0, 1.14, narrow ? 5.4 : 2.02)
      c.rotation.set(0, 0, 0, 'YXZ')
      c.fov = narrow ? 65 : 52
      c.setViewOffset(w, h, narrow ? 0 : -w * 0.188, narrow ? -h * 0.038 : -h * 0.126, w, h)
    } else {
      c.position.set(player.x, player.eye, player.z)
      c.rotation.set(player.pitch, player.yaw, 0, 'YXZ')
      c.fov = w < h ? 76 : 63
    }
    const state = this.performance
    this.audience.mesh.visible = !menu && !tour && state.inShot
    this.showHands = !menu && !tour && !state.inShot
    if (this.audience.mesh.visible) this.audience.pose(state, c, time)
    else if (this.showHands) this.hands.pose(state, c.aspect, time)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    const inHall = player.room.id === hall.id
    this.spread = state.inShot ? 0.57 : inHall || player.room === gallery ? 1 : 0.73
    this.light.blend(
      inHall ? gallery.lighting : player.room.lighting,
      T.MathUtils.smoothstep(player.z, passage.at[1] - 1.5, passage.end + 2.5),
    )
    this.frustum.setFromProjectionMatrix(
      this.clip.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse),
    )
    const wall = new Date()
    const moment: Moment = {
      t: time,
      dt: Math.max(0, Math.min(0.1, time - this.clock)),
      x: c.position.x,
      y: c.position.y,
      z: c.position.z,
      hour:
        wall.getHours() +
        (wall.getMinutes() + (wall.getSeconds() + wall.getMilliseconds() / 1000) / 60) / 60,
      calm: this.calm.matches,
      emit: this.onSound,
    }
    this.clock = time
    this.doors.update(moment, player.room)
    const visible = this.portals.update(player.room, c, this.frustum, this.doors.sealed)
    // Include the balcony and distant skyline through either outside doorway.
    const outside = outdoors.some((r) => visible.has(r))
    if (outside) for (const r of outdoors) visible.add(r)
    this.sky.visible = this.birds.visible = outside
    const sees = this.portals.sees.bind(this.portals)
    this.doors.show(sees)
    this.atmosphere.update(
      time,
      this.renderer.domElement.height,
      outside,
      !outdoors.includes(player.room) && visible.size > (visible.has(hall) ? 1 : 0),
    )
    if (this.sky.visible) this.sky.position.copy(c.position)
    for (const w of this.wings) {
      w.group.visible = visible.has(w.space)
      if (!w.group.visible) continue
      if (w.spot) {
        w.spot.group.visible = sees(w.space, w.spot.x, w.spot.z, w.spot.radius)
      }
      w.update?.(moment)
      w.rank?.update(time, c.position)
      if (w.books) {
        const limit = settings.quality === 'low' ? 17 : 26
        w.books.visible = (player.x - 50.1) ** 2 + (player.z - 38.5) ** 2 < limit * limit
      }
    }
    this.gallery.room.visible = visible.has(gallery)
    const showHall = visible.has(hall)
    if (showHall && !this.model.room.visible) this.renderer.shadowMap.needsUpdate = true
    this.model.room.visible = showHall
    this.light.effects.visible = showHall
    if (this.gallery.room.visible) this.gallery.update(time, story.mural, pulse)
    // The hall mirror is not refreshed below the threshold. Never reuse
    // its last projection on a distant surface viewed from the gallery.
    const seesFloor = inHall && !state.inShot && this.frustum.intersectsBox(this.pavingBounds)
    this.mats.reflect.value = seesFloor ? this.reflectivity : 0
    if (!seesFloor) this.dirty = true
  }
  draw() {
    const { camera, renderer, scene, mirrorCamera: cam } = this
    renderer.info.reset()
    const moved =
      !this.previous.equals(camera.matrixWorld) || !this.oldLens.equals(camera.projectionMatrix)
    // Reprojecting the previous view during a turn stretched the edge texels
    // across the floor. Cache only while both camera and seal are still.
    const energy = this.mats.energy.value
    if (this.mats.reflect.value > 0 && (this.dirty || moved || energy !== this.reflectedEnergy)) {
      this.dirty = false
      this.reflectedEnergy = energy
      this.previous.copy(camera.matrixWorld)
      this.oldLens.copy(camera.projectionMatrix)
      cam.copy(camera)
      cam.position.y *= -1
      cam.rotation.x *= -1
      cam.updateMatrixWorld()
      this.mats.matrix.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      this.model.paving.visible = false
      // Exclude the floor and avoid sampling our own render target.
      this.mats.mirror.value = null
      renderer.setRenderTarget(this.target)
      renderer.render(scene, cam)
      renderer.setRenderTarget(null)
      this.mats.mirror.value = this.target.texture
      this.model.paving.visible = true
    }
    this.occlusion.draw(renderer, scene, camera)
    renderer.render(scene, camera)
    this.diffusion.draw(renderer, this.spread, this.occlusion.texture)
    if (this.showHands) this.hands.draw(renderer)
  }
  dispose() {
    this.diffusion.dispose()
    this.occlusion.dispose()
    this.hands.dispose()
    this.audience.mesh.skeleton.dispose()
    this.scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
        o.geometry.dispose()
        if (o instanceof T.InstancedMesh) o.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      }
    })
    this.economy.dispose()
    this.mats.noise.dispose()
    this.target.dispose()
    this.light.env.dispose()
    this.light.sun.shadow.dispose()
    this.renderer.dispose()
  }
}
