# Ram Mandir • Building a 3D walkthrough

Copy the text between START PROMPT and END PROMPT into a coding assistant with terminal and browser access. Start with an empty folder, Node.js 22 and Chrome. Build a 39-second guided visit to the temple in Ayodhya. The browser renders each view live at 4K on a 16:9 screen. Press Space to pause for a closer look, or swipe to explore at your own pace.

## START PROMPT

Build a working 3D visit to Shri Ram Janmabhoomi Mandir from scratch. Create the files, run the project, inspect the result on desktop and phone, and correct visible defects. Treat the dimensions below as design coordinates. Do not claim a measured reconstruction.

## 01 • First working visit

Start with a sandstone plinth, steps, a roof silhouette and a shrine doorway. Let the visitor travel from the court to the altar and back out with the wheel or a swipe. Confirm that reversing at the doorway retraces the same path. Then add the detailed temple, figures, lighting and closing orbit. Keep each stage runnable.

## 02 • Project setup

Run npm create vite@latest mandir -- --template react-ts, enter the mandir folder and run npm install. Add three, @react-three/fiber and lucide-react. Install @types/three, esbuild and playwright-core as development dependencies. Use a single WebGL canvas. Separate the scene, route, renderer, controls, tests and export code. Run npm run dev and check for browser errors.

## 03 • Scale and layout

Use metres with Y pointing up. Put the gate at Z = 0 and the sanctuary at negative Z. Centre a 36 by 57.6 metre plinth at Z = −28.8. Place the floor at Y = 5.12. Model 32 rises of 0.16 metres and treads of 0.35 metres. Centre the lotus ceilings at Z = −10, −21 and −31. Set the inner column lines at X = ±3.6. Walk the centre line with the camera 1.58 metres above the floor.

## 04 • Route and timing

Create 18 stops in order. Start at the golden-hour overlook, then approach, Jagati, steps, Singh Dwar, Nritya Mandap, lotus ceiling, Rang Mandap, Gudh Mandap, Swarna Dwar, darshan, close portrait, aarti, south portico, parikrama, diyas, full orbit and dusk. Assign the 17 travel intervals 10, 12, 8, 7, 8, 7.5, 7.5, 9, 8, 8, 15, 26, 56, 10, 7, 15 and 35 seconds. These intervals total 249 seconds on the source timeline. Map that timeline onto 39 seconds of uninterrupted guided playback. All scene timings below use source seconds unless marked as playback time.

Begin at (−67, 17, 54) with a 34° vertical lens. Pass (0, 6.7, 0.05) at the entrance and (0, 6.7, −30) before the doors. Build smooth cubic curves for position, pitch, heading and lens. Zero the slope where direction changes. Complete the final circle around (0, 0, −26) and return to (−52, 11, 32).

## 05 • Stone, doors and sculpture

Study approved photographs side by side with matching camera views. Keep the scene entirely geometric. Build the central tower and stepped roofs first. Add octagonal carved drums, tiered recesses, lotus collars and scalloped arches. Use separate leaves at X = ±1.7, Z = −34. Sculpt elephants, curling trunks and foliage into continuous gold surfaces. Hinge each leaf at its outside edge and open it by 1.52 radians.

For Ram Lalla, sculpt the cheek planes, eyelids and mouth as one stone surface. Taper the upper lids toward each corner and preserve the slight asymmetry of the smile. Form fingers from variable elliptical sections and join the palm smoothly. Inspect the grip from both sides. Give bezels, gems, pearls, fabric folds and garlands their own depth.

## 06 • Light and materials

Use warm pink sandstone, pale marble, dark polished stone and gold with different roughness values. Calculate veins and stone courses from world position. Light the temple from (−76, 24, 42) with soft fill. Keep sky saturation low enough to preserve the stone colour. Use a second camera for the marble reflection. Blend warm lamps into the closing circuit (35 source seconds, about 5.48 seconds of playback) without changing the opening light.

## 07 • Visitors and ritual

Instance original or licensed rigged figures. Keep the crowd reproducible with a fixed random seed. Reserve the central path and vary height, dress, posture and walking phase. Scale up toward 2,355 visitors only after profiling. Place the pujari beside the altar. Drive the brass tray, elbows, wrists, flames and lamp light from one clock. Perform three circles in 36 seconds, hold quiet darshan for 12 seconds and take eight seconds to turn away. In guided playback these phases last about 5.64, 1.88 and 1.25 seconds respectively. Keep the hands and tray in sync with the camera when scrubbing.

## 08 • Navigation and framing

Offer a small chapter menu, play, pause, replay, previous, next, optional bells and fullscreen where supported. Support wheel, vertical swipe, arrow keys, Space, Home and End. Let mouse drag look around and ease back on release. Keep labels clear of the idol. On a narrow screen retreat from the temple, widen the lens and keep the flag, stair base and full figure in frame. Test at 390 by 844 and 1440 by 900.

