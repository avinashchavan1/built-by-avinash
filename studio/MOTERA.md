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
