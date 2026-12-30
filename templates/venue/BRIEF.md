# {{TITLE}} journey brief

Read AGENTS.md and fill project.json from the request and inferred defaults. Record only project-specific details below.

## Intent and final action

## Location decisions

Infer these from the request. Mark estimates and document exceptions.

- Arrival landmark, route and reason for visiting
- Physical thresholds and clearance checks
- Local materials, human scale, light direction and time progression
- Signature action, closest detail, return path and final reveal
- Mobile framing, restart, first-swipe latency and worst measured hold

## Full journey photo coverage

Before asking for photos, add one row per planned chapter and transition through the final reveal. Include later phases. Match every missing view to a numbered item in the single Gemini prompt in IMAGE-RESEARCH.md.

| Chapter and action | Angles, details and light | Existing references | Missing shots and prompt numbers |
| --- | --- | --- | --- |

## Reference details to match

## Guest journey and interaction states

## Asset sources, credits and sharing limits

## Assumptions and decisions

## Chrome checks, remaining gaps and handoff

## Opening check

Record the first stop, focal point and single entry action. Verify that reload opens there without a camera jump. Check the landscape and portrait crops and return path.

## Required release

Complete studio/RELEASE.md and run npm run release -- <slug> before marking ready.

Every new guide begins with one standalone master prompt for an empty folder. Replace every placeholder with project-specific instructions before release. Keep optional follow-ups after END PROMPT. The Google Doc and /guide must match. Test Copy Master Prompt in a blank session.

Keep guideVersion 2 in project.json. Fill all 14 numbered sections with tested project values and reproducible instructions. Preserve their order and adapt the content to this app. Follow the detailed guide checks in studio/RELEASE.md.

## Studio checks

Record the two approved viewpoints, nearest moving detail, return path and slowest segment. Update shots.json to match the live camera path. Add each runtime asset and its source, terms and content hash to rights.json after review. Keep restricted material local. See studio/RELEASE.md for the commands.

[App structure and commands](docs/README.md)

## Shared camera defaults

Keep the opening view on reload and test immediate reversal with wheel and touch. Use the shared Vande Bharat motion curve. Check for parallax through windows. Measure unique frames during both sustained movement and fast jumps at full resolution on a 120 Hz display.

For a fixed camera route that needs prepared frames, run `node tools/prepare.mjs` from the project directory on a Mac with Chrome and FFmpeg VideoToolbox. Restart Vite to load the generated tracks. Use `?live` to inspect geometry or edit the path. Regenerate after changing the camera or scene. Keep generated tracks local unless cleared for release.

## Release verification

Record the public website, verified Google Doc, protected Launch Kit project URL and the desktop and portrait checks. Check Live Site and Google Doc links in the production catalog and copy the full DM. Keep this pending until both destinations work.
