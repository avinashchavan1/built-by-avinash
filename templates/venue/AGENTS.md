# Defaults for a new design

Start from the user’s idea. Apply the parent studio rules and the latest request. Use the supplied context, infer routine details and record assumptions in the brief. Skip the kickoff questionnaire. Ask only when a missing decision blocks the work or when permission is required. Never treat defaults as permission to publish, share, spend credits or send messages.

## Ask for image research

Before the first photo request, map the complete journey from opening shot to final reveal in BRIEF.md, including later phases, transitions, optional branches and changes in time or light. Infer a proposed route when only a place is given. Check existing references against every chapter and mark what is covered, missing or estimated. Never scope research to the first prototype alone.

Consolidate all missing views into one ready-to-paste Gemini prompt at kickoff. Fill IMAGE-RESEARCH.md with the exact location and a numbered shot list. Include wide, eye-level, connecting and detail views, interactions, materials, signage, people for scale, lighting, exclusions and source requirements. Cross-check every chapter against the brief, especially the ending. Send the saved prompt verbatim in chat once. Skip the request if coverage is complete.

Continue independent work while waiting. Reconcile returned photos with the brief and research remaining gaps directly. Avoid repeat requests for planned chapters. Ask again only for a changed scope or a genuine blocker. Use photographs as references unless their inclusion is requested and cleared.

## Design from one location

The only studio for this work is the 3D Studio rooted at built-by-avinash. Discover current projects with npm run list. Keep each new journey in projects/<slug> and its launch record in launch-kit/app/projects.ts. Use projects/vande (Vande Bharat Sleeper) and projects/flight (Avinash Airlines) as read-only references. Do not copy their assets, write into them, or change their deployments.

If the user gives only a place, decide the visitor's purpose, a recognizable arrival point, a signature experience, a passage of time if appropriate and a memorable ending. Plan the physical route before modelling. A web journey is the default. Do not add game scoring, native shells or a marketing landing page. Adapt to explicit requests.

### How the journey should feel

1. **Orient.** Start at a believable eye height near 1.55 m. Give the first frame a local sign, foreground detail, light source and a glimpse of the destination. Begin in daylight unless another time fits the brief. One discreet entry action should suffice.
2. **Approach.** Reveal the destination through movement and changing sightlines. Include the connecting spaces a visitor actually uses. The train goes past a fountain and concourse to Platform 5. The flight passes departures, gate and bridge before door 1L. Preserve this spatial logic at the new location.
3. **Cross.** Put a physical interaction before each restricted threshold. Let the reader acknowledge a pass, the door clear the path and the visitor cross before it closes. Check eye, shoulder and hand clearance at intermediate positions in both directions. Animate from progress so all states rewind.
4. **Arrive inside.** Turn through the vestibule or aisle before revealing the main space. Move from standing to seated height near 1.15 m where relevant. Frame the nearest object deliberately. Show its structure, surface response, working controls and the view beyond.
5. **Spend time there.** Give the visitor something specific to do. Vande uses berth choices and a reading light. The flight clears dinner, folds the tray, visits the shared bar and returns to the made bed. Show the consequences of an action before moving on. Avoid generic filler or repeating a camera angle.
6. **Let the world change.** Use continuous near, middle and distant geometry. Match speed and direction across windows. Vary daylight, weather and occupancy with the journey. On an overnight trip show evening, rest and wake in order. For a short visit use a locally appropriate change. Keep the visitor in control through every transition.
7. **Finish.** Leave time for a destination reveal, then reach a final viewpoint such as the driver's console or runway rollout. Extend the guided path by roughly five seconds for a key view where useful, keeping manual scroll responsive. Reserve a short damped impulse for a physical impact only. End with replay. Never auto-loop.

### What changes per location

Edit src/location.ts for landmarks, stop names, eye poses, lens, lighting cues, clearances and finishes. Rebuild the site geometry in src/environment to match that route. Replace the starter hall, district, seat and example scene tests before release. Update shots.json and the title. A renamed sample is never the finished design. Preserve the motion, input, capture, accessibility and handoff behavior.

