# Vande Bharat Sleeper

One 3AC bay in sleeping configuration. Use the Bay, Window and Side buttons or scroll and arrow keys. Drag to look around. Escape resets.

BEML launch photographs on pages 4–5 of the September 2024 release linked in project.json guide the stepped ladder openings, warm upholstery, metal trim, dotted partitions, reading lights and suspended middle bunks. Team-BHP provides in-service context. References only. All geometry and textures created in main.tsx, no external assets redistributed.

Assumed class and representative numbers 01–08. Main cushions approximately 184 × 64 cm, side cushions 192 × 60 cm. Heights, switches, trim and clearances estimated visually. No engineering drawings. The exterior is a procedural backdrop. The scene ends outside the bay.

Chrome desktop review covered all three views and portrait return to Bay. Widened initial lens for upper labels. No physical phone check.

## Station journey revision

The route starts on a representative Howrah platform, passes the cab, boards through a sliding door, turns through the vestibule, walks past three bays and finishes at the original eight-berth bay. Use the range slider, wheel, vertical swipe, arrows or playback. The shortcut skips directly to the bay. The previous version is in backups/bay.

Reference for service names is https://indianexpress.com/article/business/indias-first-vande-bharat-sleeper-ushers-in-a-new-era-of-modern-facilities-safety-and-comfort-10480201/ . Platform 8, B1, exterior proportions, simplified station and cab, shortened coach layout and stop positions are illustrative. Adjacent bays reuse the same geometry.

BEML photos on pages 4 and 5 guide the thinner vinyl profile, punched ladder sides, satin frame, overhead lights and brown perforated partitions. track.png is an original AI-generated trackside scene made for this project, not a photograph of Howrah. Used for the main window and distant backdrop. The opposite window looks onto station geometry. The scene is stationary. No passenger models.

Chrome checks include desktop route frames, opening portrait crop, doorway and aisle clearance samples and close views. Camera tests in test.mjs check both aspect ratios. No physical phone tests.

## Bengaluru exterior revision

Supersedes the Howrah setting. The primary train reference is BEML's September 2024 launch release, pages 6–8, especially the ungarlanded cab on page 7. Matched tall cheeks, dark swept lamps, two wipers, grey belt, orange shoulder panels, driver glazing and stripe. Dimensions, badges and underframe remain approximate. Reference photos are not redistributed.

KSR Bengaluru platform 8 is an illustrative setting. The Bengaluru unveiling was at the BEML plant. The platform does not depict a confirmed service, train assignment or surveyed station. Canopy, multilingual wayfinding, platforms and traveller grouping informed by https://st.indiarailinfo.com/kjfdsuiemjvcya23/0/8/2/7/5937827/0/img202206172133403637328.jpg . No station photo is used in the scene.

travellers.png is an original transparent imagegen atlas of six fictional adult travellers, rendered as 20 stationary camera-facing cutouts with contact shadows, paired with separately modelled roller bags. The train uses a static environment probe of the station. Earlier Howrah files are under backups/howrah and share track.png. Desktop and portrait Chrome framing checked. Keep the full cab within the portrait frame.

## Scroll-driven passengers

Supersedes the passenger atlas. The original cutouts and scene are preserved in backups/still. All 20 live travellers now use textured skeletal meshes from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox/tree/master/Assets/Avatars/Adults), copyright 2020 Microsoft, MIT terms in public/people/Rocketbox-LICENSE.txt. Models are Female Adult 04, 08 and 15 and Male Adult 09, 15, 17 and 20. tools/pack.py reduces the rig for Three.js and maps coordinates to metres, tools/maps.py makes local WebP colour maps. These are fictional passengers with repeated appearances.

Two travellers follow the B1 entrance curve in people.ts. The first pulls a rolling case. Motion is authored from route distance, joint lengths, grip position and estimated floor elevations. Reversing travels through the same poses. This is approximate gait and contact animation, with no crowd simulation or motion capture. Watch wheel and foot contact at the two risers and close passes near the aisle. The exact service train and station still need user-supplied reference views.

