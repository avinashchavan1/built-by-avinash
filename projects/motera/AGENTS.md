# Motera · Narendra Modi Stadium, Ahmedabad

## Inheritance and ownership

This file applies to `projects/motera/` and its descendants. Inherit the current [studio rules](../../AGENTS.md) and any intervening parent instructions. Read them first on every session. These notes add Motera-specific defaults. Follow Avinash’s latest request when it changes a preference.

- Work only in this child. Other sessions may be editing the parent, shared libraries, Launch Kit or sibling projects. Read shared guidance and use existing interfaces. Leave those files and other sessions’ changes untouched unless Avinash explicitly assigns wider work. Record new lessons here or in [BRIEF.md](BRIEF.md) and flag candidates for the parent maintainer.
- From the repository root, run `npm run --silent direction -- motera "current goal"`. Read [PLAYBOOK.md](../../studio/PLAYBOOK.md), [Motera field notes](../../studio/MOTERA.md), [studio history](../../studio/history.json), [project.json](project.json) and the relevant brief sections. The brief records multiple versions. Use its latest applicable revision and check the implementation.
- For a short follow-up, reproduce the named problem from the visitor’s actual viewpoint. Use the existing references and decisions without repeating intake. Preserve the working variant, active selection and return path. Keep unrelated experiments out of the change.

## Experience to preserve

Build a believable, full-screen browser visit on a sunny afternoon. Match the original empty orange lower bowl, navy upper tier with orange and yellow chevrons, white canopy, gold facade and Team India practice. Use metres. Treat dimensions, surroundings, hospitality interiors, inventory and prices as illustrative.

1. Open above the exterior with legible stadium lettering. Start with the gentle 35.5° rising arc. Keep the full 360° orbit optional. Match the first rendered frame to timeline zero.
2. Use one reversible drone path through the entrance, tunnel, suite, stands, bowler, batter and sample seat, then rise to the overhead view. Scroll, swipe and keys control travel. Keep automatic travel off. Use a brief cue and quiet Options menu. Avoid progress strips, scene-switch buttons and a separate seat-selection panel.
3. In `journey.ts`, `glide.ts` and `flight.ts`, ease position, unwrapped heading, pitch and lens together. Budget speed by distance, angular change and field of view. Slow near people and thresholds. Test interruption, reversal and reduced motion. Check the near plane through doors, glazing, railings, tiers and canopy.
4. Finish centred directly above the pitch, with zero yaw and pitch −π/2. Fit the circle to the limiting viewport dimension. Fade the canopy and release its depth writes. Highlight the stands lightly. A stand click flies to the actual rows.

## Selection and tickets

- `bowl.ts`, `layout.ts`, `detail.ts`, `Map.tsx` and `Booking.tsx` must agree on section, bay, row, number, availability and eye position. The current 20 sections contain 120,446 modelled chairs. The 480 legacy anchors support camera paths and compatibility. Never limit booking to that sample.
- Let visitors pan and zoom within the stand. Every visible available chair must be pickable. Respect aisles, portals, occlusion and sold seats. Suppress clicks after dragging. Print consistent numbers on both sides of the moulded shell, without floating circles.
- Fly to the selected chair’s eye point. Preserve look-around, return, comparison and basket state. Recalculate totals from selected records. Test adding, removing, duplicate confirmation, refresh and PNG download. Preserve existing storage keys or provide a migration. Clearly disclose simulated INR checkout, no charge and no admission.

## Practice and cameras

