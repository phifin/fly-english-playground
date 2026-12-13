# Educational quality and the fivefold question expansion

13 December 2026 · [Open Atlas](https://phifin.github.io/fly-english-playground/) · [Publication and production checks](https://github.com/phifin/fly-english-playground/actions/workflows/pages.yml)

The comparison starts at [cff53ba](https://github.com/phifin/fly-english-playground/tree/cff53ba00f0c0f241d65cf52e772089335b50871), identified on the live site as `31f1baa75c25ed10431d`. The release under review is `6fdec3a96a302c890893`. The [preceding report](education-release.md) used 17,183 learning resources. A course lesson, a set of exercises and an entire reader each occupied one row in that inventory.

**85,638 → 432,289** distinct assessed targets under the convention below. The exact ratio is **432,289 / 85,638**, approximately **5.047864×**. The gain is 346,651. Most of the growth is supported sentence practice. Separately, the release adds 22 complete Atlas Original units, 12 listening lessons and four reserved papers. It expands all 16 paths.

## What a learner can do

In **Study → Study paths**, open a path or the Skill lab. Learn why a short pronoun moves in “turn it off” but stays at the end of “look after it”. Work through an example with a reason, try a guided decision, then apply the distinction in another situation. Revisit a further example later. A learner working on software requirements can learn how to express a condition, check an acceptance criterion and try drafting one before seeing the model. These choices follow the approach of alternating worked examples with attempts and revisiting learning in the [IES practice guide](https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published).

Open **Focused practice / Luyện theo kỹ năng** from the path area or the Practice library. A skill or purpose can suggest a filter. A learner can change it, finish a saved answer or pick any round number. Each round offers ten decisions, corrections with source wording and a further use. If speech is unavailable the learner can read the original. Help, listening and looking back are legitimate here. All rounds count as supported work. They cannot by themselves raise an assessed level. The existing plan still considers goals, chosen entry point, progress, recent assessments and work due. Shared play retains its own shorter route.

## Counting what is accessible

One assessed target requires a reachable prompt, a response and a checkable answer. Use a single count across languages, spellings, entry points and attempts. A retained source can support a different skill on a separate span. The two practice libraries now contain **50,040 sets**. The rows below also show all other collections with scored questions. The grouping column counts an independently opened set, lesson, reader, clip, mission, form, unit or paper within that row.

| Collection | Groups before → after | Questions before → after |
|---|---:|---:|
| Written course | 109 → 109 | 545 → 545 |
| Listening course | 15 → 27 | 38 → 74 |
| Readers | 38 → 38 | 76 → 76 |
| English in Context | 1,117 → 1,117 | 5,445 → 5,445 |
| Adventures | 24 → 24 | 96 → 96 |
| Dictations | 34 → 34 | 34 → 34 |
| Narrated stories | 3 → 3 | 6 → 6 |
| Personal check-ins | 12 → 12 | 36 → 36 |
| Atlas Original | 111 → 133 | 444 → 532 |
| Academic practice and reserved papers | 311 → 315 | 1,945 → 2,007 |
| Source practice sets | 15,395 → 15,392 | 76,973 → 76,958 |
| Focused rounds | 0 → 34,648 | 0 → 346,480 |
| **All groups with scored questions** | **17,169 → 51,852** | **85,638 → 432,289** |

The raw earlier total was 85,720. Of 5,525 context checks, 80 repeated a normalized English cue and key. Two source tasks repeated a mode, cue, key and evidence combination. Deduct all 82 on **both** sides, even where a correction now disambiguates the question. Remove 15 more questions for three retired sets. The net change is 346,480 + 88 + 36 + 62 − 15. Five times the adjusted baseline is 428,190. Even using five times the full raw count, **428,600**, the release clears the threshold by 3,689. The [build check](../scripts/check-education.mjs) enforces that higher number.

No credit for 18 reused placement items, 24 adventure writing self-ratings, open writing, models, translations, vocabulary cards, game moves, unscored dialogue practice, demos, hidden older editions, rejected candidates or review fixtures. Thirty dialogues, eight picture topics with 68 cards, six assisted scenes and nine construction activities remain separate. A question answered with the source available measures supported retrieval. A controlled writing prompt measures reconstruction. Neither establishes independent production.

## Instruction, practice and assessment

| Measure | Before | After |
|---|---:|---:|
| Written lessons, including 29 grammar, 61 expression, 10 reading and 9 communication lessons | 109 | 109 |
| Worked examples in that course / distinct glossary terms | 362 / 494 | 362 / 494 |
| Atlas Original units, including projects | 111 | 133 |
| Primary worked examples + alternate examples | 111 + 13 | 133 + 19 |
| Guided decisions / independent and transfer decisions | 111 / 222 | 133 / 266 |
| Further retrieval prompts / project decisions at the end | 100 / 11 | 122 / 11 |
| Separate applications with models | 11 | 33 |
| Shared skill units / assessed decisions within them | 13 / 52 | 19 / 76 |
| Paths / practical projects | 16 / 11 | 16 / 11 |
| Reader pages / historical practice passages | 341 / 2,321 | 341 / 2,321 |
| Context glossary terms | 2,175 | 2,175 |
| Listening lessons with device scripts / script questions | 12 / 24 | 24 / 60 |

These are overlapping views of the same material. The Original sequence grew from 12 to 13 units for beginners and 9 to 10 for children. Each of nine purpose routes grew from three to four. The five exam routes grew from 10, 6, 8, 8 and 7 to 11, 7, 9, 9 and 8 in IELTS, TOEIC, TOEFL, school and specialist order. The six new shared lessons teach pronoun placement, reference, register, limits on claims, conditions and dictation. [New units](../src/path-practice.js) include 21 three-choice tasks with specific feedback for the extra misconception. Most earlier decisions remain binary.

**Audio.** Both versions contain 372 local MP3s. A duration scan with ffprobe found approximately 6,396 seconds in all, including 6,222.41 seconds for 355 reader files, 142.74 for three narrations and 31.19 for 14 listening files. Dictations reuse material. The 902 optional online recordings in English in Context have an estimated 302,311 seconds from their metadata. Availability and exact duration of every remote stream were not verified. Device voices add no recorded minutes. The new messages ask learners to distinguish a change from an earlier plan, interpret reasons and select the next action. Speech quality and offline voice availability depend on the device.

### Inside the new practice library

The [task renderer](../src/drill-tasks.js) handles 20 modes across 139 combinations of skill, context and suggested level. Each question checks a specific operation.

| Skill | Questions | What the learner does |
|---|---:|---|
| Grammar | 96,110 | Supply verb or noun forms, use auxiliaries, unpack contractions |
| Controlled writing | 67,510 | Rebuild a phrase, connection or question from words |
| Listening | 60,300 | Recover a missing phrase using the device voice or a transcript |
| Meaning in context | 52,820 | Select the reading of a marked expression |
| Word partnerships | 36,130 | Recover a noun group, object or prepositional phrase |
| Word endings | 27,370 | Supply the ending of a word in its sentence |
| Agreement and reference | 6,240 | Choose the agreement, reflexive or possessive form |

Estimated reading loads are A1 78,040, A2 146,050, B1 91,960 and B2 30,430. Contexts are everyday life 241,590, conversation 31,240, study 25,430, travel 22,710, work 20,780 and digital life 4,730. The level and topic labels are approximate. The collection strongly favors everyday language. The added C1 instruction, children's activities and exam papers are smaller targeted additions. No empirical CEFR calibration or free-writing score is implied.

### Examination coverage

| Track | All sets / questions before → after | Reserved subset before → after | New original task |
|---|---:|---:|---|
| IELTS | 60 / 288 → 61 / 302 | 3 / 38 → 4 / 52 | Interpret evidence about museum queues |
| TOEIC | 86 / 379 → 87 / 393 | 3 / 36 → 4 / 50 | Reconcile a hotel order, update and invoice |
| TOEFL | 79 / 785 → 80 / 803 | 3 / 52 → 4 / 70 | Complete words and reason about a listening study |
| School | 86 / 493 → 87 / 509 | 3 / 52 → 4 / 68 | Evaluate a judging panel's reasoning |
| **Total** | **311 / 1,945 → 315 / 2,007** | **12 / 178 → 16 / 240** | **62 new questions** |

Ordinary practice remains 299 sets and 1,767 questions. Twelve papers now support partial timed rehearsal, up from nine. School sets retain their regular timers. The [new papers](../src/academic-bank-extended.js) use fictional sources. They preserve the distinct navigation and help boundaries described with [provider references in the earlier report](education-release.md). They offer no official score, full simulation, adaptive module or proctoring. Reserved material is separate in the learning experience. Public static files cannot secure exam secrets.

The [academic corrections](../src/academic-revisions.js) replace 95 sets covering 456 prior questions under new IDs. These comprise 8 IELTS sets with 32 questions, 77 TOEIC with 324, 3 TOEFL with 40 and 7 school with 60. This counts affected editions. It does not mean 456 keys were wrong. The system keeps the old keys available to the learner's own history and unfinished attempts. Prior exposure carries forward. Four advanced personal check-ins also receive revised editions with the original scoring retained.

## What failed educational review

- **Evidence and reasoning.** Owning only two bags says nothing about pens. The revised beginner problem supplies the complete contents of a particular bag and asks about pens inside it. A change in sign-ups during the week a poster appears establishes neither temporal order nor cause. The new key reports only the shared week. A troubleshooting exercise now keeps the laptop fixed when comparing documents. [Revised decisions](../src/path-revisions.js)
- **Grammar and vocabulary.** A mechanical expansion of “aren’t I?” produced the wrong formal question. Five cases now treat the whole tag as “am I not?”. Feedback distinguishes an auxiliary from the main verb and explains changes in spelling. See [Cambridge on contractions](https://dictionary.cambridge.org/us/grammar/british-grammar/contractions) and the [British Council on the present perfect](https://learnenglish.britishcouncil.org/grammar/english-grammar-reference/present-perfect). The course checks 144 lexical cues in both languages. Review can compare a mistaken choice with the intended expression and show examples. In a sales text, “application” describes a practical use of a product. The older gloss referred to a formal request.
- **Reading and scope.** Across 1,844 source meaning questions a targeted phrase search marked 119 for attention. Context-sensitive bilingual notes now apply to 298 questions. “Nothing but” limits a statement to one thing. “Twice as much” gives a ratio. “Not always” permits exceptions. Three repeated anchor cases needed a clearer indication of which gap to fill. The task now masks the actual position in its sentence. Three unsuitable or ambiguous sets were removed from new choices. [Field practice](../src/field-library.js)
- **English in Context.** All 1,216 sense questions now supply a masked quotation. Repeated cues can point to the paragraph, and the 87 fable tasks ground a moral in the author's ending. Comparing normalized cues and keys gave 80 repeats earlier. Adding the actual quotations leaves at most two. The inventory keeps the original deduction. [Context tasks](../src/language-workshops.js)
- **Predictable answers.** Among 45,066 adjacent three-choice pairs across the old source bank, 40,368 advanced by one position in a cycle. A stable shuffle reduces that to 15,130, close to one third. Saved responses use values. The 324 revised TOEIC answers occupy positions 1–4 respectively 79, 76, 88 and 81 times. The 52,820 new meaning answers occupy positions 1–3 respectively 17,708, 17,597 and 17,515 times. An additional sweep of all papers with six or more four-option questions found a four-position cycle in a new hotel-order checkpoint and an earlier school paper. Both now use stable display permutations. A regression test checks for cycles of one to four positions while preserving answer values. Position balance alone cannot establish useful distractors.
- **Listening.** All 12 new three-question messages initially used each position exactly once, making the last answer predictable. Stable shuffling and a regression check now prevent that pattern across the batch. The 60 scripted checks have verifiable quotations and highlighted transcript evidence. The four Skill lab dictation decisions have their own playback and optional transcripts. The answer history distinguishes transcript use before submission from review afterwards. Recorded tasks retain clip references.
- **Exams.** Revisions address competing completions in IELTS notes, British spelling variants in school work, ambiguous extraction, missing scope in “no longer” and the relation between linked documents. In the new papers the invoice calculation uses the changed quantity, retained order and delivery charge. Both “café” and “cafe” work. The six missing letters of “headphones” have six slots. The build checks 1,741 active items with source or anchor information for evidence actually present in the specified document. [Review evidence](../src/academic-review-evidence.js)

## Review depth and acceptance

The entire collection was inventoried and checked by collection-specific code, including preserved editions, released sources, question structure, scoring, available translations, references and reachability where applicable. Educational review used separate AI readers for selected earlier material, additional prompt-first solving by the implementing AI, comparison with linguistic references and targeted inspection of families of defects. The following are separate forms of evidence.

| Review | Scope and outcome |
|---|---|
| Second AI reader, earlier Atlas Original | [333 randomized decisions](../data/reviews/path-blind.json), three per unit across all 111. 328 agreements and five abstentions. Three decisions were rewritten. The two remaining questions concerned TOEIC Parts 5 and 7 and were resolved against [ETS's test description](https://www.ets.org/toeic/about/listening-reading.html). |
| Second AI reader, earlier papers | [426 answers across 51 papers](../data/reviews/academic-blind.json), including all 12 previous reserved papers. All score against their respective historical keys. Matching a key can coexist with ambiguity. These responses do not constitute a second full solve of the revised editions. |
| Additional earlier course and adventure sample | 21 written and five adventure responses. Key concealment was not independently established for this sample, so it is excluded from second-reader totals. |
| Implementing AI, second pass on new Original lessons | Checked 88 decisions across the 22 additions with shuffled choices. Four depended on supplied message transcripts. All intended choices matched. This pass still identified wording that allowed other readings and 11 prompts were clarified before publication. For example, a shop that closed on Sunday might have opened earlier that day. The corrected evidence says it remained closed all day. The check also exposed a missing way to play the four messages from the question screen. Playback dispatch and supported transcript review are now covered in unit and browser tests. |
| Implementing AI, prompt before key | [62 answers across all four new papers](../data/reviews/extended-blind.json) and [36 transcript-based answers](../tests/education.test.mjs) matched. The listening check used text. It cannot establish speech quality. |
| Implementing AI, new sentence sample | 77 of the initial 78 form and meaning prompts resolved as intended. “Set me apart from the crowd” failed the offered interpretation of “apart from”. The family was withheld and compound filters tightened. Eight changed prompts were read again. The [final 78 answers](../data/reviews/focus-blind.json) match. This is a stratified diagnostic sample across 12 modes, levels and meaning groups. |
| Independent computational challenges | The morphology, dictionary and construction checks covered 165,929 candidate rows across 12 modes and flagged 284. A separate dependency parse evaluated 130,312 selected relations and flagged 5,746. The union excluded 6,015 rows. These methods can share errors with initial tagging. |

Candidate preparation used 450,740 tagged inputs, with early filtering for near-duplicate frames, fragments, weak context and suitability. Of **367,686 proposed questions** in the last staging pass, **21,206 were withheld**. The disjoint exclusion counts were 6,015 challenges, 8,883 context holds, 2,090 modal scope, 1,720 inversion, 924 ambiguous expressions, 593 incomplete rounds, 330 negative scope, 290 compounds, 201 short time expressions, 144 short stance expressions and 16 targeted review exclusions. A hold signifies insufficient support or suitability for release. It need not be a grammatical error.

[Every accepted focused row](../scripts/check-drills.mjs) must be reachable in both directions through its index, have a valid source, span, key and mode, render in both languages, accept the key, reject an empty response and satisfy mode-specific constraints. The checks reconstruct tiles and source spans, verify choice distinctions, bound individual skill share and prevent repeated target positions and repeated recovery phrases across listening, writing and word partnerships. [The authoring guide](../scripts/education/README.md) distinguishes a new batch from verification of a frozen edition.

There was no independent individual solve of the entire bank. Short excerpts can lack pragmatic context. Some contrasts are easy, some proper names recur, and exact reconstruction can reject another grammatical sentence. The directions explicitly request the original wording. Device dictation, lexical inference, higher-level nuance, age appropriateness and idioms remain priorities for fresh review. There was no teacher panel, supervised learner evaluation or measurement of long-term learning.

## Provenance, storage and updates

The new lessons, messages, explanations, bilingual contrasts, applications and reserved papers are Atlas-authored. The sentence exercises are adaptations. They use 242,392 distinct texts from 16 contributors to the [Tatoeba detailed English export](https://tatoeba.org/en/downloads), with author, ID, link and [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) attribution at the exercise. See [Tatoeba's terms](https://tatoeba.org/en/terms_of_use). No external audio was taken from this export. A complete match against the [pinned archive](../data/reviews/drill-editions.json) verified 294,956 IDs, texts and authors across both libraries, including historical sets. The original 91,518 IDs leave **203,438 newly introduced sentences**.

Some texts teach more than one thing. Exactly 104,088 of the 242,392 texts support two distinct focused skills on non-overlapping spans. There are 27,318 question uses of prior model examples and 20,816 targets on previously assessed sentences. For the latter, the new span and earlier target must be disjoint and their wording must differ. These are counts of uses. The old [SQuAD](https://rajpurkar.github.io/SQuAD-explorer/) readings retain article-history credits and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) terms. The [academic source register](academic-sources.md) identifies OpenStax adaptations and their CC BY 4.0 terms.

### The decision

Keep the existing versioned static app on GitHub Pages. Publish only accepted text and application code. Store the large practice bank in compact JSON books instead of embedding it in startup JavaScript. Keep smaller hand-authored instructional modules together with their established feature. Keep raw exports, candidate rows, models and review fixtures outside the deployed tree.

| Option examined | Evidence and decision |
|---|---|
| Git-backed files on Pages | Existing revision history, repeatable builds, hashes and atomic publication. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) list a 1 GB published site and a soft 100 GB monthly bandwidth limit. This build occupies about 101 MB. |
| Sheets or Drive | Possible editorial interchange. [Sheets quotas](https://developers.google.com/workspace/sheets/api/limits) include 300 reads per minute per project and 60 per user per project. [Drive](https://developers.google.com/workspace/drive/api/guides/limits) also meters API usage. Live dependencies would add access configuration, per-request quotas, publishing consistency and offline work. No new account or sharing link is needed. |
| Firestore | Retain optional family synchronization only. The [no-cost database allowances](https://firebase.google.com/docs/firestore/quotas) include 1 GiB stored, 50,000 reads, 20,000 writes and 20,000 deletes per day, plus 10 GiB of outgoing data per month. A public exercise read need not consume a private account operation. |
| One large file or an embedded browser database | A single focused dataset would require roughly 25.7 MB decoded before full access. An import into a local database adds installation and migration work. The implemented index and immutable books let the learner start with two small requests. |

**Discovery.** A 38,639-byte directory describes skill, context, estimated level, counts, source authors and the shared glossary. The finder displays at most six matches at a time. It maps a selected round to one of 512 files, with up to 80 rounds per file. The largest is 83,032 bytes. It avoids scanning the corpus on the client. A topic filter cannot find arbitrary words in every sentence. The earlier phrase search remains available in Practice library.

**Updates.** A book digest and round slot identify an edition. The [release checks](../scripts/check-drills.mjs) verify file membership, slot lookup, hashes, scoring and saved answer order. The service worker indexes manifest paths, checks content hashes and reuses unchanged core and optional files across releases. Of the new core, 86 files totaling 1,630,915 bytes have identical paths and hashes in the previous build. Actual reuse depends on the browser cache. Optional packs need an explicit download for full offline availability. Only the new text collection downloads up to three files concurrently. Interrupted jobs drain pending requests before retry. Changed optional files may need a refresh.

**Private data.** The one-book caches contain public texts only. Attempts, draft text, reveal flags, notes and learner choices use the existing local event store and the existing backup and optional synchronization boundaries. One focused attempt stores ten answers, never a book. Local limits remain 100,000 events, 32 KiB per event and 36 MiB of data. Many attempts or long histories can still approach these limits. The app introduces no new storage service, credential, public write permission or billing requirement. No live console quota or account configuration was inspected.

## Measured delivery costs

[Per-run observations](../data/reviews/quality-measurements.json) and [measurement code](../scripts/browser-retrieval.mjs) use both actual builds on local HTTP servers, Chrome 158.0.8127.107, three alternating samples per build per profile and fresh contexts. Online tests block service workers and use reduced motion. The slow profile adds 100 ms latency, 4 Mbit/s down, 1 Mbit/s up and 4× CPU slowdown. These are medians in milliseconds, including control activation, rendering and browser automation. The after run also visits Focused practice before the old library. Each search figure summarizes five searches per run. The table and timing discussion use build `c7c5a768a8604dbc8e5c` with the full accepted inventory. A final change to option order in two papers leaves the practice libraries unchanged. A fresh 360 px comparison on release `6fdec3a96a302c890893` measured page ready at 116 → 112 ms, the existing library at 125 → 132 ms, reopening a source set at 60 → 45 ms and a new round at 61 ms cold and 39 ms warm. The final build again reached Study with 79 resource entries on each side, no bank downloads and the same decoded byte totals. All static sizes below use this final build.

| Action | 360 × 760 before → after | 1280 × 800 before → after | Slow 360 × 760 before → after |
|---|---:|---:|---:|
| Page ready | 151 → 132 | 151 → 137 | 3,670 → 3,709 |
| First path view | 72 → 69 | 74 → 51 | 1,122 → 1,280 |
| Open existing library | 120 → 136 | 130 → 138 | 2,322 → 2,304 |
| Search existing library | 12 → 10 | 14 → 15 | 38 → 42 |
| Open source set cold | 56 → 62 | 56 → 56 | 284 → 281 |
| Reopen same source set | 57 → 57 | 60 → 46 | 275 → 48 |
| Next question in source set | 58 → 53 | 62 → 56 | 63 → 50 |
| New directory / apply a filter | 48 / 46 | 55 / 45 | 241 / 60 |
| New round cold / reopen | 60 / 34 | 63 / 34 | 261 / 46 |

**Transfer and parsing.** By entry to Study, the 360 px local run recorded 79 resource entries in both builds and 1,607,903 → 1,610,964 decoded bytes. Desktop recorded 79 each and 1,695,577 → 1,698,638 bytes. Zero practice bank requests had occurred. These are resource timing entries at that point, excluding navigation, worker installation and later background requests. They measure decoded bodies, not billed network traffic. The selected new directory and book used two requests and 88,138 decoded bytes. The old catalog and selected book used 903,819 and 57,722 bytes. Reopening now avoids a repeat book request in both libraries. The baseline fetched the old book twice. The lab server uses `no-store`, so deployed cache behavior can differ.

Over 15 parses per file per run the new directory and sample book each took about 0.1 ms on the small unthrottled profile and 0.5 ms each when throttled. The old catalog took 2.3 → 2.4 ms and 10.4 → 10.9 ms respectively. Catalog transfer, building the folded search index and rendering dominate the full cold open. First path loading also has more authored JavaScript and shared logic. The slower profile shows a 158 ms cost there. Additional large lesson collections should be split by path.

**Memory and interactions.** Chrome's post-collection JavaScript heap at 360 px was 4.38 → 4.35 MB on Study and 5.17 → 5.28 MB on Paths. The new round brought it to 5.84 MB. With the earlier catalog also open the comparison is 8.07 → 8.63 MB. This excludes native caches, GPU and process memory. A separate [390 × 844 test](../scripts/browser-performance.mjs) with motion enabled and 4× CPU slowdown measured page readiness of 395 → 414 ms. Median browser task time for nine warm navigation actions was 412 → 444 ms and for six answer selections 166 → 166 ms. Gap and writing inputs kept text, focus and editor identity. One overlapping local performance run timed out during a tour and was discarded. The sequential rerun completed. These small samples show variability and specific costs. They cannot establish field responsiveness.

| Static and offline size in bytes | Before | After |
|---|---:|---:|
| Complete output including manifest and worker | 75,096,326 | 101,165,202 |
| Manifest entries / their bytes | 1,140 / 74,842,020 | 1,661 / 100,789,344 |
| Core offline files | 2,123,507 | 2,130,101 |
| Manifest itself, raw / locally gzipped | 244,672 / 52,333 | 365,765 / 76,511 |
| All JavaScript, summed local gzip | 784,776 | 863,757 |
| Optional Study paths pack including dependencies | 11,420,468 | 11,526,653 |
| Optional Focused practice pack including dependencies | — | 26,173,930 |
| Focused index and 512 books only | — | 25,742,335 |

**Offline trial.** A fresh installation downloaded Study paths on the earlier build and Focused practice on this build. Cached manifest entries including core totaled 13,543,975 and 28,304,031 bytes. Local download times were 824 and 1,321 ms. Disconnected reloads took 138 and 161 ms. Both opened a question and returned feedback while disconnected. These were different packs and one trial each. Optional packs share files. Browser storage overhead and eviction vary.

**Capacity projections.** At 1,000 complete new-pack downloads the decoded volume is about 26.2 GB. Summing independent local gzip results gives about 8.9 GB for that scenario, before caching, headers, other traffic and actual CDN encoding. A thousand complete site transfers at raw size would reach about 101 GB. Ordinary selective study is much smaller. The immediate constraints on future growth are the project's 112 MiB and 2,000-entry guards, with about 16.65 MB and 339 entries left. Doubling the current focused files would exceed both. Before that point, evaluate larger bounded books, separate per-collection manifests and measured traffic. None of those projections is observed monthly usage.

## Verification and publication

The release process uses the [existing Pages workflow](https://github.com/phifin/fly-english-playground/actions/workflows/pages.yml). The acceptance record below is for the locally built artifact. The live result belongs to the **verify-production** job for the same commit. Compare the [public build report](https://phifin.github.io/fly-english-playground/build-report.json) with `6fdec3a96a302c890893`. A successful local build alone cannot certify publication.

| Check | Local observation |
|---|---|
| Content and data | Content, adventure boards, picture play, placement, workshop, practice editions, preserved scoring, sources, checks and paths passed. 540 tests passed in the main run. Four emulator-only tests were skipped there and all four passed separately with Auth and Firestore emulators. |
| Public output | Verified all 1,661 manifest entries and five excluded private paths on a local server at the project base path. The build contains 1,663 files including the manifest and worker. The tracked-file credential guard passed. |
| Browser and accessibility | 59 release checks, 17 submitted test attempts and 71 axe scans. Tested English and Vietnamese, touch, keyboard, reduced motion, text enlargement, narrow and desktop layouts. Inspected the finder, a narrow wrong answer, evidence and completion states. Chrome and WebKit each completed four mobile journeys. Targeted Firefox, Chrome and WebKit runs also covered the new paths and practice during development. |
| Learner behavior | Filtered by skill, entered a final round by number, resumed partial text after reload, corrected a mistake, completed a round, read the transcript, followed a relevant skill and verified source credits. Submitted four earlier papers and all four new timed checkpoints, reviewed each result and reopened the new TOEFL score after reload. Rechecked placement, picture play, games, tour, readers, notes, goals, assistance and backup recovery. |
| Upgrade | A same-origin switch from the published baseline retained one profile and all six test events, including preferences, a supported exam answer and score, notebook correction and saved vocabulary. No live learner records were accessed. |

The workflow compares the previous public build with the actual candidate, reruns the focused sample, checks installation and retrieval, and preserves browser evidence for seven days. Deployment requires the build and emulator jobs. The production job then checks the release identity and public file hashes and exercises the deployed application in fresh profiles. If content needs correction, withhold the affected edition from new starts, preserve earlier outcomes and publish the reviewed replacement through the same workflow. Recover a failed deployment from the last validated commit while retaining support for saved work created under the newer edition.

Device emulation and automated checks cannot establish full accessibility, physical-device behavior, native speech quality or real-user learning outcomes. The tests did not sign into a real Google account or synchronize personal data against production.
