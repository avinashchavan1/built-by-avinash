# Production playbook

Start with [internal direction](DIRECTION.md) and use the [Motera field notes](MOTERA.md) to diagnose realism, movement and selection issues. Record new findings alongside the closest existing technique.

## Defaults that carry forward

Every design inherits the refresh, full-detail 3D and 120 fps preferences in studio/DIRECTION.md. Use shared/start.ts and shared/motion.ts from the starter. Use shared/playback.ts for prepared HEVC camera tracks. Confirm a newly generated project starts at zero after reload and reverses immediately under wheel or touch input. The rate is a performance target to verify on hardware.

Aim for a believable place at human scale. Start full-screen with a clear physical destination. Use restrained typography, floating controls, a single obvious next action and material-specific lighting. Keep controls readable over both bright and dark scenes. Use real sample data without placeholder marketing copy. Match the venue's character. Bengaluru, INR, 24-hour internal timestamps and local simulated transactions are defaults when relevant.

Start with React, strict TypeScript, Vite, Three.js, React Three Fiber, Drei and GSAP. Use Chrome on desktop, test touch and portrait layouts and prefer local playback. Prefer immediate implementation over a planning-only response. Keep the release compact and usable offline where practical.

## Reference pass

If a prototype ends early, its shot list can leave later scenes uncovered. Map the whole story before requesting photos. Check that the first Gemini prompt covers each missing view through the final reveal, including transitions and lighting changes. For Mumbai, bag drop ends the prototype and the view over the coastline ends the story.

Translate each useful reference into a decision. A straight-on entry shot establishes proportions. A wide view from the back reveals tier heights, aisles and focal point. A close detail shows seams, trim, wear, surface sheen and approximate scale. Infer a layout unless a required plan is missing and blocks the task. Write down which dimensions are estimates. Use the supplied clip and timestamp where authorized. Keep a list of provenance, credit, permitted use, transformations and replacement paths. Do not embed machine-specific paths or automatically reuse a prior project's media.

## Journey

1. Start outside or at the threshold. A small change in perspective should immediately show depth. Place a recognisable detail near the first camera pass.
2. Give scroll, swipe and keyboard one normalized timeline. Start under visitor control. Keep optional playback and shortcuts on the same path. Keep reverse movement continuous. Set the doorway pivot at the hinge and test clearance before moving the camera through it.
3. Reveal the destination in a wide shot, then move to a human viewpoint. Check for clipping over the entire spline. A good desktop shot can completely lose its subject in a vertical crop.
4. Keep the action specific to the place. A cinema needs sightlines, an arena needs section views, a restaurant needs table sizes and privacy, a gallery needs accessible exhibit navigation.
5. End with a useful result. Examples include a saved itinerary, a table selection or a collector's pass. For simulated bookings, make the no-charge and admission limits clear before confirmation and on the pass.

## Realism lessons from Aurelle

| Symptom | First checks and fixes |
| --- | --- |
| Space looks miniature | Work in metres. Compare eye height, handles, step depth, door width and furniture against the same reference. Adjust the camera lens before scaling the room. |
| Materials look flat | Use roughness variation, bevels, stitching, contact shadows and baked occlusion. Give metal something to reflect. Keep architectural fixtures visible where their light originates. |
| Guests look artificial | Prefer licensed photogrammetry with textured skin, hair and clothing. Fix feet to the floor, add small upper-body motion, check hands and contact shadows. Preserve the original mesh and texture before changing presentation. |
| Dark and light bands | Inspect coincident surfaces, shadow bias, near and far planes, repeating texture frequency and filtering. Isolate each effect. Keep video pixels separate from fog and post-processing. |
| Projector looks painted on | Match the light volume to the lens and screen corners. Take colour from a tiny frame sample. Fade haze at the projection surface. Check front, side, reverse and split views. |
| Overlay hides the venue | Keep identifiers on physical objects, in the map and on focus. Avoid a floating label above every object. |
| Motion feels abrupt | Ease camera pose and field of view together. Keep rotations on the shortest arc, support interruption and avoid accidental picks after dragging. |
| Laptop gets hot | Profile first. Instance repeated pieces, share geometry, update static shadows sparingly, render on demand and invalidate on video frames. Test memory during recording and release temporary streams. |

## Interactions and booking

Use one logical record per selectable object, with stable ID, position, section, type, availability and price. Both map and 3D use these records. Raycast from canvas-relative coordinates and handle occlusion. Move to the actual eye point. Give users drag to look, a return path and a quiet mode. For comparison show a map with two active choices and use synchronized cameras rendering the same world.

