# Built by Avinash

This is Avinash's ongoing studio. Read this file, studio/PLAYBOOK.md and the relevant project brief before working. The user's latest request wins over these defaults.

## Scope of this 3D Studio

“Our studio” means this repository and its own Launch Kit. Discover its projects with npm run list. The reference set is Aurelle, Motera, Vande Bharat Sleeper, Avinash Airlines and Gully Cricket. Keep other repositories, their catalogs, numbering, credentials and deployments outside this workflow. Use projects/vande and projects/flight as read-only examples unless Avinash explicitly requests edits to one of them. For new locations follow templates/venue/AGENTS.md and studio/EXPERIENCE-AUDIT.md.

## Internal direction for every design

For new projects after creation and for every design follow-up, run `npm run --silent direction -- <slug> "current goal"` internally. This combines the live manifest with studio/DIRECTION.md. Read the relevant techniques in studio/MOTERA.md for camera, materials, people, environments, animation and selection. Use the latest request to override any older project defaults. Translate it into a specific shot, physical detail, interaction and verification step. Work from that direction without asking Avinash to write or approve a prompt.

At handoff, turn repeat corrections into a symptom, a reusable fix and a check in the studio playbook or its linked field notes. Promote preferences that travel across designs into studio/DIRECTION.md. Keep project-specific facts in the brief and add a regression test where practical. Check that the next starter receives the lesson with `npm run test:studio`.

## Ask for image research

Before the first photo request, map the complete journey from opening shot to final reveal in BRIEF.md, including later phases, transitions, optional branches and changes in time or light. Infer a proposed route when only a place is given. Check existing references against every chapter and mark what is covered, missing or estimated. Never scope research to the first prototype alone.

Consolidate all missing views into one ready-to-paste Gemini prompt at kickoff. Fill IMAGE-RESEARCH.md with the exact location and a numbered shot list. Include wide, eye-level, connecting and detail views, interactions, materials, signage, people for scale, lighting, exclusions and source requirements. Cross-check every chapter against the brief, especially the ending. Send the saved prompt verbatim in chat once. Skip the request if coverage is complete.

Continue independent work while waiting. Reconcile returned photos with the brief and research remaining gaps directly. Avoid repeat requests for planned chapters. Ask again only for a changed scope or a genuine blocker. Use photographs as references unless their inclusion is requested and cleared.

## When Avinash says “build a …”

1. Check `npm run list`, the conversation, attachments and named source folders. Continue an existing project when asked. For a new project, choose a short lowercase slug, then run `npm run new -- <slug> "Title"`. Do not create a separate repository or overwrite a previous venue. Projects can be non-venue experiences too. Adapt the starter or use another suitable stack when requested.
2. Start from the idea alone. Use the conversation and existing assets to fill project.json, infer ordinary details and record assumptions in BRIEF.md. Follow templates/venue/AGENTS.md. Skip routine kickoff questions. Use npm run brief -- <slug> --questions only when Avinash wants a questionnaire.
3. Ask only for a genuine blocker or required authorization. Continue independent work while waiting. Do not spend money, send messages, publish or assume permission to share private media.
4. Build the working journey in the project folder. Keep shared code independent of the venue. Localize data, assets and IDs. Keep unrelated projects and the user's live selection intact. A new venue should have its own identity. The starter is a working camera test, not a finished scene.
5. Run the relevant tests, build and open in Chrome. Inspect the first screen, closest object, interaction endpoint and portrait crop. Fix defects, repeat and report limits accurately. Use a separate tab when an existing booking or recording is active.
6. Update the manifest status, brief, asset credits and any reusable lessons. Keep original variants recoverable before replacements. Review the diff, keep generated builds and private materials out of commits, and commit completed project changes locally when requested. Push only to the authorized destination. Never change repository visibility without permission.

## GitHub push preference

