# Throne room checks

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
