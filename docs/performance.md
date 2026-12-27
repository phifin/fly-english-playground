# Atlas interaction and update checks

The reference is the [previous Pages release](https://github.com/phifin/fly-english-playground/commit/369f17c1b7c098f557d237bb37ce33f3db356b5a). Both builds use the published library. Each trial creates an isolated guest. No actual learner records are copied into reports.

## Repeating the comparison

Build both revisions in separate directories with `node scripts/build.mjs`. Serve both with `node scripts/serve.mjs --dist` under the same base path on different local ports. For example, use port 4186 for the reference and 4187 for the candidate. Set `ATLAS_PLAYWRIGHT_MODULE` to the absolute Playwright module path used by the browser release checks.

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
