# Motera field notes

Use the methods when the failure matches. Keep the venue, geography, assets, sample prices and section count inside [the project](../projects/motera/BRIEF.md). The notes below refer to files in `projects/motera`.

## Camera and interaction

| What looked wrong | Technique to reuse | How to test |
| --- | --- | --- |
| Opening spins for too long | Establish the landmark and name together. Motera uses about 35° of rising travel with a full orbit as an option. Budget rotation separately from distance. | Watch the first gesture on a phone. Pause before the threshold and check the lettering from both sides. |
| Camera snaps entering the suite or nearing a player | In journey.ts interpolate position, unwrapped heading, pitch and field of view on one path. In glide.ts set segment time to the maximum of travel/speed, angle/turn rate, lens change/lens rate and a minimum tick. Smooth the time weights. Tighten speed limits near surfaces. | Sample forwards and backwards at 24, 60 and 120 Hz. Scrub rapidly, reverse halfway and release. Check near-plane corners against doors, rails and the closest person. |
| Aerial view looks skewed | End straight down on the physical centre with a fixed heading. Fit the limiting viewport dimension. Fade the roof and remove its depth writes as it clears. Project the real sections into the overlay. | Compare top, bottom, left and right extents and click the extremes after resize. |
| Users see seats they cannot select | Build inventory from row geometry, excluding stairs and portals. Use the same ID for chair, number, raycast, price, preview and receipt. The original 480 anchors are only a compatibility sample. See bowl.ts, detail.ts, layout.ts, Map.tsx and Booking.tsx. | Walk from the map to both tiers and a box. Click the last visible chair. Verify its number at close range, return, compare, confirm, reload and download. |
| Small moving object disappears | Keep the true diameter. In follow.ts sample several nearby instants with centre weighting. Ease the aim, then blend zoom logarithmically. For vertical span H at distance D use zoom = 2D tan(vertical FOV / 2) / H. Allow extra width on portrait. Distinguish a moving broadcast camera from a fixed seat. | Project the ball into screen coordinates across bounce, contact, flight and return. Assert constant scale and unchanged seat origin. |

## Surfaces and surroundings

- When the outside looks pasted on, check a lateral pass. Give roads, buildings, cars, vegetation and entrances one ground elevation and metre scale. Ground tyres, vary setbacks and roof equipment, stagger flag wind phases. Reserve distant texture for the horizon. Compare streets.ts, district.ts and exterior.ts. Separate measured footprints from invented architecture in the credits.
- When a chair looks plastic, inspect the rear as well as the front. In sofa.ts project a dense box grid onto a rounded core. Inflate broad faces, depress two crossing seam fields, darken creases and add narrow piping. Use deterministic grain at a consistent scale. Leave a shadow gap above the plinth and put the feet on the floor. Batch compatible geometry by material and clone the assembled model. Check indexed geometry compatibility in the browser.
- When the pitch flickers, isolate coplanar geometry, depth precision, texture aliasing and shadows one at a time. In stadium.ts and surface.ts blend turf and wicket in one surface shader. Use mipmapped noise for small details. A stray white object warrants a bounds and origin check before retouching the material.
- When only shadows survive through glass, inspect visibility, layers, depth writes, clipping, transparent sorting and cached colour/depth together. Compare a fresh frame and a paused frame after moving the camera. Check the visible body and shadow at the same instant. See render.ts and stadium.ts.

## People and performance

1. Establish silhouette, limb lengths and foot contact. Match skinning axes and joint limits. Check wrists on the bat, elbow bends, helmet clearance and the profile of clothing in movement. See anatomy.ts, athlete.ts, fabric.ts and kit.ts.
2. Budget facial detail by screen size. Align texture and normal UVs, preserve scanned asymmetry, match eye convergence and eyelid contact, soften hair boundaries and inspect ears in side light. Check multiple angles under both lighting presets. See squad.ts, portrait.ts, groom.ts, diffusion.ts and expression.ts. Screen-space diffusion approximates skin transport. Scans alone cannot guarantee a photographic result.
3. Use visibility-weighted tracks only where joints are reliable. Retarget and constrain contacts. Two unrelated camera angles cannot triangulate one performance. Credit markerless estimates separately from authored movement and synchronized capture. Keep raw clips local and document rights for derived tracks.
4. In captured.ts, delivery.ts, match.ts and follow.ts keep the release, contact, bounce, runners, replay and score on the same clock. Let a full sequence play while the visitor pauses. Slow the clock at impact and retain the trajectory. Seek backwards and compare the same frame. Keep sound optional.

