# Vande Bharat Sleeper 4K playback

Visible Chrome 159 on an Apple M1 Pro with a 16-core GPU, 32 GB of memory and the built-in 3456 × 2234 display. The browser viewport was 1440 × 900 CSS pixels. The production build ran from a local static server. Timings describe this device and run. A 120 FPS target allows about 8.33 ms per frame.

## Bangalore to Mumbai

The route correction produced 12,436 HEVC frames at 3840 × 2160 and 120 FPS. The file is 618,285,014 bytes. The three-dimensional clearance check covered 42,389 generated scenery instances. In the packaged Chrome test the concourse traversed source indices 1532 to 2200 and back without a direction error. The door-side sign, Mumbai arrival label and portrait hall were visually checked. Reversal, Play handoff, boarding, look, tier switching, lighting, cab and portrait touch passed. Run tools/station-check.mjs with the local URL and --headed to reproduce the entrance check. The timing results below are from prior builds.

## Driver desk and landscape revision

The rebuilt HEVC master contains 12,436 frames at 3840 × 2160, 120 FPS, 103.633 seconds and 618,510,505 bytes. The original and revised pose tables match. The review viewer loaded all seven pairs at full source size on desktop and passed a mobile width check. The comparison frames are independent of the scene.

A foreground Chrome run reached the console and returned to the station with no decoder misses. The full-resolution source and 3840 × 2400 WebGL buffer stayed selected. Loading on the local server took 8.05 seconds.

| Motion | Distinct submissions | Updates/s | p95 | Largest submission gap | Largest callback gap |
|---|---:|---:|---:|---:|---:|
| Forward | 7,880 | 120.04 | 9.2 ms | 11.6 ms | 19.2 ms |
| Reverse | 7,883 | 120.05 | 9.2 ms | 16.7 ms | 19.7 ms |

The first full-route attempt encountered two long holds of 1.47 and 6.55 seconds and failed the direction assertion, even though callbacks continued and the decoder reported zero misses. The rerun logged input and completed both directions. The original cause is unconfirmed. This is not a guarantee of a locked display rate.

The separate short stress test recorded a first forward gap of 25.5 ms and a worst reverse interval of 9.3 ms. Prepared head-turn draws averaged 120.2, 120.0 and 120.1 per second at the door, aisle and side berth respectively. These numbers do not describe arbitrary live camera motion. The hardware and measurement limitations below still apply. The interaction test passed the Play handoff, reverse, boarding, camera look, tier change, lamp, blind, route to cab and portrait touch.

## Earlier stationary head turns and return to scrolling

The local 4K build retains the 3840 × 2160 source and 3840 × 2400 WebGL buffer. Startup took 7.72 seconds in this full-route run. The complete foreground wheel test reached the console and returned to the forecourt. Both legs recorded zero decoder misses and no intervening live frames.

| Direction | Distinct submissions | Changes per second | p95 gap | Peak gap | Peak callback gap |
|---|---:|---:|---:|---:|---:|
| Forward | 7,888 | 120.2 | 9.2 ms | 9.5 ms | 18.7 ms |
| Reverse | 7,882 | 120.1 | 9.2 ms | 16.7 ms | 12.8 ms |

The changes and gaps above use animation timestamps for different source indices. Callback gaps use the actual time between script callbacks. The reverse peak was a repeated frame near the console. These are browser measurements. They cannot establish a physical 120 Hz lock. Fast swipes intentionally skip intermediate source samples.

### Measured interaction windows

The first production stress run used ten 450-pixel wheel events per burst, alternating direction. Neither reverse burst exceeded 9.4 ms between changed samples. One initial forward gap reached 18.3 ms. Each drag started 1.4 seconds after a seek to allow capture. The following values use browser animation timestamps. Return includes the recentering and the first part of the next scroll.

| Location | Drag callbacks/s | Peak drag gap | Into drag | Back to scroll | Peak during return |
|---|---:|---:|---:|---:|---:|
| Boarding | 115.8 | 25.1 ms | 8.3 ms | 8.3 ms | 9.4 ms |
| Aisle | 120.0 | 9.4 ms | 9.0 ms | 9.2 ms | 9.4 ms |
| Berth | 120.2 | 9.4 ms | 8.3 ms | 8.3 ms | 9.3 ms |