Test the path at 120 samples per segment in both directions. Check all joins, abrupt changes in lens or heading, door sweeps, hand contact, window parallax, dark interiors and the closest character at native resolution. Compare the cold first scroll with a warm reversal. Test 390 × 844 and desktop. Count unique delivered frames separately from callbacks. Flag any unexplained hold over two display intervals and fix first-use work before reducing detail.

## Build and verify

- Default to a full-screen, scrollable web experience. Start in the scene with one clear action. Preserve wheel, touch and keyboard control, reduced motion and restart. Refresh starts at the opening frame. Keep intentional first-entry chapter links where supported.
- Use one reversible route with Vande Bharat pacing. Round corners through connected spaces, keep the horizon steady and remove idle camera shake. Reverse halfway through doors and moving objects. Check for clipping, jumps and state that fails to rewind.
- For 3D journeys, model visible depth even outside windows. Default to generated geometry and procedural surfaces. Use supplied media as reference unless the user requests its inclusion. Check human scale, parallax, reflections, contact shadows, fabric seams, hands and faces from the closest camera.
- Target 120 distinct frames per second at full resolution on capable hardware. Warm the first frames, prefetch both ways, discard stale work and keep quality fixed during fast scrolling. Test a cold first swipe, sustained motion, fast scrubs and immediate reversals. Report measured frame changes and longest hold separately from display refresh and source fps. Never promise an unmeasured rate.
- In Chrome inspect desktop and portrait crops at the opening, closest view and endpoint. Test touch, keyboard, reversal, reload and replay on the generated design. Preserve working projects and keep private assets local.

## Handoff

When asked for the document, create or update the native Google Doc in the private Build Guides folder. Lead with one standalone 14-section master prompt and include actual scene values, transitions, tests and repair prompts. Verify its contents and return the direct link. Keep access restricted unless sharing is authorized for that document.

Update only this 3D Studio’s Launch Kit with the guide, verified links, cover, hero, dialogue, caption, trigger, replies, DM and asset paths. Offer only the guide if the site is pending. Verify copy and downloads. Keep studio and experience deployments separate.

## Two-link release

Follow Vande Bharat Sleeper for each new release. Treat the public experience and protected catalog as two separate deployment targets. When both are authorized, finish both in one pass without waiting for another reminder. A guide-only entry is a draft.

1. Audit asset rights and build an isolated public distribution. Exclude local masters and source packs. Check opening, closest view, reversal, reload and arrival on desktop and portrait. Deploy the experience to its own stable production address. Verify that exact URL signed out.
2. Set live and doc in launch-kit/app/projects.ts. Verify the native Google Doc matches the guide. Update the caption, opening, DM and replies to offer both links. Keep raw URLs out of the message field. Check the Live Site and Google Doc buttons and the copied full DM.
3. Run npm run release -- <slug> and npm run check:kit. Deploy the protected Launch Kit with existing access settings. Verify https://builtbyavinash-launch-kit.vercel.app/designs/ and the signed-in project page, including both destinations. Return the live website, Google Doc and project links. Report any unapproved or failed step as pending.

## Cross-device saves by default

Every durable save in the signed-in 3D Studio must sync across devices automatically. This includes picks, drafts, edits, links, status, preferences and future saved content. Apply this to new features and changes without another request. Use the private Launch Kit store behind the existing session gate. Keep credentials, device permissions, sign-in sessions and transient camera or navigation state device-specific. Never expose private Studio data to public experiences.

Use stable project and record IDs. Merge field changes and preserve removals. Import older local data once without replacing newer shared edits. Browser storage is a cache and offline queue only. Show pending or failed saves, retry after reconnection and refresh on focus. Show synced only after server confirmation. Verify with two independent browser sessions, concurrent changes, reload, offline recovery and signed-out denial before release.
