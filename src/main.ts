import './style.css'
import { View } from './render/view'
import { hall } from './world/room'
import { Player } from './game/player'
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
    fail('WebGL 2 is unavailable. Try an updated Safari or Chrome with hardware acceleration enabled.')
    return
  }
  await progress(1)
  interfaceHTML()
  menu(false)
  const player = new Player(hall)
  const sound = new Sound(hall)
  const notice = el('notice'),
    action = el('action'),
    label = action.querySelector('span')!
  const input = new Input(el('stage'), el('stick'), el('knob'), el('run'), use, pause)
  await progress(2)
  const view = new View(canvas)
  let mode: 'menu' | 'playing' | 'paused' = 'menu',
    previous = 0,
    quality = settings.quality
  let t = 0,
    pulse = 0,
    noticeUntil = 0,
    lastPrompt = '',
    needsRedraw = true
  function pause() {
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
  function use() {
    if (mode !== 'playing') return
    const id = focus(player)
    if (!id) return
    notice.textContent = interact(id)
    noticeUntil = t + 4
    sound.chord(story.awakened)
    pulse = 1
  }
  el('pause').onclick = pause
  el('enter').onclick = enter
  el('return').onclick = () => {
    player.reset()
    enter()
  }
  el('exit').onclick = () => {
    player.reset()
    mode = 'menu'
    menu(false)
    needsRedraw = true
    notice.textContent = ''
    pulse = 0
  }
  el('audio').onclick = () => {
    settings.muted = !settings.muted
    save()
    refresh()
    sound.volume()
    if (!settings.muted && mode === 'menu') sound.start()
  }
  action.onclick = use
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
      (needsRedraw || mode === 'playing' || (mode === 'menu' && now - previous >= 65))
    ) {
      const elapsed = previous ? (now - previous) * 0.001 : 0
      previous = now
      const dt = Math.min(0.1, elapsed)
      t += dt
      if (mode === 'playing') {
        const fps = view.adapt(elapsed)
        if (fps !== undefined && settings.fps) el('fps').textContent = fps.toFixed(1) + ' FPS'
        sound.step(input.step(player, dt), player.x, player.z)
        const message = prompt(focus(player))
        if (message !== lastPrompt) {
          label.textContent = lastPrompt = message
          action.hidden = !message
        }
        if (t > noticeUntil && notice.textContent) notice.textContent = ''
        pulse = Math.max(0, pulse - dt * 0.29)
      }
      view.compose(player, mode === 'menu')
      view.light.tick(
        t,
        Math.max(pulse, story.awakened ? 0.86 : story.resonant ? 0.39 : 0),
        story.awakened,
      )
      view.draw(t)
      needsRedraw = false
    }
    requestAnimationFrame(frame)
  }
  view.compose(player, true)
  view.light.tick(0, 0)
  await progress(3)
  view.draw(0)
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
