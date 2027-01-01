# Designing for Atlas learners

Start each learner-facing change with a concrete journey. Name the person, their intent, the entry they can recognize, the action that advances learning, and what they can do after a mistake or interruption. A contributor working on a feature inherits the same journey and release checks as its designer. The root AGENTS.md introduces these requirements in a fresh checkout.

## Help and guided exploration

Keep the [guided journey](guided-learning.md) accurate whenever a feature changes. Add a bilingual task and searchable learner terms to `src/user-guide.js`. Update the linked destination and any relevant screen or product stop. The coverage test in `tests/guided-learning.test.mjs` compares rendered Study links with the guide. Extend `scripts/browser-guided-learning.mjs` or the relevant journey to exercise the real control, dismissal and return. Inspect a narrow Vietnamese view with larger text. Check that the spotlight surrounds both the preview and the text, that every trailing icon has room and that the guide can be used without submitting work.

## Shared controls and collections

Use `src/ui.js` for escaped text, bilingual copy, options, help and buttons. Pass data as text with `textButton`. Reserve `markupButton` and `valueButton` for trusted templates with escaped dynamic content. Keep form submission, custom selection behavior and keyboard navigation specific to the task.

Use `src/lesson-shelf.js` for page boundaries, filter options and paging. Render counts, rows and navigation from the same `pageSlice` result. Use `offsetPage` for shelves that store offsets in older bookmarks. Use `lessonIndex` from `src/lesson-search.js` for immutable labels shared by both languages. Keep personal data, editable answers and progress outside these indexes.

Run the [release and interaction checks](performance.md) when changing shared components or loading behavior.

## Where things belong

| When the learner wants to… | Entry and next step |
| --- | --- |
| Begin for the first time | The public welcome offers guest and account entry. An illustrated path can carry a learner's intent through setup. Offer a plain-language starting point, a placement check, or pictures with Nim. |
| Use a few minutes today | Home presents one reason and an action based on the learner's goal or saved work. Keep the other paths open. Give pictures and play priority for a pre-reader. |
| Work on a skill | Study names the skill. Vocabulary lessons, dictionary lookup, saved-word recall and grammar reference perform different jobs. Each destination should make its purpose clear. |
| Prepare for a particular exam | Enter by exam, then by the question type a candidate recognizes. Identify a supported practice, an unfinished paper, and a reserved check before the learner opens it. |
| Understand a past response | Progress and the mistake notebook lead to the attempt. Reading evidence, an example sentence or audio belongs with the correction. Keep question editions and conditions attached to their original results. |
| Help a child or manage a device | The account area owns family permissions, preferences, downloads and backups. Check ownership and the return path when a learner or account changes. |

A growing library needs a meaningful index and a bounded results view. Prefer the actual objective, topic and a representative task over a title alone. Count only available items. Keep selected filters and an interrupted activity intelligible when the learner returns. A recommendation needs an observable reason such as an open draft, a declared goal or a previously missed skill.

## Choosing a composition

- Use the illustrated Home path, skill index, book shelf, reading spread, narrow language worksheet and correction sheet for their respective tasks. Introduce a new layout when a real interaction demands it. Make the first intended action recognizable in the first viewport.
- Preserve the existing Nim character and warm colors. Use subject-specific original artwork on discovery surfaces. In a paper or reader, spend space on the text and the learner's response. A topic illustration gets an empty alt when the adjoining label already communicates its destination. Give informative illustrations a text equivalent.
- Give long shelves a visual rhythm. Each exam room opens with its own landscape. Use a stable symbol for each method and a separate illustration of its worked example. Keep a saved attempt recognizable from the corresponding list entry. Choose thumbnails from public catalogue titles or skills, and vary repeated subjects within a page. Keep illustrations out of scored questions. The original WebP sheets in `assets/atlas-scenes/` are shared via `src/lesson-art.js`. Reserve their space on phones and keep the action, progress and title readable with images disabled.
- Use the self-hosted Nunito display face and readable body type. Allow Vietnamese labels and enlarged text to wrap. Give long passages a comfortable line length and keep associated prompts within reach on a phone. Place actions in reading order, give them room for touch and provide a visible keyboard focus ring.
- Group related elements with spacing, alignment and type on the same surface. Reserve strong color and emphasis for the primary action, current selection and meaningful feedback. Provide status wording or a symbol with color. Keep the root and footer in the same page background.
- Use the shared colors and insets in `assets/design.css`. Give the next learning action a soft green wash. Use warm parchment for a worked example or a short introduction. Share a single surface with its artwork and actions. Keep forms, filters and rows inside a group free of additional frames. Avoid a color per category.
- Let spacing separate the greeting from daily totals. Use one fine baseline for the tab group and a short ochre stroke with a heavier label for the current tab. Use fine separators between adjacent dense rows where spacing and thumbnails alone make scanning difficult. Preserve boundaries for fields, focus and distinct parts of an exam paper. Keep hover, keyboard focus and the current choice distinguishable even without color.
- An open dialog, a floating menu or a sticky bar needs an opaque background. Keep the contents on that same surface. Preserve illustration colors, interactive game pieces, focus outlines, the guided spotlight and answer feedback.
- Near a learning control, use brief contextual help. Support keyboard, touch and pointer access, dismissal and return of focus. Reserve a blocking dialog for a decision or failure that actually blocks progress. Keep the entered response during recovery. Teach a mechanic once, allow replay and let learners make mistakes.
- One spotlight owns the surrounding dim layer. Check the rendered cutout as well as the target rectangle. The real target remains clickable, and the bubble stays separate from it. A keystroke, composition event, resize or draft save must preserve an editor, its caret and its text. Honor reduced motion and Eco settings.
- Use English for exam titles, instructions, passages, options and original explanations. Label requested translations and record assistance when it is used. A reserved assessment has no vocabulary help. Preserve unfamiliarity, timing and prior exposure as distinct facts. Give missing-information answers a limited context and an explanation of what remains unstated.
- Keep data local first, preserve earlier editions, and use the existing private family sync and static delivery. Size illustrations for their on-screen use. Load specialist tools and optional recordings on demand. Keep original artwork provenance with the change.

