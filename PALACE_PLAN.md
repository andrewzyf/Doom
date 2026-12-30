# Palace expansion plan

**Playable build · 13 spaces, 15 two-way joins.** This is a walking map for the game. Every link between separate rooms is **ORIGINAL**. The evidence establishes a few internal sightlines. It leaves the overall floor plan unresolved.

## Follow the palace on foot

| Route | Sequence |
| --- | --- |
| Main axis with a turn at the pendant | Throne Room ↔ Mural Gallery ↔ High Passage ↔ Grand Staircase ↔ Gate Hall ↔ Sun Court |
| Upper branch | Grand Staircase upper landing ↔ East Cloister ↔ Sun Terrace ↔ Sun Stair ↔ Sun Court |
| Royal circuit | East Cloister ↔ Royal Library ↔ Royal Chamber ↔ East Cloister |
| Lower circuit | Grand Staircase lower landing ↔ Armoury ↔ Laboratory ↔ Gate Hall ↔ Grand Staircase |

At the start, walk forward to the dais to sit as Doom. The optional throne sequence is **ORIGINAL** and leaves all routes open. To reach the gallery from the start, turn around and descend the steps. Pass the mural, climb the six steps, then turn left beneath the pendant. Go straight across the grand landing for the cloister. Turn right to descend towards the gates. The armoury is on the right at the bottom. The terrace overlooks the same court 4.32 m below. Its parapet prevents a drop. Take the Sun Stair at the far end down to the court, or return by the cloister.

[Grand Staircase](docs/stair.jpg) · [Sun Court](docs/court.jpg) · [Royal Library](docs/library.jpg) · [Royal Chamber](docs/suite.jpg) · [Armoury](docs/armoury.jpg) · [Laboratory](docs/lab.jpg) · [Sun Terrace](docs/terrace.jpg)

## Evidence by area

See [the shot log and all eight uploaded views](REFERENCE.md) for sources, timestamps and exclusions. Names describe the game spaces.

