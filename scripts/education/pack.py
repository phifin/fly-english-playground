"""Produce immutable, content-addressed, short practice rounds outside dist."""

from pathlib import Path
from collections import Counter, defaultdict
import json, sys, hashlib, re, random

source, dest = map(Path, sys.argv[1:3])
dest.mkdir(exist_ok=True, parents=True)
if any(dest.iterdir()):
    raise ValueError("Use an empty staging directory")


def encode(obj):
    return json.dumps(obj, separators=(",", ":"), ensure_ascii=False)


dictionary = json.loads((source / "dictionary.json").read_text())
reviews = Counter()
from eligibility import reject

held = set()
for report in sys.argv[3:]:
    for line in open(report):
        ref, mode, *_ = line.split()
        held.add((int(ref), mode))
if len(sys.argv) < 5:
    raise ValueError("Supply syntax and independent morphology reports")
buckets = defaultdict(list)
for line in (source / "records.ndjson").open():
    key, row = json.loads(line)
    if (row[0], row[3]) in held:
        reviews["challenged"] += 1
        continue
    reason = reject(row)
    if reason:
        reviews[reason] += 1
        continue
    # The learner only needs the part to complete. Do not leak a lemma.
    if row[3] == "ending":
        row[6] = ""
    buckets[tuple(key)].append(row)
tracks = []
overall = Counter()
sizes = []
rng = random.Random(117)
for key, items in sorted(buckets.items()):
    rng.shuffle(items)
    # Interleave the recurring subskills, avoid repeating the answer in a round.
    blocks = []
    groups = defaultdict(list)
    for item in items:
        ref, author, text, mode, a, n, clue = item
        groups[mode].append(item)
    batch = []
    while any(groups.values()):
        used = set()
        round_items = []
        for j in range(10):
            live = [k for k, g in groups.items() if g]
            if not live:
                break
            mode = rng.choice(live)
            group = groups[mode]
            for pos in range(1, min(len(group), 24) + 1):
                r = group[-pos]
                token = r[2][r[4] : r[4] + r[5]].lower()
                if token not in used:
                    break
            used.add(token)
            round_items.append(group.pop(-pos))
        if len(round_items) == 10:
            batch.append(round_items)
        else:
            reviews["short round"] += len(round_items)
    for i in range(0, len(batch), 80):
        book = batch[i : i + 80]
        data = "[\n" + ",\n".join(map(encode, book)) + "\n]\n"
        h = hashlib.sha256(data.encode()).hexdigest()[:20]
        (dest / (h + ".json")).write_text(data)
        blocks.append([h, len(book)])
        sizes.append(len(data.encode()))
    if blocks:
        tracks.append([*key, blocks])
    overall[key[0]] += 10 * len(batch)
index = dict(v=1, **dictionary, tracks=tracks)
(dest / "index.json").write_text(encode(index) + "\n")
print(
    "questions",
    sum(overall.values()),
    overall,
    "removed",
    reviews,
    "groups",
    len(tracks),
    "books",
    len(sizes),
    "max",
    max(sizes),
    "bytes",
    sum(sizes),
    flush=True,
)
