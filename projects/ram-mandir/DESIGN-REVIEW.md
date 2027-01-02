# Ram Mandir walkthrough · realism checklist

**Pass 30** · 18 visual tasks verified, 12 camera timings tested and 15 visual items still open. See the latest notes at the end for limitations. Current timings supersede the earlier passes.

Work from the top down. An unchecked item is still open, including work under review. Record the evidence and remaining discrepancies after each pass. Keep the previous working version until the new one has been checked.

Use the supplied photographs for comparison only. All visible scene elements must remain 3D. No photographic cutouts, projected photos, generated images or invented structures. Ask for missing views before guessing. Separate permanent architecture from temporary festival decorations. Preserve golden hour, small controls, a complete closing orbit after darshan and smooth reversible motion.

## 1. Ram Lalla

Use 02_06 for the portrait, dress and hands. Use 02_13 for scale and the altar. Compare the same framing in the original photo, previous model and current model. Check full length, close-up and motion.

- [ ] R01 Eyes — refine lid depth, inner and outer corners, iris edges and soft moving reflections in carved stone.
- [ ] R02 Smile — soften the lip separation, lower lip and transitions into the cheeks. Preserve the slight asymmetry.
- [x] R03 Face — blend the forehead, jawline, chin and throat without a hard cut at the neck.
- [x] R04 Stone — vary polish across the face and body. Keep recessed areas dark and highlights responsive to the camera and lamps.
- [x] R05 Hair — replace repeated parallel ridges with tapered, interlocking carved curls.
- [ ] R06 Crown — match crest proportions, irregular setting sizes, raised gold work and the curved rim.
- [ ] R07 Jewellery — refine choker, earrings, layered necklaces, cuffs, fine links, prongs and gem reflections. Remove repeated bead patterns.
- [x] R08 Body — check shoulder width, waist, arm length and silhouette against the full figure.
- [ ] R09 Hands — shape tapered fingers, joints, nails, palm folds, thumb placement, bow grip and contact with the arrow.
- [x] R10 Dhoti — improve silk weight, embroidery, fold direction and waist gathers.
- [x] R11 Garlands — vary the flower size, orientation, density, sag and placement around the figure.

## 2. Architecture and carving

- [ ] A01 Compare the silhouette, height ratios, shikhara taper and stepped roof profiles from all eight directions.
- [ ] A02 Verify the rear, side galleries and enclosure. Reconcile the marked screenshot with 01_12 and 01_17. Verify each span and its location before adding or removing geometry.
- [x] A03 Improve sandstone colour, mineral variation, joints and relief depth in sun and shade.
- [ ] A04 Give pillars and bays individually sculpted figures and non-repeating details.
- [ ] A05 Correct the elephant, lion, Hanuman and Garuda anatomy, postures and ornaments.
- [ ] A06 Recreate the plinth narrative panels, mouldings and inscriptions visible in 01_03 and 01_04.
- [x] A07 Give the flag cloth weight and wind-driven folds.
- [ ] A08 Model the layered lotus ceilings, sculpted recesses and differing mandap layouts. Replace visible block-like placeholders.
- [x] A09 Add marble veins, varied polish, floor reflections and credible contact shadows.
- [x] A10 Deepen the embossed relief on the golden doors and check both sides during opening.

## 3. Materials, light and atmosphere

- [x] L01 Increase contrast on the sandstone and calm the saturated blue and orange sky. Preserve warm grazing sunlight, soft distance haze and detail in shadows.
- [x] L02 Separate stone, silk, flowers, gold and gems through material response. Check reflections at multiple angles.
- [x] L03 Bring directional light through pillars and improve occlusion within carvings. Keep the sanctum legible through the light transition.

## 4. Ceremony, people and city

- [ ] P01 Refine the pujari's anatomy, posture, elbow and wrist movement, hand contact with the tray and finger articulation.
- [x] P02 Fit authentic clothing with weighted folds, woven borders and motion. Check shoulder clipping through a full cycle.
- [x] P03 Slow the ritual to three circles in 36 seconds with a gentle start and stop. Check tray continuity on reverse and scrubbing.
- [x] P04 Improve flame motion, reflected light, moving shadows, subtle incense smoke and atmospheric illumination.
- [ ] P05 Match altar relief, vessels, flowers, offerings and placement. Add attendants only where the chosen occasion supports them.
- [ ] P06 Vary faces, ages, heights, builds, sarees, kurtas and regional clothing.
- [x] P07 Form natural queues, families and walking groups. Address empty patches while preserving circulation and sightlines.
- [x] P08 Add contextual gestures, namaste, bowing, turning and interaction without synchronized loops.
- [ ] P09 Replace generic buildings with reference-supported Ayodhya streets, roofs and distant landmarks. Verify the skyline from the full orbit.

## 5. Camera and experience

Implemented timing, verified by camera tests and sampled frames. Preserve pause, seek, reverse, reload and mobile framing. Avoid abrupt motion at joins and allow still moments.

| Implemented shot | Seconds |
| --- | ---: |
| C01 City and temple reveal | 10 |
| C03 Front approach | 12 |
| C04 Stairs and guardian sculptures | 15 |
| C05 Interior mandaps | 25 |
| C06 Ceiling and carving details | 15 |
| C07 Golden doors opening | 8 |
| C08 Full-length darshan | 15 |
| C09 Three portrait angles and pullback | 26 |
| C10 Five slow circles of aarti | 36 |
| C11 Quiet final darshan | 12 |
| C12 Rise from the courtyard | 15 |
| C02 Continuous 360° orbit from golden hour to dusk | 35 |

