# Vande Bharat Sleeper

[App entry](../src/main.tsx) · [Brief](../BRIEF.md) · [Playback measurements](../PERFORMANCE.md)

The app builds one scene in order. The engine owns the renderer and camera. The primitives share the seeded material generator. The interior, exterior and Platform 5 builders record scene ranges for batching and reflections, so keep that construction order. Journey time, input and the change between live 3D and film stay in the entry module.

| Work area | Source |
| --- | --- |
| Rendering, common geometry and batching | [core](../src/core/) |
| Entrance, fountain, signs and platform | [station](../src/station/) |
| Coach, berths and driving desk | [train](../src/train/) and [materials](../src/materials/) |
| People, scenery and ambience | [passengers](../src/passengers/), [environment](../src/environment/) and [animation](../src/animation/) |
| Camera stops, head turns and travel | [camera](../src/camera/) |
| 4K decoding and scroll navigation | [playback](../src/playback/) |
| Controls and styling | [ui](../src/ui/) |

Run `npm run check -- vande` from the studio root. Serve the resulting dist folder over HTTP. For the local 4K build, keep journey.mp4 and frames.json together in public/ride before building. The public edition uses live 3D. Test both paths after camera or playback changes.

From projects/vande with dist served on port 4181, run the following separately.

```sh
node tools/film.mjs http://127.0.0.1:4181 --full
node tools/scroll-interactions.mjs http://127.0.0.1:4181
node tools/entry-check.mjs
```

Exercise the whole route in live 3D without loading the film and check B1 boarding with mouse, wheel, tap and swipe.

```sh
node tools/continuity.mjs 'http://127.0.0.1:4181/?live'
node tools/boarding.mjs 'http://127.0.0.1:4181/?live'
```
