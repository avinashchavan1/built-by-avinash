# Build the Vande Bharat Sleeper journey from scratch

Bangalore → Mumbai  •  A first-person, reversible 3D journey

Copy everything between START PROMPT and END PROMPT into a coding assistant that can write files, run a browser and inspect its work. Start in an empty folder. The camera data, geometry, controls and tests are all inside the prompt. No reference pack or existing project is required.

## START PROMPT

Build and test a complete interactive 3D website. I want to stand outside KSR Bengaluru, walk past a running fountain, enter the station, discover Platform 5, board coach B1, settle at a side berth, ride overnight to Mumbai and reach the driver’s desk from inside the train. Keep my viewpoint continuous. Let me reverse all the way back to the forecourt.

Use the public experience at https://builtbyavinash-vande.vercel.app/ as an optional visual comparison. The instructions below must work without it. Treat the route, dimensions and instruments as an illustrative design study. Do not claim a real service schedule, a measured replica or a working railway simulator.

## 01  •  Build a working route first

Create the files and run the app. Use Node 22.12 or later, TypeScript, Vite, Three.js and WebGL 2. A vanilla TypeScript setup is enough. Run these commands in the empty directory.

npm create vite@latest . -- --template vanilla-ts
npm install
npm install three
npm install -D @types/three @playwright/test
npx playwright install chromium
npm run dev

Replace the starter screen. Keep one full-viewport canvas and one camera. Put app startup in src/main.ts, the renderer in src/core, route sampling in src/camera and controls in src/ui. Separate station, train, passengers, materials, environment, animation and playback. Put tests in tests/ and cleared runtime assets in public/. Keep the experience functional without optional video or a network asset service.

Build in four passes. First place simple solids for the station, coach shell, door, eight berths and cab. Run the complete camera path in both directions before adding detail. Next finish one bay, including the view through both walls. Then finish the exterior, platform, people, weather and desk. Last add sound, interaction polish, quality controls and optional playback. Continue through every pass. Save a runnable build at each milestone.

Use real geometry throughout. No single background photograph, passenger cutout, painted doorway, pasted dashboard, station-sign image or flat window panorama. Generate lettering, material maps and displays yourself. Model anything that changes silhouette, casts a close shadow or reveals a side when I turn. If no human assets are available, create rigged meshes in Blender or use redistribution-cleared skinned glTF figures with credits. Never block the basic journey on a missing optional asset.

## 02  •  Place the world and camera

Use metres. Y points up. The coach floor is Y = 0. The train runs on X, with its nose toward negative X. The platform is on the positive Z side. Track centre is Z = 1.61. Platform level is Y = −0.281. The main sleeper bay is centred on X = 0. Keep the camera in the train’s coordinate system during the ride.

Use a single continuous route coordinate s from 0 to 40. For formulas below, t = s − 9. A frame at the start is s = 0 and t = −9. The outer door is s = 11 and t = 2. Do not apply the offset twice. All positions in the following list are world coordinates. The first field is the stop number. The six numbers after the name are X, Y, Z, heading in radians, tilt in radians and vertical field of view in degrees.

00  KSR Bengaluru  |  -17.8  1.46  45.39  0.5002  0.301  66
01  Forecourt  |  -15.136  1.453  39.624  0.376  0.345  74
02  Fountain  |  -12.899  1.594  35.216  0  0.047  71
03  Entrance  |  -8.037  1.475  33.47  0.413  0.126  78
04  Portico  |  -5.689  1.41  28.466  0  0.015  72
05  Concourse  |  -5.66  1.386  22.937  0  0.018  72
06  Platform access  |  -5.66  1.465  17.09  0  -0.03  69
07  Platform approach  |  -5.85  1.48  10.64  0.035  -0.042  70
08  Platform 5  |  -11.76  1.452  7.21  0.27  -0.016  78

09  Platform  |  -19.27  1.235  6.75  1.005  0.006  62
10  Train  |  -15.48  1.4  6.46  0.854  -0.065  66
11  Door  |  -8.42  1.43  5.04  0  -0.14  73
12  Board  |  -8.4  1.59  2.824  1.197  -0.066  78
13  Aisle  |  -7.354  1.57  2.29  1.57  -0.053  76
14  Walk  |  -4.5  1.53  2.29  1.57  -0.061  77
15  Berths  |  -1.44  1.48  2.29  1.36  -0.135  79