The 12 shots total 224 seconds. The southward turn takes 8 seconds and the portico and parikrama take another 17 seconds. Total playback is 249 seconds. The orbit occupies the final eight scroll intervals. Existing links to named stops are preserved.

## Remaining evidence

[Copy the Gemini request](GEMINI-REFERENCE-PROMPT.txt) to collect missing views. Keep placement, inscriptions and unseen sculpture details unverified until these arrive.

## Review history

Initial subjective scores out of 10 were silhouette 7, architectural accuracy 6, stone and carvings 5, facial likeness 7, body and hands 5, crown and jewellery 6, pujari and aarti 5, crowd 4, city 4, lighting 6, camera 7 and overall realism 5.5. These are visual impressions, not measured accuracy.

Run npm run check -- ram-mandir from the repository root and inspect the affected views before closing an item.

### Pass 19 · portrait

- [x] Correct how final eyelid and lip relief affects the fitted normals. Added a regression test in tests/stone.mjs for both regions and the change of detail level.
- [x] Replace the parallel forehead ridges with fluted, tapered curls. Check both close-up and full-length views. Side and lower curls still need work under R05.
- [x] Narrow the upper neck, soften the dark jaw boundary and widen the pearl choker. The seam is less pronounced. Continue checking R03 and R07 at oblique angles.
- R01–R04 remain open. The iris, lip contour and reflected light changed subtly. The comparison does not establish a closer match overall. Mean absolute grayscale differences on the fixed 02_06 crops, in levels out of 255, were 1.79 → 1.76 on the left, 1.63 → 1.64 on the right and 1.89 → 1.94 on the lips. These numbers describe a single framing and cannot establish 3D likeness.
- Checked desktop 1920 × 1200 and phone 390 × 844. The project checks and build passed with a bundle size warning. The earlier MP4 predates this pass.
- [Photo and both model versions](../../outputs/ram-mandir/portrait-pass19.jpg) · [Phone portrait](../../outputs/ram-mandir/portrait-phone.jpg)
- Next, check eyelid and mouth contours through a moving close-up before changing the portrait again. Continue down the sculpture list with crown settings and jewellery.

### Pass 20 · reference audit and implementation

- R01–R05 in review. Captured the incoming and outgoing camera at 10.8 and 11.23. Adjusted the lid and mouth recesses, basalt polish and temple curls. Retained the previous jaw shape for this comparison.
- R06–R11 in review. Reworked the crown settings, earring prongs, arm and waist contours, finger joints, silk folds and individual garland paths. Pending photo and hand comparisons.
- Portrait review against 02_06. The new eyelid and mouth treatment slightly increased the crop errors. Restored the pass 19 facial fit. Keep R01–R03 open for other angles. The hands, choker, waist, drapes and flower contours are closer in some areas but the bow grip and gold density remain visibly different.
- A01–A10 and L01–L03 in review. Used 06 for guardians, 13 for the ceiling, 22 and 23 for the doors and 01_03–04 for the plinth. Retained the existing enclosure pending verification of the spans. No text was guessed for the plinth.
- Inspected the door at 9, 9.2, 9.45 and 9.65. Reworked the backing and borders after the first render. Replaced the plain ceiling spokes with overlapping petals, then added beaded rings after comparing with 13. The relief motifs remain approximations.
- P01–P08 in review. Adjusted wrist spacing, shoulder folds and eight offering circles. Added vessels, incense, varied groups, more people along the perimeter and individual head turns. Extra officiants are deferred because the group ceremony photographs show different occasions.
- P09 lowered the skyline nearest the enclosure and varied the shop fronts. This remains an illustrative city. Directional views are needed for a faithful reconstruction.
- C01–C12 timing implemented. The 212 seconds of planned shots are joined by an additional 8 seconds to turn out of the sanctum and 17 seconds through the portico and parikrama, for a 237-second journey. Testing the eight aarti circles and the following 12 seconds of darshan.
- Checked 31 camera positions including the whole orbit, both door leaves in motion, the entrance to the sanctum, lamp and exit. Added a ringed flagstaff, cap and bells after comparing with 01_13. The supplied exterior views cover the approach and several angles of the sides, but leave the rear ambiguous.

### Pass 20 · verification

A checkmark records the specific change tested, without certifying historical or photographic identity.

