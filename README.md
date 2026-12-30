# DOOM · Throne of Latveria

An unofficial first-person exploration game inspired by the palace in *Avengers: Doomsday*. Explore as Doctor Doom. Cross the inlaid floor and climb the eight-sided dais. The throne stays empty until you choose to sit. All 13 spaces are open from the start.

![The title screen rendered in the game](docs/title.jpg)

**Start with Palace Tour.** Five eight-second camera moves show the approach, the throne, the mural, a close view of the masked procession and the full staircase. Watch the figures bow as you pass. Use the arrows to change views, pause to inspect the details, or choose **Explore here** to walk from the current stop. With Reduce Motion on, the tour opens paused. After the final view, press Play to start over.

[Approach](docs/royal-approach.jpg) · [Throne](docs/royal-hall.jpg) · [Mural landing](docs/royal-gallery.jpg) · [Procession](docs/royal-procession.jpg) · [Grand Staircase](docs/royal-stair.jpg)

**Take the throne.** Face the chair from the front steps and choose **Take the throne**. Watch Doom walk the last steps, turn and sit. Stay as long as you like. **Stand up** returns you to your previous viewpoint. For the oath, awaken the floor seal in the center of the hall before sitting. You can also sit without completing it.

**Use the gauntlets.** Tap **Channel** to raise your right hand and release a luminous sigil. This gesture is cosmetic. To operate a device, approach it, look at it and use the contextual prompt. The left hand reaches out as the device responds. There is no combat.

[First-person view](docs/touch.jpg) · [Channel](docs/channel.jpg) · [Floor seal](docs/reach.jpg) · [On the throne](docs/seated.jpg)

**Explore 13 connected areas.** For the quickest view of the expansion, choose **Travel → Grand Staircase** on the title screen. For the full walk, enter the palace and turn around. Descend to the mural, go up the steps at the far end and turn left under the chandelier. Follow the passage to the grand landing. Cross to the royal wing or go down the stairs toward the open gates.

The **Travel** menu lists the rooms adjoining your current location. All routes can be walked both ways. Try opening the star atlas on the library desk, igniting the core in the laboratory, then turning the orrery outside. In the gallery, face the painting from the inlaid circle and tap **Trace the gilded arc**. All discoveries are optional and fictional.

From the terrace, the Sun Stair returns to the court and completes a loop through the upper and lower wings. You can also walk beneath it.

**See the rooms at work.** Sliding doors part as you approach the library, chamber, armoury and laboratory. The Gate Hall clock keeps your local time. Loose books circle the library and draw in when the atlas opens, while a clockwork owl on the desk turns its head to watch you. A trip-hammer works in the armoury. The laboratory bench bubbles, and lightning reaches for the columns once the core is lit. Lanterns, curtains and banners sway, a hearth burns in the chamber and birds circle the court. With Reduce Motion on, the hammer rests, the lightning is hidden and the fastest spinning slows. These rooms, their glass and their machines are original designs. They are not taken from the film.

[Gate Hall](docs/gate-hall.jpg) · [Cloister](docs/cloister.jpg) · [Chamber](docs/suite.jpg) · [Armoury](docs/armoury.jpg) · [Stairs in first person](docs/stair.jpg) · [Sun Stair](docs/sun-stair.jpg) · [Sun Court](docs/court.jpg) · [Library](docs/library.jpg) · [Laboratory](docs/lab.jpg) · [Travel menu](docs/travel.jpg)

[Mural detail](docs/mural.jpg) · [Evidence](REFERENCE.md) · [Expansion plan](PALACE_PLAN.md)

## Play

Use a recent WebGL 2 browser. On iPad, open the personal Cloud preview in Safari or Chrome with the account that owns the preview. Turn the device sideways and tap **Enter Palace** to unlock audio. Browser chrome can stay visible. Portrait is supported. The game itself has no login, network service or cloud save.

