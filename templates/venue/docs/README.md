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