| Items | Result and remaining work |
| --- | --- |
| R01–R04 | [Portrait comparison](../../outputs/ram-mandir/darshan-study.jpg). The final facial surface matches the previous fit. Do not treat it as a new likeness. Moving views retain the silhouette. The throat, eye corners and lamp response still need a three-quarter reference. |
| R05–R08 | Replaced the side spirals with tapered curls and compared shoulders, waist and arm proportions with 02_06. Slimmed the waist and upper arms. The crest is still rounder than the photographed crest. The larger stones, rim and necklace spacing need another pass. |
| R09–R11 | [Hand comparison](../../outputs/ram-mandir/hands-study.png). Adjusted phalanges, fingertip taper, nails and polish. Bow fingers remain too straight in profile. Silk now has woven borders, deeper folds and a sheen response. Verify the central waist embroidery. Varied the two flower paths, flower sizes and gathers. |
| A01–A02 | [Eight orbit views](../../outputs/ram-mandir/temple-orbit.jpg) and [exterior evidence](../../outputs/ram-mandir/exterior-study.jpg). Changed the taper. The springing points of the galleries and exact rear dimensions are unverified. 01_12 shows an arcade in projection. It does not settle the alignment of both disputed spans. |
| A03–A06 | [Architecture comparison](../../outputs/ram-mandir/architecture-study.jpg). Adjusted sandstone, joints, guardian profiles and plinth rails. Rotated pillar faces and varied crowns and postures. Figures still repeat, the narrative scenes and inscriptions are missing and profiles require more coverage. |
| A07–A10 | Verified flag vertex motion with reduced motion off. Added layered lotus geometry, marble veins, darker contacts, deeper relief and paired elephants. The lotus medallion and rear door panels are approximations. Verify hidden faces, room-specific carvings and the complete vine scroll. |
| L01–L03 | Compared the softened sky at multiple azimuths. Material contrast and lighting still need matching to a consistent time of day. The reference board combines several occasions. |
| P01–P05 | [Lamp poses](../../outputs/ram-mandir/aarti-study.jpg). Checked arm motion and shoulder drape. Eight 3.75-second circles, 30 seconds total, then the tray lowers. The tray world matrix retraced exactly at 81 sampled positions in reverse. The fingers, sleeve contact, local shadows, smoke density and offering arrangement need stronger reference coverage. |
| P06–P09 | Counted 2,355 visitors in the scene, up by 554. Added family height variation, varied faces and turns, preserved folded hands and independent bowing. The base figures still repeat. Roof heights and shutter details changed, but skyline placement remains illustrative. |
| C01–C12 | Checked 31 route positions, [phone views](../../outputs/ram-mandir/mobile.jpg), the complete time map at 120 samples per second and framing through all 42 seconds of aarti and quiet darshan. Short browser samples at 1080 × 680 reached 60 animation callbacks per second in the orbit, ceiling, portrait and aarti views. This is not a guarantee on other devices. |

The earlier silent darshan and aarti export ran for 77 seconds. Verified 1440 × 900 playback at six timestamps, including the final quiet view. No photographs are embedded in the scene or film. The comparison sheets alone include the supplied photographs.

**Pass 20 status** — 10 visual tasks verified, 12 camera timings implemented and tested, 23 visual tasks open. The next priority is to register a second view of the face against 02_06, followed by the crown and grip. Use the new architecture evidence to resolve A01, A02, A05, A06, A10 and P09 before claiming exact placement.

### Pass 21 · revised direction

- Reopened L01 and P03 after feedback. Colour emphasis belongs on the temple. Reduce the sunset saturation and cloud contrast independently of the masonry.
- Test three 3.5-second portrait views and five slow lamp circles in 36 seconds. Preserve the 12-second quiet ending and reversible playback.
- C09 first angle check exposed a door edge and cropped crown. Reduced the sweep, widened the lens and checked the return path. The timing tests now check all three 3.5-second holds and ensure the lamp moves forward without a speed spike.
- R01–R04 and R09 under review. The previous oblique view showed a sharp dark patch beside the left eye. Separated the overhead return from the travelling reflection, rounded the iris and lower lid, softened the dimple and sculpted the finger pads and knuckle cuts around the bow.
- R06, R07 and R10. Compared the central crown motif with a 02_06 crop. Added a pear-shaped emerald, flanking stones, wire leaves around the cuffs and gold thread conforming to the dhoti folds. R03 required another pass across the cheek edge where the supplied photograph is occluded by an ornament.
- A04–A10 and L02–L03. Added gesture variants to the carved figures, stepped plinth surrounds, sculpture ornaments, ceiling centre petals and scrolls on the elephant doors. No unverified inscriptions, new rear spans or skyline landmarks were added.
- P01–P06. Added a brass foot to the tray, a moving contact shadow on the robe and hands, a gentler fabric shift, adjusted incense and altar dishes, and varied visitor build and posture. P09 remains dependent on directional evidence.
- R01–R03 angle check. Confined the cheek transition to the outer band after the wider blend softened the left lid. Front crops are closely matched in luminance, but the angled eye contour and smile remain approximations. The supplied angle photographs and camera poses are not identical.

### Pass 21 · visual verification

