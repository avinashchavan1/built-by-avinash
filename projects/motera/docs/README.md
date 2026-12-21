# Motera

[App entry](../src/main.tsx) · [Brief](../BRIEF.md) · [Project rules](../AGENTS.md)

- [Stadium](../src/stadium/) and [environment](../src/environment/) build the venue. [Core](../src/core/) owns compositing.
- [Camera](../src/camera/) handles the journey, tracking and seat views. [Booking](../src/booking/) owns the inventory, map and ticket data.
- [Practice](../src/practice/) owns delivery timing. [Players](../src/players/) and [materials](../src/materials/) handle appearance. [UI](../src/ui/) contains the stylesheet.

From the studio root run `npm run check -- motera` or `npm run export -- motera`. After export run `node tests/journey-check.mjs` and `node tests/seat-lens-check.mjs` separately from projects/motera. Keep licensed assets at the paths listed in rights.json. The private replay is local only.