| Action | Touch | Desktop |
| --- | --- | --- |
| Tour | Palace Tour on the title screen, then use the on-screen controls | Left and right arrows to change view, Escape to leave |
| Walk, sidestep, back up | Drag the left stick | WASD or arrows |
| Look | Drag on the right while moving | Move the mouse, or drag if mouse capture is unavailable |
| Sprint | Hold the runner | Hold Shift |
| Channel | Tap Channel beside the runner | F |
| Sit or stand | Take the throne or Stand up | E |
| Interact | Face the object and tap its prompt | Face the object and press E |
| Pause and settings | Tap the top-right pause button | Escape |
| Recover | Pause → Return to gate | Pause → Return to gate |

Pause freezes the throne sequence. Resume continues it. Travel, Main menu and Return to gate end the shot. Contextual prompts appear at close range. Look down if you’re beside the seal. The browser remembers discoveries, volume, mute, graphics, camera and stick adjustments per origin. **Reset settings** preserves discoveries. To replay from scratch, remove the browser storage entry `latveria.hall.1`. With storage disabled, progress lasts for the current page.

## Build and run

Use Node.js 22.12+ or 24 and npm. From the project root run the following commands.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. For a production check, stop the dev server and run the following.

```sh
npm test
npm run typecheck
npm run build
npm run preview -- --host 0.0.0.0 --port 3000 --strictPort
```

Open `http://localhost:3000` on the serving computer. For a trusted local network, use the computer's LAN address on the tablet. The complete static site is in **dist/** with relative paths. Serve that directory over HTTP(S). No Node runtime is needed for the built game. The repository is linked to Vercel. The expansion branch disables Git deployments for itself in `vercel.json`. Merging to the production branch may publish the game.

## Graphics and performance

Select **Settings → Show FPS** for a reading averaged over at least three seconds of play. Compare the same walk on the target device, particularly near the stained glass. Aim for 30 FPS or better. Lower the preset if movement stutters.

| Preset | Maximum pixels before adaptation | Rendering |
| --- | ---: | --- |
| Low | 0.57 million | Simplified lighting and fewer particles. Skips shadow maps, planar reflections, glow passes, shafts and fine column fillets |
| Medium (default) | 1.13 million | Physically based finishes, 1024² cached shadows, 320 px floor reflection, light shafts and soft glow |
| High | 2.75 million | 2048² cached shadows, 720 px reflection, finer glow, higher display scale and particle budget |

During play and moving tour shots, the resolution can fall to half the selected linear scale, then recover as frame times improve. Shadows cache static occluders. Light shafts use translucent geometry and contact darkening is approximate. The reflection covers the main hall floor. The gallery uses a local lighting approximation and a shared light rig. All rooms stay in memory. The renderer checks doorways and sightlines before drawing other rooms, and skips distant book spines. Shut doors hide the room behind them. Doors and the great clock are drawn only when a sightline reaches them. The court and elevated terrace share one panorama. Medium and High diffuse bright highlights at three reduced resolutions and composite them before drawing the hands. This adds four draw calls. The seal’s green highlights are shaded on the existing stone. High adds screen-space contact shading from a half-resolution depth pass, which draws the solid scene a second time. Low and Medium skip it. Light snow over the court and dust in the wings add one draw each and scale with the preset. There is no real-time global illumination. Pausing stops continuous scene rendering. Hidden tabs suspend gameplay. A lost graphics context offers a reload.

## Player animation

The gauntlets and full figure are original procedural models. The player sees one representation at a time. A brief fade switches to a staged approach on the top tread. The camera sweeps from behind Doom to the front of the chair. The exit fade restores the exact position and view from before the shot. The figure is a stylized interpretation. Foot placement, cape folds and hand contacts are authored for this chair. Cloth physics, motion capture, close-up finger contact with each device and a freely orbiting camera are outside this build.

First-person hands use two additional draw calls. The sigil adds one during release. The throne view draws a single skinned figure and contact shadow, with the hall floor reflection suspended during the shot. Low omits brushed grain and secondary sigil markings. Medium and High retain them and use the normal adaptive resolution limits.