## Reproduce a check

Run `npm run test -- motera` and `npm run export -- motera` from the root. From the project folder run `node journey-check.mjs` for the full Chrome route, `node motion-check.mjs` for motion and `node seat-lens-check.mjs` for seated tracking. Run browser checks sequentially because some share screenshot names. Inspect the suite at 1190 and 1220, then the close pass, overhead selection and portrait preview. Numerical checks can catch a collision while missing a visibly broken seam.

## How to apply the lesson elsewhere

For a restaurant banquette, keep the upholstered rear, change seat height to suit the table and check knee clearance from a seated view. For a museum, use the same optical framing to inspect a small exhibit while preserving the visitor's position. For a stage, synchronize body, instrument and sound, then verify a distant balcony sightline. Reuse the constraint and its test. Give each place its own materials, rhythm and ending.

### When a detailed interior still looks like a game

Compare a doorway view, a detail and a seated view with the same moments in the reference footage. Trace the silhouette, visible negative space, window brightness and reflected surroundings before increasing texture resolution. Shape the cushion as a continuous surface with local compression. Size area lights to the windows. Check the mirror from both sides, including the final reverse angle. Save paired captures privately and verify the phone crop.

### Chrome loads the title but the page stays blank

Check the actual browser profile. Automated tests with SwiftShader can hide a failed WebGL context. Probe WebGL 2 before creating the renderer and exercise the fallback with --disable-webgl. Verify rendered pixels, chapter navigation and reversal.

### When the user wants the look of their actual footage

Check source coverage and cuts before remodeling. When requested, tie the original frames to scroll position and reserve the modeled scene for uncovered movement. Test rapid reversal, caption framing and the exact frame at rest. Keep private clips and derivatives out of published bundles.

### Vertical lines across smooth curved materials

Check an unscaled crop under each target pixel ratio. When calculating occlusion at reduced resolution, snap the centre sample to the full-resolution depth texel centre before offsetting the four neighbours. Otherwise rounded samples can duplicate depth values and introduce stripes. Compare the same frame at 1920 × 1200 and 2880 × 1800 before installing the sequence.

### Walking at eye level

Measure distance along the camera path before adding stride. Couple lateral motion to a two-step cycle and vertical motion to each footfall, then taper both around stopped tasks. Integrate distance, viewing angle and zoom for guided movement so turns have enough time. Interrupt guided movement on direct input and verify the reverse journey, stillness at stops and intermediate views in the WebGL fallback.

### Procedural materials along a walking route

Set the physical tile width before tuning contrast. Use the same underlying pattern for relief, pigment and roughness so reflections break up at the actual pores and fibres. Inspect the closest approach and a distant view under the same lights. When replacing photographic inputs, check the reflection environment as well as surface maps, then rebuild and verify any rendered fallback sequence.

### Checking scroll performance

Record the actual graphics adapter when comparing live rendering with generated frames. A browser launch flag alone cannot identify which GPU is drawing. Measure distinct camera samples alongside animation callbacks and frame times. Test fast reversals, cancel stale requests and release decoded bitmaps outside the active window. Verify image dimensions in the build to catch accidental downsampling.

### Camera stability and long journeys

Separate the base path from short physical events. Verify every sampled pose against a stabilized version outside the event window. A gait term affects every cached frame, even after the runtime camera changes. Check a render on each side of the batch boundary and replay the entire transition in reverse. For a return visit, test the same doorway twice with the moving door and furniture in their actual states.

### Checking views through moving windows

Inspect the neighbouring window at both ends of a camera turn. A panorama can fill the main view while its edge or a repeated landmark appears in the next opening. Check the relative motion of the wing, runway markings and distant buildings in both directions before rendering the full sequence.