The boarding drag had a 40.1 ms wall-clock callback gap. There is no guarantee that every frame arrives within 8.33 ms.

A separate run instrumented actual WebGL fullscreen draws during the prepared turn. Boarding logged 48 draws at 120.0/s, aisle 48 at 119.9/s and berth 49 at 119.9/s. All three returns peaked at 9.4 ms. The very short samples cover one mouse drag and release each.

### Quality and limits

The local build prepares a directional view from the real scene at an unchanged eye position. It uses six 4608 × 4608 faces, four-sample antialiasing and a wider boarding reflection. This uses about 486 MiB of additional colour storage plus temporary targets. A turn holds the eye fixed while recentering for 165 ms. The direct renderer remains available while preparation is incomplete, for motion, changed lighting, alternate tiers, touch-first devices and unsupported configurations. Performance on these paths can still be substantially slower.

The four test views took 0.80–1.31 seconds from seek to prepared state. A direct redraw at the same angle differed slightly due to sampling, reflection projection and view-dependent effects. Across the four CSS-resolution screenshot pairs the mean maximum RGB channel difference ranged from 0.51 to 2.17 levels out of 255. Fewer than 0.67% of pixels in each pair differed by more than 30 levels. These checks cover boarding, aisle, berth and daytime countryside. They do not establish pixel identity at every angle.

The production interaction test passed reversal, Play handoff, boarding, head turns, berth choice, lighting, blind, console and portrait touch. Reproduce with tools/turn-check.mjs and tools/pacing.mjs in separate foreground Chrome sessions.

## Previous full-resolution pacing pass

The complete foreground wheel run loaded in 7.74 seconds locally. It submitted 3840 × 2160 frames and retained a 3840 × 2400 live drawing buffer. No automatic quality reduction was enabled. The benchmark traversed the complete route in both directions with zero recorded cache misses during the sweeps.

| Direction | Submitted changes | Changes/s | p95 gap | Worst gap | Worst callback interval |
|---|---:|---:|---:|---:|---:|
| Forward | 7,959 | 121.5 | 9.2 ms | 17.7 ms | 26.1 ms |
| Reverse | 8,042 | 122.8 | 9.2 ms | 25.1 ms | 28.3 ms |

Changes/s uses browser animation timestamps and the source index submitted to the canvas. The last column measures elapsed wall time between callbacks. These are different measures. Neither establishes a physical display rate above 120 Hz or guarantees that each submitted frame reached the display. The two largest reverse gaps occurred near the console at the start of the return trip. An intermediate build recorded a 60.2 ms forward gap near startup before the first three groups were warmed under the loader. Browser and GPU scheduling still vary.

An initial burst test reproduced 55.8 and 58.6 ms between changed samples during reversal while animation callbacks continued within 15 ms. Reversals now move in the requested direction on the next available update. The previous group is retained while decoding the next one. Live rendering stages the stopped view, reuses static transforms for head turns and uses opaque depth rejection in the coach. The original movie and full-resolution render targets are unchanged.

### Fast reversals and live handoffs

The stress test sent four opposing bursts of ten 450-pixel wheel events. The two reverse bursts peaked at 9.4 and 11.1 ms between distinct samples. The forward bursts peaked at 25.0 and 16.1 ms. All four recorded zero cache misses. The test now waits for a cold seek to actually show the cached canvas before starting its timed input. An earlier fixed-delay attempt failed its initial direction assertion.

| Location | Live drag callbacks/s | Worst drag interval | Switch to live | Switch back | Worst during return |
|---|---:|---:|---:|---:|---:|
| Boarding | 82.7 | 24.5 ms | 8.3 ms | 11.6 ms | 18.9 ms |
| Aisle | 36.7 | 38.2 ms | 8.3 ms | 24.7 ms | 43.0 ms |
| Berth | 39.3 | 33.8 ms | 8.4 ms | 25.6 ms | 33.0 ms |

Switch intervals are the animation timestamp gaps across the change in canvas visibility. The return window includes the live turn back and resumed scrolling. The estimates include 210 ms after releasing the drag. They do not measure input-to-photon latency. Full-resolution live interaction remains below 120 FPS. A separate experiment drawing into the hidden canvas during recentering increased aisle switch intervals to 35.7 and 40.4 ms and was removed.

