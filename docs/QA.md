# Palace checks

## Interiors, doors and machinery

[Library](library.jpg) · [Chamber](suite.jpg) · [Armoury](armoury.jpg) · [Laboratory](lab.jpg) · [Gate Hall](gate-hall.jpg) · [Cloister](cloister.jpg)

- **Build.** All 39 tests, TypeScript and the Vite production build passed.
- **Doors.** Tests run at sprint speed through all six doors both ways at 60 and 10 updates per second. Each door is fully open before the player reaches it and shut again afterwards. Chromium then walked all twelve crossings with the W key.
- **Furniture.** A test floods each room at the player's walking radius and requires a route from the spawn to every exit. Another samples every moving part over 24 seconds, checks it stays inside its room and requires anything within reach to stand over a solid.
- **Browser.** Chromium on Linux rendered all 13 rooms on Low, Medium and High in landscape and portrait. The tour ran for 20 seconds, and the Sun Stair loop was walked with keys and with an emulated touch stick. No console, page or asset errors appeared.
- **Sound triggers.** With audio enabled, the number of sounds started matched the clock beats and hammer blows. With Reduce Motion the forge was silent. Nobody has listened to the result.
- **Draw calls at each spawn, Medium, before and after.** Court 139 to 159, Sun Stair 141 to 174, High Passage 78 to 103, Library 42 to 80, Laboratory 45 to 62. The East Cloister fell from 155 to 142 because shut doors hide the rooms behind them. On High the court rose from 226 to 258.
- **Limits.** Software rendering only. Frame rate on a physical iPad, WebKit and the audio mix were not checked for this revision.

## Sun Stair, atmosphere and contact shading

[Sun Stair](sun-stair.jpg) · [Court](court.jpg) · [Terrace](terrace.jpg)

- **Build.** All 29 tests, TypeScript and the Vite production build passed. The game code is now 143 kB minified and Three.js is a separate 541 kB file, which still triggers Vite's size advisory.
- **Stair.** Five new tests sprint the terrace, stair and court loop both ways at 60 and 10 updates per second, push at both flanks from the court and both balustrades from every tread, measure headroom in the passage beneath, check for one floor surface per tread, and check exterior sightlines.
- **Browser.** Chromium on Linux walked the production build from the stair up to the terrace and down to the court, once with keys and once with an emulated touch stick in portrait, then switched through all three presets. No console, page or asset errors appeared.
- **Contact shading.** On High in the Royal Chamber, mean brightness in a wall corner fell from 77.7 to 64.4 out of 255. A sample of open floor did not darken. It measures 47.2 against 42.2 before, and part of that is drifting dust.
- **Limits.** These runs used software rendering. The cost of the extra depth pass on High, the snow on Medium and the new per-room echo have not been checked on a physical iPad or by ear. WebKit was not run for this revision.

## Architectural revision and Palace Tour

[Approach](royal-approach.jpg) · [Throne](royal-hall.jpg) · [Gallery](royal-gallery.jpg) · [Procession](royal-procession.jpg) · [Staircase](royal-stair.jpg)

**Build.** All 24 automated tests passed. TypeScript and the Vite production build passed. The main JS file measures 673.56 kB minified and 190.81 kB gzip. Vite still reports its chunk size advisory. The five images above are screenshots from the static build in WebKit at 1180 × 820 with a 1× backing buffer, Medium and Reduce Motion. They are outside the shipped game.

**Geometry.** A new test casts 1,287 rays over the entrance landing. It checks the separation of the inlays down to the slab, including all five layers of the central diamond. The seal uses the existing floor shader. Changes in lens as well as camera position invalidate the cached reflection. Walkable handoffs, lens transforms, manual wrapping, final hold, all 24 attendant placements and sprint collisions against both plinths passed. The full ranks share one instanced mesh. The color pass on Medium and High uses one framebuffer copy, three smaller filter draws and one composite. Low skips them.

**Browser checks.** I used the served production files in Linux WebKit. At 1180 × 820, I opened each view with touch input, checked control size and separation, entered first person from the stair and the throne view, and returned to the title. At 820 × 1180 I checked the portrait framing, reversed through the views, toggled playback, entered the gallery and tested End tour. With a controlled frame clock at 1024 × 768 and reduced drawing resolution, I ran the five moves in order, checked the final hold, replayed and walked from each of the five starting points. I then visited all 12 areas, traversed the Grand Staircase both ways and operated the seal, lab and courtyard devices. I took the throne, paused, resumed, stood up and cast again on Low, Medium and High. A separate tablet capture included standing up and casting in portrait.