16  Bay  |  0  1.364  2.61  0  -0.035  85
17  Window  |  0  1.08  1.14  0  0.006  75
18  Side berths  |  -0.04  1.14  2.08  3.1  -0.08  88
19  Settle in  |  0.29  1.045  2.51  3.427  -0.16  77
20  Departure  |  0.19  1.135  2.739  3.39  0.012  73
21  City  |  0.098  1.158  2.849  3.16  0.019  71
22  City outskirts  |  -0.054  1.146  2.884  2.967  0.014  68
23  Fields  |  -0.108  1.126  2.832  2.977  0.027  73

24  Countryside  |  0.046  1.135  2.881  3.229  0.054  68
25  Golden hour  |  0.117  1.116  2.865  3.383  0.058  71
26  Dusk  |  0.108  1.124  2.789  3.28  0.039  73
27  Reading light  |  0.022  1.065  2.594  2.512  -0.19  76
28  Night  |  -0.18  0.966  2.627  2.97  0.047  77
29  Before dawn  |  -0.136  1.048  2.71  3.056  0.055  73
30  Morning  |  0.063  1.135  2.862  3.246  0.039  68
31  Approach  |  0.159  1.141  2.841  3.415  0.013  72
32  Mumbai arrival  |  0.135  1.12  2.678  3.374  -0.022  76

33  Back to the aisle  |  0.036  1.254  2.298  4.13  -0.065  79
34  Return corridor  |  -1.91  1.53  2.283  4.712  -0.043  76
35  Coach B1  |  -5.125  1.535  2.28  4.712  -0.038  74
36  Vestibule  |  -8.147  1.512  2.246  4.565  -0.063  75
37  Cab passage  |  -10.469  1.528  2.042  4.634  -0.063  75
38  Driving cab  |  -13.271  1.594  1.634  4.712  -0.033  76
39  Driver’s console  |  -15.039  1.847  1.61  4.712  -0.189  84
40  Instruments  |  -15.268  1.9  1.604  4.712  -0.323  78

Use a perspective camera with near 0.018 m and far 130 m. At each sample set the position, then set rotation in YXZ order with X = tilt + lookPitch, Y = −heading + lookYaw and Z = 0. Set the field of view and update the projection matrix. Heading zero looks toward negative Z. Interpolate the listed headings directly. Wrapping 4.712 to a negative angle can spin the camera on the return walk.

For each scalar channel compute the left and right differences a and b at every knot. Use slope 2ab/(a+b) when ab > 0 and zero otherwise. Use zero slopes at the ends. With i = min(floor(s),39), u = s − i and v = 1 − u, sample value A to B as A + (B − A)u²(3 − 2u) + uv(v mᵢ − u mᵢ₊₁). This lets a straight walk continue through a stop while keeping a turn inside the door.

For position channels on segments starting at 0, 7, 8 and 10 use short acceleration ramps instead. Set ramp fraction r to 0.04 at 8 and 0.16 elsewhere. Cruise at c = (B − A − r(mᵢ + mᵢ₊₁)/2)/(1 − r). For u < r use A + mᵢu + (c − mᵢ)u²/(2r). For u > 1 − r use B − mᵢ₊₁v − (c − mᵢ₊₁)v²/(2r). Between them use A + r(mᵢ − c)/2 + cu.

Define S(x,a,b) as smoothstep from a to b, clamping outside that range. Adapt the lens for portrait. At each stop j calculate 25 + 9 clamp(10 − j,0,1), then interpolate those values. Multiply by clamp((1.3 − aspect) × 1.5,0,1) and add to the base lens. Add up to 10° more at Platform 5 using 10 × clamp((0.91 − aspect) × 2.34,0,1) × (1 − S(abs(s − 8),0,1)). Check the first frame on a phone before showing controls.

## 03  •  Make all input use the same clock

Maintain separate current position, goal, velocity, look angles and Play state. Define one rate of 1.35 for the whole route, including the approach, aisle, ride and return. Use it once per time or distance calculation. Do not multiply the stored camera coordinates by it. Leave time for the two tight turns. They follow the geometry and retain the same global multiplier.

