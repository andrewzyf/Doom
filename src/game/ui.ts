import { rooms } from '../world/palace'
import type { Room } from '../world/room'
import { defaults, save, settings, type Quality } from './save'

const icons = {
  channel:
    '<circle cx="12" cy="12" r="8"/><path d="M12 1l6 11-6 11-6-11Z M1 12l11-5 11 5-11 5Z"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  travel: '<circle cx="12" cy="12" r="9"/><path d="m16 6-2 8-6 4 2-8Z M10 10l4 4"/>',
  settings:
    '<circle cx="12" cy="12" r="3.5"/><path d="m9 4 .8-2h4.4l.8 2 2 .95 2.2-.68 2.1 3.7-1.6 1.7v4.7l1.6 1.7-2.1 3.7-2.2-.7-2 .94-.8 2H9.8L9 20l-2-.94-2.2.7-2.1-3.7 1.6-1.7v-4.7l-1.6-1.7 2.1-3.7L7 5Z"/>',
  controls:
    '<path d="M7 6h10q3 0 4 5l1 5q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-5q1-5 4-5Z"/><path d="M5 11h5m-2.5-2.5v5m7-2h2m0-2h2"/>',
  credits: '<path d="M5 3h14v18l-7-4-7 4Zm3 0V1m8 2V1M2 3h20M12 6l2.6 4-2.6 4-2.6-4Z"/>',
  start: '<path d="M7 4l12 8-12 8Z" fill="currentColor" stroke-width="1"/>',
  prev: '<path d="M15 4l-8 8 8 8"/>',
  next: '<path d="M9 4l8 8-8 8"/>',
  pause: '<path d="M9 6v12m6-12v12" stroke-width="2.7"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3Zm12.5-.5a5 5 0 0 1 0 7M18 5a9 9 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
  run: '<circle cx="16" cy="4" r="1.7"/><path d="m4 11 3-4h6l3 5h5m-8-5-4 6 5 3-2 6m-4-7-2 3H1"/>',
  touch: '<path d="m12 2 9 10-9 10-9-10Z M12 7l4 5-4 5-4-5Z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  return: '<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
  exit: '<path d="M12 4H4v16h8m-2-8h12l-5-5m5 5-5 5"/>',
}
function icon(name: keyof typeof icons) {
  return (
    '<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name] +
    '</svg>'
  )
}
const crown = `<svg class="crest" viewBox="0 0 160 74" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true">
<path d="m80 2-9 27 9 20 9-20ZM80 13v26m-14-8L50 18l8 27 22 21 22-21 8-27-16 13-14 25Z"/>
<path d="M50 30 36 23l17 25 27 23 27-23 17-25-14 7M57 30l5 12 12 12M103 30l-5 12-12 12M29 33l15 17-21-18ZM131 33l-15 17 21-18ZM69 20 62 8l2 15M91 20l7-12-2 15"/>
<path d="m80 14-4 15 4 10 4-10ZM50 18l15 25-7 2ZM110 18 95 43l7 2Z" fill="currentColor"/>
</svg>`
const option = (id: keyof typeof icons, label: string = id) =>
  '<button class="option" id="' + id + '">' + icon(id) + '<span>' + label + '</span></button>'
const frame = (text: string) => '<span class="frame"><i></i>' + text + '<i></i></span>'
export const el = (id: string) => document.getElementById(id)!
type Panel = 'travel' | 'controls' | 'settings' | 'credits'

