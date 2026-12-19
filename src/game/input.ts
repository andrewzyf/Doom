import { settings } from './save'
import type { Player } from './player'

export class Input {
  active = false
  frozen = false
  stickX = 0
  stickY = 0
  private ids = new Map<number, 'move' | 'look' | 'run'>()
  private keys = new Set<string>()
  private ox = 0
  private oy = 0
  private lx = 0
  private ly = 0
  private dx = 0
  private dy = 0
  private touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches
  constructor(
    private stage: HTMLElement,
    private stick: HTMLElement,
    private knob: HTMLElement,
    private run: HTMLElement,
    use: () => void,
    pause: () => void,
    channel: () => void,
  ) {
    this.mode(this.touch)
    window.addEventListener('keydown', (e) => {
      if (!this.active) return
      if (!e.repeat && e.code === 'Escape') {
        pause()
        return
      }
      if (e.code.startsWith('Arrow')) e.preventDefault()
      if (e.code === 'KeyE') {
        if (!e.repeat) use()
        return
      }
      if (this.frozen) return
      if (e.code === 'KeyF') {
        if (!e.repeat) channel()
        return
      }
      this.keys.add(e.code)
      this.mode(false)
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    document.addEventListener('mousemove', (e) => {
      if (this.active && !this.frozen && document.pointerLockElement === stage) {
        this.dx += e.movementX * 0.0024
        this.dy += e.movementY * 0.0024
      }
    })
    document.addEventListener('pointerlockchange', () => {
      if (this.active && !document.pointerLockElement) pause()
    })
    stage.addEventListener('pointerdown', (e) => {
      if (!this.active || this.frozen) return
      const mouse = e.pointerType === 'mouse'
      this.mode(!mouse)
      if (mouse && document.pointerLockElement === stage) return
      if (mouse) this.lock()
      const kind = run.contains(e.target as Node)
        ? 'run'
        : !mouse && e.clientX < innerWidth * 0.46
          ? 'move'
          : 'look'
      for (const v of this.ids.values()) if (v === kind) return
      this.ids.set(e.pointerId, kind)
      stage.setPointerCapture(e.pointerId)
      if (kind === 'move') {
        const r = stick.getBoundingClientRect()
        this.ox = r.x + r.width / 2
        this.oy = r.y + r.height / 2
        this.axis(e)
      } else if (kind === 'look') {
        this.lx = e.clientX
        this.ly = e.clientY
      } else run.classList.add('held')
    })
    stage.addEventListener('pointermove', (e) => {
      if (!this.active || this.frozen) return
      const kind = this.ids.get(e.pointerId)
      if (kind === 'move') this.axis(e)
      if (kind === 'look' && !document.pointerLockElement) {
        const rate = 2.5 / Math.max(520, Math.min(1100, innerHeight))
        this.dx += (e.clientX - this.lx) * rate
        this.dy += (e.clientY - this.ly) * rate
        this.lx = e.clientX
        this.ly = e.clientY
      }
    })
    const release = (e: PointerEvent) => {
      const action = this.ids.get(e.pointerId)
      if (action === 'move') this.center()
      if (action === 'run') run.classList.remove('held')
      this.ids.delete(e.pointerId)
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      stage.addEventListener(event, release)
    stage.addEventListener('contextmenu', (e) => e.preventDefault())
  }
  lock() {
    if (this.touch || !this.stage.requestPointerLock) return
    try {
      this.stage.requestPointerLock()?.catch(() => {})
    } catch {
      /* drag fallback */
    }
  }
  private mode(touch: boolean) {
    this.touch = touch
    document.body.classList.toggle('touch', touch)
  }
  private axis(e: PointerEvent) {
    const x = e.clientX - this.ox,
      y = e.clientY - this.oy
    const mag = Math.hypot(x, y),
      r = this.stick.clientWidth * 0.32
    const u = Math.min(1, (mag / r) * settings.stick) / Math.max(0.01, mag)
    this.stickX = u * x
    this.stickY = -u * y
    this.knob.style.transform = 'translate(' + this.stickX * r + 'px,' + -this.stickY * r + 'px)'
  }
  private center() {
    this.stickX = this.stickY = 0
    this.knob.style.transform = ''
  }
  clear() {
    this.keys.clear()
    this.ids.clear()
    this.dx = this.dy = 0
    this.run.classList.remove('held')
    this.center()
  }
  step(player: Player, dt: number) {
    const k = this.keys
    const x =
      this.stickX +
      Number(k.has('KeyD') || k.has('ArrowRight')) -
      Number(k.has('KeyA') || k.has('ArrowLeft'))
    const f =
      this.stickY +
      Number(k.has('KeyW') || k.has('ArrowUp')) -
      Number(k.has('KeyS') || k.has('ArrowDown'))
    player.pitch = Math.max(-1.43, Math.min(1.43, player.pitch - this.dy * settings.look))
    player.yaw -= this.dx * settings.look
    this.dx = this.dy = 0
    return player.move(
      dt,
      x,
      f,
      k.has('ShiftLeft') || k.has('ShiftRight') || this.run.classList.contains('held'),
    )
  }
}
