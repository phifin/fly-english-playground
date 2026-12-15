"""Separate intake of concise 9–11 word contexts and sentences beginning with the article A."""

import hashlib, json, sys, gzip, os, re
from collections import Counter, defaultdict
from pathlib import Path
from recover import digest, raw
from refine import exclusion, seen
from recheck import prune
from pack import cache, home, clean, caution, writepack

base = json.loads((home / "content/batches/encyclopedia.json").read_text())


class Window:
    """False positives only remove candidates. Publication also compares all sentence digests."""

    def __init__(self):
        self.bits = bytearray(1 << 24)

    def __contains__(self, v):
        return all(self.bits[(x >> 3) & 0xFFFFFF] & (1 << (x & 7)) for x in (v, v >> 30))

    def add(self, v):
        for x in (v, v >> 30):
            self.bits[(x >> 3) & 0xFFFFFF] |= 1 << (x & 7)


def compile(names):
    counts = Counter()
    held = Counter()
    groups = defaultdict(list)
    memo = Window()
    paragraphs = Window()
    simplify = re.compile("[^a-z]")

    def old(text):
        paragraphs.add(digest(simplify.sub("", text.lower())))

    for folder in ["fields", "drills"]:
        for path in (home / "data/published" / folder).glob("book-*.json"):
            for unit in json.loads(path.read_text()):
                if folder == "drills":
                    for line in unit:
                        old(line[2])
                else:
                    for text in re.split(r"(?<=[.?!]) +", unit.get("source", "")):
                        old(text)
                    for line in unit.get("lines", []):
                        old(line[2])
    for sha, subject, n, hist in base["books"]:
        content = (home / "content/objects" / sha[:2] / (sha + ".bin")).read_bytes()
        for _, _, s, targets in json.loads(gzip.decompress(content)):
            old(s)
            words = s[:-1].lower().replace(",", "").split()
            for k, i, n, *_ in targets:
                key = words[i : i + n] if k in ("order", "note") else words[max(0, i - 4) : i + n + 4]
                memo.add(digest(" ".join(key)))
    existing = set()
    for name in names:
        raw(cache, name)
        for line in (cache / (name + ".candidate")).open():
            frame, subject, encoded = line.rstrip().split("\t")
            article, title, sentence, tasks = json.loads(encoded)
            if digest(simplify.sub("", sentence.lower())) in paragraphs:
                continue
            if (
                frame in existing
                or exclusion(title, sentence)
                or caution.search((title + " " + sentence).lower())
                or re.search(
                    r"\b(they|their|them|also|should|must|never|the original|same|all of|several other|once again|still|as well|even if|by then)\b",
                    sentence.lower(),
                )
            ):
                continue
            if name == "simples":
                article = -abs(article)
            tasks, why = prune([article, title, sentence, tasks])
            if not tasks:
                continue
            existing.add(frame)
            words = sentence[:-1].lower().replace(",", "").split()
            chosen = clean(tasks, words, frame, held, memo)
            if not chosen:
                continue
            groups[subject].append((frame, [article, title, sentence, chosen]))
    parts = []
    for subject, items in sorted(groups.items()):
        rows = [r for _, r in sorted(items)]
        for j in range(0, len(rows), 1350):
            block = rows[j : j + 1350]
            if len(block) < 10 and j == 0:
                continue
            parts.append(writepack(subject, block, counts))
    base.update(id="brief-nov23", books=parts)

    def number(path):
        return "simples" if ".simple" in path else str(int(re.search(r"train-(\d+)", path).group(1))) + "s"

    base["files"] = [f for f in base["files"] if number(f["path"]) in names]
    output = cache / "staged/brief.json"
    output.write_text(json.dumps(base, indent=1) + "\n")
    print("DONE", counts, held, sum(sum(row[-1].values()) for row in parts), flush=True)


if __name__ == "__main__":
    compile([p.stem for p in sorted(cache.glob("*s.tsv")) if re.fullmatch(r"(?:simple|\d+)s", p.stem)])