**Touch.** Chromium used emulated touch at 1180 × 820 with a reduced drawing buffer. I entered the gallery from the tour, used simultaneous stick and look input, traced the gilded arc, saw the eleven-star message and verified the saved discovery. I also entered beside the procession, used Channel and paused and resumed. An earlier run during this revision used the stick, look, sprint and Channel together through the gate and tested cancellation and the lab prompt. No console, page or asset errors appeared in the completed runs.

**On an iPad.** Start on Medium. Let Palace Tour finish, then choose Explore here. Walk up beside the left row, turn back, and check how the figures bow. Visit the throne view, inspect the seal at a shallow angle and take the throne. Check performance with Show FPS before switching to High. These Linux software-rendering tests do not measure physical iPad speed, thermal limits, touch latency or audible balance. I verified that local and network copies of the preview HTML, JavaScript, CSS and painting match the build and that the anonymous external request returned HTTP 401.

## Previous release · playing as Doctor Doom

[First person](touch.jpg) · [Channel](channel.jpg) · [Seal gesture](reach.jpg) · [Approach](approach.jpg) · [Seated](seated.jpg)

**Production build.** TypeScript, Vite and all 20 tests passed. The three new tests cover gesture timing and interruption, approach direction, the fade and return, the top tread and finite joint transforms on Low, Medium and High. The main bundle is 652.98 kB minified, 183.57 kB gzip. The existing Vite size advisory remains. The game downloads no character assets.

**WebKit on Linux.** I ran the static build at 1024 × 768 and 1366 × 768 with a reduced render scale, scripted keys and a controlled frame clock. I channeled, awakened the seal, climbed to the chair, took the throne, paused during the approach, resumed, waited seated, stood up, then repeated the sequence through Low, Medium and High. Moving and casting while seated did not change the prompt. I walked back and used the seal again. I also tested sitting without activating the seal, canceling with Travel and Return to gate, exiting to the menu while seated and starting again. A traversal through the gallery, both wings and court still reached the other devices. No console, page or asset errors were recorded.

**Touch input.** During development I exercised the production bundle in Chromium with emulated touch at 1180 × 820 and device scale 0.25. I used the stick to reach the seal and throne, tapped both prompts, paused and resumed mid-approach, stood, cast again, backed away and sounded the seal. Simultaneous stick, look and Channel crossed the gate into Sun Court. Touch cancellation centered the stick. I rotated to 820 × 1180 and back, checked target sizes and separation, then cast and toggled the lab on High, Low and Medium. A final production check crossed into the court with four concurrent touch pointers for movement, look, sprint and Channel. Canceling released sprint and centered the stick. The lab action and pause still worked afterward. No page, console or asset errors were recorded.

**Rendering.** The captures above are in-game screenshots at a simulated 1180 × 820 with the touch HUD in WebKit. They use the game’s adaptive resolution, including a reduced drawing buffer during the approach. Reviewed both camera cuts, adjusted the resting hands clear of the main touch targets, staggered the boots in the turn and added a soft boot contact shadow. The hand pass adds two draws and 15,672 triangles, with a third draw for the active sigil. A separate low-detail full-body rig appears only in the directed shot.

**Limits.** These are software renderers on shared CPU resources. The in-game counter even sampled 0.5 FPS in Chromium under concurrent load on the return to the seal. The controlled clock checks behavior and cannot measure frame rate. Physical iPad speed, input latency, sound output, temperature and memory pressure remain unverified. The private server returned the same HTML, CSS, JavaScript and gallery asset as the build. An anonymous request at the external gateway returned HTTP 401.

### Device check

1. In landscape, use Medium and enable Show FPS. Walk toward the seal, steer with your other thumb, then use Channel while moving. Confirm the hand returns to rest and the center stays clear.
2. Awaken the seal. Climb the steps, look at the chair and take the throne. Pause and resume during the walk. Confirm there is one Doom, the oath is saved and the camera holds until Stand up.
3. Stand, look around and walk back to the seal. Test Travel to the laboratory, use the core and try casting again. Repeat with Low and High, checking the floor at shallow angles and rotating the device during the shot.

## Connected palace expansion

[Title](title.jpg) · [Travel](travel.jpg) · [Grand Staircase](stair.jpg) · [Court](court.jpg) · [Terrace](terrace.jpg) · [Library](library.jpg) · [Chamber](suite.jpg) · [Armoury](armoury.jpg) · [Active laboratory](lab.jpg)