Avinash authorizes routine pushes of completed, reviewed studio work to `https://github.com/avinashchavan1/built-by-avinash.git` without another confirmation. Respect any later instruction to keep work local. Verify the remote, review outgoing changes for private files and unrelated edits, run relevant checks, push normally and verify the remote commit. This preference excludes force pushes, history rewrites, other destinations and deployments.

## Maintaining continuity

- Always use the same root for new projects. Short requests like “make them more realistic” refer to the active project and the named detail only.
- Ask for clarification only if ambiguity blocks safe progress. Handle independent work meanwhile.
- Preserve a proven version before a visual experiment. Record the preferred variant and why. Keep personal facts, unrelated downloads and secrets out of this studio.
- For fixes and follow-ups skip intake. Test the specific issue and adjacent behaviors.
- Carry reusable fixes into the playbook and applicable starter code and tests in the same change. Run npm run test:studio after template edits. Keep opening frames aligned with the first journey stop and entry controls minimal.

## Mandatory release package

For every design follow studio/RELEASE.md. Never mark complete until npm run release -- <slug> passes and both public destinations are manually checked. Never use a private preview as the live link.

Every reader-facing guide must let a stranger start from scratch. Lead with one complete, copyable master prompt. Never include internal setup instructions, repository names, clone commands or private URLs. Put optional refinement prompts afterwards.

Before handoff, check studio/history.json, review changed asset records and compare desktop and portrait captures using studio/RELEASE.md. Never refresh a visual baseline just to clear a failure. Keep honest labels for prepared files, verified live links and published media.

## Build guide handoff for every design

Treat “make the document” as a request for a native Google Doc and a complete Built by Avinash entry. Use the Vande Bharat format with a standalone 14-section master prompt, precise motion and scene data, tests and repair prompts. Keep the source guide with the design. Find the existing Google Doc by its stored ID before creating one in the private Build Guides folder. Update it in place on revisions. Verify the saved text against the source and return the direct Google Docs link in chat. Local exports are optional.

Update only this 3D Studio’s Launch Kit with the verified Doc URL, title, route, hero, 1080 × 1920 cover, two-line dialogue, caption, trigger, DM, follow gate, replies and real asset paths. Keep the local project ID and catalog number stable. Only include a live experience link when verified. Test the entry and its copy actions. Keep document sharing, studio deployment and experience deployment separate. Apply only authorized permissions to the individual document and leave its folder private. Report any pending step.

## Two-link release

Follow Vande Bharat Sleeper for each new release. Treat the public experience and protected catalog as two separate deployment targets. When both are authorized, finish both in one pass without waiting for another reminder. A guide-only entry is a draft.

1. Audit asset rights and build an isolated public distribution. Exclude local masters and source packs. Check opening, closest view, reversal, reload and arrival on desktop and portrait. Deploy the experience to its own stable production address. Verify that exact URL signed out.
2. Set live and doc in launch-kit/app/projects.ts. Verify the native Google Doc matches the guide. Update the caption, opening, DM and replies to offer both links. Keep raw URLs out of the message field. Check the Live Site and Google Doc buttons and the copied full DM.
3. Run npm run release -- <slug> and npm run check:kit. Deploy the protected Launch Kit with existing access settings. Verify https://builtbyavinash-launch-kit.vercel.app/designs/ and the signed-in project page, including both destinations. Return the live website, Google Doc and project links. Report any unapproved or failed step as pending.

## Cross-device saves by default

Every durable save in the signed-in 3D Studio must sync across devices automatically. This includes picks, drafts, edits, links, status, preferences and future saved content. Apply this to new features and changes without another request. Use the private Launch Kit store behind the existing session gate. Keep credentials, device permissions, sign-in sessions and transient camera or navigation state device-specific. Never expose private Studio data to public experiences.

Use stable project and record IDs. Merge field changes and preserve removals. Import older local data once without replacing newer shared edits. Browser storage is a cache and offline queue only. Show pending or failed saves, retry after reconnection and refresh on focus. Show synced only after server confirmation. Verify with two independent browser sessions, concurrent changes, reload, offline recovery and signed-out denial before release.