On each animation frame measure elapsed seconds dt, capped at 0.055. For Play advance the simulation by 1.35 dt. For manual travel use min(1.35 dt, 0.055). Integrate in substeps h of at most 1/120 second. Define turn as the larger of 1 − S(abs(t − 2.48),0.05,0.9) and S(t,7.87,8.54) × (1 − S(t,9,9.65)).

Use speed limit L = (Play ? 0.395 : 1.27) × (1 − 0.31 turn). Desired velocity is clamp(6 × (goal − s),−L,L). Each substep move velocity toward desired by factor 1 − exp(−k h), where k is 9 for Play and 18 for manual input. Integrate s by velocity × h, clamp to 0…40 and snap to the goal only within 0.0015 at speed below 0.023. Pause at the end. Respect reduced motion with direct manual chapter changes and no head bob.

Wheel input adds 1.35 × clamp(deltaY/540,−0.55,0.55) to the goal after converting line units to pixels. A vertical swipe adds −1.35 × dy/290. On a direction change discard the queued goal and start from the current pose. A drag to look changes yaw and pitch by about 0.004 radians per pixel, clamped to ±0.88 and ±0.65. Smooth the return to centre. Distinguish a tap from a drag at 6 pixels. Keep touch scrolling inside the experience and preserve browser zoom gestures.

Start with no autoplay. Put one Enter button below the scene and a small options button in the upper right. Options contains Play, sound, quality and a bay shortcut. Show the route and current place only after entry. Move Play beside the next action after starting. Do not show a bottom progress line. Give buttons accessible names and keyboard focus. Escape closes options first, then returns to the entrance. Arrow keys move one stop. Pause resumes at the exact pose. Allow restart after the console.

Use next-action destinations 2, 5, 8, 13, 16, 17, 18, 19, 20, 21, 23, 26, 28, 30, 32, 36, 38 and 40. Enter goes to the fountain. Board train travels continuously from 8 through the door to 13. The bay shortcut targets 16, returns to 8 during the ride and goes back to 16 after arrival. Never teleport across the shell.

## 04  •  Forecourt, water and entrance

Place the station group at (−5.65,−0.281,26.95). Its local positive Z faces the street. Keep local X = 0 clear through the portico. Build a pale stone plaza with slab joints, shaded arcade, red vertical ribs, light spandrels, recessed glass, dark mullions, a projecting entrance canopy and a raised railway emblem. Extend both wings behind the widest portrait and desktop views. Add side streets, curb returns, trees and a cloudy sky dome so looking right never reveals a blank edge.

Shape Kannada, Hindi and English text with suitable licensed fonts. Use browser text shaping on generated canvases or shape glyphs to outlines and extrude them. Include ಕ್ರಾಂತಿವೀರ ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣ, क्रांतिवीर संगोल्लि रायण्णा, KRANTIVIRA SANGOLLI RAYANNA, BENGALURU and SOUTH WESTERN RAILWAY. Check joined characters, baselines and legibility at the opening lens. Keep the letters separate from the wall.

Place the fountain at (−7.25,0,3.46) inside the station group. Model a stone basin with inner walls, a waterline, rails, stepped wet rock, projecting lips and three posed bronze figures. Give the castings distinct weight-bearing legs and readable hands. Build raised I ♥ KSR and Bengaluru letters. Use real depth for the red heart. At stop 2 the lip, figures and lettering should separate as the visitor passes.

Curve thin translucent ribbons over each lip under gravity. Animate their normals and highlights, add falling droplets, impact rings and foam only where the sheets hit. Keep the water moving while the camera rests. Model slender koi with tapered bodies, patchy pigmentation, paired fins and translucent tails. Follow smooth closed paths at several depths inside the basin. Send a lateral wave from the mid-body to the tail, strongest at the tip. Keep the head steady, eyes small and paths clear of rock. Let water reflections partially hide the fish.

Lead into a shaded hall with ceiling beams, paving, practical lights, timetable boards, queue rails at the sides and a clear sightline to the train. Explicitly exclude this footprint from generated walls, track fences, trees, poles and planters. Inspect world Z around 18.4 at eye height. A fence through this hall once looked like a barrier even though the camera could pass through it.

## 05  •  Reveal Platform 5 from the side