- [Temple colour comparison](../../outputs/ram-mandir/colour-study.jpg). L01 checked again from the orbit, front and stair landing. The sky is less saturated, while the sandstone, mouldings and shikhara have stronger rose and amber tones. This is an artistic golden-hour grade, not a measured daylight colour match.
- [Three angles](../../outputs/ram-mandir/angle-study.jpg) and [aligned facial crops](../../outputs/ram-mandir/darshan-study.jpg). R01–R03 remain open. The oblique cheek boundary softened. Against 02_06, front-view mean absolute grayscale errors changed from 1.76 to 1.79 for the left eye, 1.64 to 1.65 for the right eye and 1.94 to 1.97 for the lips. Retained the side-view improvement. The front-facing likeness is not demonstrably closer. The photo angles are approximate.
- R04 and L02 checked across three views. Separate broad and moving highlights on the black stone now keep the face readable off axis. Gold, gemstones, woven silk and flowers retain independent materials. R10 checked at full length with the folded centre and raised twin borders. R06 and R07 remain open for the crest setting heights and finer necklace detail.
- [Hands](../../outputs/ram-mandir/hands-study.png). R09 remains open. The fingers now curl around the bow with narrower distal joints, a higher-resolution surface and carved creases. The tip and wrist contact still differ from the reference. Check a side profile before changing reach again.
- [Architecture](../../outputs/ram-mandir/architecture-study.jpg) and [orbit](../../outputs/ram-mandir/temple-orbit.jpg). A01, A02, A06 and P09 await verifiable views. The roof, rear, plaque text and city cannot be confirmed. A04, A05, A08 and A10 have more shaped details but still need individual motif and placement comparisons. L03 needs closer matching of the light in the halls.
- [Pujari through the first circle](../../outputs/ram-mandir/pujari-cycle.jpg). P02 and P04 checked at one-second intervals. Shawl, cuff, tray shadow and smoke stay attached during the cycle. The local shadow approximates occlusion under the brass tray. P01, P05 and P06 remain open for finger articulation, altar placement and the repeated visitor rigs.
- The 89-second sanctuary sequence starts with full-length darshan. Three 3.5-second portrait holds start at 15, 21.5 and 29.5 seconds. The aarti begins at 41 seconds, runs for 36 seconds and ends with 12 seconds of quiet darshan. The five circles average 7.2 seconds each, compared with 3.75 previously. No footage or reference image is used inside the walkthrough.

- Verified the [silent darshan and aarti preview](../../outputs/ram-mandir/darshan-aarti.mp4) at 1440 × 900, 89 seconds. Decoded and reviewed frames at 2, 16, 23, 31, 46, 61, 82 and 88 seconds. The production build passed. Seeking back to the same aarti time reproduced the lamp position.

## Pass 22 · side-by-side checks

- R01. Adjusted iris curvature, lower lid height and outer bevel independently on each side. In the aligned 02_06 crops, mean absolute grayscale differences fell from 1.79 to 1.77 on the left of the frame and 1.65 to 1.56 on the right (0–255). Small frontal improvements only. Check catchlights from either side before closing.
- R02. Rejected the first two lip variants. Widening the central crease made the deviation from the reference worse.
- R02. Kept the narrower lift at the mouth corners with a slightly fuller lip and fading edge. The measured difference fell from 1.97 to 1.93. [Face and expression comparison](../../outputs/ram-mandir/darshan-pass22.jpg). This measures the brightness of one aligned crop, not the accuracy of a three-dimensional likeness.
- R09 and R07. [Finger and wrist comparison](../../outputs/ram-mandir/hands-pass22.png). Reshaped the four raised fingers, thumb, nail angles and gripping pads, narrowed the wrist and raised the stone-set cuff. The outer fingertips and palm lines are still less distinct in the model, and the cuff sits too straight across the wrist.
- A04, A05 and L03. Added diadem, necklace and fabric relief to the pillar figures, increased shadow in carved recesses and replaced the elephant and lion leg primitives with tapered bent profiles. The repeating figure families, guardian postures and aisle lighting still require review.
- A08. The first ceiling comparison showed a flat annulus. Added intersecting carved ribs, a recessed ground, concentric mouldings and a projecting bracket course with differing counts in the three bays.
- A10. Rebuilt the two inward curls, elephant ear folds, flanks and hanging strands in the central door relief from photo 23. Both leaves remained clear in the opening sequence. Still checking the reverse and the final approach.
- R03. The neck now follows a spline instead of seven straight sections. Matched the shaded stone at the sides of the throat to the falloff on the jaw. Checked the forehead, chin and throat at all [three portrait angles](../../outputs/ram-mandir/angles-pass22.jpg) and during the crossing at 11.415. No visible hard seam. The outer eyelid still needs attention from the left.
- R06 and R07. Added the three central ruby settings in the leaf crest, scalloped the surrounding stone rows and brought the pearl tassels closer to the curls. Curved the upper cuff further around the palm. The crest and earrings are still more regular than in the close-up.
- P01. Found up to 9.1 mm of hand penetration into the tray. Changed the fingers to follow the underside and incline with the rim. Both palms now stay within 0.84 mm of the flat contact area over 73 sampled poses. Added a regression test for contact and intersection. The wrists still look stiff from the inspection angle.
- P05 and P06. Added brass mouldings to the vessels and separate cheek and jaw proportions to the four base visitor rigs. The altar arrangement in 02_13 is occasion-specific. No extra attendants inferred. The count remains 2,355.
- A01. [Eight model views](../../outputs/ram-mandir/orbit-pass22.jpg) and [exterior photographs](../../outputs/ram-mandir/exterior-pass22.jpg). Raised and backed up the approach to expose the shikhara behind the nearer roofs. Removed a 3.2 m vertical jump and a 0.029 radian pitch jump at the orbit join. Added a camera continuity test at four aspect ratios.
- A02, A06 and P09. Reviewed 01_04, 01_12 and 01_17. The rear gallery connections, narrative panels, lettering and street alignments cannot be verified. No guessed inscriptions or new skyline landmarks. The existing city is illustrative.

### Final review

