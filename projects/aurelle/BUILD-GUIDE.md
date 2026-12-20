# Build a 3D cinema from scratch

BUILT BY AVINASH  /  AURELLE CINEMA

Open a new coding session in an empty folder. Copy everything between START PROMPT and END PROMPT. Send it as one message. You need no starter files, models or photos.

## START PROMPT

Build a complete photorealistic 3D cinema booking website called Aurelle Cinema, set in Bengaluru, India. Start with an empty folder. Assume I have no source files, 3D models, videos, reference photos or paid API keys. Create every file and asset required to run the app. Act as a creative director, architectural visualisation artist, front-end engineer and tester. Start implementing immediately. Choose sensible defaults and keep going until the working app has been run, tested and refined.

The central idea is simple. I want to walk into a cinema, sit in any available chair, compare the view from two seats and choose where to watch the film before I book. Everything must happen in a real-time 3D environment. No static seat previews, pre-recorded walkthroughs, cartoon geometry or generic dashboard layouts.

## 01   Set up the app

Scaffold a Vite React app with strict TypeScript. Install three, @react-three/fiber, @react-three/drei, gsap, lucide-react and @types/three. Use a full-screen WebGL canvas behind minimal floating React controls. Split the application into scene, journey, seating data, projection, interaction, booking and ticket modules. Include dev, test and production build commands. Make it work without accounts, external APIs or a payment gateway.

## 02   Make the opening shot feel real

Start at human eye height beside a glass popcorn machine in a premium Bengaluru cinema lounge. Frame the doors to Screen 01 across the lobby. Add warm marble with irregular veins and soft reflections, dark fluted timber, satin brass trim, a mirrored ceiling, suspended rows of globe lights, velvet ropes and a softly lit concessions counter. Model the popcorn kettle, individual kernels, striped cartons, display glass and warm internal light. Use licensed textured adult guest scans if available. Ground the feet, vary posture and add slight breathing. Leave space for people if good models are unavailable.

Keep a small Aurelle wordmark, sound and fullscreen controls, a compact Enter cinema button and a Skip to seats option. No movie-title overlay, marketing copy or large bottom gradient. Initialise the camera, lens and scene visibility from the exact first timeline pose before the first draw. A reload must never flash a close-up of the doors.

## 03   Choreograph one continuous scroll

Use metres, Y up and negative Z toward the screen. Put the threshold at Z = 0 and begin near (−0.86, 1.52, 14.45). Interpolate camera positions with a Catmull–Rom spline. Ease camera rotation and field of view together. Drive scroll, trackpad, vertical swipes, keyboard arrows, autoplay and skip from the same normalised progress value. Scrubbing backwards must reverse the journey. Manual input should interrupt autoplay smoothly.

0–25% — Drift past the popcorn counter, turn toward the double doors and centre them in the frame.

25–45% — Let each door swing on its outside hinge to nearly 90 degrees. Open both leaves before the camera crosses the threshold at walking height.

45–75% — Reveal the illuminated screen with the film already moving. Rise above the recliners, bank down an aisle and sweep across the auditorium like a drone.

75–100% — Look back across the seats, complete the arc and settle near (0, 9.15, −0.27) looking down toward the rows. Keep every row selectable. Make autoplay about 14 seconds. Adjust the lens for portrait screens. Prevent clipping through walls, guests, furniture or doors. Support reduced motion.

## 04   Build the auditorium to scale

Make the auditorium darker than the lounge. Add charcoal acoustic panels, navy patterned carpet, amber wall strips, subtle stair lights, lit exits, a dark suspended ceiling and side speakers. Preserve detail in the shadows. Centre a 20.8 m wide by 8.71 m tall screen at (0, 3.1, −26).

Generate 180 recliners in rows A–J with 18 seats per row. A is nearest the screen. Split each row into 4, 10 and 4 seats with two aisles. For zero-based row r and column c, set section s to −1 for columns 0–3, 0 for 4–13 and 1 for 14–17. Place each chair at x = (c − 8.5) × 1.12 + s × 1.24, y = (r − 9) × 0.31, z = −18.38 + r × 1.72. Build stepped platforms and intermediate stair treads to match.

## 05   Make the close-ups convincing

Model shaped seat cushions, stitched headrests, side bolsters, an articulated backrest and footrest, padded armrests, inset cup holders, swivel trays and brass number plaques. Use rich tobacco leather, contrasting piping, subtle wrinkles and roughness variation. Add small diffused reading lamps. Generate fine grain and normal textures locally. Instance repeated geometry. Use physical materials, contact shadows, ambient occlusion, antialiasing and correct colour management. Fix z-fighting, moiré and bright or dark lines. Keep IDs on physical plaques, hover, keyboard focus and the map. Avoid floating number badges over every seat.

## 06   Put an original film on the screen