At stop 7 frame a long line of coach windows across the opening. Keep the lead cab well to the left, then walk toward it and turn back along the coach to B1. At stop 8 show the train, platform edge and a hanging blue board with a white 5 in one view. At stop 9 leave space around the curved nose. Keep the open path clear of posts, parcels and people.

Build the butterfly canopy around Z = 9.78. Use two 62.2 m long corrugated panels, each 6.32 m across, centred about Y = 4.956 and pitched 0.224 radians toward the central gutter. Give the underside actual ribs, triangular trusses, slender pipes, hanging fixtures and connection plates. Instance ribs at 0.12 m spacing. Set a bridge with lattice girders across the tracks near X = 24.75. Add green painted steel columns, concrete bases, chipped edges, yellow safety line, tile joints, benches, parcel trolleys, timetable displays and bilingual coach information.

Use tracks at Z = 1.61, −4.42 and −9.95. Put rail heads at Y ≈ −0.91 and Z = track centre ±0.871. Model shiny running surfaces, darker webs, fasteners, sleepers and ballast. Add overhead masts, insulators, catenary wire, distant red coaches and fencing outside the hall. Create both station name sets now. Use KSR Bengaluru at departure, Mumbai at arrival and Bangalore → Mumbai on the train. Do not swap route names just because the visitor scrolls backward.

## 06  •  Shape the sleeper, then light it

Build a swept coach body along X, about 3.65 m wide around Z = 1.61. The cab joins the side at X = −14.18. Give the nose a rounded lower chin, forward cheeks, sloping glass and a narrower crown. Use these horizontal sections in metres. Each triple gives height Y, forward reach L from the joint and half-width W.

(-0.77, 2.992, 1.411)     (-0.62, 3.119, 1.482)
(-0.53, 3.16, 1.587)     (-0.43, 3.193, 1.643)
(0.15, 3.32, 1.761)     (0.38, 3.31, 1.783)
(0.86, 3.199, 1.798)     (1.23, 3.035, 1.808)
(1.84, 2.64, 1.77)     (2.28, 2.19, 1.73)
(2.55, 1.78, 1.67)     (2.76, 1.29, 1.49)
(2.85, 0.91, 1.24)     (2.87, 0.01, 0.01)

Interpolate L and W smoothly by height. For each angle a from −π/2 to π/2 use X = −14.18 − L × max(0,cos(a))^0.72 and Z = 1.61 + W sin(a). Blend the sides to half-width 1.825 near the joint below the roof. Add up to 0.128 m of cheek projection low on the front. Compute smooth normals across strips. Cut out the curved windscreen and inset separate glass, black seal and proud trim. Add twin wipers with pivot arms, lamp housings with clear lenses, roof horns, dark lower lip, coupler recess, tricolour, works badge and a destination display reading MUMBAI.

Use a physical clear-coated finish. Start the deep orange at #EC5700, roughness 0.32, metalness 0.07, clearcoat 0.73 and clearcoat roughness 0.113. Add graphite #141B23, bronze #9A886E, a dark rubber window band and pale accents. Carry the angled stripes across panel joints. Avoid flat orange plastic. Check that a roof post makes a moving reflection as the camera passes, with a broader highlight on paint and a tighter one on polished metal.

Use repeated 2.08 m window bays starting at X = −6.24 with seven pairs and X = 12.22 with eight pairs. Centre glass around Y = 1.303. Give each pane a roughly 1.00 × 0.97 m rounded opening, fine black gaskets, a central mullion and a thin metal edge. Make the windows beside the visitor transparent through actual cutouts. Position crew entry at X = −13.52 and the passenger door at X = −8.4. Distinguish the crew, equipment and orange glazed passenger doors. Write BANGALORE → MUMBAI on the side boards, B1 by the entry and VANDE BHARAT SLEEPER below the lead board. Model the step lips, return edges, grab bars, bogies and underbody shadow.

## 07  •  Animate passengers and cross the threshold

Use seven varied adult character bases and approximately 25 placed routes. Vary height, build, expression, hairline, travel bags and everyday clothing. Use eyelids around recessed eyes, separate hair volumes with finer edge strands, ears, neck, fingers, shoes and cloth folds at elbows, hips and knees. Give cotton, denim, skin and hard luggage different surface responses. Put the highest mesh and skinning detail on people passed within two metres. Keep the centre of the visitor’s path open. Do not have a woman or any permanent guide walking directly in front of the camera.

