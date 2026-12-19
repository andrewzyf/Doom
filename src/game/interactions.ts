import { painting } from '../world/galleryRoom'
import type { Player } from './player'
import { save, story } from './save'
export function focus(p: Player) {
  for (const o of p.room.objects) {
    const dx = o.x - p.x,
      dz = o.z - p.z,
      dy = o.y - p.eye
    const distance = Math.hypot(dx, dz)
    if (distance > o.range) continue
    // Begin the approach from the open side of the chair.
    if (o.id === 'throne' && p.z < o.z + 0.8) continue
    const facing = -(Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz)
    const dot = (facing * Math.cos(p.pitch) + dy * Math.sin(p.pitch)) / Math.hypot(distance, dy)
    if (o.id === 'mural') {
      // Use the whole framed canvas, so looking up at the figures works
      // as well as looking straight ahead at the illuminated lower edge.
      const along = -Math.sin(p.yaw)
      if (along > -0.28) continue
      const d = dx / along
      const y = p.eye + Math.tan(p.pitch) * d
      if (
        Math.abs(p.z - Math.cos(p.yaw) * d - o.z) <= painting.width / 2 + 0.38 &&
        Math.abs(y - o.y) <= painting.height / 2 + 0.38
      )
        return o.id
      continue
    }
    if (o.id === 'dial' && distance < 1.55 && p.pitch < 0.22) return o.id
    if (dot > (o.id === 'dial' ? 0.6 : 0.68)) return o.id
  }
  return null
}
export function prompt(id: ReturnType<typeof focus>) {
  if (id === 'atlas') return story.atlas ? 'Close the star atlas' : 'Unfold the star atlas'
  if (id === 'core') return story.core ? 'Suspend the core' : 'Ignite the core'
  if (id === 'solar') return story.solar ? 'Still the orrery' : 'Turn the orrery'
  if (id === 'mural') return story.mural ? 'Recall the stars' : 'Trace the gilded arc'
  if (id === 'dial') return story.resonant ? 'Sound the seal' : 'Awaken the seal'
  if (id === 'throne') return 'Take the throne'
  return ''
}
export function interact(id: ReturnType<typeof focus>) {
  if (!id) return ''
  if (id === 'atlas' || id === 'core' || id === 'solar') {
    story[id] = !story[id]
    save()
    if (id === 'atlas')
      return story.atlas
        ? 'A path of stars leads from the court to the laboratory.'
        : 'The chart folds into the vellum.'
    if (id === 'core')
      return story.core ? 'The core sends a pulse to the Sun Court.' : 'The coils fall silent.'
    return story.solar
      ? story.core
        ? 'The pulse catches. A second orbit appears.'
        : 'A single orbit. The laboratory is silent.'
      : 'The planets come to rest.'
  }
  if (id === 'mural') {
    story.mural = true
    save()
    return 'Eleven stars emerge beneath the varnish.'
  }
  if (id === 'throne' && !story.resonant)
    return 'The throne is silent. A light stirs in the floor seal.'
  const done = story.awakened
  story.resonant = true
  if (id === 'throne') story.awakened = true
  save()
  if (done) return 'The palace remembers your oath.'
  return story.awakened
    ? 'The oath is sealed. The palace wakes.'
    : 'The seal answers. Its echo calls from the throne.'
}
