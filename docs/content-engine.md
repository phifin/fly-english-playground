# Maintaining the Atlas content library

Start with the [inventory and release evidence](content-release.md). The previous application distributed a module-based curriculum, static JSON catalogues and optional recordings with the offline manifest. Its field and focused practice readers already loaded books on demand. Growing this structure by a factor of ten would exceed the old combined offline and file limits. The new register accepts small authoring batches and large collections. Publications keep the existing interfaces for old lessons and add a content-addressed store outside the offline installation.

```mermaid
flowchart TD
 A[Original lessons, scripts, papers] --> C[NDJSON and verified MP3 files]
 B[Licensed snapshots and checksums] --> D[Local extraction and SQLite deduplication]
 D --> E[Immutable compressed books and batch metadata]
 C --> F[Schema, links, collisions, rights, scoring]
 E --> F
 F --> G{Editorial review}
 G -->|Hold| H[Revise candidates and repeat blind checks]
 H --> F
 G -->|Accept| I[Append receipt with parent and input hashes]
 I --> J[Build indexes, independent reserved papers and hashed volumes]
 J --> K[Validate artifact and learner journeys]
 K --> L[Cloudflare assets and independent Git backup]
 L --> Q[Pages frontend and production readback]
 Q --> M[Lesson finder and exam room]
 M --> N[Verified recent and pinned public bytes]
 M --> O[Private event history in IndexedDB]
 O --> P[Existing optional owner-scoped backup and sync]
```

## A normal data change

1. Identify the teaching decision, who needs it, prerequisite skills, independent use and expected evidence. Review the existing skill owners and `node scripts/catalogue/register.mjs status`. The file list distinguishes recognized unregistered inputs. A draft has no public effect. Keep raw files, embargoed material, contact details, credentials and private notes outside the checkout. Git history is public.
2. Use a fresh `content/sources/<family>/<slug>.ndjson` below 32 MiB, UTF-8, one JSON object per line. The [validator](../scripts/catalogue/schema.mjs) is the format reference. Start from an existing [text lesson](teaching.md), [listening script](listening.md) or [paper](sections.md). Assign a unique lowercase ID, positive version starting at 1, kind, English and Vietnamese title, estimated level, existing paths, skills, source, license, review record and body. Common text is normalized to NFC. The source digest covers exact bytes. A change in an accepted file blocks publication.
3. For lessons supply a goal, explanation, worked example and reason, first hint, four or more distinct tasks, transfer prompt and model. Mark prerequisite lesson IDs in `body.requires`. A new foundation declares one unique `body.skill`. A new recorded lesson includes transcript, verbatim evidence per answer, credits, measured duration and MP3 filename. For papers supply supported task types, documents, traceable sources, keys, accepted variants, feedback and timings. Isolate reserved checks. Submission of an arbitrary new license or interaction is intentionally rejected until there is a reviewed adapter.
4. Review actual displays without showing the reader the key. Test alternatives, evidence, context dependence, age, level, Vietnamese, distractors and the recovery after a wrong answer. Include atypical topics and long examples. Recheck the whole affected family after a systematic finding. An unsupported claim, unresolvable disagreement or missing right keeps the affected material outside acceptance. Record the reason, source hash and scope of exclusions in the review record. A receipt documents a decision. An automated check cannot attest to reviewer independence.
5. Run the following with Node 24 from the repository root, substituting the new file and the actual review reference. The audio and paper guides cover additional collection checks.

```sh
file=content/sources/teaching/new-topic.ndjson
node scripts/catalogue/register.mjs inspect "$file"
node scripts/catalogue/register.mjs accept "$file" --review "Review file, edition, reader, fixes and scope of the fresh checks"
node scripts/catalogue/register.mjs status
node scripts/catalogue/register.mjs inspect
mkdir -p artifacts
node scripts/release-inventory.mjs > artifacts/inventory.json
npm test
npm run build
node scripts/catalogue/capacity.mjs
npm run preview
```

