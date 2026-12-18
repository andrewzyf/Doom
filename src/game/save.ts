export type Quality = 'low' | 'medium' | 'high'
export const defaults = {
  quality: 'medium' as Quality,
  volume: 0.55,
  muted: false,
  fps: false,
  look: 1,
  stick: 1,
  left: 0,
}
export type Settings = typeof defaults
export const settings = { ...defaults }
export const story = {
  resonant: false,
  awakened: false,
  mural: false,
  atlas: false,
  core: false,
  solar: false,
}
const key = 'latveria.hall.1'
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ settings, story }))
  } catch {
    /* private browsing */
  }
}
try {
  const data = JSON.parse(localStorage.getItem(key) || '{}')
  for (const k of Object.keys(defaults) as (keyof Settings)[]) {
    const v = data.settings?.[k]
    if (typeof v !== typeof defaults[k]) continue
    if (k === 'quality' && !['low', 'medium', 'high'].includes(v)) continue
    if (typeof v === 'number' && (!Number.isFinite(v) || v < 0 || v > (k === 'volume' ? 1 : 2)))
      continue
    Object.assign(settings, { [k]: v })
  }
  for (const id of ['atlas', 'core', 'solar'] as const) story[id] = data.story?.[id] === true
  story.mural = data.story?.mural === true
  story.resonant = data.story?.resonant === true
  story.awakened = story.resonant && data.story?.awakened === true
} catch {
  /* damaged or disabled storage */
}