- R03, A10 and L03 passed their visual checks. [Door opening and reverse inspection](../../outputs/ram-mandir/door-pass22.jpg) shows the relief on each leaf and the framing through the opening. The reverse is a model inspection only. Its exact ornamentation is unverified.
- [Halls and altar](../../outputs/ram-mandir/architecture-pass22.jpg). Light now comes from the side of the aisle. An approximation of the sun through the west pillar spacing softens over distance. Checked highlights, recesses and visibility from Singh Dwar through the sanctum. [Front, ceiling and door comparison](../../outputs/ram-mandir/approach-pass22.jpg). The roof stack remains too broad relative to the shikhara. The ceiling needs finer interlaced detailing and better differentiation among bays.
- R01, R02 and R09 stay open. The three frontal error measurements above use the final lighting. The changes are small. Eye corners, lower lip and thumb contact remain most apparent in close views. The previous MP4 predates these changes. The live walkthrough and the stills linked in this pass show the revised model.
- All project checks and the production build passed. Checked the desktop and 390 × 844 approach, portrait holds and aarti. The orbit join was tested at four aspect ratios. The aarti timing and portrait durations are unchanged. No photo maps or image planes were added.

## Pass 23 · scene continuity and portrait review

- Removed camera-height swaps on the crowd and distance cutoffs on the column panels, brackets, flowers and wall relief. The first draw now prepares mesh buffers in advance. The scene keeps fixed geometry for each bay. The renderer can still skip objects outside the view and rooms hidden from the altar.
- Changed the opening to a ten-second golden-hour approach. The 35-second circuit starts at chapter 17 after the courtyard and returns to the same overlook at dusk. Total duration stays at 249 seconds. Outdoor lamps and masonry lighting fade up through the circuit.
- P01. Removed the speed oscillation and replaced straight interpolation between the arm poses with a continuous cubic curve. The five circles still take 36 seconds, followed by 12 seconds of quiet darshan.

### Pass 23 evidence

[Front portrait](../../outputs/ram-mandir/darshan-pass23.jpg) · [All three angles](../../outputs/ram-mandir/angles-pass23.jpg) · [Fingers and cuffs](../../outputs/ram-mandir/hands-pass23.png) · [Interior](../../outputs/ram-mandir/sanctuary-pass23.jpg) · [Exterior](../../outputs/ram-mandir/architecture-pass23.jpg) · [Opening and finale](../../outputs/ram-mandir/evening-pass23.jpg)

The first three boards place a supplied photograph at left, the previous model in the middle and the revised geometry at right. Interior and exterior boards compare photos with the current model. Camera angles, lighting and ceremonial dressing differ. The final board contains only rendered views.

| Open item | Comparison and next check |
| --- | --- |
| R01 Eyes | Compared 02_06 at the frontal hold and 02_01 and 02_03 at the side holds. Changed the left lid bevel and iris curvature. Reverted a right-eye edit that increased error. Mean absolute grayscale differences on the aligned crops changed from 1.77 to 1.76 and from 1.56 to 1.56 on a 0–255 scale. Check the outer canthus and moving catchlight next. |
| R02 Smile | Lifted the mouth corners slightly and rolled the lip into the cheek. The crop changed from 1.93 to 1.89. The lip seam still looks more uniform than 02_06. These numbers describe single-view brightness, not 3D likeness. |
| R06 Crown | The three main leaf outlines read separately. The spacing and scale of the small pierced settings still differ in 02_06. |
| R07 Jewellery | Curved the cuffs around both wrists, added two wire edges and finer stones, moved the tassels and varied the hand chain. The lower necklace links and choker still look too regular. |
| R09 Hands | Reshaped the finger fan and pads, narrowed the arrow and thumb contact and cut the small wheel directly into the palm. The outer fingers still merge in some views. |
| A01 Silhouette | Compared 01_01 with the entrance and checked the closing circuit. Roof and tower proportions still differ from the frontal photo. |
| A02 Galleries | Inspected both side elevations and the rear against 01_12 and 01_17. No new connecting structures inferred. Need clearer gallery junctions. |
| A04 Pillars | Each bay now uses one fixed mesh, including its borders and figure bands. The 04_06 carving families still need more distinct figures. |
| A05 Guardians | The elephant in 03_07 has a more pronounced head and ear profile. Other figures still need unobstructed profile views. |
| A06 Plinth | The plinth keeps the same relief from the opening to the final circuit. 01_04 cannot resolve all narrative scenes or lettering. |
| A08 Ceilings | The ceiling in 13 has finer scrolls and more distinct outer rings. The floral collars no longer change meshes at nine metres. |
| P01 Pujari | Rechecked hand contact at 73 poses and reverse seeking. The forearm and tray now share a continuous curve. The wrists remain stiff close up. |
| P05 Altar | Added six draped flower offerings using 02_13 for the folded shapes and colours. The arrangement and vessels remain approximate. |
| P06 Visitors | Fixed the camera-height mesh swap, retained the walking lanes and varied temples and chin depth. Four source rigs remain recognisable in larger groups. |
| P09 City | The skyline stays resident through the entire exterior circuit and lights fade in at dusk. Street and roof placement remain illustrative pending matching skyline views. |

### Verification and previews

