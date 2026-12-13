# Reviewing an English practice edition

The accepted books and the index under `data/published/drills` are the release inputs. See [the release report](../../docs/quality.md) for actual sample sizes, differences between editions and remaining risks. No external service or model runs in the browser or in the publication job.

## Recheck the accepted release

Use Node 24 from the repository root. Set `snapshot` to the unmodified English detailed TSV archive named in [the source record](../../data/reviews/drill-editions.json). Keep it outside the public tree.

```sh
node scripts/education/field-review.mjs
node scripts/education/blind.mjs
node scripts/education/blind.mjs data/reviews/focus-blind.json
python3 scripts/education/attest.py "$snapshot"
node scripts/release-inventory.mjs
npm test
node scripts/build.mjs
```

The first blind invocation prints prompts. Ask a reviewer to solve those before seeing the response file. Record alternatives, reasons to abstain, missing context and unnatural phrasing. The sample is deterministic by mode, level and meaning group. Draw fresh prompts as well, especially when a family fails. The second invocation compares the retained answers with the runtime scorer. The archive check validates the digest and every cited sentence ID, author and exact wording across both libraries. It requires the same download. The public export changes over time.

The three numbers in question comparisons come from `questionInventory.baseline`, `rawUpperBound` and `total`. The older resource ledger describes different units. `practiceSets` counts the two practice libraries. Check the proposed release against the last deployed commit and its actual build identity before changing the baseline.

## Stage candidates locally

Authoring used Python 3, spaCy 3.8.21 with `en_core_web_sm` 3.8.0 and lemminflect 0.2.3 in an isolated environment. The following is a starting point for a **new** batch. The accepted edition combined staged selections, historical sentence references and cached tagging passes. Its original ordering is preserved in the checked-in books. The commands below do not reconstruct that ordering.

```sh
set -eu
work=$(mktemp -d)
node scripts/education/field-review.mjs "$work"
python3 scripts/education/select_sentences.py "$snapshot" > "$work/base.tsv"
python3 scripts/education/select_sentences.py "$snapshot" --extra > "$work/extra.tsv"
cat "$work/base.tsv" "$work/extra.tsv" > "$work/candidates.tsv"
python3 scripts/education/prepare.py "$work/candidates.tsv" "$work/tagged.tsv"
python3 scripts/education/compile.py "$work/tagged.tsv" "$work/proposed" "$work/prior.json"
python3 scripts/education/syntax_review.py "$work/proposed/records.ndjson" > "$work/syntax.tsv"
python3 scripts/education/challenge.py "$work/proposed" > "$work/challenges.tsv"
python3 scripts/education/pack.py "$work/proposed" "$work/packed" "$work/syntax.tsv" "$work/challenges.tsv"
```

Use a fresh directory. Inspect both diagnostics and their totals before packing. Stop on failed or incomplete reviews. The lexical check tests form predictions, contractions, agreement and bilingual dictionary membership. The dependency pass tests selected grammatical relations. Neither proves the meaning of a phrase in its context. Examine cases such as a noun read as a modal, an idiomatic particle and an uncertain pronoun. Record sentence exclusions in `review.txt` and systematic decisions in `eligibility.py`, then rerun the affected families. Keep unsuitable, disputed and incomplete batches outside the public tree.

Each book contains up to 80 ten-question rounds. A row carries a sentence ID, author index, text, mode, offset, length and cue. A round ID uses the first 20 hexadecimal characters of the book digest and its zero-based slot. For later additions, compare with **both** existing libraries, including repeated frames and overlapping target spans. Keep old author and lexical indices fixed, map any new dictionaries to them and append accepted books without reordering released rounds. The packer writes an isolated candidate edition. Never copy it over an existing release wholesale. Preserve earlier renderers and scoring for changed editions.

Review provenance, bilingual prompts, answer evidence, distractors, level, prior knowledge, misleading shortcuts, age suitability and difficulty spread before updating the ledger. Compare retained answers and restored drafts. Inspect a real correction on desktop and mobile. A new hash on its own approves nothing. For practical measurement set `ATLAS_URL` and `ATLAS_BASELINE_URL` as in the [publication workflow](../../.github/workflows/pages.yml) and run `node scripts/browser-retrieval.mjs`. Repeat with `ATLAS_RETRIEVAL_PROFILE=desktop` and `ATLAS_RETRIEVAL_PROFILE=slow`. The default includes an offline download, disconnected reload and answer.
