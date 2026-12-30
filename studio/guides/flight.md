# Avinash Airlines first class build guide

Bengaluru to London Heathrow, seat 1A

Copy everything between START PROMPT and END PROMPT into a coding assistant that can create files and test a website. The camera coordinates and timing are included. Use the short repair prompts at the end for individual fixes.

## START PROMPT

Build a first-person, scrollable flight from scratch in an empty folder. Start in a Bengaluru lounge with the aircraft visible through glass. Let me follow that same aircraft to its door, spend the night in suite 1A and watch London pass beneath the wing. I should be able to stop anywhere, scroll backwards and see every action unwind.

## 01 Build a working route before adding detail

Run npm create vite@latest . -- --template react-ts, then npm install and npm install three. Add @types/three and @playwright/test as development dependencies and run npx playwright install chromium. Keep the route math independent of React, the 3D scene and the playback decoder. Mount one fixed canvas and give the document enough height for comfortable trackpad travel. Start with 46 viewport heights of travel plus one visible viewport.

Block out the lounge, gate, bridge, aircraft, suite and bar in metres. Walk the whole route using simple solids. Check the doorway from both sides and the seat from standing and seated eye heights. Fix collisions before adding trim. Generate the scenery, characters, surfaces and light in 3D. Use no real photographs, video or flat scenery panels.

## 02 Give every input the same position

Let p equal 46 times scrollY divided by the available scroll distance, clamped to 0–46. These are route positions, independent of time. Evaluate the camera, gates, hands, table, bedding and exterior from p. Keep a separate displayed position. Ease towards the target using elapsed time and cancel guided travel on wheel, touch or keyboard input. On reversal, apply the first opposite delta to the displayed position so queued travel cannot pull me forward.

Use manual scroll restoration before the first paint. A reload starts at 0 even after landing. Honour a chapter link on first entry. Offer up and down arrows, a next action, H to hide or restore controls, fullscreen, sound off by default and a restart at 46. Keep focus visible. Respect reduced motion and omit the landing impulse in that mode.

## 03 Reproduce the camera path

Read across each line before moving down. Each pose contains p, x, y, z, yaw, pitch and vertical field of view. Use metres, radians for rotation and degrees for the lens. Face negative Z at zero yaw. Apply rotation in YXZ order with zero roll except at touchdown. The unwrapped yaw values keep the turn into 1A continuous.