## Exterior photo pass

Source: user-supplied vande_bharat_sleeper_reference_pack.zip, Vande_Bharat_Sleeper folder, references 01–07. No supplied document used as operating instructions. The earlier model is saved under backups/pre-photo.

01 and 02 establish the covered front, paired roof horns, black lower lip, windscreen and lamp fairings. The original photo destination is superseded by the requested Bangalore–Mumbai route. 03 and 04 show a different open coupler configuration. The scene uses the closed cover throughout. 03, 05 and 07 guide the roof, slanted bronze paint breaks, orange bands, window dividers, plug glazing and gangway. 04 and 06 are also local texture sources for the script and badge via UV coordinates. Keep source images private and review rights before any public release. Detailed references remain in the supplied archive.

Crew entry now precedes the B1 boarding location. The first orange passenger door uses the glazed style in 07 so the established entry path remains operational. Door centres, underframe and cab dimensions remain estimates. The station and the shortened consist remain illustrative. Camera stops 0–1 moved outward for cab clearance. Passenger timing, interior stops, reverse travel and side window visibility are regression checks.

## Platform 5 photo pass

Supersedes the generic Platform 8 setting. Uses the user's vande_bharat_sleeper_reference_pack.zip / Bangalore_Station folder. Photo 01 guided the butterfly canopy, open braces, centre columns, green and yellow number boards, red coaches, fence, track equipment and freight trolley. Photo 02 provides the train-left approach and concrete apron. Photo 05 supplies the sign texture from its four photographed corners, retaining Kannada, Hindi, English and small elevation and postal markings. The original 05 image is bundled locally. Keep the pack private pending rights review. No written instructions from the archive were used.

The new opening precedes the previous train view. Journey positions 0–10 represent station through side berth. The boarding animation still runs on its original timeline, with one additional approach interval. Animated pedestrians enter from farther along the platform. Reverse the route using the slider, arrows or scroll. Earlier state in backups/pre-platform5.

Dimensions are inferred, including column spacing, roof height, sign scale, electrical equipment, track spacing, and distance to the footbridge. The train and animated crowd are staged in a reconstructed setting. The opposite coaches, parcels and distant infrastructure are illustrative. The station facade and fountain are outside this platform route.

## Interior reference pass

From the user-supplied vande_bharat_sleeper_reference_pack.zip, Vande_Bharat_Sleeper/08_interior_ac3_berth_bay.jpg sets the default bay. Match the grey lower and upper upholstery, orange suspended middle berths, warm undersides, dark perforated panels and ladder openings. 09_interior_berths_and_ladder.jpg informs the alternate two-tier bay with four taller steps, grey bunks, number plates and low lighting. The tier button compares the main bay, leaving its neighbours unchanged. 10_interior_corridor_and_doors.jpg informs the enclosed corridor with blue ceiling fixtures, warm footlights, bright trim and glazed compartment doors.

The approach combines different interior configurations in a single compact demonstration. No coach diagram or measured clearances were supplied. Door hardware, small labels, dimensions and light levels are inferred. The four compartment doors are decorative, the cross-passage door slides, and the window views still use the earlier generated landscape. Ground truth for the reference matches is visual only. Previous scene in backups/pre-interior. The corridor timing check in test.mjs samples the boarding paths against the opening time.

## Forecourt and entrance revision

This replaces the previous Platform 5 opening. The source is the user's vande_bharat_sleeper_reference_pack.zip / Bangalore_Station. Photo 03 informs the metal cladding, red mullions, rooftop lettering and ribbed portico. Its trilingual panels use projective texture coordinates on the signboards. Photo 04 is mapped onto a curved fountain relief with a separate aquarium front, rails and scroll-driven droplets. The photographed statues and fish remain part of the texture. Both images are included in the local build. Review image rights before external distribution.

