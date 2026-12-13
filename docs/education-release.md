# Learning with a purpose in The Unfolding Atlas

For the later question inventory, corrections, authoring process and measured storage costs see the [educational quality report](quality.md). This page records the earlier release.

13 December 2026 · [Application](https://phifin.github.io/fly-english-playground/) · [Publication and production checks](https://github.com/phifin/fly-english-playground/actions/workflows/pages.yml)

The previous [main revision](https://github.com/phifin/fly-english-playground/tree/3ec9849d8ca29d770a8bfa9b5d7bdf1e457388c8) and the live page both identified release `488b3e20ecfb6a5fa2f2`. Its 1,677 learning units are the denominator. This edition has **17,183 units**, of which 111 are new Atlas Original lessons and projects and 15,395 are new open-book practice sets. The expansion is concentrated in source-based practice. A family looking for an explanation should begin in **Study → Study paths**. Someone looking for new examples can open **Practice library** directly.

## What a learner can do

A Vietnamese-speaking beginner can start with everyday English, choose **Tiếng Anh từ đầu** and learn to greet someone before answering a question. “I’m An” has a translation, a worked exchange, a reason, optional device speech and a guided first try. The next two tasks remove the hint and change the example. The learner can save a fourth example for a later day. Children who need an adult to read can stay in picture play. The new Nim path assumes a reader or a helper.

A fluent speaker new to IELTS can still choose **Teach me from the start**. A reader who knows the test can pick **I know the basics**, select a type such as matching headings or bypass the route entirely. The map links unfamiliar skills to their foundations. The IELTS claims lesson connects paraphrase and evidence to a filtered set of papers. A missed exam item links back to the associated skill when a mapping exists. **Practise on my own** keeps the independent library accessible even with unfinished guided work.

A software engineer can clarify a change request, describe a defect and explain a choice. In the final scenario they review a change to saved views, make four decisions and compare their own message with a possible response. The comparison is self-review. Atlas does not grade original writing or speech.

**Study**, **My study plan**, **Progress**, corrections and the 57-article bilingual **Help** lead into this system. Home and Study use the selected path for the next suggestion. The path tour explains the real controls. Changing approach leaves prior work intact. The catalogue offers four groups, a route with a count of completed core tasks, and links to skills, projects and independent material. Search the practice index by word or topic and filter by focus and approximate level. It shows six results at a time and offers a return to saved practice.

### Routes available

Each row counts its own teaching units. Shared foundations and the final projects have separate inventory entries and are counted once globally. Each route has a start, guided and independent work, feedback and a place to apply it. Specialist routes are short introductions. They do not amount to full professional courses or complete exam syllabuses.

| Path | Own lessons | Application or exam focus |
|---|---:|---|
| English from zero | 12 | Your first class |
| English with Nim | 9 | Find the missing star |
| Everyday English | 3 | Order and fix a mix-up at a café |
| Travel | 3 | Catch the island ferry after a change |
| Business | 3 | Compare offers and order festival signs |
| IT support | 3 | Help the workshop host |
| Software engineering | 3 | Review a change to saved views |
| Job interviews | 3 | Interview for the visitor desk |
| Communication at work | 3 | Keep a launch meeting moving |
| Academic English | 3 | Brief the campus library using evidence |
| Advanced English | 3 | Edit the harbour bulletin |
| IELTS Academic | 10 | Orientation, six reading types, listening, writing, speaking |
| TOEIC Listening & Reading | 6 | Orientation, Parts 5–7 and a spoken response strategy |
| TOEFL iBT | 8 | 2026 orientation, three reading tasks, listening, writing, speaking |
| Competitive school English | 8 | School rules, form, vocabulary, cloze, editing and argument |
| Specialist-school entrance | 7 | Local intake rules, meaning, structure, dialogue, argument and essay planning |

### What the map knows

The 13 shared lessons cover context, paraphrase, scanning, clause structure, word form, textual evidence, inference, gist, tone, cohesion, collocation, contracted speech and time planning. The same skill has one record across paths. The map shows prior skills, other uses, attempts and possible practice needs. A learner can open any step.

The rules in [path-model.js](../src/path-model.js) combine the most recent selected approach, study direction, current level, recent papers, unfinished work, session length, exam date and due examples. Changing study direction or choosing an incompatible exam clears the active suggestion. One active path is remembered at a time. A five-minute session can suggest just the opening of a project. With enough time and an exam within a week, the system can suggest timed practice after an initial lesson. The level is used to offer a shorter entry for a reader already familiar with the basics. Choosing a path never changes the placement result.

- A tick records answers to the three core tasks, or four decisions on a project. Opening a lesson records exposure. A correct guided try and a finished open-book set record practice.
- Only the first independent, uninterrupted response to a new example qualifies for the map. One success, successful application across examples and a successful new example opened at least 72 hours after the first success are different states. A fresh error can shift the label back to review. The last check is optional. Taking it immediately uses that fresh opportunity.
- Two misses in the last three eligible answers with a recent miss can prompt review. For exams, a skill contributes at most one observation per distinct new independent paper. Blank, assisted, familiar, resumed and unclassified papers are excluded from the pattern. A clean later paper or a newer independent success can clear the paper suggestion. Atlas can offer a prerequisite, a different worked example and related practice. It avoids repeating the same alternative after the learner has viewed it.
- These are conservative cues from a small sample of decisions. Guessing, unrelated errors and reading load can affect them. No inference establishes the cause of an error, general mastery, an official score, a CEFR certificate or long-term retention. The three-day interval and error thresholds are design choices. The [IES practice guide](https://ies.ed.gov/ncee/WWC/PracticeGuide/1/Published) supports worked examples, spaced practice and retrieval. [Council of Europe descriptors](https://www.coe.int/en/web/education/-/common-european-framework-of-reference-for-languages-learning-teaching-assessment-14) inform the starting range. [TeachingEnglish on lexical chunks](https://www.teachingenglish.org.uk/sites/teacheng/files/lexical_try2.pdf) informs the phrase comparisons.

## Inventory and boundaries

The [previous counting convention](atlas-release.md) counts an independently usable lesson, coherent practice set, reader, thematic collection, mission or assessment once. A second entry point, language, question, page, word, glossary, recording, game replay or different timing mode adds zero. The same conventions are executable with `node scripts/release-inventory.mjs`.

| Independently usable units | Before | This edition |
|---|---:|---:|
| Everyday written lessons | 109 | 109 |
| Dedicated listening sets | 15 | 15 |
| Readers | 38 | 38 |
| Branching conversations | 30 | 30 |
| Standalone narrated stories | 3 | 3 |
| Personal checks | 12 | 12 |
| Guided missions | 24 | 24 |
| Picture themes | 8 | 8 |
| Construction briefs | 9 | 9 |
| Placement experience | 1 | 1 |
| Exam papers, including reserved checks | 311 | 311 |
| English in context | 1,117 | 1,117 |
| New purpose lessons | 0 | 48 |
| New exam instruction | 0 | 39 |
| Shared skill lessons | 0 | 13 |
| Applied projects | 0 | 11 |
| Sentence comparison sets | 0 | 13,074 |
| Academic reading practice sets | 0 | 2,321 |
| **Total** | **1,677** | **17,183** |

The exact ratio is **17,183 / 1,677**, approximately **10.2463×**. This exceeds 16,770 by 413 units. This ratio includes coherent practice as in the prior release. Without the newly assembled source sets the count would be 1,788. The number of authored instructional units grew much less than the total. The repeated practice formats are a material limitation for anyone seeking tenfold instructional depth.

| Additional measures, overlapping the inventory | Before | This edition |
|---|---:|---:|
| Written course instruction plus new non-project instruction | 109 | 209 |
| Written course examples plus new explained examples, including projects and alternatives | 362 | 486 |
| Dedicated study paths and their integrated skill lab | 0 paths, 0 lab lessons | 16 paths, 13 lab lessons |
| Guided turns in the new path format | 0 | 111 |
| First independent decisions and transfer decisions in this format | 0 | 111 + 111 |
| Optional fresh recall and project endings | 0 | 100 + 11 |
| Original units explicitly labelled Atlas Original in this series | 0 | 111 |
| Independent exam practice sets | 299 | 299 |
| Reserved paper checks, personal checks and placement | 12 + 12 + 1 | 12 + 12 + 1 |
| Open-book context and practice sets | 1,117 | 16,512 |
| Reading practice, dedicated readers plus new academic extracts | 38 | 2,359 |
| Children’s pathway lessons and project, alongside 8 picture themes and 16 early readers | 0 | 9 + 1 |
| Dictionary entries, excluded | 3,000 | 3,000 |

This scope avoids retroactively labelling older original work, counting all guided practice as path turns or counting each prompt as a lesson. The 111 original units contain **444** two-option decisions with explanations. Each source set has a learning focus, models, five tasks, source evidence, an application prompt and a linked skill. The 76,975 responses span 13 formats, including matching original sentence halves, recognising meaning, scanning between anchors and typing missing words. The six focuses are phrases (3,795), grammar in use (3,032), structure (2,669), reading (2,321), contextual vocabulary (2,036) and questions (1,542). These are repeated retrieval and reading exercises on distinct materials. Their shared instructional prompts are excluded as separate lessons.

| Estimated range | Existing written lessons | Existing context sets | New originals including projects | New practice sets |
|---|---:|---:|---:|---:|
| Pre-A1 | 0 | 0 | 7 | 0 |
| A1 | 18 | 47 | 16 | 0 |
| A2 | 19 | 25 | 15 | 6,179 |
| B1 | 19 | 408 | 38 | 5,808 |
| B2 | 19 | 483 | 28 | 2,289 |
| C1 | 18 | 154 | 5 | 1,119 |
| C2 | 16 | 0 | 2 | 0 |

Existing written and context collections keep 545 and 5,525 questions and 494 and 2,175 distinct glossary terms respectively. The 24 missions retain 120 activities. The 12 checks retain 36 questions and the placement pool 18 items. Picture themes retain 68 cards. The 38 readers keep 341 pages and 76 questions. Fifteen dedicated listening sets retain 38 responses. The 34 dictation selections and 902 optional publisher audio links are unchanged. No new human recordings were added. A browser voice can read an English example on request. Its availability, accent and quality depend on the device. Existing media links can expire. No blanket transcript or playback re-audit is implied.

## Assessment and examination comparison

The bank preserves the same **311 papers and 1,945 questions**. All 20 type filters have a teaching link. The two school paths share one bank. No mode adds a second paper to the inventory.

| Track | Ordinary papers / items, before and after | Reserved papers / items, before and after | New teaching | Hard countdown |
|---|---:|---:|---:|---|
| IELTS Academic | 57 / 250 | 3 / 38 | 10 | 3 partial sets |
| TOEIC | 83 / 343 | 3 / 36 | 6 | 3 partial sets |
| TOEFL iBT | 76 / 733 | 3 / 52 | 8 | 3 partial sets |
| School | 83 / 441 | 3 / 52 | 8 + 7 | None |

**Learning and supported practice.** Lessons explain strategies and worked answers. In ordinary papers the learner may use available word help, highlights, personal notes and flags. Using help changes the evidence class. An independently attempted paper, supported work, a resumed paper and a repeated set retain their different histories. Reserved checks suppress assistance. Their ordinary time target remains available separately from the strict rehearsal.

**Partial timed rehearsals.** The nine eligible sets are reading exercises lasting 15 or 20 minutes. The clock begins on confirmation. It uses the original deadline after a reload. At expiry the app submits saved answers on the page or on return. Blanks receive no points and are kept separate from language errors. This is a device clock, with no proctor or server enforcement. There are **zero full mock exams**. Timing, source length and distributions are local practice choices. No provider software, official forms or official scoring are reproduced.

| Reference checked | Similarities and deliberate boundaries |
|---|---|
| [IELTS Academic sample tasks](https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test) and [IDP computer test tools](https://ielts.idp.com/malaysia/about/which-test-do-i-take/computer-based-ielts) | Wide screens put the passage beside multiple questions. In rehearsal, learners can select, highlight, annotate, flag and revisit questions. The clock covers a short set. Atlas omits full-length delivery, human speaking assessment and official band conversion. |
| [ETS TOEIC Listening & Reading](https://www.ets.org/toeic/about/listening-reading.html) and [IIG Việt Nam computer delivery guide, p. 10](https://iigvietnam.com/wp-content/uploads/2025/07/HUONG-DAN-DU-THI-TOEIC-ONLINE.pdf#page=10) | Rehearsal shows one reading item with the relevant single or linked documents, arrows, review status and flags. Passage annotations are disabled. No full listening sequence or scaled result. |
| [ETS TOEFL iBT 2026](https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026) and [ETS reading module instructions](https://www.jp.ets.org/pdfs/toefl/toefl-ibt-teachers-resources-practice-test-5.pdf#page=3) | One item at a time with Back and Next inside one fixed set. Flags and highlighting are withheld in rehearsal. Atlas does not implement multistage adaptive testing, an official module boundary or score conversion. |
| [FLSS 2026](https://flss.vnu.edu.vn/ban-hanh-cau-truc-de-thi-tuyen-sinh-vao-lop-10-truong-trung-hoc-pho-thong-chuyen-ngoai-ngu-nam-2026/) and [PTNK 2026–27](https://ptnk.edu.vn/cau-truc-de-thi-de-thi-minh-hoa-ky-thi-tuyen-sinh-vao-lop-10-truong-pho-thong-nang-khieu-nam-hoc-2026-2027/) | The lessons explain the importance of the institution, subject and year. The papers are mixed school practice with a suggested time. No common national computer format is assumed. |

Native selection uses offsets tied to the exact source. A paper can retain 18 non-overlapping highlights, each with up to 120 characters of notes. Drafts save position, flags, responses and the annotation state together. Personal yellow marks and green correction evidence remain visually separate. Short screens open a reading sheet and return to the active question. The 38 readers support page highlights and existing word assistance. The 2,321 new reading sets support saved highlights and removal. These two surfaces have no paper notes. The earlier English in Context collection retains its original review tools. Notes are part of learner data and may be visible to a person with access to that record.

## Editorial scope and provenance

Atlas wrote the 111 original units, 13 alternate worked explanations and the activities around the licensed texts. The selections, prompts, answers and evidence are versioned. There is no live content generation. Spoken examples are optional. A model is one possible response. Exact-word questions explicitly ask for the language in the original, where many other English sentences could be grammatical.

- The sentence sets group 91,518 distinct English sentences by use, phrase, structure, question or grammatical pattern. Two model sentences precede five other examples. Each source link identifies the author and sentence ID from the [Tatoeba detailed English export](https://tatoeba.org/en/downloads). See [reuse terms](https://tatoeba.org/en/terms_of_use) and [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/). No Tatoeba audio was imported.
- The readings are 2,321 unique historical extracts from 278 Wikipedia articles in the [SQuAD 1.1 training file](https://rajpurkar.github.io/SQuAD-explorer/dataset/train-v1.1.json). The [dataset publisher](https://rajpurkar.github.io/SQuAD-explorer/) supplies the licence. Each reading credits contributors via the article history. The reading selection and adapted activities are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Atlas selects phrases and creates new retrieval and evidence tasks. No benchmark questions or answer keys were imported. Dates and statements belong to the historical source.
- Offline linguistic analysis, filters, duplicate checks and editorial sampling informed selection. Passages with damaged formulae and reference debris were removed. Other revisions included separating contrasting word forms, replacing scrambled distractors with authentic sentence parts and making missing context visible in extracts. The difficulty labels estimate reading load and task complexity. The bulk library is for independent readers, mainly A2–B2. It has not had exhaustive review for age, nuance or suitability for every household.
- A separate full audit against both raw downloads matched every selected sentence, author and ID across 15 contributors and every article and passage. To reproduce it with the same snapshots, run `bzip2 -dc eng_sentences_detailed.tsv.bz2 | node scripts/check-path-sources.mjs train-v1.1.json`. The Tatoeba snapshot can change. Its compressed SHA-256 here is `e6e5569bfd078aed816ad7670333e4241b59373014a39783a347d232e7b4d7f3`. The training JSON SHA-256 is `3527663986b8295af4f7fcdff1ba1ff3f72d07d61a20f487cb238a6ef92fd955`.
- [Build checks](../scripts/check-paths.mjs) cover reachability, prerequisites, languages, question types, original editions, all 154 data files and index entries, answer membership, choices, evidence, wording and source offsets. A separate digest covers every generated prompt, option, key and evidence span. Future edits that change assessed content need distinct IDs with old records preserved. Hashes cannot prove semantic correctness. Review the actual teaching, choices, translations, source context and learner journey before admitting new editions.

The expanded sets deliberately reuse practice methods across distinct texts. Some distractors are easy or abrupt and the emphasis is on noticing, retrieval and reading, with less new work in productive language, recorded listening, Pre-A1 and C2. The routes and examples were checked through automated validation and selective editorial reading. No independent teacher panel, full human review of 15,395 sets, longitudinal learner study or empirical level calibration was performed.

## What was tested

The local release identifier is `31f1baa75c25ed10431d`. For a published result, check the matching [Pages deployment workflow](https://github.com/phifin/fly-english-playground/actions/workflows/pages.yml), especially the separate **verify-production** job, and compare the [live build ID](https://phifin.github.io/fly-english-playground/build-report.json). The job validates every manifest file and runs the browser suite on the published URL. Preview success by itself does not establish publication.

| Evidence | Observation and limits |
|---|---|
| Automated tests | 526 passed locally. The four cloud tests skipped in that run passed separately using Auth and Firestore emulators. The suite covers restored records, assistance, timing, exposure, delayed recall, goal changes, fresh failures, a corrective example, and successful later evidence. Simulated timestamps exercise the delay. |
| Acceptance and release | Content, boards, picture play, workshop, placement, little learners, practice edition, paths and credential checks passed. The local build verified 1,140 manifest entries by size and SHA-256, plus the release and service worker identities. |
| Browser journeys | 58 Chrome release checks included creating profiles, tutorials, study, exams, games, placement, library search, family controls, backup and recovery. Scenarios included an incorrect guided answer, a lesson reopened after reload, repeated independent errors, choosing a type, direct access, a software project, searching with no results, a reading highlight, typed text retained on removal and returning to a Help article. |
| Reading and timed work | A mouse selection and keyboard note edit survived an IELTS draft. A phone sheet reopened it. Flags and a submitted correction led back to the source. Other checks covered a reader page, TOEIC navigation, restricted tools, retained TOEFL responses and expiry with blanks using a shifted browser clock. |
| Layout and input | Chrome and WebKit each completed four emulated phone journeys. Focused path and workspace tests also ran in Firefox and WebKit. Desktop, tablet and phone views included 320, 360, 390, 768 and 1,440 CSS pixels across the suite. Tests included touch emulation, keyboard, English, Vietnamese, enlarged text, interrupted motion, reduced motion and Eco. A total of 69 Chrome axe checks reported no violations in the tested rules. This is partial accessibility coverage. |
| Visual review and defects | Rendered views were inspected for the map, example, project, feedback, guided overlay, search, selection, correction, account and seven-day strip. The Study layout was adjusted to keep exam access visible at 360 × 640. Other fixes addressed Firefox Enter during search, repeated remedial suggestions, missing prerequisites, source excerpt boundaries, lost text on highlight changes and misleading backup error wording. A 40-character name shortened inside the header while the seven day labels stayed separate at 320 px. |
| Upgrade | An actual same-origin switch from `488b3e20ecfb6a5fa2f2` preserved one profile and all six test events, including the supported result, correction, vocabulary and language preference. Draft resume, profile isolation and idempotent import were also exercised. No production learner data was used. |

The full local browser and performance runs preceded removal of one trailing blank line in the exam source module. File integrity, the previous-version upgrade and the focused Chrome journeys were repeated on the final build. The publishing workflow independently rebuilds from the commit. It also retains its older mobile performance comparator. The comparison below uses the immediate predecessor.

### Scale and operation

Two alternating three-run comparisons at 390 × 844 with fourfold synthetic CPU slowdown gave these medians. Boot is wall time to ready. The other rows are browser task time for each scripted segment, which may include several actions.

| Local Chrome, milliseconds | Previous | Candidate |
|---|---:|---:|
| Boot | 401 | 385.5 |
| Navigation | 407.3 | 419.9 |
| Answer selection | 155.3 | 135.6 |
| Gap typing | 79.8 | 73.2 |
| Writing | 252.5 | 256.9 |
| Four language changes | 239.8 | 238.2 |

Results varied between runs. Navigation and writing were slightly slower in this sample. Continuous typing retained text, focus and the same input element. No field performance guarantee follows from these measurements.

One separate local 320 px run fetched no practice index at startup. The first path took 76 ms, opening the 903,819-byte index took 154 ms, six searches took 10–17 ms and the first selected set took 54 ms. JavaScript heap after forced collection grew from 4.73 MB before entering paths to 7.94 MB after indexing and 8.13 MB with a set open. The browser opened book 30 online. After downloading the optional collection, disconnecting and reloading, it answered a previously unseen Airport reading from book 121. Exam banks, audio and readers retain their own optional downloads.

The public manifest grew from 63,359,399 to 74,842,020 bytes. The core installation grew from 2,084,730 to 2,123,507 bytes, below the 6 MiB project limit. The optional paths collection contains 166 files totalling 11,420,468 bytes, including shared files. Public texts remain static. Only learner actions and bounded annotations enter the existing private event store. The 36 MiB and 100,000-event limits still apply, with 32 KiB per event. Repeated attempts and notes consume space. Full lifetime usage over years was not measured.

The design uses existing hosting, account and storage infrastructure. The published size fits the [GitHub Pages limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Optional synchronization remains subject to [Firestore quotas](https://firebase.google.com/docs/firestore/quotas). No new paid service, production rules change, billing change or hosted generation was introduced. Tracked-file checks, permitted origins, backup validation, local ownership and emulator rules were tested. This work did not read live provider-console restrictions, confirm the status of earlier account alerts, check live usage or billing, or sign in and sync a real family account.

No physical phones, native selection handles, device-specific speech output, full screen-reader audit, official exam client, supervised pupils or measured educational outcomes were available. Reference comparisons use published formats and guides. The evidence establishes working practice journeys within those limits.