| Space | CONFIRMED in official material | INFERRED | ORIGINAL game choices |
| --- | --- | --- | --- |
| Throne bay and entry · 6, 8 | At 00:08–00:09 the [Disney spot](https://video.disney.com/watch/avengers-doomsday-in-theaters-december-18-6623d4b3cb9324866a750a15) shows a diamond landing, short inner flight, reflective circle and raised throne together. | Roughly 1.3–1.5 m of rise at the seat. A second angle shows leaded panels but the reverse wall is unresolved. | Eight-step, 1.44 m dais, functioning seal, rear portal and path into the gallery. |
| Mural landing · 1 | [Special Look](https://video.disney.com/watch/avengers-doomsday-special-look-in-theaters-december-18-6590e687598031d27d85088d) at 00:25–00:26 shows the framed painting, lamps, steps, pendant and bright panes in one view. | A work roughly four to five people tall. It may occupy a landing within a larger hall. | A separate gallery, new artwork, eleven-star discovery, upper window bay and exact stair counts. |
| Procession stair · 7, 2, 5 | [Final Trailer](https://video.disney.com/watch/avengers-doomsday-final-trailer-in-theaters-december-18-660f643edd5a3deb74251fcd) at 01:22–01:26 shows a broad flight with ribs, fire bowls and a luminous upper opening. | A ceremonial route, given the width and staging. Poster and crop (5, 2) suggest glazing motifs only. | Separate 22 × 26 m hall, 24 risers at 0.18 m, glazed head wall, side entries and two landings. The film destination remains unknown. |
| High Passage and East Cloister | No verified corridor between the references. | Repeating vertical glass, gold bands and dark ribs suggest compatible finishes. | Glazed 10 m passage from the pendant landing and 38 m east corridor connecting the apartments and terrace. Frost glass, swinging lanterns, banners and clipped evergreens. |
| Gate Hall | No verified outer entrance. | The short approach in 8 is visible inside the throne space. It cannot identify the front door. | Four piers, suspended lights, open bronze doors and approach to the court. Sandstone, dawn glass and a great clock with a working gear train. |
| Sun Court and Sun Terrace · 3, 4 | No verified palace façade, balcony or court. | The exterior views may share a tower. Its relationship to Castle Doom remains unknown. | Gatehouse, rooftop silhouettes, 44 × 28 m court, orrery, overlook and mountain panorama. Doomstadt Tower excluded. |
| Royal Library and Royal Chamber | No verified private interiors. | No defensible room placement. | Floor-to-ceiling stacks, atlas, ceremonial desk, canopy bed, wardrobes and joined rooms. Celestial globe, longcase clock, circling books, clockwork owl and a hearth with chairs. |
| Armoury and Laboratory | No verified workshop or armoury. | No defensible room placement. | Shield and spear racks, sword display, coils, suspended core and the lower loop. Forge with trip-hammer and grindstone, bench of vessels, gauge consoles and lightning. |

## Completed stages and implementation

1. **Hall and gallery.** The 6.68 m rear opening joins the rooms at Y −0.90 m. The gallery descends to −1.80 m, then climbs to −0.72 m. The original seat, mural, floor seal and their discoveries remain available.
2. **High Passage and Grand Staircase.** The opening is in the side bay at Z 34.95. The end glazing stays in place. The broad flight descends along +Z to −5.04 m. Each 0.42 m tread owns its top. Gold nosings attach to the riser face.
3. **Gate Hall and Sun Court.** The pitched gatehouse faces the open court. The approach is walkable through the open leaves. Exterior access ends at the parapet. Distant mountains and tower roofs are scenery.
4. **Upper wing.** The cloister serves both apartments. The terrace projects over the lower court. The atlas at the desk reveals a clue to the other devices.
5. **Lower wing.** The armoury joins the lower landing to the lab, which opens into the Gate Hall. Activating the core gives the courtyard orrery a second orbit. Both devices and the book can be switched independently. The discoveries persist in the original browser save.
6. **Sliding doors and machinery.** Doors stand at six joins: cloister to library, cloister to chamber, library to chamber, landing to armoury, armoury to laboratory and laboratory to Gate Hall. They open at 4.6 m and close beyond 5.7 m, and never block movement. All of this is **ORIGINAL**. Furniture footprints are in [layout.ts](src/world/layout.ts). [Tests](tests/interiors.test.ts) cover them.
7. **Navigation.** [Travel](docs/travel.jpg) shows adjacent rooms and optional shortcuts from title or pause. No objective locks a threshold. [Tests](docs/QA.md) cover the joins, controls, surfaces and discoveries.
8. **Palace Tour.** The [reference comparison](REFERENCE.md#architectural-revision--matching-the-views) covers the revised landing, throne bay, mural lighting and ceremonial flight. The [masked ranks](docs/royal-procession.jpg) are visible in reference material. Their number, stepped plinths and response to the player are original. The plinths leave 13.21 m between the ranks. Five optional camera moves jump between views. **Explore here** restores walking on the selected level. These cuts imply no new adjacency.

Revise coordinates in [layout.ts](src/world/layout.ts). Each join creates reciprocal exits, drives the new wall openings and informs visibility. Keep the bespoke gallery opening and gate façade aligned when changing those joins. Update the fixtures, solids, lighting positions, Travel entries and [regression tests](tests/wings.test.ts) together.

## Remaining work in order

1. **Device pass.** On a physical iPad record model, OS, Safari and Chrome, ten minutes per preset, lowest sustained FPS, warmth, reloads and stalls. Walk the long cloister, look from the court through the gates and repeat ten round trips. Exercise two thumbs plus sprint, pause, background, rotate and resume sound. Target sustained 30 FPS on Medium. This remains unverified.
2. **Return stair · built.** The [Sun Stair](docs/sun-stair.jpg) is an ORIGINAL design with no counterpart in the evidence. Its 24 risers link the terrace to the court, with a passage under the upper steps. [Tests](tests/descent.test.ts) cover both directions, both flanks, headroom, tread surfaces and sightlines.
3. **Exterior perimeter.** Only the court-facing façade, gate and terrace are playable. Build the outer approach and side elevations one at a time if desired. The roof, towers and mountain landscape remain inaccessible. Require new evidence before attributing these designs to the film.
4. **Future evidence.** Recheck the head of the procession, the approach beyond the left pier, unseen mural returns and any exterior establishing shot. Replace invented links as evidence arrives. Additional residential, service or underground rooms are speculative.

## iPad budget

Share one scene, audio context, materials and procedural textures. Keep the existing adaptive resolution and the hall-only planar reflection. Medium starts with a 1.13 MP cap and cached 1024² shadows. Medium and High add a reduced-resolution glow pass. Low uses simplified shading without that pass. Both ranks share a single instanced draw. The renderer tests the camera frustum and overlapping doorway angles, shares the outside views and omits distant book detail. The thirteen areas still reside in memory. Profile memory on hardware before extending the perimeter. If that becomes a constraint, stream unique wing resources behind the passage turn while retaining shared materials and collision data.
