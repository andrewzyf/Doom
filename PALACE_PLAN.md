# Palace expansion plan

**Playable now** · Start on the entry landing. Walk forward for the throne room or turn around and descend five steps to the mural gallery. Cross the inlaid circle and climb six steps to the pendant and glass. Look back through the opening for a long view of the throne.

**Next room** · The ceremonial stair hall. Start with a short connecting passage and a simple blockout of the broad staircase. The Final Trailer gives the stair a much stronger visual basis than the exterior or private apartments.

## Proposed walking map

This is a game layout. **All connections between distinct rooms are original.** The footage establishes some sightlines within spaces. No shot reveals this entire route. All playable paths work both ways without solving a puzzle.

```text
Gatehouse and arrival court
           ↕
Entrance vestibule  ─── Side stair
           ↕                ↕
Ceremonial stair       Court balcony
           ↕                ↕
Upper passage          Royal study
           ↕                ↕
Mural gallery ──────────────┘         ┐
           ↕                          │
Open arch and entry landing          │ Playable today
           ↕                          │
Floor seal and throne dais           ┘
```

From the proposed courtyard, follow the high windows up the ceremonial stair. A turn in the upper passage would reveal the mural before the throne. The return loop would use a balcony overlooking the same court, so the player could recognize the destination of the side stair.

## Evidence by area

See [the shot log and all eight uploaded views](REFERENCE.md) for sources, timestamps and exclusions. Names describe the game spaces.

| Space | CONFIRMED in official material | INFERRED | ORIGINAL game choices |
| --- | --- | --- | --- |
| Throne bay and entry · 6, 8 | At 00:08–00:09 the [Disney spot](https://video.disney.com/watch/avengers-doomsday-in-theaters-december-18-6623d4b3cb9324866a750a15) shows a diamond landing, short inner flight, reflective circle and raised throne together. | Roughly 1.3–1.5 m of rise at the seat. A second angle shows leaded panels but the reverse wall is unresolved. | Eight-step, 1.44 m dais, functioning seal, rear portal and path into the gallery. |
| Mural landing · 1 | [Special Look](https://video.disney.com/watch/avengers-doomsday-special-look-in-theaters-december-18-6590e687598031d27d85088d) at 00:25–00:26 shows the framed painting, lamps, steps, pendant and bright panes in one view. | A work roughly four to five people tall. It may occupy a landing within a larger hall. | A separate gallery, new artwork, eleven-star discovery, upper window bay and exact stair counts. |
| Procession stair · 7, 2, 5 | [Final Trailer](https://video.disney.com/watch/avengers-doomsday-final-trailer-in-theaters-december-18-660f643edd5a3deb74251fcd) at 01:22–01:26 shows a broad flight with ribs, fire bowls and a luminous upper opening. | A ceremonial route, given the width and staging. Poster and crop (5, 2) suggest glazing motifs only. | Placing it in a separate hall. Its destination remains unknown. |
| Corridors and royal rooms | No verified continuous passage or private suite. | Similar lamps and glass suggest shared design cues. | Upper passage, vestibule, study and side stair. A library or royal chamber could later branch from the study. |
| Exterior · 3, 4 | No verified palace façade, gate or courtyard. | The supplied views may show the same tower. Its relation to Castle Doom is unknown. | Enclosed court, gatehouse, balcony and distant ridges. Leave Doomstadt Tower out. |

## Small, testable stages

1. **Complete · Hall and gallery.** [Room data](src/world/galleryRoom.ts) places the painting on the right when entering from the hall. A 6.68 m opening at Z 17.8 joins the rooms at Y −0.90 m. The gallery floor is at −1.80 m. The frame is about 6.1 × 8.7 m. The wall position, opening, dimensions and alignment are original. [Passage traversal](src/world/palace.ts) keeps the player's heading, speed and active touch inputs. Test the [return route](docs/QA.md) with the mural and seal activated in both orders.
2. **Upper passage.** Leave the end glass intact. Prototype a side opening beside the pendant and one turn to the stair head. A player walking either way should see a recognizable landmark. Check diagonal collision, sprinting, cancellation and recovery.
3. **Ceremonial stair.** First test a broad descent with a plain lower landing. Then add ribbed piers, recessed wall circles, glass and fire bowls. Match the low axial trailer view. Verify each tread height, edge and return climb. Keep it independent of the throne steps.
4. **Vestibule and court.** Enclose the bottom landing, then open one door onto a small court. Add the gatehouse and distant silhouettes separately. Check exposure on re-entry and the cost of the longest outdoor view.
5. **Return loop.** Add the study, then the balcony, then the side stair. Test the full circuit both ways. Revisit these invented links first if footage identifies either entrance.

## iPad performance gates

- The first two rooms share one scene, stone finishes, glass, lamp modules and the audio context. Keep both resident for uninterrupted sightlines. Skip the adjoining room when the arch is outside the camera view. The gallery uses local shading and light shafts without a second reflection pass. Keep one exposed surface per tread.
- Before adding a third large space, use the passage bend to hide loading. Retain shared resources, release distant room-specific geometry and textures and compare GPU resource counts after ten round trips. Use a simplified view of the court from the balcony.
- Preserve [adaptive resolution](src/render/view.ts). Start on Medium with its 1.13 MP cap and cached 1024² shadows. Target sustained 30 FPS over ten minutes on an actual iPad. Record model, iPadOS, browser, frame rate and stalls while looking through the entire palace axis. Compare Low and High. Check Safari and Chrome, both orientations, simultaneous movement and looking, pause, backgrounding and audio resume. Device measurements remain outstanding.