- **Build and geometry.** Fresh npm install from the lockfile, TypeScript, Vite and all 17 tests passed. The main bundle is 623 kB minified, 173 kB gzip. Vite reports a size advisory above 500 kB. The tests walk all 13 joins both ways, check the 12 destinations, hit-test wing doors at two heights and three offsets, verify the 24 risers and exercise obstacles and progress. The player now recovers relative to local ground. The old absolute cutoff would have reset a descent below −2 m.
- **WebKit.** Linux WebKit 26.5 walked the production build with scripted keyboard events at 1024 × 768, reduced pixel ratio and a controlled animation clock. It activated the seal and throne, crossed from the gallery to the lower court, checked the orrery before and after powering the lab, crossed the armoury and apartment doors, reached the terrace, then climbed from Gate Hall back to the gallery. The script used Travel between these segments. No blocking errors appeared. The current 1180 × 820 captures above are direct production screenshots with touch UI and an unscaled viewport.
- **Chromium.** A touch-enabled 1180 × 820 landscape viewport with a 0.25 device scale exercised simultaneous stick and look through the open gate, pointer cancellation, pause, resume, Travel, return to gate, all three quality presets, rotating to 820 × 1180 and back, activating the laboratory and opening the library atlas. The saved state retained both switches. No page, console or asset response errors remained. A browser shader compile error during development was corrected before these runs.
- **Visual review.** A separate WebKit camera pass sampled ten compositions on each preset, including the old floor, throne, mural, new passage, steps, landings, court, cloister, library and laboratory. New stair trim uses the riser face. The passage slab meets the gallery floor without a second top. No repeat of the reported floor flashing was apparent here. Static samples and automated walks cannot exclude a driver-specific problem.
- **Cost.** WebKit camera probes at 450 × 300 on Medium counted about 68 draw calls for the stair, 116 for the court and 130 down the long cloister. The court view formerly submitted the distant library and chamber too. Tighter doorway angles and a separate distance check on book spines reduce remote work. All rooms are still resident.
- **Limits.** The software-rendered 1366 × 768 desktop run used a reduced device scale and adaptive resolution. The game's counter sampled 7.0 FPS on Medium and 15.3 on Low at the stair, with drawing buffers down to 310 × 174 and 390 × 219 respectively at inspection. This environment fell short of 30 FPS. No physical iPad was available. Real device FPS, heat, memory pressure, Safari gesture handling, audio output and sustained play remain open.
- **Hosting.** The preview served the production HTML and bundle byte-for-byte. The external gateway returned 401 without credentials. The source branch disables Vercel Git deployments for that branch only.


## Mural gallery and two-way passage

[Gallery](gallery.jpg) · [Frontal mural view](mural.jpg) · [View back through the portal](gallery-return.jpg)

- All ten Node tests passed. The old rear boundary test now stops at the original spawn. New coverage crosses the opening along the centre and both sides, tests blocked jambs, lamp bases, a stair wall and the painting wall, and verifies recovery. Vertical raycasts check one walking surface per tread at the expected height. Mural targeting and progress are independent of the seal.
- TypeScript and Vite production compilation passed. The main chunk is 592 kB minified (161 kB gzip), above Vite's advisory limit. The 1024 × 1536 WebP painting is about 407 KiB. The static server returned the updated game on both local interfaces. The preview gateway rejected an anonymous request with HTTP 401.
- Linux WebKit loaded the production build at 1024 × 768 with a reduced pixel ratio. A simulated legacy save retained volume, seal and throne progress. Keyboard travel, pause, touch menu actions, Low/Medium/High switches, return to gate, a second round trip and replaying the oath passed.
- A separate WebKit camera sweep captured 15 views per quality preset at 600 × 400, including both flights, the artwork before and after discovery, the glass, the reverse route, the seal and the platform. A development reload exposed two instances of the same room data, causing two blank hall captures. Switching to stable room IDs fixed this. All 45 views rendered on the repeat run.
- Chromium at 1180 × 820 with a reduced drawing buffer and simulated touch covered simultaneous stick and camera input, cancellation, walking to the mural, tapping the prompt, collision at the painting and the far window, rotation to 820 × 1180 and back, and returning to activate the seal and throne. The test observed player coordinates through the development modules. A second touch run on the production build activated the artwork, reloaded the page, saw **Recall the stars** and replayed it. No blocking console or network errors remained.
- The three new images are WebKit game captures at 1180 × 820 with the camera positioned for comparison and adaptation held fixed. The diagonal view corresponds to supplied image 1 in layout. The wider standing view exposes more floor and glass. The return sightline is invented.
- These checks used Linux software rendering. Actual iPad frame rate, sustained memory and thermal behavior, Safari gesture handling and audio output on hardware still need a device pass.

## Floor stability regression

| Before | After |
| --- | --- |
| ![Competing stair surfaces under the throne](platform-before.png) | ![Single stone tread with contact shadow and inlays](platform-after.png) |