Stage just the reviewed data, media, receipts and review evidence. Verify the index, rehearsal restrictions, a correction, a saved draft and an offline visit before pushing through [the release workflow](../.github/workflows/pages.yml). Use a built preview for this collection. The source-only development server does not generate the catalogue. The browser scripts use the environment shown in the workflow. CI also checks credential patterns, the baseline upgrade and the Firestore and Auth emulators. Use the release ID from the actual build in `ATLAS_EXPECTED_RELEASE` and the mounted site URL in `ATLAS_URL`. Run `node scripts/verify-deployment.mjs` and `node scripts/browser-books.mjs`. Confirm the live UI and workflow outcome. A new receipt by itself does not change the site.

## Large collections

The [Wikipedia snapshot](https://huggingface.co/datasets/wikimedia/wikipedia) is pinned by 42 parquet paths and SHA-256 hashes. The [attribution notice](../content/NOTICE.md) explains signed article identifiers, titles, author histories and share-alike adaptation terms. See [Wikimedia reuse terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The downloadable objects contain selected language examples only. Use an external workspace for the full inputs, dictionaries and extraction database.

```sh
stage=$(mktemp -d)
python3 scripts/catalogue/acquire.py "$stage" simple $(seq 0 40)
python3 scripts/catalogue/extract.py "$stage" simple $(seq 0 40)
python3 scripts/catalogue/recover.py "$stage" simple $(seq 0 40)
python3 scripts/catalogue/survey.py "$stage"
python3 scripts/catalogue/pack.py "$stage"
python3 scripts/catalogue/refine.py "$stage"
python3 scripts/catalogue/recheck.py "$stage/staged/refined.json" "$stage/staged/checked.json"
ATLAS_SHORT=1 python3 scripts/catalogue/extract.py "$stage" simple $(seq 0 40)
python3 scripts/catalogue/short.py "$stage"
```

Use Python 3.11+ with DuckDB for parquet. These are acquisition and candidate preparation commands. The stored approved objects remain authoritative. Rerunning the evolving filters may generate a different candidate cut. The concise pass compares against the accepted encyclopedia. Another snapshot needs its own pinned manifest and review. Candidate objects can be written locally without being approved. Move the selected manifest into a new `content/batches/<slug>.json` with a fresh ID. Include only its referenced objects in Git. A new collection on the same schema requires no client changes.

Each book manifest entry carries a SHA-256 digest, level and subject, number of excerpts and per-mode counts. Rows retain page ID, title, actual sentence and preselected mode, start and length tuples. The renderer can recover the original line verbatim. One span cannot be used twice in that sentence. Count each fixed checked span once. The validator reconstructs each prompt, tests options and letters, verifies coverage of every round and rejects normalized duplicate passages across active archives. The authoring survey separately compares old material, repeated sentence frames, long shared windows and repeated local targets. These heuristics can miss a paraphrase. The membership filters used for the short pass may discard useful candidates. New custom adapters need equivalent comparisons against earlier public collections. For an extra blind sample run `node scripts/catalogue/blind.mjs content/batches/brief.json fresh-seed 3`, then append the file of responses to the command. The printed packet excludes voice-dependent dictation.

### Correcting an excerpt collection

For a wording concern, evaluate the original collection with `node scripts/catalogue/editorial.mjs encyclopedia` or substitute `brief`. Check the exclusions against the sampled prompts and inspect false positives. The `--stage` flag writes a separate proposed manifest for a revision. It preserves the source objects and never overwrites a differing proposal. Future revisions can use the same format, each with a fresh ID and the active predecessor. Run the blind sample on the proposed file and review the entire affected family before accepting the change. The original example uses the same source SHA-256 values and adds the fifth field on changed books. This array lists strictly increasing zero-based row numbers to skip. Recompute the visible row count and every mode count. The validator, blind sampler and application use the same row selection. The validator checks the predecessor, bounds, counts, round partitions and duplicate fingerprints. Search and new work use the active ID. History retains the earlier ID and ordering.

Use this mechanism for editorial corrections to shareable texts only. An exclusion leaves the original bytes public. A rights withdrawal requires removal of every affected public object and review of all shared editions. After corrections, run `node scripts/catalogue/revision.mjs /path/to/earlier/dist` against the two built editions to check that the old draft reopens and the new round starts cleanly. See the [rehearsal](../data/reviews/engine/revision.json).

## Identity, correction and recovery

- A repeated file digest is a no-op. Conflicting IDs, cycles, missing media, malformed lines, bad keys and incompatible references fail the entire proposed transaction. The command reports the failing row or object. Keep stderr with the batch review if it is rejected. Split an independently valid subset into a separate input to approve it. Review and permissions are mandatory before import.
- The register is an ordered hash chain. The writer rechecks its parent under a short exclusive lock and renames a temporary receipt after syncing it. After an abrupt process exit, check for an active writer before removing a stale `content/.content-lock`. Partial files carry no authority. Retry the same command. Validation checkpoints in `artifacts/catalogue-checks` depend on the rules, digest, counts and signal table. Clean CI reconstructs them. Local acquisition resumes by shard in SQLite. Use a fresh staging database for different raw hashes.
- Correct a record with a new ID, `version` incremented by one and `supersedes` pointing at the previous active ID. The [printout correction](../content/sources/corrections/printout.ndjson) is a live example. For an archive, create a new manifest ID and `supersedes` and reuse unchanged object addresses. Old attempts keep the original ID, response, outcome and assistance. Never reinterpret a saved answer with the replacement key. Retired lessons leave ordinary discovery and suggestions. Previous work can still identify the underlying archived edition.
- `retire ID` pauses discovery. `resume ID` requires an inactive edition and cannot produce competing current editions. `restore SHA256` uses the full previous receipt hash to recover its active set while preserving the intervening history. Each command takes `--review` and the same validation checks as acceptance. Rebuild and redeploy. `withdraw ID` permanently excludes the edition from subsequent public builds even after restore. Review shared objects and related versions for a rights issue. Withdrawal cannot recall offline copies, remove old public Git history, or delete private events. Escalate an actual rights or privacy takedown for repository history and cache removal.
- Publication writes verified objects before exposing the directory. Never serve a working directory while a build is in progress. The deployable unit is the entire successful CI artifact. A failed build leaves the current hosted artifact in place. An installed shell waits for existing tabs before activation. Missing or changed bytes cause a retry or a recoverable error. If post-deploy verification fails, suspend further publication, identify the affected release and either repair the source or redeploy the previously verified revision through the same workflow.

### Verifying a public release

The command-line verifier polls the manifest for the built release during propagation. It paces HTTPS requests across at most four workers and shares a pause on rate limiting. It honors Retry-After values up to 120 seconds and stops for longer waits. It retries an interrupted transfer, HTTP 408, 429 or a transient server error up to four times for that file. The report records retry counts by cause. Keep all length, digest, ID and private-path checks in place. For a persistent error inspect the named URL and release before running the workflow again. Replaying thousands of successful requests during throttling can extend an outage.

## Delivery and privacy

The generated root digest is embedded at build time. A text exercise needs one root, one subject index, the signal table and a selected volume. Directories carry normalized searchable metadata. Seven visible results at a time and direct round numbers avoid scrolling through millions of prompts. Search covers titles, topics, skills and purposes. There is no browser-wide full text search. Existing papers stay in the established exam UI. Reserved bodies are separate objects fetched on demand. Legitimate old submissions can request the edition needed for review. The client cannot guarantee secrecy against someone inspecting a public static artifact.

Only verified public bytes go into the separate recent and saved caches. Recent storage is bounded to 24 MiB or 160 entries. Pins are limited to 48 MiB or 512 entries. The reader holds six decoded volumes plus selected directory metadata. Pinning waits for service worker installation and verifies optional reader modules, directory, chosen book and recording. Removing pins leaves learner evidence intact. The browser may evict storage. Reopen after an update while connected to refresh the index. A failed download can be retried. Avoid assuming an entire shelf is offline.

Answers and drafts go through the existing profile-bound event store. The journal uses completed participation and distinguishes help without adding a level judgement. Suggestions use active lessons, prefer unfinished work and may offer a related skill after two unaided errors. Use of a transcript, question text reuse or an earlier version does not demonstrate independent transfer. Device speech may use an online provider at the learner's request. Public curriculum reads never need an authenticated database or learner analytics.

Existing adventure boards, picture activities, construction games, placement, projects and earlier course modules retain their earlier schemas and release checks. Their distinct interaction models, new question mechanics, unfamiliar rights or media and changes to the scoring contract can still require engineering. The common register handles ordinary lesson, listening, text practice and paper growth.