## Project guide

TypeScript, Three.js, WebGL 2, Vite, HTML/CSS and the Web Audio API. No physics engine or asset server is required.

- `src/main.ts` coordinates startup, play, the tour, pause, visibility and recovery. `src/game/tour.ts` pairs each camera move with a walking position. The tour plays in the live scene without loading video.
- `src/world/procession.ts` builds one indexed costume mesh for 24 instances. The vertex shader bends the figures toward the approaching player. `lancet.ts` shapes the pointed glazing and animated fire. `src/render/caustics.ts` and `diffusion.ts` handle reflected light patterns and soft highlights.
- `src/game/performance.ts` owns gesture timing and exclusive throne phases. `src/character/hands.ts`, `gauntlet.ts` and `sigil.ts` draw the first-person layer. `audience.ts` stages the camera and body. `armour.ts`, `regalia.ts` and `rig.ts` build the jointed costume. Replace these renderers independently of player collision and discovery state.
- `src/world/room.ts` owns room data, spawn, collision, elevations, exits, lighting, ambience and interactive targets. `hall.ts`, `floor.ts` and `throne.ts` build it from reusable parts.
- `src/render/` handles material shaders, procedural textures, instancing, lighting, camera, quality, disposal and an optional lazy glTF/GLB loader. The architecture is procedural. The gallery uses one locally packaged painting.
- `src/game/` handles the walking controller, independent pointers, audio synthesis, prompts, persistence and menus. `tests/` exercises movement, recovery, collision and progression.
- `src/world/galleryRoom.ts` defines the lower gallery and stair heights. `palace.ts` resolves movement through two-way openings on all four walls. `gallery.ts`, `galleryFloor.ts` and `mural.ts` build the new room.
- `src/world/layout.ts` defines the new spaces and joins. `wings.ts` assembles the builders in `ceremonial.ts`, `court.ts`, `apartments.ts` and `workshops.ts`. They share `masonry.ts`. `discoveries.ts` renders the new interactions.
- `src/render/portals.ts` limits which rooms render. `wingLight.ts` shades the new areas. `src/world/sky.ts` draws the distant ridges procedurally.
- `src/world/descent.ts` builds the Sun Stair. Its foot opens inside the court, so its join is marked `inner` in `layout.ts`. `src/render/atmosphere.ts` draws snow and dust. `src/render/occlusion.ts` adds contact shading on High. `vite.config.ts` keeps Three.js in its own file.
- `src/world/doors.ts` slides paired leaves into the wall and tells the portal check when a doorway is shut. `src/world/mechanisms.ts` holds every moving part, one function per room. Each receives a `Moment` with the time, the viewer's position and a way to raise a sound. `src/world/furnish.ts` has the shared cloth, lanterns, gears and chairs, and `theme()`, which swaps finishes for one room. `src/world/flock.ts` flies the birds.
- `src/render/stained.ts` draws the six window designs and the banner weave on a canvas at startup. `src/render/plume.ts` moves embers, bubbles, sparks and lightning in the vertex shader.

The playable exterior covers the court, gate façade and terrace. The mountains are scenery. The expansion plan separates the three sets of architectural references from the invented connections and rooms. Physical iPad profiling is the next priority.

## Credits

All game geometry, costume meshes, character motion, patterns, effects and synthesized sounds were built for this project. No third-party character, motion or film assets are included. The original gallery painting (`public/meridian.webp`) was generated with OpenAI image generation for this game. No film frame is used as a texture. The font is Cinzel by the Cinzel Project Authors, bundled through Fontsource under the SIL Open Font License 1.1. Three.js is distributed under MIT. See [bundled notices](public/THIRD_PARTY_NOTICES.txt). Film images and soundtrack are excluded. Marvel names and the referenced film belong to their respective owners. This personal fan project is unaffiliated.

See [test notes](docs/QA.md) for actual browser coverage, performance measurements and hardware limitations.
