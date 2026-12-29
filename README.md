# The Unfolding Atlas

See the [current inventory, verification and limits](docs/content-release.md) and the [content authoring and recovery guide](docs/content-engine.md). Open **Study → Study paths → Lesson finder** for lessons, recordings, foundations, exam papers and language practice. Save individual lessons for offline use. Use the built preview below for the complete catalogue.

See the [earlier study paths and curriculum report](docs/education-release.md) for the previous inventory, assessment boundaries, sources and release checks. The [earlier curriculum review](docs/atlas-release.md) covers the previous expansion.

For learner-facing changes, start with [project instructions](AGENTS.md) and the [product design and browser verification standard](docs/product-design.md).

Learn English with Nim through picture play, stories, everyday lessons and English-first exam practice. Home offers a next step based on the learner’s goals and saved work. Study brings together reading, listening, conversations, grammar and vocabulary. Progress holds the mistake notebook, skill history and periodic check-ins.

[Play The Unfolding Atlas](https://phifin.github.io/fly-english-playground/).

In **Study → Study paths**, choose a starting point, practise individual skills or go straight to a project or paper. Open a skill on the map to see the evidence behind a suggestion. **Practice library** searches examples and passages separately from exams. Under **Account → Offline learning**, download Study paths and any other collections you plan to use away from a network.

Guest learning works on the device. The dedicated Firebase Spark project supports optional Google accounts, family approval and synchronization. A guardian can give a linked learner a task and read a weekly learning summary. See the [family guide](docs/family-guide.md) and [cloud setup and verification status](docs/production-status.md).

## Play locally

Use Node.js 24 or newer. The release build and its tests use a pinned copy of esbuild. The browser runs native ES modules.

```sh
npm ci --ignore-scripts
npm run build
npm run preview
```

Open **http://127.0.0.1:4173/** while the preview process is running. Create a
traveler, choose your experience and guidance language, then start exploring.
The optional short orientation suggests a practice range; every band is available.
Use `npm run dev` for a source preview without the installed offline release.
The preserved P0 light-and-mirror sandbox is at `/observatory.html`.

## Included

- Six regions, **24 expeditions, 120 activities and 24 optional route puzzles**:
  four expeditions and 20 activities in each A1–C2 practice band.
- Choice, constrained gaps, sentence construction, contextual matching, and
  rubric-based writing. Writing is self-reviewed; it is not automatically scored.
- Explanations, mistake repair, scheduled retrieval, a field journal, provisional
  placement and personalized practice suggestions. No certified CEFR scores.
- Independent Kids/Balanced/Serious, English/Vietnamese-assisted, quality and
  motion preferences. Changing them preserves evidence and accomplishments.
- IndexedDB profiles, guardian/dependent links, recoverable drafts, validated
  export/import and scoped offline assets after successful installation.
- Optional allowlisted Google/Firebase synchronization through the dedicated Spark project.
  Pending users stay signed in, request family access and recheck approval. A trusted
  owner can manage requests in the game once the reviewed rules are activated.
  A guardian manages dependent profiles under one cloud identity. Local profile
  selection is a convenience on a trusted browser, not a password boundary.
- Six original illustrated vocabulary items for adult-assisted shared play,
  stored separately from assessed language evidence.
- Six original graded readers, eighteen grammar notes, six branching dialogues, recorded dictation, three narrated stories and personal vocabulary retrieval.
- English-first practice for four exam tracks with contextual glosses, raw score history, preparation plans and four reserved checkpoints.
- Optional downloadable collections and exportable calendar reminders.

The [learning companion guide](docs/learning-companion.md) describes the library, assessment evidence, offline use and coverage limits.

## Verify and deploy

```sh
npm test
npm run validate:content
npm run build
npm run measure
```

`npm run test:browser` uses separately installed Playwright tooling against a
running built preview. It downloads nothing. The included GitHub Actions workflow
installs build and test tooling and requires browser/axe and Firestore rules checks
before deploying `dist/` to GitHub Pages. The repository and Pages setup are now
complete; the post-deployment job checks the actual URL and expected release ID.

Publish **only `dist/`**. Staging, docs, experiments, tests and learner exports
must not be published. Public game content includes answer keys. Learner data
stays in browser storage unless explicitly exported or synchronized.

- [Family guide](docs/family-guide.md)
- [Release report and remaining setup](docs/release-report.md)
- [Live deployment and cloud connection status](docs/production-status.md)
- [Static deployment and optional cloud setup](cloud/DEPLOYMENT.md)
- [Architecture](docs/architecture.md), [storage](docs/storage.md),
  [content and world contracts](docs/runtime-contract.md)
- [Current state and continuation instructions](docs/PROJECT_STATE.md)
- [CI verification](docs/ci-verification.md)

Native Luna prepares bounded educational batches in `data/staging/`. Sol reviews
the actual files and records accepted hashes before publication. Submitted
approval flags never authorize content. This autonomous workflow supersedes the
historical manual-handoff and milestone approval gates in Phase 1/P0 documents.
