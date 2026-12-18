# DOOM · Throne of Latveria

An unofficial first-person exploration game inspired by the palace in *Avengers: Doomsday*. Walk through the gate, cross the inlaid floor, and climb the eight-sided dais. You can explore without objectives. For a discovery, look toward the floor seal at close range, awaken it, then approach the throne.

![The title screen rendered in the game](docs/title.jpg)

**Explore 12 connected areas.** For the quickest view of the expansion, choose **Travel → Grand Staircase** on the title screen. For the full walk, enter the palace and turn around. Descend to the mural, go up the steps at the far end and turn left under the chandelier. Follow the passage to the grand landing. Cross to the royal wing or go down the stairs toward the open gates.

The **Travel** menu lists the rooms adjoining your current location. All routes can be walked both ways. Try opening the star atlas on the library desk, igniting the core in the laboratory, then turning the orrery outside. In the gallery, face the painting from the inlaid circle and tap **Trace the gilded arc**. All discoveries are optional and fictional.

[Stairs](docs/stair.jpg) · [Sun Court](docs/court.jpg) · [Library](docs/library.jpg) · [Laboratory](docs/lab.jpg) · [Travel menu](docs/travel.jpg)

[Gallery](docs/gallery.jpg) · [Mural](docs/mural.jpg) · [Return view](docs/gallery-return.jpg) · [Evidence](REFERENCE.md) · [Expansion plan](PALACE_PLAN.md)

[Hall](docs/hall.jpg) · [Throne detail](docs/throne.jpg) · [Landscape touch controls](docs/touch.jpg)

## Play

Use a recent WebGL 2 browser. On iPad, open the personal Cloud preview in Safari or Chrome with the account that owns the preview. Turn the device sideways and tap **Enter Palace** to unlock audio. Browser chrome can stay visible. Portrait is supported. The game itself has no login, network service or cloud save.

| Action | Touch | Desktop |
| --- | --- | --- |
| Walk, sidestep, back up | Drag the left stick | WASD or arrows |
| Look | Drag on the right while moving | Move the mouse, or drag if mouse capture is unavailable |
| Sprint | Hold the runner | Hold Shift |
| Interact | Face the object and tap its prompt | Face the object and press E |
| Pause and settings | Tap the top-right pause button | Escape |
| Recover | Pause → Return to gate | Pause → Return to gate |

A prompt only appears at close range. Look down if you’re beside the seal. The browser remembers discoveries, volume, mute, graphics, camera and stick adjustments per origin. **Reset settings** preserves discoveries. To replay from scratch, remove the browser storage entry `latveria.hall.1`. With storage disabled, progress lasts for the current page.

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
| Low | 0.57 million | Simplified lighting, no shadow map, planar reflection, shafts or fine column fillets, fewer particles |
| Medium (default) | 1.13 million | Physically based finishes, 1024² cached shadows, 320 px floor reflection, light shafts |
| High | 2.75 million | 2048² cached shadows, 720 px reflection, higher display scale and particle budget |

During play, the resolution can fall to half the selected linear scale, then recover as frame times improve. Shadows cache static occluders. Light shafts use translucent geometry and contact darkening is approximate. The reflection covers the main hall floor. The gallery uses a local lighting approximation and a shared light rig. All rooms stay in memory. The renderer checks doorways and sightlines before drawing other rooms, and skips distant book spines. The court and elevated terrace share one panorama. There is no full-screen bloom, real-time global illumination or screen-space ambient occlusion. Pausing stops continuous scene rendering. Hidden tabs suspend gameplay. A lost graphics context offers a reload.

## Project guide

TypeScript, Three.js, WebGL 2, Vite, HTML/CSS and the Web Audio API. No physics engine or asset server is required.

- `src/main.ts` coordinates startup, play, pause, visibility and recovery.
- `src/world/room.ts` owns room data, spawn, collision, elevations, exits, lighting, ambience and interactive targets. `hall.ts`, `floor.ts` and `throne.ts` build it from reusable parts.
- `src/render/` handles material shaders, procedural textures, instancing, lighting, camera, quality, disposal and an optional lazy glTF/GLB loader. The architecture is procedural. The gallery uses one locally packaged painting.
- `src/game/` handles the walking controller, independent pointers, audio synthesis, prompts, persistence and menus. `tests/` exercises movement, recovery, collision and progression.
- `src/world/galleryRoom.ts` defines the lower gallery and stair heights. `palace.ts` resolves movement through two-way openings on all four walls. `gallery.ts`, `galleryFloor.ts` and `mural.ts` build the new room.
- `src/world/layout.ts` defines the new spaces and joins. `wings.ts` assembles the builders in `ceremonial.ts`, `court.ts`, `apartments.ts` and `workshops.ts`. They share `masonry.ts`. `discoveries.ts` renders the new interactions.
- `src/render/portals.ts` limits which rooms render. `wingLight.ts` shades the new areas. `src/world/sky.ts` draws the distant ridges procedurally.

The playable exterior covers the court, gate façade and terrace. The mountains are scenery. The expansion plan separates the three sets of architectural references from the invented connections and rooms. Physical iPad profiling and a return stair between terrace and court are next priorities.

## Credits

All game geometry, patterns, illumination effects and sounds were built for this project. The original gallery painting (`public/meridian.webp`) was generated with OpenAI image generation for this game. No film frame is used as a texture. The font is Cinzel by the Cinzel Project Authors, bundled through Fontsource under the SIL Open Font License 1.1. Three.js is distributed under MIT. See [bundled notices](public/THIRD_PARTY_NOTICES.txt). Film images and soundtrack are excluded. Marvel names and the referenced film belong to their respective owners. This personal fan project is unaffiliated.

See [test notes](docs/QA.md) for actual browser coverage, performance measurements and hardware limitations.