Exclude taken objects from picks and recommendations. Never cross an aisle to recommend a pair. Give the reason for a score, and label geometry-based estimates honestly. Recalculate totals from selected records. Namespace stored tickets and availability by project, venue, show and date. Test add, remove, back, sold out, duplicate confirmation and persistence. Keep real payments and external communications out unless explicitly requested.

## Finishing and verification

Check loading, reverse scroll, skip, resize, touch, keyboard, reduced motion and back navigation. Test map and 3D synchronization, split previews, blocked seats, add-ons, totals, ticket download and re-opening. Inspect representative frames in Chrome at desktop and portrait sizes. Check a fresh install to catch missing files. Record what was actually verified.

When requested, export a clean vertical 9:16 film. Aurelle's rhythm is a 3-second introduction, a threshold reveal, a sweep across the destination, a selected viewpoint and a short keepsake ending. Capture the render surface without controls. Keep audio opt-in. Check the saved file's frame size, duration, first shot, closest pass, last shot and credits. A preview button alone does not prove the export succeeded.

## Independent apps

When an entry file grows to include geometry, camera travel, controls and playback, changes to one feature can break another. Keep the entry small and put each feature under the app’s own src directory. Add domain folders as needed. Avoid importing from sibling projects. Promote reusable code into shared only when its interface is independent of the design.

Keep test.mjs as the studio entry for tests/ and document the app in docs/README.md. Preserve root manifests and reviewed asset paths. Check each app separately and compare both viewport baselines after a move. Run npm run test:studio to verify that a second generated design leaves the first intact.

## Code map for reuse

- `shared/view.ts` calculates horizontal distance, off-axis angle and angular span. Inputs are metres, outputs are metres and degrees.
- Aurelle's `journey.ts`, `main.tsx` and `optics.tsx` demonstrate camera paths, input and split rendering.
- `room.ts`, `foyer.ts`, `art.ts`, `upholstery.ts`, `guests.ts` and `popcorn.ts` demonstrate instancing, texture generation and detail modelling.
- `projection.ts`, `beam.ts` and `audio.ts` demonstrate synchronized media, bounded haze and spatial stereo cues.
- `layout.ts`, `Comparison.tsx`, `ticket.tsx` and `director.ts` demonstrate selection, map comparison, local passes and recording.
- Aurelle's `tests/journey.mjs` demonstrates sampled paths, seat raycasts, sightlines, ticket data and geometry checks. Update the assertions for each new venue's actual dimensions.

Extract a module into shared/ when it has another real consumer. Keep cinema coordinates, availability, pricing, branding, personal files and guest-specific credits project-local.

## Opening frame and entry controls

- Derive the initial camera position, orientation and lens from the same first stop used by the journey. Apply responsive framing and scene visibility before drawing. Do not animate from a temporary pose on mount. With a custom renderer, reveal the interface after its first completed draw. Avoid timer-based splash screens.
- Let the architecture fill the opening frame. Use one compact entry action. Keep the title in the browser tab and show booking details when visitors need them. Avoid stacked metadata, duplicate scroll prompts and heavy gradients. Preserve scroll, touch, keyboard and direct navigation where supported.
- Compare the initial pose and projection against timeline zero at landscape and portrait aspect ratios. Check a cold reload and a warm reload in Chrome for a stray frame. Verify entry, return, skip and resize still work.

## Window depth and close interior shots

If a window looks flat or blank, check every layer between the interior trim and the exterior. Cut the opening through the shell and seals, then check the view from both sides. Move the camera sideways and confirm that nearby objects shift against the distance. Inspect the reverse journey for blocked sightlines. For upholstery, inspect the mapping over the rolled edge at the closest camera position.

## Continuous camera travel

- If playback hesitates at each waypoint, interpolate positions and rotations with continuous velocities. Check the speed on both sides of each stop and keep the door clearances covered by tests.
- Profile the real play button before and after changes. Record frame intervals per segment and inspect the worst frames. Run screenshots separately so capture overhead does not affect results. Check intermediate views while turning and reversing, especially after changing which geometry is visible.
- When entering a new room causes a spike, check lighting variants, mirror passes, shader compilation and geometry uploads. Keep unrelated lights out of reflection passes. Warm representative views before the route reaches them. Recheck startup cost as well as playback.
- If a room opens onto empty space during a return walk, check the visibility of the wall at the far end of the sightline. Keep that wall visible before the viewer turns, even when the rest of the room is hidden. Capture both directions between stops.
- If a preloaded journey still stalls, warm both sides of each shader and reflection transition with the actual lights and objects visible. Let the GPU clear the queue before dismissing the loader. Measure the blank browser cadence and the journey separately, and report the viewport, moving buffer size and slowest interval.
- When a movement button leaves visitors blocked, reproduce the exact action from the previous stop. Give action labels an endpoint beyond the obstacle. Test a tap, short wheel burst and reversal in addition to uninterrupted Play.
- When a viewport looks blurry, record the drawing buffer width during and after travel alongside FPS. Check device pixel ratio and the output of any post-processing pass. Give adaptive quality a legibility floor and a path back to a higher resolution.
- If a scene appears soft on a high-density screen, distinguish CSS viewport size, WebGL buffer size, post-processing resolution and encoded source dimensions. Verify each at runtime. A shader warm-up cannot establish that a film is preloaded.
- For dual-mode journeys, derive the film from the same geometry as live exploration. Verify the frame count against its pose table, test pause and scroll handoff, and measure actual decoder drops separately from the export frame rate.
- A smooth Play benchmark can miss a slower scroll path. Test the actual wheel and touch handlers, count distinct full-resolution frames in both directions, and exercise a reversal inside a compressed frame group. Verify that the handoff to interactive geometry preserves framing and that navigation returns to the cached view.
- Measure both the time between browser animation callbacks and the time between distinct submitted samples. A slow reversal can repeat the same decoded frame across several callbacks. Log decoder misses, sustained sweeps, rapid reversals and the first live frame separately. Browser callbacks can exceed the physical display rate, so report their limits.

