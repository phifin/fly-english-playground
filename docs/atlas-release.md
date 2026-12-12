# The Unfolding Atlas · December 2026 delivery review

**1,677 distinct learning units**, up from **164** in the [previous production source](https://github.com/phifin/fly-english-playground/tree/40c9afdb2f7582a0596a50712ed73cfb007893df). This is **10.23×**, or 37 units above the target. The starting Pages build was `10298c39a893d030a64d`. [Deployment and verification history](https://github.com/phifin/fly-english-playground/actions/workflows/pages.yml) is the record of what reached production. This document describes the release contents and preview checks.

## What changed for a learner

- **Home** leads with the recommended or unfinished activity and the learning goal. The harbor stays visible. Illustrated entrances lead to daily English, reading and conversation, and exams. Four game previews show the matching cards, pictures, building scene and story world, with the action named before starting. Play comes first for a picture learner.
- **Study** offers short practice, targeted skills and a three-lesson window on the current path. One subject opens at a time, with lessons, references and review labelled separately. Shortened Vietnamese labels include “Ôn từ đã lưu”, “Nghe chép và nói theo” and “Đổi mức học”. The goal form puts the time checkbox beside its label. The inactivity calculation lives behind the help control.
- **English in context** opens through Study → Read, listen & speak. Choose topic, estimated level or progress, search by title or glossary word, and browse six matches at a time. Read in short sections, listen on request, save a word with its example and answer 4–5 questions. In a correction, open the highlighted original passage and return to the same exercise. Home can resume a draft. Mistakes and completed work appear in Review and Progress.
- **Exams** start from the exam and target skill, with a searchable bounded shelf and a separate checkpoint area. The bank adds evidence questions for IELTS, business text completion for TOEIC, partial word reconstruction for TOEFL and word formation for school preparation. A multi-document check identifies the relevant extract on a phone. The submitted answer, contextual correction and source stay connected. Passages, prompts and answers remain English. Voluntary guidance and exam controls use the selected interface language. Reserved checks exclude assisted definitions.
- **Explore Atlas** is an optional introduction on Home and Account. Thirteen stops visit four destinations. Six stops suit a learner who is not reading independently. The highlighted control stays usable. Move forward or back, select a different stop in the heading, skip, pause with the close button or Escape and resume from the saved stop on this device. Finishing returns to the original view. No lesson, score, draft or exposure is created. The page tour, in-activity teaching and question-mark help remain separate.
- **Progress and Review** separate guided recall from participation and game rewards. A single weekly strip shows seven days. Writing entries are ordered by date. Empty Review offers a short practice. The notebook distinguishes open mistakes from later correct responses.

### Design decisions and visual review

A single growing feed would obscure independent skill choice. A compulsory fixed path would add steps for a learner preparing for one question type. The chosen design combines a short suggested path with direct subject routes. [Brilliant’s paths](https://brilliant.org/help/features/what-are-learning-paths/) informed this combination. [The British Council's menu lesson](https://learnenglish.britishcouncil.org/free-resources/reading/a1/restaurant-menu?page=1) illustrates how a concrete text and a brief task can carry instruction. [Libby’s reading controls](https://help.libbyapp.com/en-us/6063.htm) informed the return from evidence without losing the question. The distinction between participation and independent evidence draws on [Khan Academy’s mastery explanation](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery). The illustrated Atlas world and existing assessment rules remain specific to this project.

Actual browser review found a detached checkbox, awkwardly grouped zero counts, crowded links, a border touching quoted text, a seven-day strip with broken markup and a globe overlapping a long account name at 320 px. An animated language underline also extended outside the viewport for one frame after resizing. Grouping, real text insets, revised labels, measured glyph clearance, a dedicated correction surface and an underline anchored to the selected control address these problems. The release tests now check hover space, checkbox geometry, the strip, spotlight placement, text enlargement and immediate resize. A DOM box alone had missed the glyph overlap. Inspect screenshots and interact with related screens on later changes.

## Counting the learning library

Run `node scripts/release-inventory.mjs` on the checkout. The baseline counts every independently usable unit including an entire placement experience, each themed picture collection and each construction brief. A mission and its board count once. A reader with dictation, narration or a second entrance still counts once. A reserved set replaces no regular set. A passage in a multi-document paper, a glossary entry, a question, a game replay, a translation or a generated voice is never an extra lesson. The 3,000-entry reference and grammar handbook are outside the count. Only indexed and validated editions are included.

| Learning unit | Previous | This release | Added |
|---|---:|---:|---:|
| Everyday written lessons | 49 | 109 | 60 |
| Dedicated listening sets | 15 | 15 | 0 |
| Readers including illustrated books | 6 | 38 | 32 |
| Branching conversations | 6 | 30 | 24 |
| Standalone narrated stories | 3 | 3 | 0 |
| Personal check-ins | 12 | 12 | 0 |
| Guided missions including Adventure | 24 | 24 | 0 |
| Picture themes | 8 | 8 | 0 |
| Construction briefs | 9 | 9 | 0 |
| Placement | 1 | 1 | 0 |
| Exam sets including reserved checks | 31 | 311 | 280 |
| English in context | 0 | 1,117 | 1,117 |
| **Total** | **164** | **1,677** | **1,513** |

The additions comprise 60 original written lessons, 24 original conversations, 32 licensed readers with new practice, 280 academic sets with original exercises on adapted sources and 1,117 adapted source lessons with new exercises. The 164 preserved units retain their identities. Presentation and correction improvements are excluded from the growth calculation. Of the 1,184 context candidates that reached exercise review, 67 were excluded and 33 generic prompts were flagged during revision. An extra pass caught a missing initial letter in a phrase, a dash that would have been required in a typed response and five unclear definitions. The build now checks the boundaries of every gap. Separate automated and agent checks were used. No human teacher sign-off or empirical learning gains are claimed.

| Starting range | Written | Listening sets | Readers | Conversations | Context | Missions | Personal checks |
|---|---:|---:|---:|---:|---:|---:|---:|
| A1 | 18 | 3 | 17 | 6 | 47 | 4 | 2 |
| A2 | 19 | 4 | 9 | 6 | 25 | 4 | 2 |
| B1 | 19 | 4 | 9 | 5 | 408 | 4 | 2 |
| B2 | 19 | 2 | 1 | 5 | 483 | 4 | 2 |
| C1 | 18 | 2 | 1 | 4 | 154 | 4 | 2 |
| C2 | 16 | 0 | 1 | 4 | 0 | 4 | 2 |

Only level-labelled collections appear above. Most of the new long-form material is intermediate. Labels estimate difficulty. Placement, school readiness and proficiency are separate.

- Everyday lessons now contain 545 prompts and 362 examples, with 494 distinct vocabulary labels taught in context, up from 272. Grammar units rose from 17 to 29, expression units from 13 to 61. Ten reading and nine communication units remain. There are 120 guided activities, 36 check-in items and an 18-item placement pool.
- Context includes 172 grammar, 255 word-choice, 306 expression and 72 dialogue lessons. Reading includes 87 fables, nine classic stories, 92 history texts, 67 on places and culture, 16 on science and 41 on study skills. Across them are 2,175 distinct glossary labels and 5,525 prompts. Overlap with everyday terms is possible. The most common exercise is exact wording recall, followed by meaning, sequencing, reply, word bank and moral selection. [Sources, acceptance and limitations](context-lessons.md) explain the method.
- The reader shelf has 341 pages and 76 questions, including 323 illustrated pages, 64 contextual word notes and 64 new checks. Sixteen picture books also support early readers. The 68 picture cards remain. [Illustrated reader credits and editorial notes](picture-readers.md) detail the licences and adaptations.
- Dedicated listening retains 38 responses and 12 device-read messages. Dictation and shadowing selections rose from 14 to 34 by reusing recorded pages. Local unique recording duration rose from 173.93 to 3,314.57 seconds, about 55 minutes. This includes 31.19 seconds of short clips, 142.74 seconds of original story shelf audio and 3,140.64 seconds of full picture-book readings measured with ffprobe. Page splits are excluded. Separately, 902 context lessons link to publisher audio with an estimated 302,311 seconds, about 84 hours. The estimate uses media headers, file sizes and bit rates. Streaming requires connectivity and the publisher can change availability. No generated speech is counted as recorded exam audio.

| Exam | Previous sets / questions | Current practice | Current reserved | Current total |
|---|---:|---:|---:|---:|
| IELTS | 7 / 60 | 57 / 250 | 3 / 38 | 60 / 288 |
| TOEIC | 9 / 55 | 83 / 343 | 3 / 36 | 86 / 379 |
| TOEFL | 6 / 44 | 76 / 733 | 3 / 52 | 79 / 785 |
| School | 9 / 76 | 83 / 441 | 3 / 52 | 86 / 493 |
| **Total** | **31 / 235** | **299 / 1,767** | **12 / 178** | **311 / 1,945** |

The initial four reserved checks contained 56 questions. New partial checkpoints use distinct paragraphs. See [academic sources and official format references](academic-sources.md). Growth concentrates on the listed skills. Other task types, full-length sections, authentic exam listening and advanced writing still need further coverage.

## Engineering and verification

The earlier `main.js` had 1,546 lines. Coordination of history, saves, overlay lifecycle and event handling warranted review. Rendering the two progress views, selecting tour stops, storing completion state and building context exercises now have separate modules. The coordinator has grown with the new integration and remains a maintenance risk. Input edits update the active exercise locally. Course, studio, academic and context modules remain separately loaded. Replacing the framework or the personal store was unnecessary.

Published material stays in versioned static modules and JSON, with protected edition hashes. Nested exercises, alternatives and evidence references are more directly reviewable there than flattened into spreadsheets. The shared 123,225-byte context index loads only on entering the collection. One of 72 books follows selection, at most 132,616 bytes in this edition. The 63.28 MB manifest inventory includes a 2.01 MB installation core. Offline downloads separate books, stories, exam practice, audio, lessons, dictionary and context texts. Optional cache reuse looks up saved URLs once and rechecks hashes. The worker enforces separate 6 MiB core and 112 MiB total limits. Deployment verification checks every public file without retaining every media body.

No new account, database, billing change or paid runtime was added. Local answers use the existing owner-scoped event, draft compaction and backup mechanisms. Completing a context lesson replaces that draft and preserves the correction. Course progress and independent placement are unchanged by these attempts. The upgrade check restored a profile and six events including an assisted result, notebook entry and saved word. Shared-device and emulator checks cover local ownership, recovery and permission boundaries.

Preview evidence included Chrome screenshots and interactions at narrow, tablet, desktop and enlarged-text settings, reduced motion and Eco mode, Chromium and WebKit phone emulation, a real Chrome stream, offline reopening of previously unseen text, recovery of interrupted downloads, a narrated page offline and wrong-answer correction. Browser checks also cover guest entry, placement, family assignment, settings, reminders, backup rejection, memory and building games, keyboard focus, exam sources and saved attempts. In the controlled comparison with the workflow's older pre-mobile baseline, three Chrome runs at 4× CPU throttling gave a median ready time of 530 ms versus 471 ms. A concurrent run was slower at 815 ms versus 444 ms. The typing samples retained focus, text and editor identity. These are local lab results. No physical phone, human usability study, screen-reader certification or exhaustive visual review of every combination took place.

GitHub alert 1 for the registered Firebase browser key was still open, with validity unknown. The credential guard and permission emulators ran locally. No signed-in Firebase CLI owner was available for production readback. Live API restrictions, referrers, usage, billing, App Check, deployed rules and real account sync remain unverified. See [the owner checks](../cloud/SECURITY.md).