export function interfaceHTML(current: () => Room, travel: (r: Room) => void) {
  el('ui').innerHTML = `
  <div id="veil"></div>
  <div class="shade"></div>
  <main id="menu">
    <div class="title">${crown}<h1>DOOM</h1>
    <div class="sub">Throne of Latveria</div></div>
    <div class="orn"><i></i></div>
    <h2 id="pauseTitle" hidden>Paused</h2>
    <button class="primary" id="enter">${frame('Enter Palace')}</button>
    <nav>${option('travel')}${option('settings')}${option('controls')}${option('credits')}${option('return', 'Return to gate')}${option('exit', 'Main menu')}</nav>
  </main>
  <button class="circle" id="audio" aria-label="Mute">${icon('sound')}</button>
  <button id="tourOpen">${icon('start')}Palace Tour</button>
  <section id="tour" hidden aria-label="Palace tour">
    <button id="tourExit" class="circle" aria-label="End tour">${icon('close')}</button>
    <div id="tourBar">
      <div id="shot" aria-live="polite"></div>
      <div class="tourKeys">
        <button id="prevShot" aria-label="Previous view">${icon('prev')}</button>
        <button id="toggleTour"><span>${icon('pause')}</span><span>${icon('start')}</span></button>
        <button id="nextShot" aria-label="Next view">${icon('next')}</button>
        <button id="tourPlay">Explore here</button>
      </div>
      <div id="timeline"><div id="played"></div></div>
    </div>
  </section>
  <section id="hud" hidden>
    <div id="stage"><div id="stick"><span id="knob"></span></div><button id="run" class="circle" aria-label="Hold to sprint">${icon('run')}</button></div>
    <button id="channel" aria-keyshortcuts="F">${icon('channel')}<kbd>F</kbd>Channel</button>
    <button class="circle" id="pause" aria-label="Pause">${icon('pause')}</button>
    <span class="reticle"></span><output id="fps" hidden></output>
    <div id="notice" role="status"></div>
    <button id="action" aria-keyshortcuts="E" hidden>${icon('touch')}<kbd>E</kbd><span></span></button>
  </section>
  <dialog id="panel" aria-labelledby="heading"><button id="close" aria-label="Back">${icon('close')}</button><h2 id="heading"></h2><div id="content"></div></dialog>`
  const panel = el('panel') as HTMLDialogElement
  el('close').onclick = () => panel.close()
  panel.onclick = (e) => {
    if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) panel.close()
  }
  const show = (page: Panel) => {
    el('heading').textContent = page
    const c = el('content')
    panel.classList.toggle('directory', page === 'travel')
    if (page === 'travel') {
      const here = current()
      el('heading').textContent = 'Palace travel'
      const links = here.connections.map((e) => rooms.get(e.destination)!.name)
      c.innerHTML = `<p>From <strong>${here.name}</strong> walk to ${links.join(' · ')}.<br>Or choose a destination to travel instantly.</p>`
      for (const [title, ids] of [
        ['Ceremonial route', ['audience', 'gallery', 'passage', 'stair']],
        ['Upper wing', ['east', 'library', 'suite', 'terrace', 'descent']],
        ['Lower wing', ['armoury', 'lab', 'entrance', 'court']],
      ] as const) {
        const h = document.createElement('h3')
        h.textContent = title
        const row = document.createElement('div')
        for (const id of ids) {
          const place = rooms.get(id)!
          const button = document.createElement('button')
          button.textContent = place.name
          button.dataset.room = id
          if (place === here) button.setAttribute('aria-current', 'location')
          button.onclick = () => {
            panel.close()
            travel(place)
          }
          row.append(button)
        }
        c.append(h, row)
      }
    }
    if (page === 'credits')
      c.innerHTML = `<p>An unofficial fan exploration inspired by Marvel Studios’ <em>Avengers: Doomsday</em>.</p><p>Architecture, glass, character models, animation and sound were created for this experience. The gallery painting is original AI-generated artwork. The discoveries are fictional.</p><p>Rendered with Three.js · MIT<br>Typeset in Cinzel · SIL Open Font License</p><p>Marvel names belong to their respective owners. No affiliation or endorsement.</p>`
    if (page === 'controls')
      c.innerHTML = `<h3>Touch</h3><p>Move with the left stick and drag on the right to look around. Hold the runner to sprint. Tap Channel to cast a seal. Tap a diamond prompt to interact.</p><h3>Keyboard & mouse</h3><p>Move with WASD or the arrow keys. Look with the mouse or drag. Hold Shift to sprint, press F to channel, E to interact and Esc to pause.</p><h3>Exploration</h3><p>As Doctor Doom, approach the throne from the front and choose Take the throne. Select Stand up to resume exploring. Awaken the round floor seal first to bind it when you sit. Turn around at the starting gate and walk down the steps to find the mural gallery. Face the painting to inspect it. Continue up the steps and turn left beneath the chandelier. Cross the grand landing for the royal wing or descend toward the gate and court. Travel is available from the main menu and pause screen.</p>`
    if (page === 'settings') preferences(c)
    panel.showModal()
  }
  for (const id of ['travel', 'settings', 'credits', 'controls'] as const)
    el(id).onclick = () => show(id)
  refresh()
}
export function refresh() {
  el('audio').innerHTML = icon(settings.muted ? 'mute' : 'sound')
  el('audio').setAttribute('aria-label', settings.muted ? 'Unmute' : 'Mute')
  document.body.style.setProperty('--left', settings.left * 3 + 'vw')
}
export function menu(paused: boolean) {
  el('tourOpen').hidden = paused
  el('hud').hidden = true
  el('menu').hidden = el('audio').hidden = false
  document.body.classList.toggle('paused', paused)
  document.body.classList.remove('playing')
  el('pauseTitle').hidden = !paused
  el('credits').hidden = paused
  el('return').hidden = el('exit').hidden = !paused
  el('enter').innerHTML = frame(paused ? 'Resume' : 'Enter Palace')
}
export function play() {
  el('tourOpen').hidden = true
  el('hud').hidden = false
  el('audio').hidden = el('menu').hidden = true
  document.body.classList.add('playing')
  document.body.classList.remove('paused')
}
function preferences(c: HTMLElement) {
  const slider = (
    key: 'look' | 'volume' | 'stick' | 'left',
    label: string,
    min: number,
    max: number,
  ) =>
    `<label>${label}<input type="range" data-key="${key}" value="${settings[key]}" min="${min}" max="${max}" step=".05"></label>`
  c.innerHTML = `<label>Graphics<select id="quality">${['low', 'medium', 'high'].map((q) => '<option ' + (settings.quality === q ? 'selected' : '') + ' value="' + q + '">' + q + '</option>').join('')}</select></label>
    ${slider('volume', 'Volume', 0, 1)}
    <label>Mute<input type="checkbox" id="muted" ${settings.muted ? 'checked' : ''}></label>
    ${slider('look', 'Look sensitivity', 0.3, 2)}
    ${slider('stick', 'Stick sensitivity', 0.5, 2)}
    ${slider('left', 'Stick inset', 0, 2)}
    <label>Show FPS<input type="checkbox" id="measure" ${settings.fps ? 'checked' : ''}></label>
    <button id="reset">Reset settings</button>`
  function changed() {
    save()
    refresh()
    window.dispatchEvent(new Event('preferences'))
  }
  c.querySelectorAll<HTMLInputElement>('input[type=range]').forEach(
    (item) =>
      (item.oninput = () => {
        Object.assign(settings, { [item.dataset.key!]: item.valueAsNumber })
        changed()
      }),
  )
  el('measure').onchange = (e) => {
    settings.fps = (e.target as HTMLInputElement).checked
    changed()
  }
  el('muted').onchange = (e) => {
    settings.muted = (e.target as HTMLInputElement).checked
    changed()
  }
  el('quality').onchange = (e) => {
    settings.quality = (e.target as HTMLSelectElement).value as Quality
    changed()
  }
  el('reset').onclick = () => {
    Object.assign(settings, defaults)
    changed()
    preferences(c)
  }
}