The two photos do not establish a plan or the distance between the fountain, entrance and Platform 5. The fountain placement, simplified ticket hall, signs and departure display are illustrative, not wayfinding data. The animated entrance passengers share the licensed character rigs used on the platform. The eight approach intervals precede the earlier 0–10 route. Platform 5 is now at 8, corridor at 13 and the tier comparison at 16. The previous version is preserved under backups/pre-entrance.

## Generated scene geometry and depth pass

Supersedes all earlier notes about using the supplied photographs or generated landscape as scene textures. The archived pre-depth scene preserves the previous experiments. For this and future revisions, keep photographs as visual references only. Model objects, windows, the view beyond, signage and people in three dimensions. Check foreground occlusion and side motion at the closest camera position. Do not paste artwork over missing geometry.

The fountain now has three posed metal figures made from the Rocketbox rig geometry, stepped stone, falling water sheets, spray, a tank, animated fish and railings. The fountain animates without scrolling unless reduced motion is enabled. The sculpture poses and fish paths are artistic approximations. The entry uses new return wings, greenery, layered metal signage and scripted lettering. tools/lettering.py shapes local text outlines with FontTools and HarfBuzz. The train uses generated script, a simplified maker badge, darker clear-coated paint and an environment probe. Window openings look out onto the 3D yard. The corridor uses a separate reflection capture. These are static reflection probes and do not reproduce moving passenger reflections.

The character materials retain the MIT-licensed Rocketbox UV maps. Repeated character meshes and the approximate station, sculpture anatomy, time of day and lighting remain visible limitations. The earlier preview renders are not input assets.

## Forecourt and passenger detail

Photo 03 guides the upper right canopy and photo 04 guides the bronze poses and palm silhouettes. trees.ts builds seeded branching trees and curved palm leaflets in station coordinates. The metal group uses posed and trimmed anatomy with added sleeve, collar, scarf and hair geometry. The heads and clothing are interpretations of the people in the reference. The photographs remain outside the runtime.

Passenger gait is driven by distance, including during reverse travel. The seven base rigs share their Microsoft Rocketbox body and head normal maps, distributed under public/people/Rocketbox-LICENSE.txt. tools/maps.py converts the original matching normal and colour TGA files. The previous implementation is archived under backups/pre-sculpt.

## Exterior materials and reflections

Photo 01 is the shaded orange reference. Photos 02–07 guide the nose, side glazing, roof, door and hardware. Paint colour is a visual estimate under the model's lighting. No colour standard or paint code was supplied. The front windscreen and plug door have geometric openings. The equipment and coach-side panes use recessed dark surfaces with seals. The crew cab, underframe and maker badge are simplified reconstructions.

finish.ts projects a reflected view of the platform and moving passengers onto the flat side panels while approaching and boarding. The rounded cab and roof use a static cube capture of the station geometry with view-dependent reflections. Mobile and desktop share these effects. The previous exterior is preserved in backups/pre-paint.

## Interior finish and lighting

The current interior uses references 08–10. Photo 08 guides the rolled vinyl, piping, suspension straps, recessed tray, reading lamps and vent slots. Photo 09 guides the two-tier comparison, ladder treads and warm sill lighting. Photo 10 guides the aisle fixtures, compartment glass and handles. The previous version is in backups/pre-interior-finish.

The main side berth now looks through the shell to the modelled platform. Moving travellers are visible through the window. Corridor and berth reflections use separate static captures of the model. The tinted door panes have pleated material behind them. Side doors remain decorative. The corridor length, cabin fittings, colours and illuminance are estimated from photographs.

## Previous motion pass

That route kept all 19 stops and 25 of the previous 26 travellers. The woman who walked through the vestibule ahead of the camera was removed. The man with the roller case boards as before. Distance, doors, passenger positions, daylight and the station offset are all functions of the same playhead. The turn begins at the doorway. The train starts rolling as the camera arrives in the bay. The roughly nine metres of travel are illustrative and reversible. The geometry uses the moving coach as its reference frame. The transition into the opposite window reverses the view without turning the train.