- Keep one match clock across `captured.ts`, `delivery.ts`, `boundary.ts`, `match.ts`, `follow.ts` and `atmosphere.ts`. Six 15-second deliveries form a 90-second over before slow motion. Pausing travel or hovering must never restart play. Keep sound opt-in. Synchronize release, bounce, bat contact, pickup, throws, running, score and replay. The opening drive scores four when it crosses the 72 m rope.
- Keep the ball radius at 0.036 m and scale at one from every camera. Improve visibility with contrast, optics and the optional trace. Inspect the pitch for stray geometry at the origin. The moving broadcast camera follows the shot through the boundary with slow motion at impact.
- Seated Follow ball keeps the exact seat origin. Smooth the target around bounce and impact, vary optical zoom with distance and allow portrait headroom. Restore the previous view when stopped. Manual look, zoom, comparison or leaving the seat releases tracking. Preserve natural occlusion.
- Inspect all 13 fictional players from front, side and behind. Check distinct scan-derived faces, eyelids, gaze, hairline, skin highlights, jersey folds, planted feet, elbow bends, glove grip and blade contact. Check `squad.ts`, `portrait.ts`, `groom.ts`, `diffusion.ts`, `athlete.ts`, `fabric.ts` and `kit.ts`. Describe screen-space skin diffusion, licensed gait, markerless tracks and authored animation accurately. Never claim professional cricket capture or real player likenesses.

## Visual regressions

| Symptom | Inspect and verify |
| --- | --- |
| Streets look pasted on | In `streets.ts`, `district.ts`, `exterior.ts` and `signage.ts`, check tyre contact, varied setbacks, rooflines, trees, independently waving flags and shadows during a lateral pass. Keep imagery beyond visible parallax. |
| Only shadows appear at entry or through glass | In `render.ts` and `stadium.ts`, check body visibility, initialized shadow maps, transparent ordering and cached colour and depth together. Compare moving and stationary frames before and after entry. |
| Pitch shimmers | Blend turf and clay on one surface. Use mipmapped grain, fade close grass and keep lighting stable across cached redraws. Compare tiny camera movements from square and end-on. |
| Furniture looks plastic | Inspect the backs of all four sofas at scroll positions 1190 and 1220. Preserve shaped cushions, recessed diamond seams, leather grain, piping, feet, contact shadows and aisle clearance in `sofa.ts`. Batch only compatible geometry. |
| Motion stalls | Profile actual forward and reverse input separately from screenshots. Track buffer dimensions, frame intervals and worst transitions. Share geometry and textures. Check visibility before turning back. |

## Verification and delivery

Run commands from the repository root unless indicated. Select checks that exercise the change and adjacent behaviours.

- **Code and geometry** — `npm run check -- motera` runs tests, type checking and the production build. Use `npm run dev -- motera` for inspection. Check desktop and portrait, short scroll bursts, reverse travel and the nearest pass. Useful entries include `#bowler`, `#broadcast`, `#match` and `#follow`.
- **Offline journey** — Run `npm run export -- motera` first. From this directory run `node tests/journey-check.mjs`, `node tests/motion-check.mjs`, `node tests/ball-check.mjs`, `node tests/follow-check.mjs` and `node tests/seat-lens-check.mjs` as relevant, sequentially. They use the local HTML export and share capture paths. Check a lower tier, upper tier and hospitality view through checkout.
- **Public edition** — Follow [release rules](../../studio/RELEASE.md). Run `npm run public -- motera` then `npm run review -- motera`. Inspect actual screenshots before approving intentional changes to `visual/`. Keep [rights.json](rights.json), credits, licences, OpenStreetMap attribution and the downloadable adapted dataset current. Exclude raw footage, private scans, supplementary video tracks, `reference-motion.json`, local replay inputs, secrets and generated builds. The public approach and keeper use authored movement. Never publish the private replay.
- **Release handoff** — Keep [BUILD-GUIDE.md](BUILD-GUIDE.md) self-contained and [POST.md](POST.md) accurate. For releases run `npm run release -- motera` and verify the public site and guide signed out. Report missing shared metadata to the parent maintainer. A routine Git push does not authorize deployment or changes to shared files.
- **Git** — Follow the parent’s standing push approval. Verify the destination and inspect the complete outgoing range. Stage and commit only the intended child paths. Leave unrelated staged and unstaged changes intact. Push normally and verify the remote commit. Never force-push or rewrite shared history.