Give travellers distinct lanes, directions and start offsets. Include a traveller pulling a wheeled case into B1. Use an arc-length sampled Catmull–Rom path through these X,Z pairs.

(−13,4.99)  (−10,4.99)  (−9.08,4.95)  (−8.49,4.52)  (−8.4,3.75)  (−8.4,2.86)  (−8.22,2.39)  (−7.64,2.29)  (−4,2.29)  (1,2.29)  (6.75,2.29)

For the boarding traveller start with distance 1.68 + 3t metres, extending the first straight for negative distance. Drive the gait phase by walked distance. Plant the support foot and solve the bent knee from ankle and hip positions. Swing opposite arms and shoulders. Keep head turns, breathing and blinks small. Attach the case handle to the posed hand, constrain both wheels to the local floor and rotate each wheel by distance divided by radius. Anchor soft contact shadows below feet and wheels. Reversal must retrace the same path without teleporting or dragging feet.

For each foot and wheel use floor height −0.281 + 0.174 S(−Z,−3.89,−3.69) + 0.107 S(−Z,−3.57,−3.37). Build the corresponding two rises. Slide the B1 door along X by −1.18 S(t,0.58,1.05) × (1 − S(t,3.05,3.74)). Slide the interior partition along Z by −1.11 S(t,3.19,3.65). Derive both from progress every frame. A reversed crossing must reopen the door before the eye arrives.

A short forward wheel gesture that stops at t between 1.55 and 3.65 should finish the crossing to t = 4 after 280 ms of inactivity. Cancel it on reverse input, another destination or pause. A forward swipe ending there and a tap on the doorway should also reach the aisle. Keep X within 0.15 m of −8.4 between s = 11 and 12. Turn toward positive X before approaching the far wall. Test looking to either side with the exterior shell culled.

## 08  •  Finish one coach bay at eye level

Work in coach coordinates. Put two opposing stacks of transverse berths at X = −0.665 and +0.665, Z = 0.96. Each berth is 0.64 m across X and 1.84 m along Z. Set support heights at 0.470, 1.146 and 1.882 m. Number the first stack 01–03 and the second 04–06. The two longitudinal side berths, 07 and 08, sit at X = 0, Z = 2.955, heights 0.470 and 1.590 m. Each measures 1.92 m along X by 0.60 m across Z. Keep the aisle centred near Z = 2.29. Use 2.08 m spacing when reusing neighbouring bays.

Make each cushion from a succession of rounded rectangular rings. Start 8 mm smaller than the support in both dimensions and 16 mm above its datum. Roll the shoulder into a gently crowned top. Add sewn edge piping with 2.4 mm radius, subtle creasing near corners, a black gasket and a separate rounded alloy frame. Choose warm grey #A1A2A3 for the lower and upper cushions and saffron #FFAC19 for the middle. Use seeded fine vinyl grain and broad shallow wrinkles in bump and roughness. Keep seams aligned through corners. The nearest berth should catch a broken strip of light when the viewer turns.

Build both ladder cheeks at X = ±0.773 near Z = 1.894. Cut four real openings per 0.53 m wide panel. In three-tier mode use panel height 1.151, opening width 0.392, opening height 0.163 and pitch 0.256 m. Round the corners. Add bent projecting lips, four anti-slip ridges per tread and a separate upright grab pole. In two-tier mode use a 1.912 m panel, opening height 0.26 and pitch 0.432 m. Remove the middle berths and their corresponding supports, lights and ladders together. Keep both side berths and the same camera position when switching back.

Use warm ivory upper mouldings, satin steel lower panels, perforated privacy screens, upper guard loops, bag storage, folded tray with recessed cup holders, vents, charging plates, reading-light bezels, switches and raised numbers. Add real jambs, sliding glazed partitions and a continuous ceiling and floor through the vestibule. Set chrome near roughness 0.16 and metalness 0.93. Use roughness around 0.44 and metalness 0.75 on brushed alloy. Orient the brushing along the rail. Let steel catch geometry from the compartment rather than a uniform white strip.

