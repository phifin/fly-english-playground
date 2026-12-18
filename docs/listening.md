# Recorded listening lessons

Open **Study → Study paths → Lesson finder → Listening**. Choose an estimated level and path. In “Our breakfast table”, listen for who makes the eggs. Choosing Mum leads back to “Dad makes eggs.” The learner can replay the scene, reopen its transcript, compare evidence and try a new situation. The first attempt is guided. Using the transcript on a later item marks that answer as supported. An answer without a transcript request is still only a practice result. Looking at a transcript earlier can help with later items.

The new 284 lessons have 1,136 questions across all 16 paths. The 107 dialogues and 177 single-speaker scripts range from everyday exchanges to evaluating evidence. The [audio check](../data/reviews/engine/recordings.json) gives durations, routes and levels. The total of 5,795.999 seconds covers these recordings only. A1 through C2 have 36, 40, 84, 84, 34 and 6 lessons respectively. A short interaction or a tightly focused excerpt is more common than a lecture. Difficulty is an editorial estimate.

## Provenance and review

The scripts and tasks are Atlas Originals. The four voices are synthetic. [Pinned Piper voice files](https://huggingface.co/rhasspy/piper-voices/tree/787e2bde51f316fdd6727dbe37b765f37c766413/en) are used locally. The US model draws on the [LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/) by Keith Ito and Linda Johnson, LibriVox, public domain. The British model uses [CSTR VCTK 0.92](https://doi.org/10.7488/ds/2645) by Yamagishi, Veaux and MacDonald, University of Edinburgh, and [Hi-Fi TTS](https://openslr.org/109/) by Bakhturina and colleagues, NVIDIA, LibriVox reader 92. Credit and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) information travel with the corresponding MP3 files. The synthetic readings, pauses, speaker combinations and compressed audio are new. Neither model weights nor learner voices are published.

All 284 files were decoded, checked against the transcript hash and measured for duration, energy, clipping and silence. The largest shared proportion of four-word sequences in a pair of scripts was 6.67%. A hash attests to a rendering input. It cannot hear a mistranscribed name or awkward rhythm.

A separate AI reader solved 10 final audio packets without a transcript, with 40 of 40 choices matching. The historical transcript packets cover 44 submissions on 43 lessons. Of 176 responses, 136 are exact current matches for prompts and options in the eight original files. Exclude 40 revised displays from agreement claims. The two modes of review together covered 52 distinct lessons. Some distractors were made parallel after review. A later reading identified possible confusion between page number and the first printout mentioned. The [replacement](../content/sources/corrections/printout.ndjson) changes that option, preserves the recording and keeps the old answer available in its own edition. No new question is counted for the change.

## Repeating the checks

Use Python 3.11 or newer and FFmpeg with ffprobe. Run from the checkout root.

```sh
python3 scripts/listening/check.py
python3 scripts/listening/verify_reviews.py
python3 scripts/listening/blind.py --audio --seed listening-recheck --count 2 content/sources/listening/*.ndjson
```

For another batch create a new NDJSON file and unique audio names. Include the script, exact evidence for each decision, goal, reasoning, examples, review, model and credits. Use `render.py input.ndjson staging_directory` in the isolated authoring environment with Piper, NumPy, ONNX Runtime and FFmpeg. The renderer checks model digests before use. Check the staged output with `check.py --media staging_directory/media staging_directory/lessons.ndjson`. Listen to samples before reviewing transcripts. Include speaker changes, negatives, dates and close numbers. Give the reader only the blind packet and its files. Preserve the returned digest and answers, compare with `--responses`, then move the reviewed files into `content/media` and a new source batch. Follow the [register procedure](content-engine.md). New original recordings from another pipeline need appropriate credits and equivalent acoustic checks. Do not overwrite earlier MP3s.