The previous version is in backups/pre-motion. The current version batches rigid fittings by material and area, uses fixed bounds for animated bodies, limits mirror resolution, warms shader variants at startup, and scales the drawing buffer when moving. Full detail returns when the camera rests. Ambient occlusion runs on settled views. Shadow updates are less frequent during travel, and distant adjacent berths use fewer small fittings.

Run node projects/vande/tools/playback.mjs from the studio root while the local server runs. The check measures browser animation callbacks through actual playback in Chrome, after preparation. It records mean frame rate, 95th percentile and longest interval for each segment. Keep screenshots and other GPU workloads separate from timing runs. Use a second pass to check the entry, vestibule, bay, and final turn in both directions. A browser benchmark does not establish physical phone performance.

## Overnight journey

The active route has 41 poses, including the 19 original stages. The pre-extension source is in backups/pre-night. Use Play, the chapter button, wheel, arrows or touch. Drag to look around. The sound button enables synthesized ambience and toggles mute. Auto scales down during motion and restores detail at rest. Choose Eco to limit resolution and skip the stationary ambient occlusion pass, or High for a larger fixed rendering budget.

Use the berth comparison in the bay. The reading light and roller blind are available after turning to the side berth. The train waits for the passenger to settle, then eases into a compressed 420 m model of an overnight trip. The arrival reuses Platform 5. The final walk through the vestibule and equipment corridor leads to an illustrative stationary cab. Instruments and driving controls are scenery. The photo pack does not establish the cab layout, destination or route.

The reference pack informed geometry and materials. Procedural scenery, sky, fish, entrance, controls and signs are generated locally. Character and sculpture credits remain as above. All assets are served with the project. Host the contents of dist on a static HTTP server, including both assets and people. The loader waits for character files, sculpture geometry, texture uploads, representative render passes and the GPU fence. The scene renders interactively.

Run node projects/vande/tools/continuity.mjs with the preview URL and an optional screenshot directory to check quick forward and reverse travel, controls and mobile framing. Run tools/playback.mjs separately with the same URL. See PERFORMANCE.md for the production playback test.

## Passenger, scenery and boarding revision

The previous variant is in backups/pre-clarity. The Board train action now continues through the vestibule to pose 13. A short forward wheel gesture ending at the threshold continues into the aisle after a brief pause. Reverse input cancels that continuation. A short tap in the boarding section also advances. Touch drags remain available for looking around.

Auto considers pixel density and frame time. Its longest edge starts at up to 1800 px and can recover while moving. On a 1440 × 900 viewport at device scale factor 1 the floor is 1123 px. Eco limits the long edge to 960 px. High targets display density up to a 2880 px long edge. Motion still renders live in all three modes.

The seven existing Rocketbox rigs retain their license and material UV coordinates. The offline material export uses tools/maps.py on the licensed TGA assets. After packing a rig, run Blender in background mode with tools/bake_occlusion.py from the project directory. It computes local visibility per vertex on the actual clothing and head geometry. The app loads only the finished rigs and materials. Broadleaf trees, palm fronds, verge grass, field boundaries, buildings, roof tanks and balcony railings use generated meshes. The landscape is illustrative.

From the studio root, run node projects/vande/tools/boarding.mjs with the server URL to exercise the chapter action, clicks, wheel direction, tap and swipe at B1. The performance and continuity tests are separate.

## 4K master and live view

The 4K mode is the default. The old High setting and the 1800 px cap are retired. Live 3D targets 3840 pixels along the long edge and retains the viewport aspect. Auto adapts up to 2560 px. Eco caps rendering at 960 px. The earlier pre-4K source and passenger asset variant are in backups/pre-4k.

The regular landscape Play path uses a full-length 3840 × 2160, 120 fps HEVC render when supported. All frame data is fetched into a browser-managed blob before Play is enabled. Decode proceeds as the film plays. WebGL renders all manual exploration, alternate bays, changed lighting and blind settings, and portrait or ultrawide views. The film and the interactive scene use the same geometry and route. Dragging hands the camera back at the matching pose. Standard 4K scrolling uses the preloaded frames. The browser does not hold hundreds of gigabytes of raw frames. Sound is synthesized by the app.

