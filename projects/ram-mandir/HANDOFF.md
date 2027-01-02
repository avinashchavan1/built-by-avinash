# Ram Mandir handoff

The public application is one responsive WebGL build. Desktop supports wheel, keyboard and pointer input. Mobile uses vertical swipes, a compact chapter bar, adjusted lens and separate portrait camera offsets. Use a browser with WebGL 2 and hardware acceleration. No server, service credentials or photo directory is needed for rendering.

Guided playback covers the 249-second source timeline in 39 seconds of active play. Pause and resume preserve the current position. Manual controls and the 120 Hz frame archive use the original chapter positions.

Press Space to play or pause. Hover or focus the faint Space hint to reveal the control. Touch screens show a dim icon. The live canvas renders at 3840 pixels on the long edge, including 3840 × 2160 on a 16:9 screen. This can reduce the frame rate on lower-powered devices. The existing archival PNGs keep their original dimensions.

The production loader counts decoded JavaScript bytes, so the total can exceed the compressed network transfer. ETA uses average download speed plus the previous local setup duration, initially estimated at four seconds. For this loader, run the production build and use Vite preview. The development server loads separate modules and only shows the preparation state.

After building, run `node tools/visit.mjs` from `projects/ram-mandir` to test a blocked download, first-frame visibility, desktop playback duration and mobile controls in Chrome.

## Transfer

If the branch has reached the remote, use git pull --ff-only on main. Otherwise copy ram-mandir.bundle to the other machine. Keep the bundle private because it includes the entire project history. For a fresh checkout, run from the folder containing the bundle.

    git clone -b main ram-mandir.bundle built-by-avinash
    cd built-by-avinash
    git remote set-url origin https://github.com/avinashchavan1/built-by-avinash.git

For an existing checkout, place the bundle next to its root folder. Run the following from a clean main branch. If the histories have diverged, inspect the branches before merging. Do not force-push.

    git bundle verify ../ram-mandir.bundle
    git pull --ff-only ../ram-mandir.bundle main

## Build and test

Use Node.js 22 with npm from the project root.

    npm ci
    npm run check -- ram-mandir
    npm run dev -- ram-mandir

After the build, publish only projects/ram-mandir/dist using the other machine's hosting account. Alternatively, extract the responsive ZIP to a clean folder and publish its contents with index.html at the root. Preserve the licence file. Serve over HTTP or HTTPS. Do not deploy the full working directory, frame archive, review outputs, research, or Git bundle. Try a fresh tab at the base URL and another at #darshan. Check the mobile menu, swiping, reverse travel, the door opening and the closing circuit.

## Frame archive

From the project root, run the following. Replay and regeneration require locally installed Chrome. The check needs no browser. The replay output must be a new file.

    cd projects/ram-mandir
    node tools/archive.mjs --check
    node tools/replay.mjs web 4440 ../../singh.png
    node tools/replay.mjs mobile 12120 ../../portrait.png

Each frames directory contains 18 lossless PNGs and a compressed JSON array of 29,880 rows. The full manifest gives hashes, column order, dimensions and exact stop poses. For frame i the timestamp is i/120 seconds. Position drives the analytic camera, lamps, doors, priest and lighting. Seconds drive the crowd and flag. Heading and pitch are radians, vertical field of view is in degrees and distances are metres. The last timed sample precedes the exact 249-second endpoint, stored separately as stop 18. The tracks are production data. The browser renders geometry continuously and does not download the archive. Actual display rate varies with the GPU.

To deliberately replace the archives after editing the model or route, run node tools/archive.mjs and review all new images before committing. Different graphics drivers can produce different PNG bytes. The files are checked against the saved hashes and route coordinates.

## Guide

Upload BUILD-GUIDE.docx to Google Drive and open it with Google Docs. Keep BUILD-GUIDE.md as the editable text source. Neither file requires the private references. The instructions describe how to make a comparable study from scratch. The versioned 3D source is the route to the actual model. Check DESIGN-REVIEW.md for known limitations before publishing.

### Optional playback checks

After the build, from projects/ram-mandir run node tools/playback.mjs with Chrome installed. This measures camera advancement, pause and resume at the entrance, aarti and closing orbit. For pixel comparisons around the old reflection boundaries, run node tools/continuity.mjs and then node tools/continuity.mjs --phone. The phone test uses a portrait browser viewport.
