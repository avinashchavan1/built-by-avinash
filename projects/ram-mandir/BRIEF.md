# Shri Ram Janmabhoomi Mandir · Ayodhya

This local 3D study opens in golden-hour light. Emphasise the pink and amber sandstone with a subdued sky. Maintain natural contrast on the idol and white stone. Model the building and its ornament with geometry. Use supplied photographs for visual reference only. Ask for real views when additional evidence is needed. Keep generated imagery and photographic surfaces out of the scene.

The 249-second guided pass opens with a 10-second golden-hour reveal, turns toward the east elevation and descends to the stair guardians. It follows the 32 steps through Singh Dwar, the mandaps, the lotus ceiling, inlaid floor, golden doors and darshan. The forehead light and aarti condense distinct times into one visit. The camera then follows the southern portico, descends the side staircase and rises to the overlook. The last 35 seconds circle the temple as daylight fades and the facade and city lights come on. Scroll or swipe to interrupt the journey. Drag on desktop to look around.

## Reference decisions

The original 38 photographs and the second collection of 100 files include overlapping views. Private originals, attribution and source manifests remain in the two supplied packs. No source photographs are shipped.

- 01_03, 01_04 and 01_06 guide the stepped facade, recessed upper openings, lateral halls, low roofs, surrounding arcade, tower and plinth reliefs. Use the supplied colour study as an approximate daylight palette. The ceremony in 01_06 informs massing. The opening uses the quieter exterior without event signage.
- 03_01, 03_03, 03_07 and the earlier guardian study guide pale stair treads, divided handrails, elephants, lions and folded-hand figures. Treat the three-bay upper facade in isolated stair views cautiously because entrance and side porticos differ.
- 04_07 and 04_09 inform the nested marble floor rings, vines, lamps at the column bases and flower collars. The repeated carvings are stylised and the plinth tableaux do not reproduce individual narrative episodes.
- 02_01, 02_03, 02_06 and 02_07 guide the child deity's cheeks, eyes, three crown ornaments, earrings, raised bow hand, arrow, emerald drops, red sash, ochre pleats, dark arch and floral framing. The first-floor Ram Darbar photographs depict a separate shrine.

The model uses a compressed floor plan to preserve a smooth, continuous route. Dimensions, the precise carving patterns and the colour response are estimates. Camera and object positions use scene units. The current visit starts above the forecourt and ends with a partial parikrama.

## Visitors and materials

Four Microsoft Rocketbox adult rigs from the studio's Vande project supply mesh and skeletal data for 2,355 instanced visitors. The crowd uses vertex colours, modelled garments, prayer poses and interpolated steps. The arrangement is illustrative. The licence is included in public/Rocketbox-LICENSE.txt. The floor reflects a live second view of the model. Stone veining and mineral grain are procedural. Reduced motion freezes the flag and crowd.

The portrait uses close-up 02_06 to set the upper and lower eyelid profiles, lip seam and cheek planes. Pillar relief meshes use two tiers of niches and stepped pilasters from 04_06 and 04_08. Near the camera, separate carved brows, crowns, girdles and earrings project from the relief surface. The figures and jewellery are interpretations. Every pillar keeps its assigned geometry. A secondary camera uses simpler geometry for the reflection of the same animated people.

## Portrait study and sanctuary

The stone portrait uses the sculpted base in PortraitBase.ts plus a constrained shape-from-shading estimate from the original 02_06 photograph. The offline fitting tool uses the studio's local Sharp installation and the private reference pack. Run `node tools/fit-stone.mjs` from this project only when refitting. The shipped data stores signed vertex movements in scene units, fitted surface normals and light direction. It contains no photographic colours. The portrait illumination includes a broad directional highlight, so the face stays legible in the evening sequence. Single-view depth and material estimates cannot certify an exact likeness.

The six fields per door leaf and the sanctuary's marble scrolls follow 04_02, 04_03 and 04_05. Crowd members near the central passage use hand-authored poses, cubic walk interpolation and simplified reflection meshes. Their arrangement and the flower relief designs are illustrative.

The close view uses separate measured sections for each upper lid and the lip seam, with a shallow cut into the mesh and edge-dependent light response. The earrings, pearl collar, folded sari cloth and individually posed niche figures are approximations from the supplied views. The jewellery reflects procedural lights shaped like openings and lamps. The floor uses a mirrored 3D camera.

The latest portrait fit accounts for sample centres in photo 02_06. The slightly wider jaw and warmer reflected light approximate the shadow at the neck. The far earring swings inward in the reference pose. The two additional pairs of visitors walking the aisle are illustrative. Their lanes leave the centre free for the guided camera.

The portrait uses denser mesh rows at the eyes and mouth. Refit after changing the row distribution. The lotus inlay, scrolls and warm stone colours follow 04_07. In the hall the direct camera draws only visitors within its view and all walkers, while reflections use a separate lower-detail crowd.

The closing orbit spans eight scroll intervals. The rear elevation and warm sandstone are estimates from the supplied daylight views. The full figure has a tapered torso, folded dhoti and layered gold girdle. The pujari and his moving aarti tray are an interpretation of the ceremony.

The darshan camera approaches from the bow side to echo the three-quarter view in 02_06. The reference guides the raised hand, pierced crown leaves, layered gold chains, inward turn of the wrists and folds of the yellow silk. The portrait solver gives more weight to fine stone edges around the eyelids. Each bay keeps the same carving mesh throughout the route. Visitor garments use per-person woven patterns and the stationary poses vary in height, angle and weight distribution.

