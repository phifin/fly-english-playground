# Atlas interaction and update checks

The 28 December comparison uses [its previous Pages release](https://github.com/phifin/fly-english-playground/commit/369f17c1b7c098f557d237bb37ce33f3db356b5a). Both builds use the published library. Each trial creates an isolated guest. No actual learner records are copied into reports.

## Repeating the comparison

Use Node.js 24. Install pinned build tooling with `npm ci --ignore-scripts` in revisions with a lockfile. Build both revisions in separate directories with `node scripts/build.mjs`. Serve both with `node scripts/serve.mjs --dist` under the same base path on different local ports. For example, use port 4186 for the reference and 4187 for the candidate. Set `ATLAS_PLAYWRIGHT_MODULE` to the absolute Playwright module path used by the browser release checks.

```sh
export ATLAS_BASELINE_URL=http://127.0.0.1:4186/fly-english-playground/
export ATLAS_URL=http://127.0.0.1:4187/fly-english-playground/
node scripts/trace-journeys.mjs
node scripts/measure-first-visit.mjs
node scripts/browser-performance.mjs
node scripts/browser-retrieval.mjs
node scripts/browser-redesign-upgrade.mjs
```

The trace alternates build order across three runs each. Chrome uses a 390 × 844 touch viewport, Vietnamese locale, 4× CPU slowdown and normal motion. After creating the learner the script selects Balanced graphics and Full motion. The trace includes the welcome guide, registration, first and repeated navigation, search suggestions, IELTS practice and checks, grammar, dictation, Help, account, games, construction with Nim, the study path and returning Home. The final navigation sample adds 3,000 two-minute intervals through the regular import API, reloads and opens Study, Progress and Home twice. Separate checks exercise typing, correction, the catalogue, downloaded materials and restoring a real test record from the previous release.

Inspect `artifacts/trace/{baseline,candidate}/journeys.json`, `medians.json` and `flows.cpuprofile` locally. Set `ATLAS_RUNS` or `ATLAS_TRACE_DIR` to vary the run count or destination. The first pass samples the CPU. The browser metrics include test-driver work. Each flow reports the largest animation-frame interval, long tasks over 50 ms, DOM child removals under main, task time, script time, layout time, style recalculation time and number of layout passes. A removal can be a guide closing. Layout counts include normal browser work. Totals are medians of whole runs. The total frame value uses the maximum gap in each run. The main trace blocks service workers to compare the same loading conditions. The separate upgrade rehearsal enables them.

## Shared interface and release size on 29 December 2026

The [previous deployment](https://github.com/phifin/fly-english-playground/commit/88ae95b724a5cc395a9f7cd79ef1b5c2b065407b) served `a78e397d968a21900f67`. The candidate `dcaa0c336c4281e04aee` has the same catalogue digest, 2,143 objects and 3,933,521 questions. Both use the same artwork, media, motion settings and scoring data.

| JavaScript | Files before | Files after | Gzip bytes before | Gzip bytes after |
| --- | ---: | ---: | ---: | ---: |
| Entire release, including worker and public config | 165 | 44 | 1,004,651 | 853,192 |
| Initial static imports | 74 | 20 | 283,441 | 217,132 |
| Exam module | 31 | 5 | 265,333 | 234,509 |
| Everyday English | 26 | 6 | 188,423 | 165,402 |
| Study paths | 21 | 5 | 207,626 | 183,781 |
| Conversation and dictation | 10 | 5 | 86,258 | 79,173 |
| Context practice | 2 | 2 | 9,251 | 8,265 |

For a section, follow static imports from its entry point and exclude the initial graph. Overlap between sections means these rows cannot be added together. Each file was compressed separately with Node's `gzipSync`. Actual transfers depend on caching, compression and the learner's route. The initial graph is 612,619 bytes before compression, down from 806,390. The service worker's full required installation, including code loaded on demand, fell from 4,586,249 to 4,204,208 bytes.

### First visit and interactions

Five cold visits per build alternated in Chrome 158.0.8127.107 at 390 × 844 with 75 ms simulated network latency and 1.5 MB/s download throughput. With service workers blocked, median time until the app cleared its busy state was **1,813 → 1,192 ms**. The automatic guide had a visible target at **1,825 → 1,203 ms**. These are DOM milestones measured in the lab. A learner's device, browser and network can change the result.

The separate input check preserved the same editor, focus and typed text during continuous gap and writing input. Its grouped navigation task took 535 → 543 ms and selecting answers took 238 → 230 ms. Retrieval varied across desktop and mobile emulation. For example, first lesson access in the desktop check took 117 → 138 ms while the mobile check took 116 → 54 ms with other suites running concurrently. The candidate also visits the drill shelf before that measurement. Those samples cannot establish a uniform speedup.

Two sessions of three and four alternating runs per build covered 15 flows with 4× CPU slowdown and full animation. These are medians over all seven runs per build. DevTools task time sums main-thread work and excludes time waiting for the network. Individual runs varied with host load. A smaller median for a whole run does not imply that each interaction improved.

| Flow | Task time (ms) | Layout passes | Largest frame gap (ms) |
| --- | ---: | ---: | ---: |
| Opening and first tour | 832 → 647 | 19 → 17 | 233 → 167 |
| New learner | 626 → 639 | 50 → 50 | 133 → 150 |
| First navigation | 421 → 517 | 34 → 34 | 117 → 117 |
| Return navigation | 416 → 403 | 26 → 26 | 50 → 33 |
| Search | 337 → 289 | 20 → 20 | 50 → 33 |
| IELTS practice | 685 → 582 | 45 → 45 | 117 → 100 |
| Exam shelf | 287 → 294 | 19 → 19 | 33 → 50 |
| Grammar lesson | 605 → 594 | 45 → 45 | 100 → 100 |
| Dictation | 483 → 409 | 27 → 27 | 67 → 67 |
| Help and account | 436 → 355 | 34 → 33 | 67 → 67 |
| Opening Nim’s harbor | 430 → 474 | 31 → 30 | 67 → 67 |
| Selecting and placing toys | 418 → 383 | 38 → 24 | 33 → 33 |
| Study path | 358 → 250 | 21 → 20 | 67 → 50 |
| Return Home | 302 → 307 | 17 → 16 | 50 → 33 |
| Navigation with 3,000 intervals | 540 → 512 | 28 → 28 | 100 → 50 |
| Whole run | 7,246 → 6,698 | 453 → 436 | 233 → 167 |

Three selections and three placements removed content directly under `main` six times before and three times after the change. The mobile test retains a reference to the original landscape and checks that it remains connected during selection. The median number of long tasks across the complete run was 16 → 15. First navigation and entering the harbor still deserve observation on actual devices.

### Release checks

- Both Chromium and WebKit updated two open tabs once and preserved the active learner, timed session and selected answer. A previous saved profile reopened with the original settings, assisted score, notebook correction and vocabulary.
- The 320 px view kept the week strip in one row and the long profile name inside its account control. The English context shelf and Vietnamese correction kept the answer, source and return action readable. A stationary mouse after a touch transition no longer opened a hint over the first guided practice button. Keyboard and deliberate hover still opened hints.
- An intermediate run timed out waiting for the TOEIC rehearsal confirmation. The final release suite and three additional runs of the exam workspace journey passed. Physical phones and field interaction latency remain unmeasured.

### Keeping the split intact

- The source preview runs directly from `src/`. The production build reads verified inputs from memory after injecting the search pack URLs and catalogue digest. `scripts/interface-modules.mjs` preserves stable entry URLs for workers, standalone pages, recovery, browser checks and offline packs. Additional imports join the graph automatically.
- Keep `import.meta.url` relative paths valid for emitted files. Generate preload hints and offline membership from the emitted imports. The release test compares the exact initial graph with the hints, limits it to 25 modules and checks the main lesson entry points remain available on demand.
- Run `node scripts/browser-update.mjs /path/to/old/dist /path/to/new/dist` with both Chromium and WebKit after changing the release layout. Check the active profile, two open tabs, timed work and a selected answer after the update.

## Local comparison on 28 December 2026

Chrome 158.0.8127.107, reference `de894bf46637288c64f2` → candidate `ff830f7fb978b022cd14`. Each row groups multiple operations. The task times include automation overhead and exclude most waiting. Read them alongside frame gaps and long tasks.

| Flow | Task time (ms) | Layout passes | Long tasks | Largest frame gap (ms) |
| --- | ---: | ---: | ---: | ---: |
| Opening and first tour | 723→676 | 32→19 | 2→2 | 150→150 |
| New learner | 595→519 | 47→47 | 2→1 | 117→117 |
| First navigation | 354→346 | 38→34 | 1→1 | 100→67 |
| Return navigation | 381→311 | 34→26 | 0→0 | 33→17 |
| Search | 267→210 | 20→20 | 0→0 | 33→17 |
| IELTS practice | 598→600 | 50→45 | 3→1 | 100→100 |
| Exam shelf | 259→247 | 22→19 | 0→0 | 33→33 |
| Grammar lesson | 576→524 | 50→45 | 1→1 | 100→67 |
| Dictation | 380→362 | 31→27 | 1→0 | 67→50 |
| Help and account | 426→296 | 37→33 | 1→0 | 67→67 |
| Opening Nim’s harbor | 380→440 | 35→29 | 1→1 | 50→50 |
| Selecting and placing toys | 356→358 | 38→38 | 0→0 | 33→33 |
| Study path | 315→273 | 23→21 | 0→0 | 50→50 |
| Return Home | 316→279 | 23→17 | 1→0 | 33→33 |
| Navigation with 3,000 intervals | 548→390 | 31→28 | 3→1 | 50→50 |
| Whole run | 6305→5905 | 511→447 | 16→9 | 150→150 |

For the combined run, time spent recalculating styles fell from 1,302 to 1,125 ms. Layout time fell from 734 to 686 ms. The 150 ms startup frame gap remains. Five alternating first visits with 75 ms simulated network latency reached a usable screen in 1,774 → 1,776 ms and a visible guide in 1,784 → 1,785 ms. This is essentially unchanged. Local startup used 92 requests on both builds. The retrieval check recorded 2,037,328 → 2,052,000 bytes.

The separate interaction check recorded task time of 506.9 → 442.6 ms for navigation, 207.9 → 170.1 ms for selecting answers and 262.5 → 236.0 ms for switching language. Typing was slightly slower in this sample, 75.4 → 81.2 ms for gap filling and 264.5 → 276.8 ms for writing. Both retained the editor, text and keyboard focus. Three samples cannot establish whether those small differences will repeat on a given phone.

The slower harbor entry in the combined run prompted five more alternating samples per release. These went directly from Account through Home to the Games tab, entered Nim’s harbor and placed three toys, with the CPU profiler off. Median task time was 394 → 390 ms for opening the game and 412 → 411 ms for selection and placement. The largest frame gaps remained 67 and 33 ms respectively. This check did not reproduce a consistent slowdown or a speedup for the game.

## Reading the trace

- The welcome view used to rebuild the scene and guide when a guest account check finished. The header and sign-in action can change independently.
- Screen changes now compute a focus key only when restoring focus. The guide launcher finds a candidate before requesting step geometry. The active spotlight reads geometry before moving the shade. Browser Back records the previous scroll position before navigation resets it.
- The account check, revision and history read share one storage transaction. Each event commit advances a private revision in the same transaction. Unchanged history can be reused and a local append can apply just the committed inserts and removals. Access checks still run. Backups and synchronization continue to read the persistent stores. The marker is optional on older databases and requires no schema upgrade. Reviews becoming due are recalculated even when the history is unchanged.
- Entry and guide checks select relevant evidence before validating timestamps. The day calendar combines overlapping time spans and reuses local day boundaries. It still uses local midnight across daylight saving changes.

## Updating without interrupting a learner

The [service worker lifecycle](https://web.dev/articles/service-worker-lifecycle) keeps the installed release active during download and integrity checks. Atlas watches an existing installation as well as future updates. It checks again after reconnecting and at 15-minute intervals while visible and online. A browser that cannot register a worker continues to use regular page loads.

Once a verified release is waiting, the next safe screen opens a native modal. The learner can finish a lesson or edited form first. An explicit update requests readiness from each Atlas tab in scope. Each tab must lock and finish pending local writes before the waiting worker can [activate](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/skipWaiting). Only a [change of controller](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/controllerchange_event) triggers the reload. Initial installation does not reload the page. A tab that is asleep or running code from before the update protocol may need to be reopened or closed. No client can replace the JavaScript in a document that already loaded the older notice.

Run the rehearsal with two distinct built releases that implement the protocol. Supply the path to each dist directory. The local server changes releases twice to cover profile creation in another tab and a timed paper with an answer. No production service is changed.

```sh
node scripts/browser-update.mjs first/dist second/dist
ATLAS_UPDATE_ENGINE=webkit ATLAS_UPDATE_LOCALE=en node scripts/browser-update.mjs first/dist second/dist
```

At 320 px the Vietnamese title fits on one line and the English title uses two. In both cases the complete action fits below the text. The wide retry view keeps the additional instruction above the button. The week strip and long-name Progress view still fit at 320 px. The spotlight exposes the destination while retaining its controls. These are browser checks with simulated viewports. They do not measure physical device responsiveness, background eviction by a phone OS or field INP.