At the main window use a 1.335 × 0.788 m opening centred at (0,1.157,−0.055). Cut every layer from interior panel through insulation and outer shell. Connect their edges with a deep sill, jambs, upper reveal, rubber seal and two panes. Repeat the process on the side-berth wall. Keep reveals visible when the outer shell is hidden. At s = 16, 17 and 18 look obliquely along each wall. The platform may appear only through a window or an intentionally open door.

## 09  •  Settle in, depart and arrive

At s = 16 study the main bay, at 17 lean toward the transverse window, at 18 turn to the side berth and at 19 settle down. Place tea, a saucer and a cup near the side window. Keep the window frame and table fixed relative to the viewer. At s = 19.12 begin moving the station outside the glass. The platform number, columns, people and canopy must visibly recede before the landscape takes over.

Use a compressed 420 m scenic route. Keep the train fixed. Let u = clamp(t − 10.12,0,12.88), r = 3.18 and V = 420/(12.88 − r). Define R(x) = V × 0.5 × (x − r sin(πx/r)/π). Travel D is R(u) for u < r, V × (u − r/2) in the middle and 420 − R(12.88 − u) for u > 12.88 − r. D must be zero at the start and 420 at s = 32. This starts and ends with zero velocity and reverses exactly.

Translate the station by +D along X before halfway and D − 420 afterwards. Hide the recycled platform while it is beyond sight and swap its signs to Mumbai there. Test both sides of the wrap in each direction. Give the distant skyline a separate horizon. Layer ballast, nearby poles, wires, fences, low houses, rooftop water tanks, balconies, roads, tree belts, irregular fields, bunds and distant ridges. Distribute with a seed. Use branching trunks, mixed leaf clusters and varied roof heights. A nearby pole must sweep past the sill faster than a distant tree. Never slide a picture behind the glass.

At s = 20–22 show station departure and city. At 23–25 open into farmland. At 26–27 make the sky amber at the horizon, violet overhead and dim the fields. At 28 let the carriage become quiet and dark. Show the pre-dawn change at 29, morning at 30, approach at 31 and a complete stop at Mumbai at 32. Keep the glass and handrail reflections responsive to the changing light.

Compute night = S(t,16.45,19) × (1 − S(t,19.74,21.5)). Scale the LED colour by 1 − 0.975 night and general cabin power by 1 − 0.955 night. Warm the reading pool while keeping some edge detail. Animate the blind toward 39% down at night or 94% when manually lowered. Keep its hem attached. Fade the reading pool as the visitor stands. Limit moving-camera vibration to roughly 5 mm of vertical travel and 0.0028 radians of roll scaled by train speed. Disable vibration with reduced motion.

## 10  •  Make the cabin interactive and reachable

Offer View 2-tier and View 3-tier near s = 15.82–17.36. Give the alternate view a subtle pitch and wider framing to reveal the extra headroom. Keep the selected configuration when turning the head. Offer Lamp on or off and Lower or Raise blind from s = 18 to 32.6. Animate both without cutting the camera. Enable Walk to cab at arrival. Animate through each intervening pose all the way to 40. On reversal show the correct door state and previous view again.

Stand up at 33, travel back along the aisle at 34–35 and enter the vestibule at 36. Move the passage door from Z = 2.323 by −0.972 S(t,26.49,27.27). Slide the cab door from Z = 1.61 by −1.015 S(t,28.23,28.98). Cross the real thresholds. At 38 show the cab, at 39 lean toward the driving desk and at 40 frame the instruments with the tracks still visible above them.

Build the console as a contoured shell with inset service panels, rough worktop, fasteners, rubber surrounds, steel rails, switches with guards, mounted handles, pressure dials, needles, warning lamps and windscreen wipers. Use three different generated screens. Left shows TCMS train overview, centre shows speed at zero and brake state, right shows auxiliary power, lighting and network status. Include Mumbai arrival, doors closed and brake applied. Keep labels clear of the handles and gauge pivots. Use separate bezel, glass and display depths. The desk is an illustrative endpoint, not a claim of train control.

## 11  •  Light, sound and loading

Use sRGB for colour textures and linear data for normals and roughness. Start with ACES filmic tone mapping and exposure 1.045. Use a warm hemisphere light, cool ground return, directional sun, contact shadows and a cloudy sky that surrounds the camera. Capture the modelled platform into an environment probe for paint and glass. Exclude the vehicle from its own reflection. Refresh the probe on a lighting change, not every frame. Give cabin lights finite range. Pair luminous LED meshes with soft area lights so rails and cushions actually receive light.