- [Closing orbit](../../outputs/ram-mandir/orbit-pass23.mp4). Verified 35 seconds at 1280 × 800. Checked decoded frames at 1, 6, 12, 18, 24, 29 and 34 seconds. The continuous circuit starts at 3m 34s in the live tour. The camera returns to the same overlook.
- [Aarti](../../outputs/ram-mandir/aarti-pass23.mp4). Verified 39 seconds at 1280 × 800, including the first three seconds of quiet darshan. Checked eight decoded frames. Both silent previews are offline 30 fps renders of the 3D scene. Neither video is loaded by the walkthrough.
- [Phone framing](../../outputs/ram-mandir/mobile-pass23.jpg). Raised the opening view on narrow phones so it clears the foreground buildings. Checked at 390 × 844.
- Corrected a preload defect that culled whole lamp and masonry groups using the bounds of the first instance. Added a regression test for full batch bounds. Rechecked the temple, pillars, altar and lamps after fixing it.
- All automated checks and the production build passed. The build still warns about the size of the initial JavaScript bundle. Preparing the entire scene at startup trades a longer initial wait and more GPU memory for consistent meshes during the journey.
- Chrome at 1080 × 680, after the exports and build finished. Across 341 sampled positions no mesh changed geometry or material. The sampled renders retained 274 geometries and 46 shader programs. Reverse seeking reproduced the tray transform exactly. This is a check for late swaps, not proof of no visible shimmer. Short live samples were about 10–12 fps outside and 22 fps at aarti. Frame pacing remains open, especially with the entire exterior and 2,355 visitors present.

## Pass 24 · live rendering and Swarna Dwar

- P06 and A04 performance. Compacted the court visitors and added continuous vertex movement on distant relief. A first 1080 × 680 sample dropped from roughly 11.2 to 6.7 million exterior triangles. The entrance still needs a repeat timing check.
- Door review against 22 and 23. The original elephants have tubular legs, round bodies, separate ears and a junction through the trunk. Rework as one embossed surface per leaf.
- [Door comparison](../../outputs/ram-mandir/door-pass24.jpg). Replaced the separate elephant parts with two mirrored, continuous gold reliefs. Inspected the panels shut, opening and edge-on. The leaf proportions, upper motifs and density of the metalwork remain approximate.
- [Frontal comparison](../../outputs/ram-mandir/darshan-pass24.jpg) and [two oblique views](../../outputs/ram-mandir/angles-pass24.jpg). R01 and R02 received changes to the iris bevel, lid taper, smile corners and lip roll. In the aligned frontal crops, mean absolute grayscale differences out of 255 moved from 1.76 to 1.74 on the left, 1.56 to 1.57 on the right, and 1.89 to 1.88 at the lips. Very small differences. The side views still read differently around the eyes and cheeks. These figures measure one lighting setup only.
- [Hands and cuffs](../../outputs/ram-mandir/hands-pass24.png). R09 and R07. Separated the raised fingers, lengthened the bent fingertips, adjusted the thumb pad and nails, reshaped the cuffs and attached the strands closer to the gold. The bow grip and arrow contact still differ. Gold settings and suspended strands remain more regular than the photo.

### Remaining photo checks

- [Sanctuary and interior](../../outputs/ram-mandir/sanctuary-pass24.jpg). R06 still needs a taller, less uniform crest. A04 figure bands and A08 lotus rings are more repetitive than 04_06 and 13. P01 wrists and P05 vessels remain approximate. The 02_13 comparison shows a different ceremony.
- [Architecture](../../outputs/ram-mandir/architecture-pass24.jpg) and [closing circuit](../../outputs/ram-mandir/evening-pass24.jpg). A01 roof slopes, A02 gallery connections, A05 guardian profiles, A06 inscriptions and P09 skyline remain under review. No new spans, letters or landmarks inferred. P06 crowd variation is still limited, particularly in the distant queue.
- The mirror reset the live triangle counter partway through the frame. A separate count revealed 667,728 flower triangles in both the main and reflected passes at the entrance. Split the flower runs by bay and roof. Omit upper storeys behind the hall ceiling and keep Ram Lalla behind closed doors until the leaves begin moving. Compared 6, 7, 9, 9.2, 9.5, 12.11 and 13 before and after this change. Positions 6, 7, 9.2 and 13 were pixel-identical. The remaining frames differed by at most 0.065 intensity levels on average per channel.

### Pass 24 verification

Chrome at 1080 × 680, 36 animation frames per sample after warmup. Opening 21 fps, approach 23, Singh Dwar 14, Swarna Dwar 22, portrait 27, aarti 28, closing orbit 24 and 26. A shorter run dipped to 11 at Singh Dwar. Frame pacing remains open. Reverted a second pillar experiment that raised exterior workload without improving the entrance.

All 2,355 visitors were present in the scene. Across 341 camera positions there were no geometry or material replacements. All eight timed samples retained 276 geometries and 48 shader programs. Reverse seeking reproduced the aarti tray transform at 81 samples. These checks cannot rule out shimmer or visibility changes. The project checks, build and seven studio tests passed. The main bundle is still large at 3.45 MB before gzip. Added tests for panel symmetry and the retained triangles across a near, far and near camera sweep. All 15 visual items remain open for comparison.

## Pass 25 · Singh Dwar and cross-device handoff

