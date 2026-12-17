# Aurelle Cinema

Open Aurelle.html in desktop Chrome for the self-contained offline demo.
For development use Node 22+, npm ci --legacy-peer-deps, then npm run dev.
Run npm test for camera and raycasting checks. Run npm run build followed by node build.mjs to export ../outputs/Aurelle.html.

Scroll down or up, swipe up, or use arrow keys to move along the entrance flight. Play walkthrough runs it automatically. Skip to seats goes straight to the interactive room. Select a chair and drag to look around. In seated view the wheel zooms. Toggle sound to hear the trailer. The seat map supports multiple bookings and a best-pair shortcut. Checkout does not process payments. Confirming generates a collector’s PNG with a Code 39 booking reference. My tickets reopens local history in the same browser. Confirmed seats are held locally for the same Bengaluru show date when browser storage is available.

The included local trailer and two poster frames came from the supplied TubeVault video. Replace those assets with cleared media before public distribution. Keep the filenames in public/ and use a 2.38:1 video without black bars.

## Detail pass
Aurelle.blend contains the editable upholstered seat components. Use Blender 5.3 to run recliner.py from the source directory to regenerate the original model and chair.json, including its baked vertex occlusion. The script overwrites both generated files. Three.js adds the table, lamp, controls, badges and fittings in room.ts. The upholstery and stone textures are generated locally.

Compare shows two simultaneous perspectives using the same projection. Distances are horizontal distances to screen centre in the simulated room. Select either seat with Add seat, or choose View to enter a single seat. In a preview, use the moon button to dim the lights. Click or press Escape to restore controls. Space pauses the trailer when the page has keyboard focus. Sound is off by default. The audio uses stereo panning and short reflections, not a calibrated surround sound simulation.

The walkthrough starts in the lounge. Scroll to reveal chapter controls. The ₹350 popcorn and cola combo is optional at review. The local reel is Avengers: Doomsday.

Director mode records a vertical 720 × 1280 film. Use Watch reel or the camera icon. Choose sound before recording, keep the tab active, and use Save after playback begins. The container depends on browser codec support. The ticket at the end is a keepsake for the selection or preview seat and does not create a booking.

Best view estimates the horizontal screen angle, off-axis angle, distance and stereo balance from the geometry. Audience shows occupied seats. Recline moves the eye position, back and footrest. Cinema mode dims the lamps in sequence. Reflections, synthetic lobby ambience and projector haze are artistic simulations.

## Lobby guests
The current pair uses CC0 meshes and textures from Mint, reposed and scaled to the lobby.
- https://mint.gg/free-3d-models/indian-man-in-kurta
- https://mint.gg/free-3d-models/indian-woman-in-salwar-kameez

The previous pair and credits are preserved in backups/original-guests. These files are excluded from the runtime bundle. The backup contains the original guest module, both assets, and snapshots of the credits, tests and recording code.