Start muted. Create a Web Audio context only after a sound gesture. Use filtered noise for station air, short distant public-address chimes, a quiet ventilation bed, rail pulses and a low traction hum. Blend the station down when crossing B1 and bring it back at arrival. Move hum frequency from about 54 to 103 Hz with speed. Smooth all gains, mute when the tab is hidden and avoid starting another audio graph on each toggle.

Show real loading phases for geometry, generated surfaces, character rigs, shaders and optional media. Warm the first exterior, both sides of the threshold, the aisle, both berth layouts, the window at night and the desk before revealing the page. Use an offscreen target for warmup. Restore the exact first pose before removing the loader. Never flash a cabin frame during startup. If a model fails, display a usable fallback and a retry. If video is slow, offer Continue in live 3D.

Provide Auto, Eco and 4K. Auto may adapt the render buffer gradually from measured frame cost. Eco caps the long edge near 960 pixels. In locked 4K keep the long edge at 3840 pixels and preserve aspect ratio. At 1440 × 900 CSS pixels the live buffer is 3840 × 2400, while the optional movie is 3840 × 2160. Show a clear fallback if hardware limits prevent a selected mode. Never silently reduce a locked mode while scrolling.

Merge compatible static geometry by material and visibility zone. Instance rails, chairs, fasteners, sleepers, canopy ribs and trees in spatial groups. Keep sliding doors, tier variants, glass, characters and blind separate. Reuse vectors and matrices in hot loops. Cache shadows where lighting is fixed. Avoid rebuilding shaders when a lamp enters view. Pause expensive work at rest except visible ambient motion. Profile the threshold and aisle before removing detail.

## 12  •  Add the optional 4K route without losing control

The public edition must complete the entire journey with live WebGL and no movie request. Offer a separate local edition that adds an offline render of this same scene. Start from the same camera functions, geometry, lights, people and seeded environment. Add a capture mode that hides the interface and evaluates an exact pose and timestamp without smoothing user input. This movie is a playback layer for the complete view. Never use it as a texture on a train window or scenery.

For deterministic capture use a 3840 × 2160 canvas at 120 samples per second. Start with t = −9 and velocity = 0. At each sample store t, render the scene at that pose with ambient time equal to frame index / 120, then advance by 1/120 second using the Play velocity formula in section 03 at base rate 1.0. Use goal t = 31. Stop at the same position and velocity tolerances, append exactly 31 once and round stored poses to five decimal places. The 1.35× multiplier belongs to playback only. Check for roughly 12,436 samples and a 103.63-second source. At 1.35× nominal playback takes about 76.8 seconds.

Encode one video track with a keyframe every 120 samples, no B-frames and a front-loaded MP4 index. Use HEVC tagged hvc1 on compatible hardware. Write journey.mp4 and frames.json together. Store one number per frame in a sorted JSON array. Verify the frame count, 120/1 cadence, dimensions and duration with ffprobe. Regenerate both files whenever camera positions, geometry, light timing or people change. Offer live mode immediately if the codec, index or table is unavailable.

Download the complete compressed movie once, show byte progress and create a local media URL. Keep a bounded cache of decoded frames. Decoding every frame into RGBA at startup would need hundreds of gigabytes. For Play use the video clock with playbackRate = 1.35. Read the current pose from round(currentTime × 120). For scrolling, binary-search the nearest pose to the desired t. With WebCodecs or an equivalent decoder, decode forward from the preceding keyframe. Cache the current group and neighbours in both directions. Show cached frames in reverse order for backward input. Release old frame handles gradually. Never perform a network seek on each wheel event.

For rapid movement let the cursor approach its target at 120 to 192 source samples per base second, increasing with distance from 120 to 510 samples. Apply the global rate to elapsed time. Reverse direction on the very next available frame. Discard stale decode results after a reversal. Hold the last correct frame until the next is ready. Fall back to the live camera at the current position if the decoder stalls.

When I drag to look, change tier, adjust the blind or lamp, or leave the standard framing, first render the live scene at the exact recorded pose behind the visible layer. Match the crop and lens. Swap only when that live frame is ready. Preserve position and all interaction state. Rejoin the film only when the default framing and cabin settings match. Never take me back to the start after a pause or failed decode.

