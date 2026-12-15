"""Reconstruct each staged sentence and compare it to the pinned CC BY text."""

from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path
from hashlib import sha256
import json
import re
import sys
import xml.etree.ElementTree as ET

stage = Path(sys.argv[1])
source_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("content/sources/exams")
books = json.loads((stage / "books.json").read_text())
legacy = set(json.loads((stage / "legacy.json").read_text()))
wordlist = defaultdict(set)
for name in ("american-english", "british-english"):
    data = Path("/usr/share/dict", name).read_bytes()
    print(name, sha256(data).hexdigest())
    for word in data.decode().split():
        if word.isalpha() and word.islower():
            for size in range(max(3, len(word) // 2), len(word) - 1):
                wordlist[len(word), word[:size]].add(word)
verified = set()
uses = Counter()
counts = Counter()


@lru_cache(maxsize=12)
def module(key, code):
    assert (stage / key / "LICENSE").read_text().startswith("Attribution 4.0 International")
    return ET.parse(stage / key / (code + ".cnxml"))


def paragraph(s):
    key = s["url"].split("/osbooks-")[1].split("/")[0]
    title, slug, base = books[key]
    assert (
        title == s["title"]
        and slug == s["slug"]
        and s["url"] == base + "/modules/" + s["module"] + "/index.cnxml"
    )
    addr = s["module"] + ":" + s["paragraph"]
    assert addr not in legacy and (key, addr) not in verified, addr
    node = module(key, s["module"]).find(".//{*}para[@id='" + s["paragraph"] + "']")
    assert node is not None and not node.get("class")
    verified.add((key, addr))
    uses[key] += 1
    return " ".join("".join(node.itertext()).split())


def verify(record):
    if record["license"] == "original":
        assert record["source"] == "Atlas Original" and "sources" not in record["body"]
        return
    b = record["body"]
    assert record["license"] == "CC BY 4.0" and record["source"] == b["sources"][0]["url"]
    standalone = b["guide"]["standalone"]
    mode = b["track"]
    counts["sets"] += 1
    counts["items"] += len(b["items"])
    if standalone:
        assert len(b["items"]) == len(b["sources"])
        for q, s in zip(b["items"], b["sources"]):
            sentence = re.sub(r"^[A-Z]+ · [0-9]+ letters — ", "", q["prompt"]).replace(
                "___", q["keys"][0]
            )
            assert sentence in paragraph(s), (b["id"], sentence)
            counts["sentences"] += 1
    else:
        assert len(b["docs"]) == len(b["sources"]) == 1
        original = paragraph(b["sources"][0])
        sequence = []

        def fill(match):
            index = int(match[1]) - 1
            sequence.append(index)
            q = b["items"][index]
            word = q["keys"][0]
            if mode == "toefl":
                prefix = match[2]
                assert len(word) == len(match[3]) and prefix + match[3] in q["prompt"]
                word = prefix + word
                assert wordlist[len(word), prefix] == {word}, (b["id"], prefix, word)
                counts["letter gaps"] += 1
            return word

        sentence = re.sub(r"\[(\d+)\](?: ([a-z]+)(_+))?", fill, b["docs"][0])
        assert sentence == original, (b["id"], sentence, original)
        if mode == "ielts":
            for q in b["items"]:
                w = q["keys"][0]
                matches = [
                    t.lower()
                    for t in re.findall(r"\b[a-zA-Z]+\b", original)
                    if t[0].lower() == w[0] and len(t) == len(w)
                ]
                assert matches == [w], (b["id"], w, matches)
                counts["scanning clues"] += 1
        else:
            assert sequence == list(range(len(b["items"])))
        counts["passages"] += 1
    if mode == "school":
        for q in b["items"]:
            assert len(q["keys"][0]) == int(re.search(r"(\d+) letters", q["prompt"])[1])
            counts["form clues"] += 1


for path in sorted(source_dir.glob("*.ndjson")):
    for line in path.read_text().splitlines():
        verify(json.loads(line))
print("Verified", dict(counts), len(verified), "paragraph locators")
for key, n in sorted(uses.items()):
    name, _, base = books[key]
    print(f"| [{name}]({base}/README.md) | [CC BY 4.0]({base}/LICENSE) | {n} |")
