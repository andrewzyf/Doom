import { Tour } from './game/tour'
import './style.css'
import { SRGBColorSpace, TextureLoader } from 'three'
import { View } from './render/view'
import { hall } from './world/room'
import { Player, tuning } from './game/player'
import { Input } from './game/input'
import { Sound } from './game/audio'
import { settings, story, save } from './game/save'
import { focus, interact, prompt } from './game/interactions'
import { el, interfaceHTML, menu, play, refresh } from './game/ui'

const canvas = el('world') as HTMLCanvasElement
const loading = el('loading')
let failed = false
function fail(message: string) {
  failed = true
  loading.hidden = false
  loading.textContent = message
  const retry = document.createElement('button')
  retry.textContent = 'Retry'
  retry.onclick = () => location.reload()
  loading.append(retry)
}
async function progress(n: number) {
  const bar = loading.querySelector('progress')
  if (bar) bar.value = n
  await new Promise(requestAnimationFrame)
}
async function start() {
  if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
    fail(
      'WebGL 2 is unavailable. Try an updated Safari or Chrome with hardware acceleration enabled.',
    )
    return
  }
  await progress(1)
  const player = new Player(hall)
  const sound = new Sound(hall)
  interfaceHTML(
    () => player.room,
    (room) => {
      resetLocation(room)
      enter()
      notice.textContent = room.name
      noticeUntil = t + 2.4
    },
  )
  menu(false)
  const notice = el('notice'),
    action = el('action'),
    channelButton = el('channel'),
    hud = el('hud'),
    veil = el('veil'),
    label = action.querySelector('span')!
  const input = new Input(el('stage'), el('stick'), el('knob'), el('run'), use, pause, channel)
  await progress(2)
  const art = await new TextureLoader().loadAsync(import.meta.env.BASE_URL + 'meridian.webp')
  art.colorSpace = SRGBColorSpace
  art.anisotropy = 4
  const view = new View(canvas, art)
  const state = view.performance
  view.onSound = (name, level) => {
    if (mode === 'playing') sound.scenery(name, level)
  }
  let mode: 'menu' | 'playing' | 'paused' | 'tour' = 'menu',
    previous = 0,
    quality = settings.quality
  let t = 0,
    pulse = 0,
    muralPulse = 0,
    noticeUntil = 0,
    lastPrompt = '',
    needsRedraw = true
  const tour = new Tour()
  const tourUI = el('tour'),
    tourToggle = el('toggleTour'),
    timeline = el('played')
  function showShot() {
    const {
      room,
      name,
      entry: [x, z, yaw, pitch],
    } = tour.shot
    resetLocation(room)
    Object.assign(player, { x, z, yaw, pitch, y: room.ground(x, z) })
    player.eye = player.y + tuning.height
    if (tour.playing) sound.bell(tour.shot.bell)
    el('shot').textContent = name
    needsRedraw = true
  }
  function updateToggle() {
    tourToggle.setAttribute('aria-label', tour.playing ? 'Pause tour' : 'Play tour')
    tourToggle.firstElementChild!.toggleAttribute('hidden', !tour.playing)
    tourToggle.lastElementChild!.toggleAttribute('hidden', tour.playing)
    needsRedraw = true
  }
  function closeTour() {
    tourUI.hidden = true
    document.body.classList.remove('touring')
    tour.playing = false
    veil.style.opacity = '0'
    needsRedraw = true
  }
  el('tourOpen').onclick = () => {
    sound.start()
    mode = 'tour'
    previous = performance.now()
    tour.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
    tour.select(0)
    document.body.classList.add('touring')
    el('menu').hidden = el('tourOpen').hidden = el('audio').hidden = true
    tourUI.hidden = false
    showShot()
    updateToggle()
  }
  el('tourExit').onclick = () => {
    closeTour()
    resetLocation()
    mode = 'menu'
    menu(false)
    sound.suspend()
  }
  el('tourPlay').onclick = () => {
    closeTour()
    enter()
    notice.textContent = player.room.name
    noticeUntil = t + 2.5
  }
  for (const [name, dir] of [
    ['prevShot', -1],
    ['nextShot', 1],
  ] as const) {
    el(name).onclick = () => {
      tour.select(tour.index + dir)
      showShot()
    }
  }
  tourToggle.onclick = () => {
    if (!tour.playing && tour.progress >= 1) {
      tour.playing = true
      tour.select(0)
      showShot()
    } else tour.playing = !tour.playing
    if (tour.playing) {
      previous = performance.now()
      sound.start()
    }
    updateToggle()
  }
  window.addEventListener('keydown', (e) => {
    if (mode !== 'tour' || e.repeat) return
    if (e.code === 'Escape') el('tourExit').click()
    if (e.code === 'ArrowLeft') el('prevShot').click()
    if (e.code === 'ArrowRight') el('nextShot').click()
  })
  function pause() {
    if (mode === 'tour') {
      tour.playing = false
      updateToggle()
      sound.suspend()
      return
    }
    if (mode !== 'playing') return
    mode = 'paused'
    input.active = false
    input.clear()
    player.stop()
    if (document.pointerLockElement) document.exitPointerLock()
    menu(true)
    sound.suspend()
    needsRedraw = true
  }
  function enter() {
    if (mode === 'menu') {
      notice.textContent = 'Welcome home, Doctor Doom.'
      noticeUntil = t + 5
    }
    sound.start()
    mode = 'playing'
    play()
    el('fps').hidden = !settings.fps
    input.clear()
    input.active = true
    input.lock()
    previous = performance.now()
    needsRedraw = true
  }
  function channel() {
    if (mode === 'playing' && state.channel()) sound.channel()
  }
  function updateControls() {
    if (input.frozen !== state.active) {
      input.frozen = state.active
      hud.classList.toggle('cinematic', state.active)
    }
    const opacity = String(state.veil)
    if (veil.style.opacity !== opacity) veil.style.opacity = opacity
    if (channelButton.getAttribute('aria-disabled') !== String(state.busy))
      channelButton.setAttribute('aria-disabled', String(state.busy))
    const message =
      state.phase === 'seated' ? 'Stand up' : state.active ? '' : prompt(focus(player))
    if (message !== lastPrompt) {
      label.textContent = lastPrompt = message
      action.hidden = !message
    }
  }
  function use() {
    if (mode !== 'playing') return
    if (state.active) {
      state.stand()
      updateControls()
      return
    }
    const id = focus(player)
    if (!id) return
    if (id === 'throne') {
      input.clear()
      player.stop()
      state.sit()
      notice.textContent = ''
      updateControls()
      return
    }
    state.activate()
    notice.textContent = interact(id)
    noticeUntil = t + 4
    if (id === 'core' || id === 'atlas' || id === 'solar') {
      sound.chime()
      return
    }
    if (id === 'mural') {
      sound.chime()
      muralPulse = 1
      return
    }
    sound.chord(story.awakened)
    pulse = 1
  }
  el('pause').onclick = pause
  el('enter').onclick = enter
  function resetLocation(room = hall) {
    player.room = room
    player.reset()
    sound.enter(room)
    notice.textContent = ''
    state.reset()
    updateControls()
    pulse = muralPulse = 0
  }
  el('return').onclick = () => {
    resetLocation()
    enter()
  }
  el('exit').onclick = () => {
    resetLocation()
    mode = 'menu'
    menu(false)
    needsRedraw = true
  }
  el('audio').onclick = () => {
    settings.muted = !settings.muted
    save()
    refresh()
    sound.volume()
    if (!settings.muted && mode === 'menu') sound.start()
  }
  // Secondary touch pointers (e.g. while moving) do not synthesize clicks.
  function bind(button: HTMLElement, trigger: () => void) {
    button.onclick = trigger
    button.onpointerdown = (event) => {
      if (!event.isPrimary && event.pointerType === 'touch') {
        event.preventDefault()
        trigger()
      }
    }
  }
  bind(action, use)
  bind(channelButton, channel)
  window.addEventListener('preferences', () => {
    sound.volume()
    if (quality !== settings.quality) {
      quality = settings.quality
      view.configure(quality)
      needsRedraw = true
    }
  })
  function resize() {
    view.resize()
    input.clear()
    needsRedraw = true
  }
  window.addEventListener('resize', resize)
  window.visualViewport?.addEventListener('resize', resize)
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause()
      sound.suspend()
    }
    previous = 0
  })
  window.addEventListener('pagehide', (e) => {
    pause()
    sound.suspend()
    if (!e.persisted) view.dispose()
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    pause()
    fail(
      'The graphics session was interrupted. Retry to restore the palace. Your discoveries are saved on this device.',
    )
  })
  function frame(now: number) {
    if (failed) return
    if (
      !document.hidden &&
      (needsRedraw ||
        mode === 'playing' ||
        (mode === 'tour' && tour.playing) ||
        (mode === 'menu' && now - previous >= 65))
    ) {
      const elapsed = previous ? (now - previous) * 0.001 : 0
      previous = now
      const dt = Math.max(0, Math.min(0.1, elapsed))
      t += dt
      if (mode === 'playing') {
        const fps = view.adapt(elapsed)
        if (fps !== undefined && settings.fps) el('fps').textContent = fps.toFixed(1) + ' FPS'
        const before = player.room
        const distance = state.active ? 0 : input.step(player, dt)
        const phase = state.phase
        if (state.advance(dt, distance)) sound.footfall()
        if (phase === 'approach' && state.phase === 'seated') {
          notice.textContent = interact('throne')
          noticeUntil = t + 3
          sound.chord(story.awakened)
          pulse = 1
        }
        if (player.room.id !== before.id) {
          sound.enter(player.room)
          notice.textContent = player.room.name
          noticeUntil = t + 2.4
        }
        sound.step(distance, player.x, player.z)
        muralPulse = Math.max(0, muralPulse - dt * 0.36)
        updateControls()
        if (t > noticeUntil && notice.textContent) notice.textContent = ''
        pulse = Math.max(0, pulse - dt * 0.29)
      }
      if (mode === 'tour') {
        const shot = tour.index
        const moving = tour.playing
        tour.advance(dt)
        if (tour.index !== shot) showShot()
        if (moving !== tour.playing) updateToggle()
        if (moving) view.adapt(elapsed)
        veil.style.opacity = String(tour.fade)
        timeline.style.transform = 'scaleX(' + tour.progress + ')'
      }
      view.compose(player, mode === 'menu', t, muralPulse, mode === 'tour' ? tour : undefined)
      view.light.tick(
        t,
        Math.max(pulse, story.awakened ? 0.86 : story.resonant ? 0.39 : 0),
        story.awakened,
      )
      view.draw()
      needsRedraw = false
    }
    requestAnimationFrame(frame)
  }
  view.compose(player, true)
  view.light.tick(0, 0)
  await progress(3)
  view.draw()
  await document.fonts.ready
  await progress(4)
  if (!failed) {
    loading.hidden = true
    requestAnimationFrame(frame)
  }
}
start().catch((error) => {
  console.error(error)
  fail('The palace could not load. Close unused tabs and retry. This experience requires WebGL 2.')
})
