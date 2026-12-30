import { attendants } from './procession'
import { discoveries } from './discoveries'
import { arsenal, laboratory } from './workshops'
import { cloister, study, chamber } from './apartments'
import { gateHall, sunCourt, balcony } from './court'
import { returnStair } from './descent'
import { Kit } from '../render/kit'
import type { Palette } from '../render/materials'
import { ceremony, highPassage } from './ceremonial'
import {
  stair,
  link,
  entrance,
  court,
  east,
  library,
  suite,
  terrace,
  descent,
  lab,
  armoury,
  type Space,
} from './layout'

export function buildWings(m: Palette) {
  const builders = new Map<Space, (k: Kit, m: Palette) => void>([
    [stair, ceremony],
    [link, highPassage],
    [entrance, gateHall],
    [court, sunCourt],
    [east, cloister],
    [library, study],
    [suite, chamber],
    [terrace, balcony],
    [descent, returnStair],
    [armoury, arsenal],
    [lab, laboratory],
  ])
  return Array.from(builders, ([space, build]) => {
    const k = new Kit()
    build(k, m)
    const group = k.finish()
    const books = space === library ? group.getObjectByName('book-spines') : undefined
    const rank = space === stair ? attendants() : null
    if (rank) group.add(rank.mesh)
    const update = discoveries(space, m, group)
    return { space, group, books, update, rank }
  })
}
