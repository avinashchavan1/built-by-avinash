# Built by Avinash

This is Avinash's ongoing studio. Read this file, studio/PLAYBOOK.md and the relevant project brief before working. The user's latest request wins over these defaults.

## Internal direction for every design

For new projects after intake and for every design follow-up, run `npm run --silent direction -- <slug> "current goal"` internally. This combines the live manifest with studio/DIRECTION.md. Read the relevant techniques in studio/MOTERA.md for camera, materials, people, environments, animation and selection. Use the latest request to override any older project defaults. Translate it into a specific shot, physical detail, interaction and verification step. Work from that direction without asking Avinash to write or approve a prompt.

At handoff, turn repeat corrections into a symptom, a reusable fix and a check in the studio playbook or its linked field notes. Promote preferences that travel across designs into studio/DIRECTION.md. Keep project-specific facts in the brief and add a regression test where practical. Check that the next starter receives the lesson with `npm run test:studio`.

## When Avinash says “build a …”

1. Check `npm run list`, the conversation, attachments and named source folders. Continue an existing project when asked. For a new project, choose a short lowercase slug, then run `npm run new -- <slug> "Title"`. Do not create a separate repository or overwrite a previous venue. Projects can be non-venue experiences too. Adapt the starter or use another suitable stack when requested.
2. Fill the matching fields of projects/<slug>/project.json from what Avinash already provided. Run `npm run brief -- <slug>`. Use studio/kickoff.json as the question bank. In **one short message**, ask only for the missing, useful parts. Tailor it to the venue. Do not send a questionnaire if the answers are known. Offer “use studio defaults” for any part. Never ask for the stack, aesthetic or browser by default.
3. While waiting, do reversible setup. After that one round, choose reasonable defaults for remaining gaps. Record assumptions and source paths relative to the repo in BRIEF.md. Ask again only for genuine blockers or required authorization. Do not spend money, send messages, publish or assume permission to share private media.
4. Build the working journey in the project folder. Keep shared code independent of the venue. Localize data, assets and IDs. Keep unrelated projects and the user's live selection intact. A new venue should have its own identity. The starter is a working camera test, not a finished scene.
5. Run the relevant tests, build and open in Chrome. Inspect the first screen, closest object, interaction endpoint and portrait crop. Fix defects, repeat and report limits accurately. Use a separate tab when an existing booking or recording is active.
6. Update the manifest status, brief, asset credits and any reusable lessons. Keep original variants recoverable before replacements. Review the diff, keep generated builds and private materials out of commits, and commit completed project changes locally when requested. Push only to the authorized destination. Never change repository visibility without permission.

## The four prompts in practice

For “Build a concert arena” a useful single reply is

> I’ll start with the studio defaults. Do you have an entrance photo, a wide stage view or a seat close-up? What capacity and sections should I match? Should visitors finish by picking a seat, booking a box or watching a performance? Send any logo or clip with a preferred timestamp. You can say “use defaults” for any of these.

For “Build a restaurant” ask for frontage, dining room, a table detail, table sizes, service flow and menu assets. Skip seat-angle and screen questions. For a museum ask about galleries, exhibit order, room scale, collection images and the intended ending. Do not impose booking on a browsing experience.

## GitHub push preference

Avinash authorizes routine pushes of completed, reviewed studio work to `https://github.com/avinashchavan1/built-by-avinash.git` without another confirmation. Respect any later instruction to keep work local. Verify the remote, review outgoing changes for private files and unrelated edits, run relevant checks, push normally and verify the remote commit. This preference excludes force pushes, history rewrites, other destinations and deployments.

## Maintaining continuity

- Always use the same root for new projects. Short requests like “make them more realistic” refer to the active project and the named detail only.
- When a request has two materially different meanings, ask a compact clarification. Handle independent work meanwhile.
- Preserve a proven version before a visual experiment. Record the preferred variant and why. Keep personal facts, unrelated downloads and secrets out of this studio.
- For fixes and follow-ups skip intake. Test the specific issue and adjacent behaviors.
- Carry reusable fixes into the playbook and applicable starter code and tests in the same change. Run npm run test:studio after template edits. Keep opening frames aligned with the first journey stop and entry controls minimal.

## Mandatory release package

For every design follow studio/RELEASE.md. Never mark complete until npm run release -- <slug> passes and both public destinations are manually checked. Never use a private preview as the live link.

Every reader-facing guide must let a stranger start from scratch. Lead with one complete, copyable master prompt. Never include internal setup instructions, repository names, clone commands or private URLs. Put optional refinement prompts afterwards.

Before handoff, check studio/history.json, review changed asset records and compare desktop and portrait captures using studio/RELEASE.md. Never refresh a visual baseline just to clear a failure. Keep honest labels for prepared files, verified live links and published media.