The dark risers and stone caps reached the same height on all eight octagonal stairs. The entry had overlapping tread edges and a redundant bottom tread. Both raycast tests in `tests/floor.test.ts` failed on the original geometry and passed after separating the surfaces. All six tests and the production build passed.

In Chromium, I froze the lighting, aimed down at the platform (X 0.25, Z −7.29, yaw 0.16, pitch −1.02 radians) and moved the camera sideways by 0.2 mm. At 480 × 320, the number of pixels with a change over 20/255 in any RGB channel dropped from 5,185 to 217 on Medium, 23,566 to 401 on Low and 5,419 to 218 on High. The structured interference vanished. This comparison also counts ordinary shifts at edges. Disabling transparent effects, shadow reception and reflections in sequence did not eliminate the original interference.

Medium could also show a stale reflection for up to 48 ms. Turning 0.042 radians horizontally and −0.025 vertically at 32 ms and comparing with a forced reflection refresh changed 2,067 pixels above the same threshold before the fix and zero afterward. Reflections now update on camera or seal energy changes. This may add GPU work during movement. The floor retains its metallic inlay, polished reflection on Medium and High, and illuminated seal.

[WebKit walkthrough captures](floor-walkthrough.jpg) show the Medium pass. I checked 15 poses per preset over the entrance, tiles, active and inactive seal, stairs, platform and reverse view. Chromium touch simulation covered simultaneous move/look, cancellation, pause, return to gate, both interactions, saved completion and rotation. WebKit loaded the production build and resumed after changing presets. No blocking console errors occurred. These checks used Linux browsers, not a physical iPad.

## First playable baseline

### Automated

- Dependency install, TypeScript check and Vite production build passed on Node 24. The build has a chunk-size advisory for the Three.js bundle, approximately 575 kB minified or 155 kB gzip.
- All four tests in `npm test` passed. They cover the two flights in both directions, low-frame-rate diagonal ascents, collision at columns, portal, throne and boundaries, recovery after a fall, and the optional discovery sequence.
- The static server returned the game HTML, JS and CSS over both local network interfaces. The personal preview gateway required authentication for an unsigned request.

### Browser checks

Used Playwright with headless Linux Chromium and WebKit 26.5. No physical iPad or iOS browser was available. Tablet viewport emulation exercises layout and events, not iPad GPU performance, thermal behavior, native gesture arbitration or changing Safari toolbars.

- Chromium desktop at 1280 × 784. Entered, moved with W, paused with Escape, resumed, advanced with Arrow Up and interacted with E. Reached the hint for touching the throne first. Captured views from the entry, aisle and seat.
- Chromium touch at 1180 × 820, with rotation to 820 × 1180. Dispatched concurrent touch IDs for the stick and look surface. Movement and yaw both changed, then touch cancellation reset the stick. Paused, returned to the gate, advanced with touch, activated the floor and throne via prompts and checked the persisted completion flag. Changed Low to High, reloaded, verified persistence and reset to Medium. Used a reduced internal render size in the input test. Also checked the portrait title at 768 × 1024.
- WebKit at 1024 × 768 loaded the static build using WebGL 2. Entered with touch, checked the rendered room and stick, paused, selected Low, then resumed. The production browser checks reported no blocking console, script or resource errors.
- The four JPEGs in this directory are direct WebGL captures from Chromium. Camera positions for the hall and seat were set by the capture harness, with adaptation held off for clear stills. No film image or rendered mockup is used. Cross-check against the Special Look and supplied 6 and 8 for clipped steps, tall center stripe, open arms, green and amber glass, angled shafts and dark reflective approach. The repeated glass, arm detailing and precise symmetry are stylized. The broader processional stair in 7 has no verified spatial continuity with this bay.

### Performance evidence

In a two-CPU cloud environment, Chromium reported ANGLE Vulkan SwiftShader software rasterization. At a 1024 × 768 CSS viewport, after adaptive scaling, a short stationary sample at the entrance measured **1.2 FPS Medium** (512 px render width) and **9.9 FPS Low** (442 px render width). Each used 16 requestAnimationFrame timestamps with the normal production loop. The Low path removes the PBR lighting calculations, dynamic floor reflection and shadows. Neither test achieved 30 FPS in software. These results do not estimate hardware-accelerated tablet performance.

For the next pass, enable Show FPS, note device model and iPadOS, walk from entrance to seat, turn to face the doors and repeat after several minutes. Compare cold and warm runs in Safari and Chrome. Verify audio on first tap and after backgrounding, gesture cancellation, orientation changes and screen-edge reach. Use measurements to tune the pixel cap and material cost before adding rooms.