## 13  •  Prove the complete experience works

Add automated tests and run them. Check the actual moving experience in a fresh browser session. Keep a test-only way to seek a fractional stop and read the camera, door, selected tier, light state, render size and playback mode. Hide all diagnostics in the visitor build.

Test A — Sample 0 to 40 in increments of 0.01 for aspect ratios 1.78 and 0.46. Check for finite coordinates, eye height above 0.95 m, field of view below 125° and distance below 0.085 m per step. Test the camera volume against both walls, steps, glass, guardrails and moving door leaves. From 13 to 15 keep Z between 2.1 and 2.6. Check the same samples in reverse. A clear centre line alone does not prove that the near plane clears the wall.

Test B — Reload at 1080 × 630 and 390 × 844. Confirm the fountain and facade are visible, no white edge appears and Enter is the only main action. Scroll quickly from the plaza through the hall. Check for a side-on train reveal. At 10.5 send a small forward wheel gesture and wait for 13. Repeat with a click, tap and swipe from 11. Reverse before the auto-complete timer fires. The camera must move back toward the platform.

Test C — At 16 alternate between eight and six berths twice. Look behind the ladder, along both window jambs and into the return corridor. At 18 lower and raise the blind and toggle the lamp. At 19.12 verify the platform begins moving smoothly. At 26, 28 and 30 verify dusk, night and morning. At 32 the sign must say Mumbai and the platform must be stationary. Walk through the doors to 40. Read all three displays, then reverse all the way to 0.

Test D — Start Play outside, pause midway through boarding, look around and reverse. Repeat from the countryside. Compare base and 1.35× motion at the forecourt, aisle, fields and return corridor. Confirm that no region drops back to 1.0×. Test with the movie present, absent and deliberately unavailable. Test reduced motion, resizing, mute, focus order, the options menu and Escape.

Test E — Record a timed pass without screenshots at the entrance, boarding, aisle, berth, moving window and desk. Measure median, 95th and 99th percentile and longest frame interval. Report device, browser, display refresh, viewport, drawing buffer and quality setting. Count distinct presented video samples separately from animation callbacks. A 120 Hz display allows 8.33 ms per refresh. A 120 fps file does not prove 120 visible frames per second. Report missed frames, stalls or fallback modes honestly.

## 14  •  Deliver the runnable project

Run the type checks, automated tests and production build. Serve the built directory over HTTP. Repeat the route with the network cache empty. Fix missing assets, bad paths, clipping, console errors and broken controls. Include the source, dependency lockfile, short setup instructions, asset credits, frame-time results and a concise list of approximations. Explain how to regenerate the optional film separately.

With the owner’s permission, publish only the checked public output to a static HTTPS host. Keep private media, original reference photos, local video masters, credentials and debug exports out of that build. Open the final address signed out on desktop and phone. Check the loader, first action, B1, window, Mumbai sign and cab. Hand back the verified address or clearly state that the build is local.

## END PROMPT

## If the first build needs another pass

Use the following prompts one at a time after the full route works. Save the current good version before changing a scene.

## The walk feels uneven

Measure the same route in Play and with short wheel bursts at stops 3, 13, 24 and 34. Check input distance, simulation time and video rate separately. Keep one 1.35× setting. Remove any section-specific speed boost or second application of the rate. Show before-and-after times and recheck the B1 reversal.

## The sleeper feels like plastic

Hold the eye at stops 16 and 18. Improve only the nearest berth, ladder, window seal and rail. Add a rolled cushion edge, stitched piping, soft contact shadows and directionally brushed steel. Turn the camera slowly to prove the highlights move over the surface. Preserve the window opening and all controls.

## The town looks like a backdrop

Pause at stop 22 and inspect the window from both sides. Replace flat scenery with layered houses, roofs, small trees, poles, wires and fields. Test motion at half speed. Check that poles pass behind the window frame and in front of distant buildings. Preserve dusk, night, morning and arrival.

## The movie jumps when I touch the screen

Log the last recorded pose, first live pose and first frame after resuming at the B1 doorway and side berth. Align lens, crop, yaw, tier, blind and lamp before changing layers. Reverse within one wheel event. Recheck on a phone with video disabled.
