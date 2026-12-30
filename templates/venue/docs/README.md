# App structure

Run these commands from the studio root.

```sh
npm run dev -- {{SLUG}}
npm run check -- {{SLUG}}
npm run export -- {{SLUG}}
```

- [src/main.tsx](../src/main.tsx) mounts this app. [core](../src/core/) connects its scene, journey state and controls.
- [camera](../src/camera/) owns the stops, transitions and capture poses. Keep the opening lens and first stop aligned.
- [environment](../src/environment/) holds the starter scene. Replace it with this design's geometry. Add feature folders as needed.
- [ui](../src/ui/) owns controls and styling. Start with a single entry action.
- [tests](../tests/) holds journey checks. The studio runs them through [test.mjs](../test.mjs).
- Keep runtime assets in public/ and record their rights in rights.json. Put local processing scripts in tools/. Keep private inputs out of public/ and version control.
- Keep this app independent of sibling projects. Use shared/ for reusable studio code. Dependencies and commands come from the studio root.

Record decisions in [BRIEF.md](../BRIEF.md). Keep [BUILD-GUIDE.md](../BUILD-GUIDE.md) self-contained for readers. Update shots.json before making a reel.

## Moving the journey to another location

Read the generated AGENTS.md and BRIEF.md. Start with the location name in project.json. Author the stops, architectural anchors, material palette and timed states in src/location.ts. Use metres, radians for heading and pitch, and degrees for vertical field of view. A stop ID becomes a direct link such as #seat. Keep IDs unique and use continuous angles through turns.

Replace the demonstration hall in src/environment/Gallery.tsx, including its scene animation. Keep its objects coupled to the same route position used by src/camera/JourneyCamera.tsx. Replace the sample gate, chair and light assertions in tests/journey.mjs with equivalent checks for the new design. Set shots.json to real positions in that route. Test replay, portrait framing, both directions and first use before baking final media.

The example supports wheel, swipe, arrow keys, Home, End and H. A new chapter link opens at its stop. Refresh starts at the entrance. Narrow portrait views use the live scene with the portrait lens. Use a dedicated portrait track if an authored location cannot sustain the target in live mode.