The production interaction test passed reversal, Play handoff, boarding, look, tier change, lighting, blind, cab and portrait touch. The complete movie decoder numbers further below are historical. This pass tested the Play handoff without remeasuring full movie playback.

## Earlier 4K scroll in both directions

The complete production build ran in foreground Chrome on the same machine. The test used real wheel events to travel from the forecourt to the console and back. Loading the local movie and warming the first group of frames took 9.17 seconds. Both passes used the original 3840 × 2160 samples throughout travel.

| Direction | Distinct canvas updates | Updates per second | p95 interval | Worst interval |
|---|---:|---:|---:|---:|
| Forward | 7,924 | 120.5 | 9.2 ms | 41.1 ms |
| Reverse | 7,904 | 120.2 | 9.1 ms | 41.7 ms |

The benchmark counts changes to the source frame index submitted to the canvas using browser animation timestamps. Timing variation can put this estimate slightly above 120. It does not measure physical panel refresh. Each sweep took about 66 seconds. Fast scrolling advances multiple source frames per update. A slow scroll can hold a frame. These averages include brief stalls.

Scrolling reuses the downloaded movie through WebCodecs. It keeps up to three groups of decoded frames in memory, which can consume several GB on the GPU. The standard landscape view uses this path in 4K mode on compatible browsers over HTTPS or localhost. Narrow views, changed camera angles and custom cabin settings use live WebGL. Unsupported decoding falls back to live rendering.

The final interaction pass verified a mid-scroll reversal, Play handoff, boarding, drag to look, both tiers, lamp, blind, cab walk and portrait touch. A separate high-density test passed the boarding button, door click, forward and reverse wheel travel, tap and swipe.

## Earlier preloaded Play path

FFprobe counted 12,436 HEVC packets in 103.633 seconds at 3840 × 2160 and 120 FPS. The pose table has one entry per source frame. The movie is 601,851,102 bytes. The browser fetched the full movie before enabling Play. The loader reached ready in 7.2 seconds locally. Remote transfer times depend on connection speed.

Chrome reported 12,436 total frames and 3 dropped frames. Total minus dropped divided by duration gives an estimated **119.97 FPS**. The 95th percentile interval between expected display timestamps was 16.8 ms. The longest was 24.2 ms. These are browser measurements. They do not measure physical panel scanout.

## Earlier live exploration

The 4K setting kept the live drawing buffer at 3840 × 2400 for this viewport. The camera preserves the live aspect ratio. The following tests used navigation keys to move across sections without the movie or screen capture.

| Section | Average FPS | Average ms | p95 ms | Worst ms |
|---|---:|---:|---:|---:|
| Platform | 82.4 | 12.1 | 17.1 | 17.5 |
| Boarding and aisle | 53.3 | 18.8 | 37.4 | 45.3 |
| Berth turn | 32.3 | 31.0 | 38.8 | 48.5 |
| Countryside and dusk | 30.9 | 32.4 | 39.2 | 97.4 |
| Return corridor | 41.0 | 24.4 | 37.6 | 45.5 |

Play can use the movie with the standard landscape camera in 4K mode. Looking around, using a different berth configuration or changing cabin settings uses live WebGL. Auto adapts resolution for interactive travel. Eco caps it at 960 pixels along the long edge. Portrait views use the live camera. Unsupported HEVC playback falls back to live rendering.

## Interaction checks

The short movie test verified preload, pause, resume and handoff to manual scrolling. The live test traversed the route in both directions, checked the chapter controls, alternate berth, lighting, blind, sound, cab access and a 390 × 844 emulated viewport. Boarding separately passed button, click, short wheel scroll, reverse, touch tap and swipe at a 3840-pixel buffer width. No physical phone was tested.

## Reproduce

Serve the complete dist directory on port 4181. Run these commands separately from the project directory.

```sh
node tools/pacing.mjs http://127.0.0.1:4181
node tools/scroll-bench.mjs http://127.0.0.1:4181 --headed --all
node tools/scroll-interactions.mjs http://127.0.0.1:4181
node tools/film.mjs http://127.0.0.1:4181 --headed --full
node tools/live-4k.mjs http://127.0.0.1:4181
node tools/boarding.mjs 'http://127.0.0.1:4181/?live'
node tools/continuity.mjs 'http://127.0.0.1:4181/?live'
```
