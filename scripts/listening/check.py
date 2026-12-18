"""Check the synthetic release against the canonical, versioned listening rows.

This checks the input to synthesis, decoded files, language/script mix-ups and
task evidence. It cannot measure voice naturalness or validate an inference.
"""
import argparse
from array import array
from collections import Counter
import itertools
import json
import math
from pathlib import Path
import re
import subprocess
import sys

from render import MEDIA, ROOT, credit, digest, filename, probe, voices


def require(test, name):
    if not test:
        raise ValueError(name)


def inspect(record, folder, decode=True):
    b = record["body"]
    script = b["script"]
    cast = voices(b)
    mp3 = folder / filename(record)
    name = record["id"]
    require(record["kind"] == "listening", name)
    require(b["credit"] == credit(" / ".join(cast)), name + " bilingual credit")
    require(cast and len(set(cast)) == len(cast) <= len(script.splitlines()), name + " cast")
    require(not re.search(r"[\u0E00-\u0E7F\u4E00-\u9FFF]", json.dumps(record, ensure_ascii=False)), name + " script mixup")
    for t, span in zip(b["tasks"], b["evidence"], strict=True):
        q, answer, distractor, why, why_vi = t[:5]
        require(q.strip() and span.strip() and span in script, name + " evidence")
        require(answer.casefold().strip() != distractor.casefold().strip(), name + " identical distractor")
        require(why != why_vi and len(why_vi) >= 10, name + " feedback")
        if "___" in q:
            require(q.replace("___", answer) in span, name + " incorrect gap")
            require(q.replace("___", distractor) not in span, name + " ambiguous gap")
            require(answer.casefold() in why.casefold(), name + " gap feedback")
    info = probe(mp3)
    tags = info["tags"]
    require(tags["transcript_sha256"] == digest(script.encode()), name + " script changed")
    require(tags["artist"] == record["source"] and tags["title"] == record["title"][0], name + " metadata")
    require("(" + ", ".join(cast) + ")" in tags["comment"], name + " mismatched voices")
    if any(v != "LJ" for v in cast):
        require("https://creativecommons.org/licenses/by/4.0/" in tags["comment"], name + " attribution")
    require(abs(float(info["duration"]) - b["seconds"]) < .001, name + " incorrect duration")
    if decode:
        raw = subprocess.check_output(["ffmpeg", "-nostdin", "-threads", "1", "-xerror", "-v", "error",
                                      "-i", str(mp3), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
        samples = array('h', raw)
        if sys.byteorder == "big":
            samples.byteswap()
        require(abs(len(samples) / 16000 - b["seconds"]) < .15, name + " truncated audio")
        require(min(samples) > -32768 and max(samples) < 32767, name + " clipped audio")
        # Check energy on a regular subsample and detect long unintended gaps.
        points = samples[::8]
        rms = math.sqrt(sum(x * x for x in points) / len(points))
        gap = max((sum(1 for _ in run) for silent, run in
                   itertools.groupby(points, lambda x: abs(x) < 100) if silent), default=0)
        require(250 < rms < 9000 and gap < 4500, name + " signal or pause")
    return mp3.stat().st_size


def shingles(text):
    words = re.findall("[a-z]+", text.lower())
    return {tuple(words[i:i + 4]) for i in range(len(words) - 3)}


def check(sources, folder=MEDIA, decode=True):
    levels, routes, casts = Counter(), Counter(), Counter()
    ids, media, sentences = set(), set(), {}
    duration, size, questions, dialogs = 0, 0, 0, 0
    peak = (0.0, None, None)
    for file in sources:
        for row in file.read_text().splitlines():
            r = json.loads(row)
            b = r["body"]
            name = r["id"]
            require(name not in ids and b["audio"] not in media, name + " duplicate id or audio")
            ids.add(name)
            media.add(b["audio"])
            features = shingles(b["script"])
            require(features, name + " short script")
            for earlier, other in sentences.items():
                overlap = len(features & other) / min(len(features), len(other))
                if overlap > peak[0]:
                    peak = (overlap, earlier, name)
                require(overlap < .60, name + " high four-word overlap with " + earlier)
            sentences[name] = features
            size += inspect(r, folder, decode)
            duration += b["seconds"]
            levels[r["level"]] += 1
            routes.update(r["paths"])
            casts.update(voices(b))
            questions += len(b["tasks"])
            dialogs += len(voices(b)) > 1
    require(ids, "no lessons selected")
    return dict(lessons=len(ids), questions=questions, seconds=round(duration, 3), bytes=size,
                levels=levels, routes=routes, recordings_by_voice=casts, dialogues=dialogs,
                max_shingle_containment=peak, full_decode=decode)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("sources", type=Path, nargs="*")
    p.add_argument("--metadata-only", action="store_true", help="skip decoding while staging")
    p.add_argument("--media", type=Path, default=MEDIA)
    args = p.parse_args()
    print(json.dumps(check(args.sources or sorted((ROOT / "content/sources/listening").glob("*.ndjson")),
                           args.media, not args.metadata_only), indent=2))