0 -26.32 1.52 14.19 -1.235 -0.076 49
0.75 -26.16 1.57 12.47 -0.78 -0.068 55
1.52 -26.36 1.59 10.03 -0.07 -0.04 59
2.45 -26.36 1.6 6.42 0 -0.046 60
3.45 -26.47 1.6 2.82 -0.085 -0.046 60
4.45 -26.28 1.6 -0.94 -0.26 -0.033 60
5.25 -26.02 1.6 -3.85 -0.98 -0.038 59
5.95 -24.38 1.6 -5 -1.57 -0.033 58
6.68 -22.01 1.54 -5 -1.63 -0.24 59
7.18 -21.66 1.48 -5 -2.33 -0.412 42
7.68 -21.58 1.48 -5 -2.33 -0.412 42
8.25 -20.97 1.58 -5 -1.57 -0.068 58
9.25 -17.18 1.61 -5 -1.59 -0.046 59
10.15 -13.65 1.6 -4.88 -2.04 -0.097 60
11.16 -10.15 1.6 -4.84 -2.41 -0.157 60
12.15 -6.21 1.6 -5 -1.92 -0.084 63
13.06 -3.33 1.6 -5 -1.57 -0.065 63
13.94 -0.67 1.6 -5 -1.61 -0.045 65
14.44 0.58 1.59 -4.941 -2.13 -0.055 65
15 1.29 1.56 -4.26 -3.01 -0.072 65
15.7 1.35 1.53 -2.23 -3.24 -0.09 63
16.24 1.35 1.49 -1.06 -3.62 -0.16 65
16.9 1.37 1.487 -0.329 -4.49719 -0.308 70
17.45 0.65 1.365 -0.443 -3.94219 -0.381 64
18 -0.157 1.16 -0.103 -4.87719 -0.468 48
18.8 0 1.218 0.453 -5.96319 -0.026 65
19.37 0.04 1.22 0.33 -6.28319 0.012 32
19.62 0.04 1.22 0.33 -6.28319 0.012 32
20.25 -0.34 1.25 -0.08 -4.90319 -0.084 59
21 -0.61 1.23 -0.19 -4.69319 -0.094 52
22.1 -0.717 1.232 -0.21 -4.54319 -0.114 49
22.85 -0.68 1.233 -0.2 -4.50319 -0.083 52
23.26 -0.4 1.23 -0.105 -4.85319 -0.057 59
24 0 1.25 0.46 -6.16319 -0.47 65
24.65 0.035 1.27 0.46 -6.25319 -0.56 61
25.42 0.06 1.34 0.398 -6.45319 -0.45 64
26.12 0.23 1.53 0.061 -7.40319 -0.203 66
26.78 0.636 1.56 -0.173 -7.87319 -0.127 67
27.35 1.32 1.56 -0.175 -8.46319 -0.086 67
28 1.386 1.56 0.62 -9.41319 -0.065 62
29 1.39 1.56 2.23 -9.39319 -0.103 65
30.1 1.13 1.49 3.68 -9.55319 -0.117 66
31.15 0.584 1.46 4.234 -9.86319 -0.142 58
31.94 0.62 1.48 4.142 -9.15319 -0.118 62
33 1.316 1.538 3.206 -6.64319 -0.078 65
33.86 1.38 1.562 1.49 -6.19319 -0.105 65
34.63 1.341 1.53 -0.114 -5.00319 -0.219 70
35.41 0.645 1.45 -0.227 -3.93719 -0.436 68
36.5 0.47 1.615 -0.982 -3.53719 -0.436 71
37.4 0.49 1.57 -0.96 -3.52419 -0.405 70
38.4 0.31 1.474 -0.658 -4.04719 -0.329 68
39.44 -0.119 1.266 0.163 -5.01319 -0.082 63
40.32 -0.602 1.233 -0.198 -4.69319 -0.165 56
41.5 -0.716 1.232 -0.2 -4.62319 -0.224 50
42.66 -0.689 1.236 -0.19 -4.63319 -0.146 53
43.88 -0.603 1.23 -0.19 -4.63619 -0.067 54
44.7 -0.59 1.23 -0.19 -4.66219 -0.078 54
46 -0.389 1.233 -0.13 -4.86519 -0.052 61

Interpolate each channel between adjacent poses with cubic Hermite interpolation. Use local fraction u and the endpoint difference d. For each tangent use 2ab/(a+b) for consecutive differences a and b of the same nonzero sign, otherwise zero. Repeat the endpoint at each boundary. Add u(1−u)[(1−u)m0−u m1] to the starting value plus d u²(3−2u). Update the projection after changing the lens.

For portrait screens add clamp((1.44−aspect)×23, 0, 26) degrees. Near 18 add up to 20 more degrees with a Gaussian weight exp(−(p−18)²/0.17). Check that the console and window stay in view.

## 04 Set the pace of the walk

Sample the path every 0.01 units. Accumulate seconds using the largest of distance in metres divided by 1.45, angular change in radians divided by 0.87, absolute log of the lens ratio divided by 0.68, and a floor of 0.0064 seconds before 17 or 0.0113 thereafter. Invert the cumulative table by binary search for guided travel. Ease only at the start and end of each trip for the lesser of 0.36 seconds or 42% of its duration.

Between 40.69 and 42.01 add 0.049 seconds per sample, with smoothstep ramps over the first and last 0.28 units. This gives the river about five extra seconds. Manual input can still skip ahead. Keep the lobby horizon steady through fast turns. Remove periodic head bob and random camera noise.

## 05 Light the lounge and terminal

At 0 put the eye 1.52 m above the floor. Frame the aircraft between window mullions, with a chair edge and planting close enough to show parallax. Use Bengaluru’s honey bamboo, warm stone and foliage in the lounge. Design an original terminal. Carry cream, plum and brushed champagne metal through the Avinash Airlines wordmark, gate signage, boarding pass and suite.

