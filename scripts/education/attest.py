"""Validate the credits against a local unmodified English detailed export."""

import bz2, hashlib, json, sys
from pathlib import Path

archive = Path(sys.argv[1])
meta = json.loads(Path("data/reviews/drill-editions.json").read_text())
assert hashlib.sha256(archive.read_bytes()).hexdigest() == meta["archive"]
directory = Path("data/published/drills")
index = json.loads((directory / "index.json").read_text())
remaining = {}


def check(ref, a, s):
    assert remaining.setdefault(str(ref), (a, s)) == (a, s)


for _, _, _, books in index["tracks"]:
    for name, n in books:
        for group in json.loads((directory / (name + ".json")).read_text()):
            for ref, a, s, *_ in group:
                check(ref, index["authors"][a], s)
print("Focused sources", len(remaining), flush=True)
for path in Path("data/published/fields").glob("book-*.json"):
    for unit in json.loads(path.read_text()):
        for ref, a, s, _ in unit.get("lines", []):
            check(ref, a, s)
count = len(remaining)
for line in bz2.open(archive, "rt"):
    ref, lang, s, a, *_ = line.split("\t")
    if ref in remaining:
        assert lang == "eng" and remaining.pop(ref) == (a, s), ref
assert not remaining, list(remaining)[:10]
print("Across both libraries", count, "matched")