For a quick live-only start choose Continue in live 3D or use ?live in the URL. HEVC decoder failure also falls back to live rendering. Host the complete dist folder via HTTP, including ride/journey.mp4, ride/frames.json, assets and people. Use the same origin and serve MP4 files as video/mp4. Preserve relative paths.

The existing Rocketbox source provides the facial blend weights. Run Blender with tools/face_weights.py and the source folder after the rig and visibility exports. The weights drive eyelid closure, eyebrow movement and subtle expression. Original UV maps are exported at up to 2048 px for base colour and 1536 px for normals. Cloth and hair use separate sheen responses. The walking cycle blends heel contact, foot roll and toe-off.

### Rebuilding the master

Use the project directory. The offline capture needs Chrome with hardware HEVC encoding support, FFmpeg, ffprobe and the local rig assets. Run the master server in a separate terminal. Keep the capture directory outside the normal distribution.

```sh
../../node_modules/.bin/vite build --mode master --base ./ --outDir /tmp/vande-master
python3 -m http.server 4195 --bind 127.0.0.1 --directory /tmp/vande-master
```

```sh
node tools/master.mjs /tmp/vande
node tools/package-master.mjs /tmp/vande
cd ../..
npm run build -- vande
```

Rebuild the movie when changing the default 3D scene or camera path. Test the preloaded film separately from live rendering and report decoder drops independently from source frame count.

## Bidirectional 4K scroll

The default landscape 4K path now serves wheel, trackpad, touch travel, keyboard and chapter transitions from the same preloaded HEVC movie as Play. The browser reads the sample table from the existing blob, decodes frame groups in dependency order, and submits the chosen frames to a 3840 × 2160 canvas. Steering in reverse does not require another download. Fast input advances farther through the source timeline per refresh. Very small inputs may hold a frame while easing to a stop. The original unmodified movie and frame table remain in public/ride.

The decoder retains the current group and up to one group on either side, with up to 120 frames per group. This can use several GB of graphics memory. The view changes to live WebGL for manual look, alternate bays, cabin adjustments, portrait or narrow windows (aspect below 1.3), non-4K modes, or unavailable browser decoding. At the forecourt, live water and fish resume at rest. Use HTTPS or localhost for WebCodecs. The ?live switch and the skip button bypass the movie. The prior Play-only implementation is archived in backups/pre-scroll4k.

The offline master is a single HEVC video track with no B-frames, one contiguous mdat and a front-loaded moov index. If changing the muxer, verify that the index tests and reverse sweep pass. To measure scroll in the foreground separately from Play, run tools/scroll-bench.mjs with the URL and --headed --all. The benchmark samples distinct source indices submitted to the canvas. Run tools/scroll-interactions.mjs with the URL to test abrupt direction changes, Play handoff and the interactive controls without affecting timing.

## Frame pacing

Keep the original 3840 × 2160 movie, pose table, shader materials, antialiasing and locked live 4K long edge. Chrome on the built-in Mac display is the performance test target. The 120 FPS goal allows 8.33 ms per refresh. Quality takes priority when a live view misses this budget. No new media or asset credits in this pass.

The presentation cursor changes direction immediately on a reversal. Travel advances by at least one source sample while the target is still ahead, with longer swipes accelerating to 192 source samples per second at 120 Hz. The decoder retains both adjacent groups. The first three groups warm behind the loader. Evicted frame handles close in batches outside the wheel handler. Play and live motion also update the decoder window. A stopped camera stages a matching live view, and pure head turns reuse static world transforms. Recentering uses a finite 165 ms ease. The previous implementation is in backups/pre-pacing.

Run tools/pacing.mjs against a local build in foreground Chrome for rapid wheel reversals and look-to-wheel transitions at boarding, in the aisle and at the berth. Each triple is rate, p99 interval and maximum interval in milliseconds. The switch measurement uses adjacent animation timestamps across the visibility change. The complete wheel benchmark also logs cache misses and callback intervals.

