# Aurelle Cinema

[App entry](../src/main.tsx) · [Brief](../BRIEF.md) · [Visitor controls](../README.md)

- [Cinema](../src/cinema/) builds the foyer, auditorium and projection. [People](../src/people/), [materials](../src/materials/) and [audio](../src/audio/) supply the guests, surfaces and sound.
- [Camera](../src/camera/) owns the flight and director sequence. [Booking](../src/booking/) contains seat data, comparison and tickets. [UI](../src/ui/) owns the lens controls and page styling.

From the studio root run `npm run check -- aurelle` or `npm run export -- aurelle`. After export run `node tests/booking-check.mjs` from projects/aurelle. The public build uses the reviewed Solar Drift assets. Keep the supplied local trailer separate.