The full-length comparison uses the uncropped 02_06 photo beside the darshan camera. The upper crest, chin, jewelled belt, pendant and green garland are the alignment landmarks. Separate flower strands follow the black stone arch and hang forward around the waist. The draped cloth has continuous folded surfaces. The outer flower clusters, fingers, individual settings and hidden side surfaces are approximations.

For a new portrait fit, run the offline fitting tool above first. Capture the tilak stop with reduced motion at 1920 × 1200. Run `node tools/refine-facets.mjs /path/to/render.jpg` once to fine-tune the surface normals around the far eye. Compare with the reference at that scale before accepting the change.

## Exterior and sculpture study

The urban setting is a modelled approximation. Low-rise housing, terraces and rooftop water tanks give the scale of the neighbourhood. Street positions and individual buildings are illustrative. Photo 01_10 shows an arcade in perspective. The model leaves the court open between the shikhara and the separate perimeter pavilions. The rear elevation is inferred from oblique views. The exterior shader uses procedural bedding, colour variations between blocks, recessed joints, veins and mineral grain. The sculpture, sky, crowd and architecture have no photographic surfaces.

The outer court includes 1,080 additional visitors in groups around the approach, side courts and rear path. The central stairs, side exit and lamp lanes remain passable. Distant figures use simplified geometry. Close figures use the original rigged surfaces.

For the arrow and bow poses, 02_06 guides the different finger positions, pearl drops and the stone-set bracelets. Separate hand geometry keeps the grip independent of the body proportions. An optional second pass of the facet tool with `--both` uses a fresh render to include both eyelids and the lip bevel.

The finger meshes use variable cross-sections fitted to 02_06. Grip positions, the little wheel on the palm and bracelet ornament are modelled in local coordinates. The latest fit used four successive small normal corrections with a fresh tilak render each time. The face comparison only measures agreement at that camera angle.

Neighbourhood models include parapets, shop shutters, railings and rooftop equipment. Window and street lighting share the evening transition. Visitors shift their weight and use varying stole colours and hem finishes. The paired arches now have stepped scalloped mouldings, and the pillar figures have individual wrist levels, necklaces and draped scarves.

Both hands are continuous surface meshes with local occlusion at the fingers. The portrait and neck share the same colour response. The upper pavilions have pierced stone screens and folded lotus petals. Another 22 visitors walk beside the plinth. Perimeter roads, crossings, cars and auto-rickshaws are illustrative additions to the surrounding city.

During the aerial orbit, the enclosure and city use spatial batches. All 2,355 visitors are built at startup and keep their assigned meshes. The renderer prepares both direct and reflected views in a scissored pass, then culls off-screen visitors using conservative bounds. The sun is low in the sky over the forecourt and the warmer exterior lighting gives way to the sanctuary lamps. The photo comparison is specific to the darshan and tilak viewpoints. The fingers, nail contours and jewellery settings are estimates of forms partially hidden in the original photograph.

The two rear links inferred from the perspective in 01_10 were removed at the user's request. The new flower strings and rows of diyas are festive additions. The hands use a finer volume grid, smooth joints and individually shaped fingertips. The fixed crowd batches retain the same materials, colours and walking phases at all camera heights. During the orbit the camera filters irregular frame intervals, with a cap on the time advanced after a stall.

The darshan shot eases towards the portrait over 15 seconds. The camera spends 26 seconds on the close view and pullback, holding three angles for 3.5 seconds each. The pujari performs three slow circular movements in 36 seconds. The lamp path and both arms share one eased clock, with cubic interpolation between arm poses. The tray lowers during 12 seconds of quiet darshan before the exit. His saffron kurta, red shoulder cloth, pleated cream dhoti and tied hair are an interpretation informed by 02_13 and 02_18. The priest is a generic rigged figure. The lamps and floral arrangements are illustrative.

Pass 24. Preserve the entrance view of Swarna Dwar. Model the paired elephants as chased gold relief on the moving leaves using 22 and 23. Outside, pre-upload both index ranges for the relief. Fold ornament continuously before skipping zero-area triangles. Keep the same visitor geometry per person. Batch flowers by location and keep the direct and reflected views consistent inside the mandap. Test with the mirror enabled and profile the entire frame, since statistics reset between render passes.

Pass 25. The interactive build uses a continuous responsive camera. The offline frame archive covers the same 249-second route at 120 samples per second for 16∶9 and 9∶16. Each stream contains 29,880 records and each set of 18 PNGs includes the exact 249-second endpoint. Keep the archive outside the public web files. The Google Docs handoff uses BUILD-GUIDE.docx and BUILD-GUIDE.md. See HANDOFF.md for the other machine.

Pass 26. Keep the arcade visible through its natural exit from the frame. Fade the reflected floor before stopping the second camera. Check both portrait and landscape playback around the threshold. The stop images and deployment ZIP are refreshed with the source in this pass.

Pass 27. Derive the near plane from route position with nearPlane in src/camera/layout.ts, including when replaying archived rows. Keep a one-metre near plane for the high views and 35 mm from the guardians through the exit stairs. Measure depth shimmer separately from playback speed.

Pass 28. Preserve the closer bow grip and continuous gold cuff in Shrine.ts. Check the silhouette against both hand crops and inspect the wrist chain in the oblique darshan view before marking R07 or R09 complete.

Pass 29. Use three slow circles in the 36-second aarti, with a five-second lift and return. Preserve the independent camera holds. Keep entrance visibility conservative and compare both viewports with the optimization disabled whenever the solid plinth or sanctuary openings change.

Pass 30. Check both eye highlights and the lip notch from the three portrait holds. Preserve the same mesh throughout. Test the relief cutoff against the nearest point of the carving bounds and compare entrance images in both layouts.
