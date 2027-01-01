# Built by Avinash

A shared home for immersive venues and interactive projects. Start a Codex session in this folder and say what to build. For example, **“Build a 2,000-seat live music venue in Bengaluru with a backstage entrance.”** The generator applies studio defaults without a questionnaire. Record any assumptions in the project brief.

[Studio instructions](AGENTS.md) · [Production playbook](studio/PLAYBOOK.md) · [Kickoff questions](studio/kickoff.json) · [Aurelle Cinema](projects/aurelle/README.md)

## Content plan

[Reel backlog](studio/reel-ideas.html) · Use the [signed-in Idea Vault](https://builtbyavinash-launch-kit.vercel.app/ideas/) for a shared shortlist. The standalone HTML file has local storage only. Original concepts 01–25 and second batch 26–45 include sources, hooks, interactions and production notes. Brainstorm 46–55 includes our ten new pitches. Research 56–63 links to inspiration for each original challenge. Links show the premise, not predicted performance. Keep IDs stable for saved picks.

## Start here

Use Node 22.12+ and npm. From the repository root run

```sh
npm ci
npm run list
npm run dev -- aurelle
```

Open the local URL printed by Vite in Chrome. The original cinema is in `projects/aurelle`, including the Blender source, local trailer, textured guests, both guest backups, booking flow and Director mode. See the [cinema brief](projects/aurelle/BRIEF.md) for decisions and boundaries.

## Carry design decisions forward

Codex uses [the internal prompt](studio/DIRECTION.md) and [Motera techniques](studio/MOTERA.md) for new work and revisions. The direction command reads the latest manifest without editing the project or contacting a service. For example, to inspect the brief for a specific change, run

```sh
npm run --silent direction -- motera "Make the suite seating feel upholstered from the aisle"
```

For a separate repository, copy the generic `studio/DIRECTION.md` and `studio/MOTERA.md` into its studio folder and tell its AGENTS.md to read them for each design. The generated direction includes project references, so keep it with that project. Changes to this studio apply on the next run here. Independent copies need updating separately.

## Start a new project

```sh
npm run new -- night-arena "Night Arena"
npm run brief -- night-arena
npm run dev -- night-arena
```

This creates a runnable React and Three.js walkthrough with a reversible route, doors, seating, changing light and replay. See [the experience audit](studio/EXPERIENCE-AUDIT.md) for the location workflow. Edit the new project's `project.json` and `BRIEF.md`. The folder name is its permanent identifier. Discovery uses the manifests, so there is no manual registry to update. Slugs cannot contain paths or overwrite an existing folder.

Each design is an independent app under `projects/<slug>/`. It has its own HTML entry, source, tests, assets, manifest and build output. The studio supplies the dependency installation, command runner and reusable libraries.

| App path | Responsibility |
| --- | --- |
| `src/main.tsx` and `src/core/` | Mount the app and connect state to the scene |
| `src/camera/` | Camera stops, travel and capture |
| `src/environment/` | Starter scene and geometry |
| `src/ui/` | Controls and styles |
| `tests/` and `test.mjs` | Project checks and their studio entry point |
| `docs/` | App structure and commands for this design |
| `public/` and `tools/` | Runtime files and local production scripts |

Add feature folders for each design as it grows. Keep the brief, guide, rights records and shot list at the app root. See the existing app maps for [Aurelle](projects/aurelle/docs/README.md), [Motera](projects/motera/docs/README.md) and [Vande](projects/vande/docs/README.md).

| Command | Outcome |
| --- | --- |
| `npm run list` | Discover projects and status |
| `npm run brief -- <slug>` | Show inferred fields. Add `--questions` for optional prompts |
| `npm run direction -- <slug> "goal"` | Generate internal design direction from the current project |
| `npm run test -- <slug>` | Run project checks |
| `npm run build -- <slug>` | Type-check and create a production build |
| `npm run check` | Test and build every project |
| `npm run test:studio` | Create, test and export an isolated temporary venue |
| `npm run export -- aurelle` | Produce the self-contained `outputs/aurelle/Aurelle.html` |
| `npm run export -- <slug>` | Run a project's build.mjs exporter or copy its web bundle into outputs/<slug> |

For a normal web bundle use an HTTP server. Only projects with a dedicated offline exporter can be opened directly as HTML. Source and tests are tracked. Dependencies, exports and temporary captures stay local.

## Where things go

- `projects/<slug>/` holds that experience's source, brief, manifest, test.mjs, assets and optional exporter.
- `templates/venue/` is the starting point for new experiences. Template changes never rewrite existing work.
- `shared/` holds reusable, tested code. The same sightline calculation powers Aurelle and the starter.
- `studio/` records defaults, design lessons and reusable questions. Codex reads the root AGENTS.md when working in this repo.
- `tools/` contains the project generator, runner and studio tests.

This GitHub repository is public. Keep saved workspace data, credentials and unpublished material outside Git. The supplied trailer and poster frames are for private preview. Check permissions before distributing a build or Reel. Preserve scan credits. Put future unapproved media under a project's ignored private/ or raw/ folder. For large collections keep originals in approved storage and track an asset manifest with reproducible derivatives.

## Launch Kit

Run npm --prefix launch-kit ci and npm run kit. Open http://localhost:4321. Follow [the release checklist](studio/RELEASE.md) for every design.

## Releases and reuse

The [release workflow](studio/RELEASE.md) covers asset records, public editions, Chrome baselines, motion benchmarks, vertical Reels and publishing. Run `npm run kit` after installing Launch Kit dependencies and open [Release desk](http://localhost:4321/releases). Read [studio history](studio/history.json) for transferable lessons. Projects can share [materials and camera presets](shared/craft.ts) and [rigged humans](shared/people.ts).

The public Motera experience uses the licensed club tracks with authored approach and keeper movement. The Vande live experience works without its optional local 4K master. Build the public editions with `npm run public -- motera` and `npm run public -- vande`. Keep source captures and production credentials outside version control.