Keep Begin journey and Replay visible. During the visit, show a faint Space hint at 34% opacity. Reveal Play or Pause on hover or keyboard focus. On touch screens, show a dim, tappable icon. Give the button an accessible name, expose Space as its shortcut and ignore repeated keydown events. Preserve keyboard activation of other focused controls.

## 09 • Playback state

Read the clock with performance.now() when playback starts or resumes. For every animation frame, calculate source time as the starting source time plus elapsed milliseconds × 249 ÷ 39,000. Clamp the result to 249 seconds. On resume, recover the start time from the current route position. This keeps the duration stable when the frame rate varies.

Use one continuous position between 0 and 17. Store elapsed time, target, current position and velocity separately. Convert time to position by a monotone curve. Pause playback on manual input and clear queued motion on reversal. Give the orbit eight times the scroll travel of an ordinary chapter. Hold front and two oblique portrait views for 3.5 seconds each. On reduced motion, jump directly to the selected stop.

## 10 • First render and feedback

Show the loader in the initial HTML and keep the controls inert. For production, embed the decoded byte size of the single JavaScript bundle at build time. Read the response stream once, add up the byte length of each chunk and show loaded MB, total MB and a progress bar. Use decimal MB. The compressed network transfer can be smaller.

Estimate the remaining download time by dividing bytes left by average bytes per second. Show “Estimating…” until enough data arrives. Add four seconds for the first scene setup. On later visits use the last successful setup duration saved on that device. Check the final byte count, load the module from the collected bytes and release its temporary URL. Change the message to “Preparing the temple…” while the renderer gets ready.

Build scene geometry before showing the first view. Compute complete instance bounds before a one-instance warmup. Upload buffers and compile both camera passes in a tiny scissored area, restore every visibility flag and count, then draw the opening. Remove the loader and enable controls only after the first full frame. Offer Try again if loading fails. Enable sound only after a user gesture. Display an accessible explanation if WebGL is unavailable.

## 11 • Smoothness and resolution

Set the live canvas pixel ratio to 3840 divided by the longer viewport dimension. Recalculate it on resize and rotation. A 1280 × 720 viewport renders 3840 × 2160 pixels. A 390 × 844 phone renders 1774 × 3840. Preserve the composition at each aspect ratio. The browser draws the scene from geometry, so it needs no sequence of downloaded 4K images.

Group blossoms and masonry by physical bay. Keep distant and close index ranges resident together. Move fine vertices continuously into their parent surface before omitting collapsed triangles. Count geometry across the main and mirror passes. Measure frame intervals at the entrance, doors, portrait and orbit. Report the slowest section separately. Sampling a path 120 times per second does not guarantee that a device can display it at that rate.

## 12 • Verification

Add a test script that runs with npm test. Verify all 18 positions, monotone time, forward and reverse travel, the stair rise and both ends of the orbit. Check tray contact through at least 73 poses. Compare the eyelids, mouth, cuffs, fingers and door relief against photographs at matching angles. Inspect adjacent frames on both sides of every visibility change. Test a cold reload, a direct chapter link and an interrupted swipe.

Use Chrome against the production preview. Throttle the download to check MB and ETA, then block the bundle and verify Try again. Check the actual canvas width and height after the loader clears. Press Space twice to test pause and resume, then test the mobile icon. Time a separate uninterrupted run from Begin journey until Replay appears. Target 39 seconds and fail the test if playback exceeds 40 seconds.

## 13 • Export and delivery

Run npm run build and npm run preview. Keep only the compiled application and cleared assets in the public output. Keep the original 249-second timeline for the separate frame archive. Sample frame i at i divided by 120 seconds for i from 0 through 29,879. Record time, route position, camera transform, lens, lighting, door angle control and ritual phase. Keep full numeric precision. Export all 18 stops as lossless PNGs at 1920 by 1080 and 1080 by 1920, including the exact end pose. Verify dimensions and checksums.

## 14 • Acceptance walkthrough

Start from a fresh browser session. Watch the temple emerge in warm light, climb the steps, look up through the mandap, open the doors, pause for darshan and watch the full ritual. Reverse across the threshold, then continue through the southern exit. On an uninterrupted run the orbit begins at about 33.52 seconds of playback (214 source seconds) and ends at dusk at 39 seconds. Deliver the working project, instructions, test results and a list of any estimated features. Leave publishing until the owner requests it.

## END PROMPT

## Optional repair prompts

If a column jumps into focus, record a slow forward and reverse pass across the same bay. Check the batch bounds and the instant when fine triangles disappear. Preserve the silhouette at both distances.

If the expression looks wrong, align the pupils, nose and chin before changing the mesh. Compare the inner lids and mouth corners under the same light, then inspect a three-quarter view. Keep photographs out of the rendered scene.

If the loader stalls, compare the decoded bytes received with the size embedded in the build. Check that the entry is fetched only once and that a failed request exposes Try again. If playback runs long, check the elapsed clock and the resume position before changing any camera curves.