The harbor, café, reading nook, exam desk, workshop and learner welcome artwork was generated for this project using its existing Nim illustration as a character reference. The shipped files are optimized local WebP assets. The six reader covers use original shapes drawn for the subjects of the books. The original learning texts, recordings and fonts retain their existing credits.

## Why these patterns

The British Council describes what a learner at a level will read, using examples of real text types. This informed the plain-language skill and reading entries. Brilliant presents a recommended path while allowing direct access to a topic. The Atlas Home recommendation and Study index serve those two different learner intentions. [British Council reading](https://learnenglish.britishcouncil.org/free-resources/reading) · [Brilliant learning paths](https://brilliant.org/help/features/what-are-learning-paths/)

IELTS describes matching headings as identifying the main idea and distinguishes contradictory information from information the passage never supplies. That distinction governs question-type discovery and source-linked corrections in Atlas. The focus, hover and dismissal behavior for supplementary help follows W3C's interaction guidance. [IELTS Academic Reading](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading/) · [W3C guidance for content on hover or focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)

## Designing the phone journey

Show the recommended action and the names of other paths on entry. Study opens one illustrated subject at a time. Keep each path recognizable before it expands, including the exam names, and return to the same shelf and position after a detour. This applies progressive disclosure to the number of choices a learner actually sees. The public welcome and Home keep their shared Atlas artwork. [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) · [Duolingo on uncertainty at the start of a study session](https://blog.duolingo.com/new-duolingo-home-screen-design/) · [Libby reader navigation](https://help.libbyapp.com/en-us/6063.htm)

A row that paints a background owns the spacing around its label, image and trailing control. Use the shared row inset for comparable controls. Inspect the painted edge with a hover, press, focus and wrapped label. Keep long-form reading quiet. In a paper, switching to the source should preserve both the response and the point last read. Practice assistance and answer evidence belong to their respective conditions.

Show a screen tour with its own navigation. Finishing the product tour returns to its origin and restores the reading position. Teach an action in context after the learner chooses a game or a task. Keep the selected target, necessary alternatives and spotlight visible while the usable viewport changes. A short press or selection can acknowledge an action immediately. A successful return can move gently in the opposite direction. Fast operations complete immediately. Give a slow foreground operation a centered, named state with a way to recover. [Apple on purposeful motion](https://developer.apple.com/design/human-interface-guidelines/motion) · [Chrome on keyboard viewport changes](https://developer.chrome.com/blog/viewport-resize-behavior)

The phone release journey opens Study by touch, chooses an exam under an intentionally slowed load, returns with browser Back and reopens a reader. It checks the actual painted row inset, short header, enlarged labels and scroll restoration in Chromium and WebKit. Review the rendered states as well as the assertions. Record the engine, viewport and input method. A shortened viewport can expose a layout defect, while the physical keyboard, browser chrome, notches, system audio and OS interruption behavior still need a device trial.

## Installing a new release

Keep the current release available until the next one has passed offline installation. At a safe break, show one blocking action in the current language. Preserve unsaved forms, active lessons and exam clocks in every open Atlas tab. A failed installation must leave the installed release usable. Verify [the update and performance journeys](performance.md) when changing these boundaries.

## How a change reaches learners

1. Open the existing feature as the intended learner. Inspect the actual entry, intermediate and correction states. Identify the behavior worth preserving. Send the same scope, relevant standards and a neighboring journey to any delegated contributor.
2. Build the change through its normal entry. Check keyboard, touch, an incomplete or wrong response, editing, help, dismissal, reload and the next action. Examine the rendered page in both interface languages, including a narrow and a wide viewport. Use short or tall windows, increased text size and reduced motion when the change affects them.
3. Inspect the images for hierarchy, spacing, legibility, crop, focus and collisions. Record one concrete observation, a refinement or reason for accepting it, and the limit of the inspection. Keep this evidence in the change or release record. Automate a repeatable failure in the closest existing test.
4. Run the domain and content checks, build the static release and use the browser release workflow. Review the artifacts from the affected journey. For an interaction or startup change, compare the same tasks on the same browser/CPU and distinguish laboratory measurements from device experience.
5. For a release, confirm the deployed build identity and open the published journey. Report actual assessment coverage and remaining limits. Update this page and the relevant tests when an explicit product decision changes a standard.

The browser workflow exercises entry, focus, draft recovery, navigation, games, listening, readers, family learning and exam attempts. Its layout check samples actual composited spotlight pixels, and its motion check follows intermediate frames. Academic and Everyday content tests validate the connection between corrected responses and their source. Preserve account isolation, backup/import equality and historical edition checks when changing navigation.

The existing [interaction and testing details](DESIGN_QUALITY.md) cover performance sampling, Vietnamese typography, browser sizes and motion. Use the two documents together.