Follow the exit past reception, café, shops and departures. At 3.5 the glazing should cast directional light across stone joints. Vary roughness per slab, bevel edges and add warm bounce under the shop canopy. Anchor furniture with contact shadows. At 6 the visitor should be able to read Gate 01 and London Heathrow without an overlay.

## 06 Scan the pass and cross the bridge

Raise the BLR–LHR first class pass for seat 1A from 6.72 to 7.17. Sweep the reader from 7.19 to 7.52, change amber to green after 62% of the sweep and show confirmation at 7.39. Swing the barriers in opposite directions by 90° from 7.48 to 8.28. Lower the pass from 7.65 to 8.14. Drive each action with clamped smoothstep so reversing midway restores the exact pose.

Walk through a 17 m enclosed glass bridge. Carry floor seams, railings, diagonal braces, apron equipment and the same sun direction to door 1L. Keep the hull curved with evenly spaced oval windows. Switch to the interior cutaway at 13.36 behind the opaque collar. Inspect the join at 13.05, 13.12 and 13.36 for a flat patch, light leak or duplicate skin.

## 07 Meet the crew and settle into 1A

Place the greeting at 14.18 off the walking line. Model separate eyelids, tear lines, ears, neck, collar, cuffs, nail beds and finger joints. Vary skin roughness across the cheek, lips and forehead. Shape hair in layered locks with a soft hairline. Carry the neck into the collar and crease the uniform at the elbow. Stagger gaze, head turn and open-hand gesture. Check that fingers clear the sleeve and door frame when I reverse.

Turn down the aisle at 15. Reveal the suite at 17.14, look at the controls at 18 and settle at 18.82. Give the seat a compressible cushion profile, piping, stitching, leather grain and shallow seam shadows. Align timber grain with each panel. Separate metal highlights from satin leather and woven fabric. Use seeded colour, roughness and normal maps with mipmaps. Inspect seams at full display resolution.

## 08 Leave Bengaluru and serve dinner

Retract the bridge from 17.52 to 18.54 with its terminal end fixed. Move the terminal away during pushback from 18.45 to 19.85. While the seat display fills the view near 19.37–19.62, move the exterior to the runway. Retain the same window rim, wing and horizon when turning back. Accelerate along the pavement and lift through 20.90–22.04. Let daylight warm above the clouds at 22.85.

Slide the table out from 23.09 to 23.35. Unfold the second leaf through 23.66 and bring the meal in from the aisle over 23.67–24.07. At 24.38 show a grounded plate, cutlery, linen, glass and food. Give the glass a rim highlight and the linen a soft edge. Clear the setting from 24.66 to 25.09. Fold the leaf 180° by 25.41 and stow the table by 25.76. Keep the aisle clear before standing.

## 09 Visit the sky bar and return to bed

Open the partition by 1.41 m over 26.90–28.85. Pass the same suite doors to reach the shared bar at 30.16. Settle into one closer view at 31.15 with a backlit bottle wall, reflected glass bases and warm counter lighting. Turn physically back down the aisle. Close the partition over 33.67–35.42.

Convert the seat to a flat bed over 33–35.16 while it is out of sight. Reveal the duvet and pillow at 36.5. Lower the lights, then lift the shade and restore morning light from 37.5 to 39.64. Raise the seat over 37.7–39.13. Reverse through the return walk to catch bedding that appears too early.

## 10 Give London real scale

Look through the left window at 39.48. Pass through broken cloud into a view of the Thames. Use the 135 m London Eye as the scale reference. Build 3.25 m lanes, 4.48 × 1.81 m cars and 10.9 m double-deckers. Group adjoining buildings around irregular courtyards. Give them distinct eaves, parapets, roof equipment, recessed openings and service alleys. Let bridge decks connect to streets on both banks.

Compose Parliament, the clock tower, wheel and distant Shard in depth. Keep the route illustrative. Fade contrast with distance and soften shadows in haze. Reflect the skyline from a mirrored camera across the river plane and perturb reflection coordinates with low ripples. At 41, 41.5 and 41.75 check that reflections meet the banks and nearby roofs move faster than the skyline.

