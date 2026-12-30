# 3D Studio experience audit

## GitHub checkout

The public checkout contains Aurelle, Motera and Vande Bharat project sources. The protected Launch Kit also lists Avinash Airlines with its public site and verified build guide. Its private production files stay outside this checkout. Saved workspace data lives in the private store. The published guide copies live in `studio/guides`.

Verify a fresh starter with `npm run test:studio` and `node tools/check-starter.mjs`. Run `npm run check:kit` to test project listings, release links, downloads, guide copying and independent sessions. Use `npm run check` for the project tests, type checks and production builds. A timing target still requires measurements on a compatible display.

## Original local reference audit

Use this repository’s project list, template and Launch Kit. The five projects reviewed were Aurelle Cinema, Motera Stadium, Vande Bharat Sleeper, Avinash Airlines and Gully Cricket. The Launch Kit has four entries. Gully Cricket remains a work in progress. Catalog membership and public site availability are separate checks.

All five project test entry points passed. This was a source and regression audit. The visual walkthrough and playback tests below used a disposable new design. No reference project was rebuilt or deployed as part of the template changes.

## What to carry into the next location

| Decision | Vande Bharat Sleeper | Avinash Airlines | Default for a new design |
| --- | --- | --- | --- |
| First impression | Forecourt and fountain lead to the station | The aircraft is visible from the lounge | Start at eye height with a distinct local landmark and a visible goal. |
| Access | Platform, sliding door, vestibule and aisle | Pass scan, barriers, enclosed bridge and door 1L | Include every intervening space. Test a person-sized clearance before crossing. |
| Closest moment | Berth geometry, ladder, switches and trim | Suite controls, cushions, crew and tray | Give one detail a deliberate close-up, working state and clean return. |
| Time | City to countryside, dusk, night and dawn | Takeoff, sunset, dinner, bar, rest and wake | Show changes through the same viewpoint or an explicitly connected walk. Follow local timing. |
| Arrival | Mumbai, return aisle, cab and instruments | River, London landmarks, approach and rollout | Allow a final look, then land on a clear endpoint with replay. |
| Recovery | Shared motion curve and reversible indexing | Door clearance, shell continuity and lighting checks | Rewind every object, interrupt travel immediately and restore the opening on reload. |

Inspect the two src/camera/layout.ts files for the authored paths, projects/flight/src/camera/pace.ts for guided timing, projects/vande/tests/journey.mjs for sightlines and projects/flight/tests/journey.mjs for reversible crossings. These are read-only references. Shared motion targets 120 source samples per second with a 1.35 travel multiplier, faster catch-up and a capped time step. This describes motion speed. Measure actual delivery separately.

## Findings and changes

- The former starter had three linear stops. A new location now inherits a continuous position, heading, pitch and lens curve. Nearby stops can change the view without forcing the entire camera to pause.
- Previously, controls followed the queued destination. They now follow the displayed route position. The starter supports direct links, H, Home, End, replay and a single contextual action. Daylight, gate opening and sunset derive from the same position as the camera.
- The sample hall includes sliding panels, procedural finishes, seating, railings and a modeled district. Review exposed a missed seat close-up. The revised pose and aim assertion protect that view. The hall remains a construction example. Replace its massing, materials, landmarks, people and interactions for the actual location.
- The old handoff rule pointed at two catalogs. This studio uses only launch-kit/app/projects.ts. Create or update the correct native Google Doc, verify the content and return its URL. Keep permissions and deployments separate. Test the guide-only DM while the website is pending.

## How to verify

Run from the 3D Studio root.

1. Run `npm run test:studio` for isolated generation, builds, guide checks, asset rules and overwrite protection.
2. Run `node tools/check-starter.mjs --review` for fresh Chrome captures in outputs/starter-review. Inspect the entrance, open doorway, seat, evening and arrival. The test uses temporary project files.
3. Run `node tools/check-starter.mjs --prepare` for full-size playback and portrait fallback. The sample has 2,401 poses and 601 independent seek frames at 2,880 × 1,800.
4. Run `node tools/check-starter.mjs --measure` on a high-refresh Mac with Chrome and FFmpeg VideoToolbox. Keep the browser in front. This generates the same track and measures changes to the submitted frame index. Record the first response, longest gap and wrong-direction count. The test cannot establish physical screen refresh.
5. Repeat the tests in the finished location with site-specific clearance, geometry, gesture and visual checks. A passing starter does not certify a different scene's performance or realism.

## Measured starter result

Harbour Lookout passed the live and prepared Chrome walkthroughs. The first visual review found a seat view tilted toward the floor and an arrival view obstructed by a column. The revised views frame the cushion and water respectively. The orientation tests check the gate, seat aim, smooth route and reversed lighting. H hides and restores the controls. End, replay, direct links, portrait resize and reload passed.

A foreground Chrome run at 1440 × 900 CSS pixels and device scale 2 recorded approximately 120 distinct source submissions per second forward and backward during two short bursts. The longest intervals were 10.5 ms forward and 9.3 ms backward. No submitted indices moved in the wrong direction. These figures concern the prepared desktop sample only. Physical display output, sustained mobile performance and future locations require their own measurements.
