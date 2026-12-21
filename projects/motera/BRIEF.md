# Motera · Ahmedabad

One scroll-driven camera travels around the exterior, down to the entrance and through the tunnel, into the suite, across the upper stand, past the practice delivery and back up from the sample seat. Scroll controls travel. The lens tracks the bowler and crossing batters at pitch level while play runs. Scroll back to reverse or use the keyboard arrows. End moves to the stand map. The three-dot menu contains playback and comparison options. The #match link starts the same path near the batter.

The overhead camera points straight down. The canopy fades to expose the top tier. Pick a highlighted stand, select an available seat in the 3D rows, then inspect the seated view. Go back for additional seats. Checkout is a local simulation with no admission or charge. Confirmed tickets persist in the browser and can be downloaded as PNG files. The original eight section IDs remain stable. The picker reads directly from chair geometry in the 20 sections.

## References

The user supplied six visual references. Numbers 1 and 2 show the aerial approach, gold facade and white ring. Number 3 and the original top half of 6 guide the empty orange lower bowl and blue chevron upper tier. Number 4 gives the section names and approximate locations. Number 5 informs the roof silhouette only. No attachment files are redistributed.

[Populous](https://populous.com/showcases/narendra-modi-stadium) informed the open circular bowl and two tiers. [Adidas India ODI](https://www.adidas.co.in/india-cricket-odi-jersey-men/IW9429.html) informed the bright blue and ikat-inspired procedural shirt in kit.ts. Lettering and badge are illustrative. Original model and textures in stadium.ts, surface.ts, bowl.ts and exterior.ts. Lucide icons.

## Estimates and limitations

Dimensions, city blocks, portal and suite interiors are interpretive. Original daylight seating preferred per user. Local evening backup in outputs/evening-backup. All players are articulated 3D meshes. The previous cutout-based version is preserved under outputs/scroll-backup. District geometry and landscaping in district.ts are illustrative. The close seat shell in detail.ts replaces the simplified seating within about 12 metres of the camera. The previous version is in outputs/daylight-backup. Seat numbers, row labels, prices and availability are fictional. The 480 original positions now serve as camera anchors and compatibility keys. No real transaction or entry. Local storage is browser and origin specific.

## World and movement

The generated city.png texture depicts an imagined aerial neighbourhood inspired by Motera. It is not a map or a licensed aerial survey. It appears only beyond the modelled district. streets.ts builds the nearby road network, trees, apartment blocks and cars in shared metre coordinates. Roof lettering is an artistic addition for readability. In journey.ts the first 520 of 2480 scroll units make a gentle rising arc by default, with a full orbit available. Camera poses, aerial projection and stand approaches share one scene.

## Verification

Run npm run export -- motera from the root, then node tests/journey-check.mjs and node tests/motion-check.mjs from projects/motera. These check manual flight, reverse scroll, desktop and portrait seat selection, checkout and ticket download. The previous build and controls are preserved locally in outputs/before-journey.

## Team India practice replay

Use Options for replay, next delivery, speed, release and contact. The practice loop continues while the user explores.

The model uses procedural body parts, tapered clothing, equipment, joint targets and limb bending in athlete.ts and match.ts. The faces in face.json come from the head region of the [MakeHuman HM08 mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) with a blend of adult male macro targets from the same [CC0 asset library](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md), triangulated and scaled to metres. Generic team models do not depict specific athletes. The ball trajectory in delivery.ts uses gravity and timed release, bounce and strike points. This is a choreographed practice replay, with repeated poses, approximate limb contacts, simplified shadows and a six-ball cycle. The practice scoreboard follows a scripted over. There is no live feed.

render.ts caches the static stadium colour and depth for stationary views. The moving players render against this depth so nearby seats and equipment retain occlusion.

## Continuous flight

The camera samples a smoothed path with continuous heading and focal length. glide.ts varies travel speed with distance, turn rate and proximity to the entrance and practice delivery. Wheel and swipe input share momentum with a limited buffer so a fling settles locally. Home and End still request the full trip. Reduced motion skips interpolation. Detailed chairs load in cells around the camera, with folded shells for distant rows.

The route tests sample every quarter scroll pixel against the tunnel, suite and tier dimensions and check separation near the bowler and striker. They also simulate forward and reverse input at 24, 60 and 120 Hz and a delayed frame. These checks use geometric envelopes and do not guarantee clearance from every animated mesh. Run tests/motion-check.mjs and tests/journey-check.mjs with local Chrome after exporting to check the animated and reduced-motion workflows.

## Exterior, seating and player detail

The exterior pass adds patterned roof panels, a textured apron, planted terraces, approach stairs, entry glazing, flags and street furniture. The streets and surrounding buildings remain an interpretation based on the existing generated texture. The generic athletes now have more varied proportions and skin shading, fabric relief, glove and footwear details and moving shadows near the pitch. The existing head mesh credits apply.

## Full visible inventory and comparison

Each of the 120,446 modelled chairs gets a unique section, bay, row and number as the bowl is assembled. The 3D view exposes the chairs in the camera frustum for selection. Drag the stand or use the scroll wheel to zoom. A fragment shader prints the ID directly on both faces of the shell. The old 24-seat limit per section and random unavailable seats have been removed. Existing ticket IDs map to the same physical chairs, now labelled by bay. A locally confirmed chair remains grey. Try another drops that seat from the preview list. Back to stand retains it, so picking a second seat enables Compare seats. The browser uses a vertical split in portrait. The prior version is in outputs/before-inventory.

## Player and sound pass

The player light enables real-time shadow sampling only when the renderer also updates that shadow map. The entry view previously tried to sample an uninitialised shadow texture. The near camera uses articulated meshes with MakeHuman head and limb geometry. The local conversion script raw/limbs.py uses the same CC0 base mesh and adult macro targets credited above. anatomy.ts supplies skin weights for the torso and limb transforms and blends elbows and knees. Generic players use the capture pipeline below. Options enables local synthetic sound for ambient air, traffic, steps, bounce and impact. The high-resolution clay strip and grass are procedural.

## Map credit

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). motera-map.json is an adapted database distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Source [OSM extract](https://api.openstreetmap.org/api/0.6/map?bbox=72.5916,23.0865,72.603,23.0971). Coordinates are local metres east and south of 23.09179° N, 72.59733° E. The extract contains 710 nearby building outlines, 172 road ways and four green or water features. The ring road, traffic, landscaping, façade design and missing heights are illustrative. The generated backdrop begins beyond 580 m. The map is embedded for offline use. Keep the map credit and provide the adapted dataset with any redistribution.


## Continuous practice over

The simulation runs for 90 seconds per over at normal speed. Six 15-second sequences link delivery, batting, pickup, throw and the bowler’s return. A slow-motion interval near bat contact extends the elapsed viewing time at pitch level. Replay and Next delivery are explicit jumps. The camera now frames play more tightly in the suite and on the grass. The transparent suite rail has depth writes disabled so that players drawn after the cached stadium remain visible.

The MakeHuman face mesh retains its UV coordinates. Aksel diffuse, normal and specular face textures by Mindfront come from the [CC0 Skins 02 pack](https://static.makehumancommunity.org/assets/assetpacks/skins02.html). Only the face island is packed in the offline build. The players are generic, textured and articulated, with a mix of captured and authored motion and approximate fielding contacts.

The entrance has 18 tricolours and the perimeter has 43. Their poles stay fixed while the cloth deforms. Map attribution is in Options per the [OSMF simulation guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines#Computer_games_and_simulations). The previous export is in outputs/pre-over. The browser checks cover first load, flag frames, the view through glass, contact, next delivery, booking, portrait and reverse movement. The trajectory tests sample all six deliveries every millisecond.

## Capture and match pass

The #bowler and #match links start the same experience beside the delivery stride and the striker. Options includes golden hour, sound, slow motion and freeze frames. The over repeats from 112/2 and adds 2, 1, 2, 0, 1, 0. Batters change ends after odd runs. The score, fielding and umpire reactions are staged. The 44 additional plaza and boundary figures are low-detail instances. Stand seating remains empty.

- Optical motion comes from the [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/), created with funding from NSF EIA-0196217. Bruce Hahne's [BVH conversions](https://github.com/una-dinosauria/cmu-mocap) of 09_01 and 07_01 were sampled at 120 Hz, trimmed, rescaled, blended across loop seams and retargeted. The run-up, runs between wickets, covering fielders and walks use these tracks.
- Acabashi's [High Beach CC v Woodford Wells CC](https://commons.wikimedia.org/wiki/File:High_Beach_CC_v_Woodford_Wells_CC_at_High_Beach,_Essex,_England_off_drive_square_drive_and_cut_shots_1.webm) provided the club match source. The derived bowling, drive and cut tracks in motion.json and the edited recordings field.mp3 and willow.mp3 are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), without warranty. Attribution and links are also in Options. Audio edits include trimming, filtering, fades, level changes and encoding. No frames or identities are used as player likenesses.
- Local preparation in raw/capture used gait.mjs, extract.mjs and pack.py. MediaPipe Pose Landmarker tracked 70/72 delivery frames and 72/72 frames per stroke at 30 Hz. Smoothing and weighted interpolation fill short gaps. Depth is inferred from a single view. Release, grip, blade path, foot plants, throws and catches include manual constraints. The six shot variations share two tracked strokes. This is hybrid animation, with no dedicated full-body cricket suit session.
- The featured faces use the [Infinite scan by Lee Perry-Smith / Infinite-Realities](https://github.com/keijiro/InfiniteScan), via [Three.js](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Cropped, scaled, reshaped, retextured and recoloured for the rig. The eyes and expressions are limited. Clothing follows the body and limb rig with procedural folds. This is real-time CG.
- [Ohhh ahhh by starlite](https://commons.wikimedia.org/wiki/File:Ohhh_ahhh.ogg) is a public-domain crowd reaction. Club ground recordings play with a synthetic stereo impulse response and panning. Commentary requires a local English speech synthesis voice. The sound has not been measured at Motera.
- Seat distance is to the pitch centre. Pitch width is the apparent angle between wickets. Shade is estimated from a ray to the roof plane at the selected sun elevation. Neither obstructions nor actual match-date sun positions are surveyed. The sky reflection and moving cloud shadows are illustrative.

For distribution keep the credits and adapted data together. Previous export retained in outputs/before-capture.

## User reference pack

The supplied cricket_reference_pack.zip is unpacked locally in raw/pack/cricket_reference_pack. Seven Team_India_Jersey photographs informed the striped blue fabric, printed marks, collar, sleeve trim, side panels and trousers. The plain rear panel retains squad numbers to identify runners. Eight Equipment photographs informed the bat profile, helmet, gloves, white pads, footwear and stitched ball. Geometry and canvas artwork approximate the product shots. No original photos are bundled. The previous build is in outputs/pre-kit.

The DOCX and PDF describe eight YouTube windows. Chrome spot checks at the listed intervals were visual references only. The two bowling angles show different deliveries, and the foreground batter occludes the front view at 0:39. The side-on drive shows clear body separation. The wide fielding and walking views give limited joint detail. That initial review used visual references only. The later markerless pass is documented below. For tracking, prefer full-resolution original clips with a clear view from shoes to bat tip, two synchronized angles where available and permission to adapt the footage.

## Three additional motion references

The local browser prototype uses selected joint motion estimated from three excerpts linked in the supplied reference pack. The private source files are in raw/sources. No source sound, images, face tracking or video files from these clips are embedded in the export. The athletes remain generic. Redistribution rights for the new source material have not been established.

- [Sportswith.GcMynk, run-up](https://www.youtube.com/watch?v=F8FHdOdZYAI&t=2s), 0:02–0:15. Side view for the approach and gather. The last second beyond the suggested endpoint was inspected for release. Fade out before the ambiguous wrist crossing and use the original release constraints.
- [Creative Cub Productions, front-foot off drive](https://www.youtube.com/watch?v=Xy1ntclhkZM&t=10s), 0:10–0:18. Retime the backswing, weight transfer and hand path for the drive family. The game maintains the bat contact and ball path.
- [Tom Flowers Cricket Coaching, wicketkeeping session](https://www.youtube.com/watch?v=jJLhxzfGo8U&t=107s), 1:47–1:54. Front view for the keeper's crouch, reach and glove movement. The keeper responds behind the batter without changing the path of a struck ball.

Preprocessing in raw/capture/references.mjs and joints.py sampled 390, 240 and 210 frames respectively at 30 Hz. Pose detection returned a skeleton on all sampled frames, which does not guarantee correct joints. Visibility weighting, temporal smoothing and alternate-frame sampling yield the ten-joint tracks in reference-motion.json. This is single-camera motion estimation with depth inferred and limb contacts constrained. The previous optical gait and club cricket captures still contribute.

The scan uses a top-origin UV layout. Skin and normal textures must have the same orientation. Inspect the lips, brows, shoulder seam, cuffs and knee bends from the side as well as head-on. The revised model uses mapped eyes with blinks, softer beard boundaries and matching bind and pose axes for limb rotation. Pre-change build in outputs/pre-body.

## Fitted player models

The 13 cricketers share five adapted [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Avatars/Adults) adult heads. Male_Adult_09, 10, 15, 17 and 20 supply the facial mesh, skin colour, normals, eyelid weights and jaw weights in squad.ts. © 2020 Microsoft. Rocketbox-LICENSE.txt contains the MIT notice, also embedded under Options. Source revision 0943055db6ec570bcef9f2c8b41c9e5467c808f9. The original FBX outfits and animation clips are unused. The umpire heads retain the earlier scan treatment.

The [MakeHuman CC0](https://static.makehumancommunity.org/about/license.html) male body uses the HM08 base with a blend of young adult shape targets and 64% of the [maximum muscle, average weight target](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/universal-male-young-maxmuscle-averageweight.target). The sleeves, gloves, pads and jersey are fitted cricket gear. The arms and trouser mesh use the existing skinning rig. Sampled torso cross-sections shape the shirt and two shoulder morphs follow wrist height. The same optical and markerless joint tracks drive play. Blinks and jaw movements are procedural. These are real-time avatars, with shared features and no facial performance capture.

For local regeneration, raw/model/bake.py imports the five facial FBXs in Blender and packs head vertices, normals, UVs and facial weights. Run raw/model/body.py from raw/ for athletic.json. The original assets stay in the ignored raw folder. Inspect crown overlap, the jaw-to-neck transition, sleeve gaps and the shirt at full extension. Portrait previews use the same scene with close inspection cameras. The previous offline version is in outputs/pre-model.

## Skin, expression and garment pass

- Source models and licence remain Microsoft Rocketbox as credited above. raw/model/express.py exports eleven more per-vertex facial channels. The original colour and tangent-space maps were repacked at 1536 pixels square and the original specular maps at 768. The browser uses the specular images to vary skin roughness, with a separate eye response, a soft cap shadow and a warm diffuse wrap approximation. This approximates light scatter without a volumetric skin simulation.
- The two batters, bowler and keeper have four times the original face triangles. Edge points use the original tangent planes and interpolated UVs and expression weights. This smooths the silhouette without adding scanned anatomy. Other players retain the base topology. The five heads still repeat.
- Eight facial shapes animate lids, jaw, brows, cheeks, lips and gaze using the practice clock and ball position. There is no facial motion capture. Mouth opening and eye movement are intentionally limited. Forearm orientation now preserves the upper arm's bind rotation, the gather clears the torso, and the grip moves forward during the follow-through.
- The four featured shirts have a damped spring simulation between shoulder and hem with breathing, inertia and local wrinkles. It resets on a seek. Other shirts use shoulder morphs. This does not simulate individual fibres or collisions across the full uniform.
- Check with raw/portraits.mjs and raw/check-angle.mjs on the development server. The second samples eight azimuths for each of two players, alternating sunny and golden light. Check the bat path after contact and the bowling arm from the rear. The inspection images use close camera positions separate from the scroll route. Saved earlier version in outputs/pre-expression.

## Broadcast close-up and facial tracking

This revision supersedes the eight-shape procedural face and close-up wrap lighting described above. Use #broadcast or Options → Bowler close-up. Scroll away to return to the main path. The lens follows the run-up, widens for recovery and softens the stadium background. Other moving players remain in focus.

- Facial movement adapted from [“Tears of Steel” – (CC) Blender Foundation | mango.blender.org](https://mango.blender.org/about/) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The [720p source](https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov) was sampled at 24 fps from 324.1 s (96 frames) and 553.2 s (82 frames) using MediaPipe Face Landmarker. Only ten expression scores per frame are included in performance.json, in thousandths. No source imagery, identity mesh, film scene or soundtrack is included.
- Eyelids and brows move independently. Cheek tension, lip compression, puckering and jaw movement share the practice clock with ball tracking. The action clip peaks at frame 62, aligned to release or impact. Idle tracks crossfade for half a second. These performances come from actors, with cricket timing supplied by the rig.
- On supported close views, diffusion.ts renders skin diffuse light into RGBA16F with linear depth. Two depth-aware 13-tap passes spread red, green and blue by 2.4, 1.3 and 0.9 mm respectively. The second pass applies the difference to the diffuse component before the cornea reflection. This screen-space approximation omits hidden surfaces and true volume transport. Distant views and devices without float colour attachments use the previous wrapped response.
- Run node raw/testskin.mjs with the development server and current offline export to compare a frozen delivery with and without the diffusion contribution and save desktop and mobile previews. Previous project sources are in outputs/pre-diffusion.

## Angled approach, field tracking and close-up revision

The default opening now glides through 35.5 degrees from a low oblique angle to a raised view of the pitch and aligns with the entrance. The old 360-degree opening remains at #orbit. Both use the same 520 scroll units and connect to the original reversible path. #broadcast and #match retain their close views.

- The [Infinite scan by Lee Perry-Smith / Infinite-Realities](https://github.com/keijiro/InfiniteScan/tree/master/Assets/InfiniteScan) is used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The previous 1024 map remains for the officials. The players use a native 2048 square face crop from the 4096 lambertian texture. Nearest surface interpolation transfers scan coordinates and partial depth to the five existing Rocketbox rigs, with reduced weight around the eyes and lips. The shader extracts detail across mip levels. Tapered strand geometry responds to jaw motion. Iris pigmentation follows the existing gaze morphs. The source scan is shared, so the five original identities still repeat.
- training.json is an adaptation of [PCAPH vs CERN CC – 20140911 – Bowling training 1](https://commons.wikimedia.org/wiki/File:PCAPH_vs_CERN_CC_-_20140911_-_Bowling_training_1.webm) by Clément Bucco-Lechat, supported by Wikimedia CH. The adapted scores are [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Face Landmarker tracked the foreground observer in two windows starting at 0.55 and 2.7 seconds, sampled at 24 fps. 27 and 29 usable frames respectively. Same channel order and units as performance.json. Only the preparation and reaction use these cricket samples. The release and contact still blend the previous performance with authored rig controls.
- Red leather is the default. Options cycles through pink and white. Tracking draws a thin, tapered 61 ms trajectory. The ball retains a 72 mm diameter with tracking on or off. No trajectory or collision data changes. Test with node tests/ball-check.mjs after export.
- Previous build and geometry preserved in outputs/pre-cricket. Development captures in outputs/motera-preview.

## Follow ball

Open #follow or select Follow ball under Options during the tour to start the over with a ball camera. This keeps the scrolling tour manual. Scrolling away blends the lens back onto the rail. Leave ball camera returns to the batter. The follow view eases to 42% speed during delivery, reaches 8.5% around contact and recovers to normal speed on the outfield. Ball tracking controls only the ribbon.

The first cover drive now scores four. The simulation uses a 72 m rope and a 2.84 s journey from bat to boundary. The ball skips, rolls, clears the low rope and is retrieved behind it. The scoreboard, speech and field audio use the crossing time. The other five shots stay in play, taking the practice score from 112/2 to 120/2 in total. Freeze at boundary returns to the opening shot's crossing.

The player revisions include procedural finger curl and a forearm-based ball grip, contoured shirts, higher-resolution kit panels, curved cap peaks, local face shading and moisture highlights. The same five heads and captured performance sources remain. Hand contact, fielding and garment deformation are approximations. Earlier sources and export are saved in outputs/pre-follow.

Run npm run test -- motera for frame-by-frame projection, timing and position checks. After exporting, run node tests/follow-check.mjs to test the offline camera, score, portrait layout and return to the map in Chrome.

## Individual player surfaces

This version supersedes the earlier five-head renderer. All 13 practice players have independent scan sources. The two officials keep their original models. The players are fictional. Each source provides a depth field aligned by facial landmarks to a shared expression cage derived from Microsoft Rocketbox (MIT). Registration preserves the rig around the eyelids, mouth opening and scalp. The five earlier heads and their image maps are no longer imported by the player renderer. The captured performances, gaze controls, refined surfaces and depth-aware diffusion remain active.

Player surfaces adapted from [Digital Reality Lab · HSRD-100](https://huggingface.co/datasets/digitalrealitylab/HSRD-100), [bellus3d · Bellus3D 3/4 Head Scan Example](https://sketchfab.com/models/6d78a7ffafed472683388fc4cb43d848), [ARmediaLab · Regis head scan 3d](https://sketchfab.com/models/6d8050f46e004c52921b74b74f4781e2), [kand8998 · Bearded Man](https://sketchfab.com/models/60947a1819a1407685cb4332e894e585), [warrenblyth · head scan - First Attempt](https://sketchfab.com/models/0e8e8d0545894a68a7cb97431e011c7d), [thunk3d.scanner · Man](https://sketchfab.com/models/3a239eaf9938430083789095e761885d), [tojek_vfx · Photogrammetry Headscan - Jon Tojek - 2022](https://sketchfab.com/models/90fead28cf694f85800a351ed26f4b03), [GenesisGenome · facescan](https://sketchfab.com/models/y4IQ7IE3a9GMFxET4OAtf44r8QY), [thunk3d.scanner · Human](https://sketchfab.com/models/ba56b4630f77467f9df8beec32772860) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The faces were registered, retopologised, recoloured and blended with the animation rig.

| Jersey | Geometry source | Surface colour |
|---|---|---|
| 93 | HSR0040-Body-004 LOD0 | HSR0040 + tojek_vfx |
| 18 | Regis head scan 3d | Own scan |
| 45 | Bellus3D 3/4 Head Scan Example | Own scan |
| 1 | Photogrammetry Headscan - Jon Tojek - 2022 | Own scan |
| 7 | HSR0042-Body-002 LOD0 | Own scan |
| 22 | facescan | HSR0040 + HSR0081 |
| 33 | HSR0081-Body-004 LOD0 | Own scan |
| 63 | Man | HSR0023 + HSR0040 |
| 8 | Bearded Man | tojek_vfx + HSR0023 |
| 12 | Human | HSR0081 + tojek_vfx |
| 11 | HSR0023-Body-017 LOD0 | Own scan |
| 35 | head scan - First Attempt | bellus3d + HSR0040 |
| 16 | HSR0161-Body-002 LOD0 | HSR0161 + HSR0023 |

The eight Sketchfab sources were accessed through the Objaverse GLB collection. HSRD-100 sources are 1M-triangle full body captures. Only the head area is used. Source resolution and completeness vary. Five heads needed replacement albedo because the sources lack usable colour in some regions. All 13 use graded skin, temple blending, animated irises, shared microdetail and procedural hair. Each local diffuse map is 768 px square. This is a compact real-time approximation. The 13 heads use the same animation weights and no player-specific facial performance was recorded.

Source conversions are under raw/roster. read.py extracts geometry, render.py with r.c projects depth, mark.mjs estimates landmarks, and bake.py packs fitted positions and maps. The offline app requires only roster.json, face-rig.json, the baked textures and the existing renderer assets. Use node raw/team.mjs and node raw/sheet.mjs to review all thirteen. Tests verify distinct geometry, scan keys and texture bytes. Outputs/pre-roster preserves the previous project snapshot.

## Pitch stability and ball size

The clay strip and outfield share a single surface and depth value. Mipmapped grain replaces per-pixel grass noise. Individual 3D blades taper away between 3 and 12 metres. Field shading stays static for a given time of day so cached field redraws no longer shift cloud patterns. The ball uses the original 36 mm radius everywhere with no emissive boost. Distant views can lose the ball at subpixel sizes. Use the existing Zoom or Follow ball view for detail. Previous version in outputs/pre-pitch-fix.

Check node raw/pitch.mjs after on the development server. Compare the centre strip at 90 metres from square with a 5 mm camera movement, plus the low end-on and pitch-level views. Run tests/ball-check.mjs and tests/follow-check.mjs after exporting.

## Follow the ball from a seat

Select a physical chair and use Follow ball in the seat header. The lens eases from the current view to a telephoto view over 1.45 seconds, then follows the delivery, stroke and return without translating the camera. It follows the bowler between deliveries. It uses the existing broadcast slow motion, preserves playback time and respects pause and reduced motion. Stop following restores the prior view. Manual panning, zooming, comparison or leaving the seat also turns it off. The separate #follow entry point still uses the moving broadcast camera.

At this focal length a player or wicket may block the line of sight. No geometry is hidden, and neither the ball nor the player's position is altered. npm run test -- motera checks positions and projected ball framing for every section at desktop and phone aspect ratios. node tests/seat-lens-check.mjs exercises the exported version. The prior variant is in outputs/pre-seat-lens.

## Hospitality suite

At scroll position 1190 the visitor looks over the backs of four two-seat sofas. The design is interpretive. In sofa.ts the upholstery grid swells between edges and compresses along crossed seams. A seeded leather map, piping, arm pads, teal cushions, recessed feet and soft contact shadows share geometry across the aisle. test.mjs checks ground contact and camera clearance. After export, run `node tests/journey-check.mjs` from this folder and compare frames 1190 and 1220. The earlier single chairs remain in the local outputs/pre-sofa backup.

The repository holds browser runtime assets and derived animation data for the local prototype. Raw captures, source photographs, offline bake inputs and older geometry stay local. Review the source restrictions above before distribution.

## Public edition

The published approach and keeper poses are authored on top of the credited gait and club strokes. The three supplementary video tracks are excluded. Earlier local sessions with private inputs may replay the experiment via Vite mode private-replay. Removing a file from the current Git tree does not remove earlier revisions.

## App structure

[Source folders, build and browser tests](docs/README.md)