1. **Entrance.** Counted the main and reflection passes together at stop 4. The original 9,726,138 submitted triangles ran at 14 fps. Suppressing the mirror alone still gave 14. After changing the upper and exterior visibility bounds, relief folding and the tiny stone beads, the count was 7,098,998. The short test reached 18 fps. Longer tests ranged from 14 to 16 here. Smooth frame pacing remains open. Compared adjacent frames 3.919 and 3.921 and the earlier views of stops 4 and 7. Sampled 341 route positions without a geometry or material swap. Full-duration freedom from shimmer is unverified.
2. **R01, R02.** Adjusted the iris bevel and corner of the smile. Aligned frontal grayscale errors out of 255 changed from 1.74 to 1.73 for the left eye and stayed at 1.57 for the right eye and 1.88 for the lips. Checked both oblique angles too. These differences are too small to claim a visual match.
3. **R09, R07, R06.** Repositioned raised fingertips, lower gripping finger and nail. Reshaped the wrist arc and added gold settings around the cuff centres. Compared the fingers and cuffs with 02_06. Finger overlap, metal highlights and the crest silhouette remain approximate.
4. **Swarna Dwar.** Checked the closed leaves and the opening at 9.2 and 9.5. Compared photos 22 and 23. Cut diamonds, veins and ridges into the front panels and used different upper and lower medallions. The real relief still has finer metalwork.
5. **A01, A02, A04, A05, A06, A08.** Reviewed the opening, Jagati, pillars, lotus ceiling, end circuit and roof from both frame sets. Preserved the existing gallery layout. Guardian profiles, plinth scenes, tower shape, ceiling variation and individual carved figures need further work.
6. **P01, P05, P06, P09.** The tray follows the same transform in reverse. The offering placement, wrist motion, visible repetition in the crowd and the skyline still need refinement. No new landmarks inferred.
7. **Exports.** Checked 29,880 numeric samples per view, both sets of 18 lossless stops and their hashes. The stop frames are in [web](frames/web/) and [mobile](frames/mobile/). The reference comparisons remain local in outputs/ram-mandir as darshan-pass25.jpg, angles-pass25.jpg, hands-pass25.png and door-pass25.jpg. Private reference photos are excluded from the portable set.

### Handoff verification

- Replayed web frame 4,440 at 37 seconds. Its PNG matched the archived Singh Dwar image byte for byte. Reviewed the 36 stop frames in landscape and portrait. The 120 Hz archive is independent of live rendering speed.
- Tried a lower subdivision count on the live flowers and pillars. The short entrance sample came to 17 fps, with less detail. Kept the higher fidelity version in both the live build and the archive. Repeated longer entrance tests still recorded 14–16 fps. All 15 visual items remain open.
- The production build and project tests passed. Seven studio tests passed. The build warns about the 3.45 MB JavaScript chunk. A clean extraction of the responsive ZIP opened in Chrome at 1366 × 768. Verified keyboard reversal, six direct chapter links at 390 × 844 and a reload back to the opening. No physical phone was tested.
- Validated the 14-part guide structure and text equivalence of the Word and Markdown copies. Inspected all three rendered pages. A recreation using the prompt alone has not been tested.

## Pass 26 · Entrance and exit continuity

- Split the outer arcade into spatial batches. Kept the side openings and visible arches in view after crossing the threshold. Removed two coincident corner pillars. Only the overhead pavilions are screened separately while looking up from the aisle.
- The marble reflection now fades over four intervals in both directions. The reflection camera can stop once its contribution reaches zero. The same floor, lamps and columns remain resident.
- Compared pairs of WebGL frames separated by 0.00002 route units with the visitors held still. Counted RGB channels changing by more than 22 levels out of 255. At 1080 × 680, the crossing at 3.70 fell from 49,768 to 1,779, at 3.92 from 13,917 to 1,606, and at 13.37 from 13,449 to 1,789. The corresponding portrait results at 390 × 844 were 781, 608 and 513. This measures local changes including ordinary movement of edges. It cannot certify flicker-free playback. The fast turn near 12.48 still shows a larger difference and needs a separate camera check.
- Singh Dwar measured 18–19 fps across three short runs on Chrome. The full geometry including the visible arch sections cost 7.59 million submitted triangles in both passes combined. The lamp shader experiment gave no repeatable gain and was reverted. The 60 fps target remains open.
- Both 120 Hz tracks and all 36 stop frames verified. The exporter now writes to a temporary directory first. The original archive survives a failed capture. Run node tools/continuity.mjs and node tools/continuity.mjs --phone from the project directory for the two browser checks. All 15 visual items remain in review.

### Guided playback

- The large differences around 12.39 and 12.48 followed the increasing speed of the turn. In the same test the number of changed channels rose smoothly from 8,156 at 12.37 to 47,579 at 12.60. The turn no longer crosses a camera timing filter boundary. The same bounded filter now runs from the opening through the closing circuit.
- Alternating 17 and 33 ms test callbacks over 15 seconds produced a maximum adjacent interval change of 2.03 ms and cumulative drift of 3.53 ms. This is a controlled timing test. A long stall is capped at 42 ms before filtering, so slow devices can take longer than 249 seconds.
- On the production build at 1080 × 680, 120 sampled callbacks per chapter gave 28.1 advancing callbacks/s at Singh Dwar, 45.8 at aarti and 40.8 on the orbit. The 95th percentile intervals were 50, 33.4 and 33.4 ms. Pause, hold and resume passed at each location. These are live camera callback measurements, separate from the fixed-position renderer probes. They do not establish a constant displayed frame rate.
- Recheck after building with node tools/playback.mjs from the project directory. The live clock change preserves every pose in both frame archives. Project checks, seven studio tests and the extracted responsive ZIP passed.