## 11 Bring the wing down over Heathrow

After the cloud break at 42.03, reveal approach lights, grass, a curved taxiway and service roads. Use a separate airfield coordinate frame while preserving the window’s direction of travel. Build terminal bays with mullions, interior floors, roof overhangs, jet bridges and parked aircraft. Keep tyre streaks, concrete joints and faded markings fixed to pavement coordinates. Project a moving wing shadow that tightens as height decreases.

For each district bake a 4096² sun depth map and a 1536² overhead map for local occlusion. Include instanced buildings and batched pavement. Reuse maps until the district changes. At contact set d = p−44. For 0 < d < 0.65 use q = sin(26d) exp(−7d) times one minus smoothstep(0.45, 0.65, d). Subtract 0.031q metres from eye height and 0.009q radians from pitch. Set roll to 0.006q radians. Set all offsets to zero elsewhere. Finish the rollout at 46.

## 12 Prepare smooth playback

Keep a live Three.js mode for editing. For high-detail playback sample the same path at 2,880 × 1,800. Use 9,909 poses split into 2,180, 2,813 and 4,916 frames. Save p with each index. Encode three silent 120 fps HEVC tracks and matching independently decodable seek tracks using every fourth pose. Preserve one colour transform and crop across tracks.

Probe decoding support, request short byte ranges and prefetch both directions. Present the nearest ready pose on one canvas. Discard stale requests after a reversal and close evicted frames. For unsupported devices generate WebP frames every 1/12 unit, filling fast turns at 1/36. Keep full resolution during flings. Measure the achieved rate separately for each playback mode.

## 13 Prove the journey works

Add direct links with these target positions. Test them on fresh visits, then reload each one and assert that the lounge returns.

#lounge 0, #boarding 7.28, #crew 14.18, #aisle 15, #suite 17.14, #controls 18, #seat 18.82, #takeoff 21.1, #clouds 22.85, #dinner 24.38, #bar 30.16, #drink 31.15, #bed 36.5, #wake 39.48, #london 41.5, #landing 44.16, #arrival 46.

Run npm run build and npm run preview. Configure Playwright to use that preview and run npx playwright test. Capture 1440 × 900 and 390 × 844 views. Reverse during the scan, doorway, tray fold, shade lift and landing. Compare the same p reached from either direction. Test a missing media range, disabled hardware decoding and a resize halfway through boarding.

On a 120 Hz display test cold and warm starts, eight short wheel runs in both directions and six one-second flings. Log first input to first changed source frame, distinct source frames per second, longest hold and wrong-direction frames. Target 8.33 ms per frame. Report browser, device, resolution and playback mode. Distinguish source submissions from physical screen refresh.

## 14 Deliver the runnable website

Supply source, a lockfile, asset-generation scripts, camera data, playback manifests, tests and a short README. Verify npm ci and npm run build in a clean directory. List the origin and usage rights for each asset. Keep sound optional and generate airflow only after a user gesture. Document any remaining visual defects or untested devices.

Prepare dist for static hosting. Check MIME types, byte-range responses, cache versioning and the first frame with an empty cache. Deploy only with permission and cleared assets. On the deployed site verify the opening, direct links, fallback and restart in a signed-out browser. Report exactly which tests ran and which delivery steps remain.

## END PROMPT

## Repair prompts

The aircraft has a pale rectangle. Pause just outside 1L. Isolate the fuselage, bridge and cabin walls in turn. Match the shell radius and window pitch, hide the cutaway behind the collar and compare five adjacent windows in every playback mode.

Scrolling catches on the first turn. Record input, requested pose, decoded pose and displayed pose on one timeline. Warm the first neighbouring frames before the first gesture. Reverse at the gate and confirm that stale frames never overwrite the new direction.

London looks miniature. Measure a bus against a lane and the wheel against the surrounding roofs. Correct the dimensions before changing the lens. Compare three river views with atmospheric haze enabled and check that every vehicle touches its road.