## Release

Apply [the mandatory release checklist](RELEASE.md) to every design.

## Launch Kit access and public guides

A short visual outline leaves builders guessing about intermediate states. For new apps, record the full path and actual implementation values in the generated guide. Check whether a reader with only the copied prompt can reproduce the closest view, interrupt an action, finish and return.

- A browser-only PIN leaves exported files readable. Keep local development on localhost. Deploy the new Launch Kit with `npm run deploy:kit` only. Never publish build-static directly. Keep the public venues separate.
- Production serves the export through a server function. Keep private/studio-pin.txt and private/session.key local, outside version control, and retain them between deployments. Rotate both together to invalidate existing sessions. The 30-day cookie is the access check. Failed attempts are throttled per function instance, so use stronger identity protection before storing sensitive data.
- Verify anonymous page, script, image and Next data requests are blocked. Verify authenticated responses against the export and check Lock Studio clears the session. Check the Google Doc separately as an anonymous reader after sharing is authorized. The approved public guide must contain the complete from-scratch master prompt and no private repository references.

## Reuse across projects

- [Camera and material presets](../shared/craft.ts) give starting parameters. Calibrate roughness, scale, height and lens against the new references. Use frameFromSeat when the eye must stay anchored.
- [Character rigs](../shared/people.ts) load the seven Vande avatars, morph channels, textured skin and clothing. Reuse only the required files from projects/vande/public/people with Rocketbox-LICENSE.txt and register them in rights.json. Use the two-link solver for knees and elbows. The gait, luggage interaction and boarding path remain in Vande.
- [Project history](history.json) powers the release desk. Each lesson should name the design, describe a specific failure or technique and include a check. Keep a private rendition optional and prove that a fresh checkout runs without it.

### Idea Vault

If the Vault shows only project snippets, check that the signed-in /ideas/ route reads studio/reel-ideas.html at build time. Keep the numbered ideas stable for existing browser shortlists. Keep project follow-ups separate from the backlog count. Run npm run check:kit before publishing to verify the count, search, filters, picking, refresh and removal on desktop and mobile.

The hosted Idea Vault uses one private shortlist per Launch Kit. Preserve its store and existing PIN gate during redeploys. Keep numbered IDs stable, merge legacy browser picks once and preserve explicit removals. Run the two-browser sync check with every Kit check. To test private storage, run node tools/shortlist-check.mjs --private-store-test with the Launch Kit Blob environment. It uses a temporary object separate from the live shortlist.

## Cross-device saves by default

Every durable save in the signed-in 3D Studio must sync across devices automatically. This includes picks, drafts, edits, links, status, preferences and future saved content. Apply this to new features and changes without another request. Use the private Launch Kit store behind the existing session gate. Keep credentials, device permissions, sign-in sessions and transient camera or navigation state device-specific. Never expose private Studio data to public experiences.

Use stable project and record IDs. Merge field changes and preserve removals. Import older local data once without replacing newer shared edits. Browser storage is a cache and offline queue only. Show pending or failed saves, retry after reconnection and refresh on focus. Show synced only after server confirmation. Verify with two independent browser sessions, concurrent changes, reload, offline recovery and signed-out denial before release.

### Portraits carved in stone

When eyelids or a lip seam read as attached shapes, align the camera with the original close-up and compare the silhouette and the boundaries of the light on each plane. Fit continuous depth over a sculpted base. Constrain slope and curvature so highlights cannot turn into deep grooves. Inspect a second viewpoint and a moving light, then check the near and far mesh levels with the normal walkthrough controls. For a geometry-only project, confirm the renderer makes no image requests.