## Pass 27 · Forecourt and orbit shimmer

- At an exterior viewing distance of 100 metres the old 35 mm near plane could place surfaces about 17 mm apart in the same 24-bit depth interval. Increased the near distance to one metre in the opening and closing wide shots. It returns smoothly to 35 mm before the guardian encounter and stays there through the exit stairs. Position, lens, geometry, artwork and timings are unchanged.
- With crowd movement paused, compared the same pair of frames at each of 0.5, 16.25, 16.5 and 16.75. A camera change of 0.000001 route units produced 21,540 sharp RGB channel changes with the old projection and 3,461 with the new one at 1080 × 680. At 390 × 844 the corresponding totals were 13,352 and 1,511. This is a test of depth stability during small camera movements. It does not measure frame rate or prove the entire tour is free of flicker.
- Tested the camera near plane at 17,001 points and reviewed the front and closing frames at both aspect ratios. Both frame archives, all 36 stop images, production build, extracted ZIP, mobile navigation checks and seven studio tests passed.
- Two performance experiments were discarded. Equivalent folded triangles accounted for only 32,092 of 7.59 million submissions at the entrance. Changing opaque draw order produced roughly 28 callbacks/s with both strategies. Entrance performance and the 15 visual items remain open.

## Pass 28 · Bow grip and wrist ornaments

- R09 stays open. Compared both hands with the supplied photograph at matching crops. Brought the raised fingers together, rounded the fingertips and nails, and curled the lower fingers of the bow hand closer to the shaft. The angle of the wrist and the thickness of the curled fingers still differ in the oblique view.
- R07 stays open. Added a continuous gold cuff under the settings, staggered the stones, shortened the ruby drops and lengthened the pearl and green strands. The cuff is still too regular and the chain needs more natural drape.
- Checked the eyes and smile against the same frontal photograph. Their geometry is unchanged. The local comparison boards are outputs/ram-mandir/hands-pass28.png and outputs/ram-mandir/darshan-pass28.jpg. The photographs stay outside the repository and the live scene.
- Rebuilt and verified both 120 Hz tracks and all 36 lossless images. Only Darshan, Surya Tilak and Sandhya Aarti changed in each layout. Reviewed all six, ran the project check and seven studio tests, then tested navigation and reload from the extracted responsive ZIP.
- Production Chrome at 1080 × 680 measured 18.0 advancing callbacks/s at Singh Dwar, 26.3 during aarti and 26.2 in orbit. The 95th percentile intervals were 83.3, 50.1 and 50.1 ms respectively. All three pause, resume and forward travel checks passed. These rates were below the previous run. The 60 FPS target remains open.

## Pass 29 · Entrance visibility and aarti timing

- Compared direct and reflected WebGL output at nine positions from the entrance through the return. All pixel channels matched with and without the new visibility checks in 1080 × 680 and 390 × 844. At Singh Dwar the combined triangle count fell from 7,594,082 to 7,385,675 on desktop and from 6,495,136 to 5,934,787 in portrait. Run node tools/visibility.mjs and repeat with --phone.
- P03 now uses three circles in 36 seconds. The same phase moves the pujari’s wrists, elbows, body and tray. The hands rise and settle over five seconds each. The camera holds, offering duration and exit time are unchanged. Updated the timing tests, desktop and mobile replay records and both guides.
- Production Chrome recorded 14.3 advancing callbacks/s at Singh Dwar, 23.7 during aarti and 16.3 in orbit. Although the triangle count fell, this run was slower than pass 28. Keep performance open.

## Pass 30 · Portrait and carving draw ranges

- R01 and R02 remain open. Compared the supplied 02_06 crop with the previous and revised 3D portraits. Flattened the iris domes slightly, lowered the corners of the mouth and softened the dimple and upper lip. Smoothed neighbouring facets where their normals agree, preserving the eyelid crease and lip notch. Reviewed the frontal hold and both side angles. The measured differences are small and the other views still need better source matches.
- Mean absolute grayscale differences on the registered frontal crops fell from 1.73 to 1.63 and 1.57 to 1.51 for the eyes, and from 1.88 to 1.81 for the lips on a 0–255 scale. These values describe brightness in this view only. See the local comparison in outputs/ram-mandir/darshan-pass30.jpg and the angle checks in outputs/ram-mandir/angles-pass30.jpg.
- The resolution experiment gave 16–18 updates/s at 53% linear resolution compared with 13–16 at full resolution in that session. Kept full resolution. Use the box enclosing each carving batch to skip collapsed triangles once every vertex is beyond the shader transition. Tested both sides of the cutoff and the return to close range.
- Across passes 29 and 30 the Singh Dwar triangle count fell from 7,594,082 to 6,977,817 in landscape and from 6,495,136 to 5,605,889 in portrait. Both archived entrance PNGs were byte-identical. The camera visibility test also found no differing pixels at nine positions in either layout. Regenerated both 120 Hz tracks and verified 36 full-size PNGs. Only the six shrine PNGs changed in this pass.
- Production Chrome at 1080 × 680 gave 15.1 advancing callbacks/s at the entrance, 24.0 during aarti and 20.2 in orbit. The 95th percentile intervals were 100, 66.7 and 83.3 ms. Forward motion, pause, resume, the project build, seven studio tests and ZIP navigation checks passed. No sustained improvement over pass 28 is established. Entrance speed remains the priority.