### Fast scroll freezes

When the progress bar moves but the picture hangs, measure time between distinct displayed samples during a long fling and sudden reversal. An eviction radius smaller than the distance travelled during decoding can discard every useful frame. Keep the closest completed sample between the displayed and requested positions through paint. Verify exact settling as well as the longest visual hold.

### Smooth camera delivery

A 120 Hz callback can show the same image repeatedly. Count changes of the decoded source index, measure holds and check reverse motion with the encoder idle. Keep a frame group behind the camera, prefetch ahead and preserve an independent seek path for abrupt jumps. Test a narrow viewport at the sides of windows where rectangular backdrops can visibly compress.

### First movement and aerial scale

A high average frame rate can hide a pause on first input. Time the first change to the drawn source index from the first wheel event, then measure the next 48 intervals separately with an empty and a warm cache. When idle, submit an adjacent decoded pose on the scroll event and avoid a second update in that same display tick. Stream the seek cache in chunks to avoid a single large copy.

For an aerial view that reads as a model, compare several positions on the flight path. Check the scale of the roofs, vehicles and road markings against each other. Give streets a purpose, check that junctions meet and vary block shapes, materials and roof heights. Allocate extra time with new camera samples through the clear portion of the approach.

### Exterior shells and interior cutaways

A contrasting rectangle on the outside of a curved vehicle can be the flooring, ceiling or flat wall of a more detailed interior crossing the hull. Inspect the exterior from the first view, the closest side view and both edges of the doorway. Keep the skin and the window pitch continuous. Change visibility only when an opaque part of the vehicle or doorway fully hides the affected geometry. Verify the neighbouring frames in both directions. Check the same detail in normal playback, direct seeking and the fallback.

### Lighting large exteriors through windows

When buildings have a painted-on look, inspect the silhouette of a shadow under a bridge or parked vehicle. A roof-height proxy fills holes in wheel spokes and ignores cantilevers. Render the casters from the sun in local coordinates and transform the sun vector for each rotated district. Check that a pole, a roof and a vehicle cast in the same world direction. Test reflections at more than one camera angle. Keep detail passes in the offline capture when the experience follows a fixed path.

### When luggage appears to float during a transfer

Keep one object from pickup to handoff. Track the handle against the hand while held, then derive the height from the lowest wheel, shell or strap as the case rotates. Hold the object still while the scale responds. Move it only after the display confirms acceptance. Sample the door sweep and belt lip in both directions and check the hand and readout at phone width.

### Slow frames at a polished floor

When a doorway runs slower than a large exterior despite a low triangle count, count submissions across the whole frame. A mirror can reset renderer statistics halfway through the main pass. Group decorations by physical location and exclude only shapes hidden from the reflected view. Compare the approach and reverse path at each boundary. If distant relief folds continuously, test that every triangle skipped by the shorter index range has already collapsed and that the surviving vertices keep their normals and colours.

### Doorways that flash during a slow approach

Hold the camera still and toggle each suspected group in a local test. A doorway may frame distant surfaces through a narrow opening even after the viewer has crossed its threshold. Split long arcades into smaller spatial batches. Fade the contribution of a reflected floor to zero before retiring its secondary camera. Compare adjacent frames on both sides of the old and new boundaries at landscape and portrait aspect ratios. Check ordinary camera motion nearby as a control.

### Shimmer in distant stonework

If a tiny camera movement produces large changes on distant paving, freeze animated figures and compare the same movement with two near-plane distances. Measure how many RGB channels change sharply. Where the camera has clear air ahead, increase the near distance smoothly and release it before close approaches. Verify both viewport orientations and check for clipped foreground edges. Keep the path and artwork fixed for the comparison.

### Testing occlusion on a moving route

For an expensive entrance view, count triangles across the main and reflection cameras. Only skip a batch if its entire padded bound is outside the view or screened by solid architecture. Account for opening doors and keep secondary camera layers intact. Freeze motion and compare pixel readbacks with the optimization on and off at the same route positions in portrait and landscape. Test playback separately because a lower triangle count alone does not establish smoother movement.