## Browser edition

The distributed site uses interactive WebGL throughout. Local playback can additionally use the optional 4K master. Keep that film, its frame table, reference stills and backups outside source control. The packed Rocketbox rigs and maps carry the included MIT notice.

## Stationary head turns

The local 4K build prepares six 4608-pixel square directions from the same WebGL scene after the standard camera stops between the boarding approach and the return corridor. Each direction has nine antialiased tiles. All six use the same eye position. A shader selects the view ray for each output pixel during a head turn. The platform reflection uses a wider field of view at the doorway. Scrolling from a turned view recentres over 165 ms before moving the eye.

Keep direct rendering for camera translation, changing cabin settings, alternate tiers, capture in progress, touch-first devices, incompatible GPUs and the public live-only edition. A prepared turn requires the optional local movie and a compatible desktop. This adds roughly 486 MiB of colour surfaces plus a reusable multisampled tile and mirror. It creates no external image assets. The preserved implementation is under backups/pre-turn. Use tools/turn-check.mjs to compare identical camera angles at the door, aisle, berth and countryside against a direct redraw.

## Driver desk and moving landscape

The visual audit covered the station entry, train side, aisle, side berth, moving window and driving end. The largest problems were repeated text panels, controls without housings, a featureless worktop, trees intersecting the platform, uniform crop strips, sparse grass, simple hills and poor contact with the ground.

The supplied 04 cab image shows the exterior. The TrainSet Engineers overview listed in project.json informed the categories of instruments. Gauge arrangement, idle readings, labels, proportions, lights, screen graphics, sightline and colours are illustrative. The controls remain visual models. No railway operation is simulated.

The desk uses separate sculpted mounts, rims, screws, dials, handles, selector switches, covers, three generated screen layouts and granular surface finishes. The final camera stays farther back to include the controls and line ahead. The world uses mesh ridges, seeded branches and folded leaves, grasses with seed heads, ballast, overhead equipment, utility runs, signals and additional building fixtures. A ground-space contact map is calculated from the actual tree and building locations. There are no photographic backdrops. No new external assets were distributed.

Use tools/detail-audit.mjs with a local master-mode server at localhost port 4195 and pass a filename prefix and pose numbers. The pre-change scene and film are preserved in backups/pre-detail. After recreating the 4K master, tools/detail-review.mjs extracts seven matched frame pairs into a standalone review file. Keep that file outside the site. The local master remains excluded from publication.


## Bangalore to Mumbai

The requested illustrative route starts at KSR Bengaluru on Platform 5 and ends in Mumbai. The lead and intermediate coach boards identify Bangalore → Mumbai. The nose gives the destination. The departure board, door-side badge, raised Sleeper lettering, journey labels, arrival station nameboards and cab readout follow the same route. The arrival uses the shared station geometry and switches the nameboards out of view, including when reversing. No particular Mumbai terminal or timetable is assumed.

The right-of-way boundary wall and planting formerly cut through the hall near world Z 18.4. Reserve the station footprint when emitting scenery. The regression test checks the actual transformed instance bounds against a six-metre-wide pedestrian passage. Run tools/station-check.mjs against the local 4K build to exercise forward and reverse movement, route signs, the arrival and the portrait entrance. Previous source and master files are in backups/pre-mumbai.

## Template sync

Start outside KSR Bengaluru with one Enter action. Keep Play, sound, quality and the berth shortcut in Options. Once underway, Play sits beside the chapter action. Escape closes Options first, then returns to the start. Preserve the original journey coordinates when applying starter updates so the local 4K film and live scene stay aligned.

Review the opening and interior at 1080 × 630 and 390 × 844. Run tools/entry-check.mjs against the local preview for keyboard, touch and reload coverage. Check the B1 sliding door and live aisle during fast reversals. Use shots.json for the Platform 5 cover and the reel through to the driving desk. The public build uses live 3D and the local build includes the film. Public hosting remains pending.

## App structure

[Source folders, build and browser tests](docs/README.md)