Create an original 18-second looping widescreen short called Solar Drift. Animate a glowing eclipse over layered mountain ridges, atmospheric haze and a travelling camera with foreground parallax. Render locally to MP4 at 24 fps using FFmpeg, or use a procedural Three.js scene rendered to a texture if encoding is unavailable. Create two matching posters. Require no copyrighted trailer or missing external media.

Start muted and inline. Time the bright reveal to the doors opening. Add play, pause, restart and optional sound. Use a shared video clock for all camera views. Sample a small frame for coloured spill lighting on walls and seats. Align a subtle volumetric projection beam from the rear booth to the screen corners. Keep the film crisp. Blend original lobby ambience into quiet room tone as the visitor walks inside.

## 07   Let me try the seats

Use a single typed record per seat for ID, position, section, price, selection and availability. Raycast from canvas-relative coordinates against chair meshes or precise hit areas. Resolve instance IDs correctly. Drag rotates the view and must never accidentally select a seat. Use deterministic sample occupancy and prevent unavailable seats from being picked or recommended.

On seat click glide to (x, y + 1.28, z − 0.09), looking toward the screen centre. Preserve the true viewing angle, nearby seats and obstructions. Allow 360-degree horizontal exploration, controlled vertical look, zoom, recenter and return. Add recline, optional audience silhouettes and a cinema mode that dims the lamps and hides controls until tapped. Previewing must not silently add a seat to the basket.

## 08   Synchronise the map and comparison

Create a responsive 2D map with the screen at the top, correct aisles, row IDs and accessible available, selected and taken states. Keep map and 3D views synchronised in both directions. Support multiple seats and removal. Best pair should find adjacent available neighbours in the same section, preferring the centre near F9 and F10. Never cross an aisle.

Let visitors choose both comparison seats from the map instead of dropdowns. Render two simultaneous views using separate viewport rectangles with correct aspect ratios. Stack them on mobile. Allow either position to be changed, added to the basket or viewed full-screen. Show seat ID, price, distance and estimated viewing angle calculated from the geometry.

## 09   Complete the simulated booking

Use a 7:30 PM Bengaluru show. Price rows A–C at ₹490, D–G at ₹650 and H–J at ₹790. Offer a popcorn and drink combo for ₹350. Update itemised totals instantly. Support back navigation, empty and sold-out states and duplicate submission protection. Clearly state at checkout that there is no real charge or admission. Never collect bank details.

Generate a premium dark ticket with original artwork, cinema, screen, date, time, seats, snacks, amount and unique reference. Encode that reference as a barcode. Offer a high-resolution PNG download. Save tickets and occupied seats by show, date, film and venue in localStorage. Provide My tickets and explain that bookings are local to this browser.

## 10   Test and deliver

Use near-black surfaces, ivory typography, champagne accents and touch targets of at least 44 px. Support keyboard navigation and a usable map fallback if WebGL is unavailable. Cap pixel ratio on weaker devices, reuse geometry and materials, dispose of resources and avoid unnecessary rendering.

Run the app in Chrome and inspect desktop and mobile layouts. Test cold reload, reverse scroll, skip, both hinges, 180 unique seat IDs, blocked clicks, map synchronisation, comparison, cinema mode, basket editing, confirmation, download and ticket recovery after refresh. Confirm that two ₹650 seats and one combo total ₹1,650. Never pair seats 4 and 5 or 14 and 15. Fix defects and run the production build.

Deliver all working files, install and run commands, original asset credits, test results and any remaining limitations. Prepare a production build suitable for Vercel. Only publish with permission. Do not stop at a plan or claim results you have not verified.

## END PROMPT

## Optional follow-up prompts

Use these individually after the first build if a particular detail needs work.

## A   Make the lobby more realistic

Keep the working interactions. Improve only the lobby. Match the size of the door handles, people and counter. Add imperfect marble reflections, subtle wear on the brass, warm light inside the popcorn machine and contact shadows beneath each object. Show the first frame and closest camera pass before and after.

## B   Fix the camera

Scrub the timeline in both directions at desktop and portrait widths. Initialise the first frame from the same camera path used for scrolling. Fix any accidental door flash, wall clipping or sudden turn. Keep the transition from walking height to the aerial reveal continuous.

## C   Improve the seat view

Compare a front corner seat, F9 and a back-row aisle seat at the same video timestamp. Keep the eye height consistent relative to each tier. Correct screen distortion, prevent clipping into the headrest and preserve the visitor’s basket between previews.

## D   Clean up lighting and performance

Inspect the darkest frame for horizontal lines and flicker. Check overlapping surfaces, shadow bias, texture filtering and near and far planes. Profile draw calls before reducing visual quality. Check that both comparison views use the same video frame.

## E   Make a reel

Create an optional 22-second vertical 9:16 recording mode. Start with a three-second lobby reveal, pass through the doors, glide above the recliners, settle into a chosen seat and end on a souvenir ticket. Hide controls during recording. Use original or cleared media only. Verify the saved file plays at the intended size and duration.
