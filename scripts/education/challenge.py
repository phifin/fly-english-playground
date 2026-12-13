"""Separate morphology and word-sense support check for a staged edition.

The spelling and grammar checks call an independent lexicon. This is not a
test of whether a particular sentence is idiomatic. Inspect all exceptions.
"""

from collections import Counter
from pathlib import Path
from functools import lru_cache
import json, sys, re
from lemminflect import getInflection

tag = dict(past="VBD", perfect="VBN", progress="VBG", plural="NNS", present="VBZ")


@lru_cache(maxsize=None)
def solve(lemma, form):
    return set(getInflection(lemma, tag=form, inflect_oov=False))


def readings(expr):
    if expr in ("can't", "won't"):
        return {"can't": "cannot", "won't": "will not"}[expr]
    if expr.endswith("n't"):
        return expr[:-3] + " not"
    word, ending = expr.split("'")
    return word + " " + dict(m="am", ll="will", re="are", ve="have")[ending]


def predicted(mode, hint, before):
    if mode in tag:
        return solve(hint, tag[mode])
    if mode == "agreement":
        who = before.lower().split()[-1]
        if who in {"we", "you", "they"}:
            return {"were" if hint == "past" else "are"}
        return {"was" if hint == "past" else "am" if who == "i" else "is"}
    if mode == "self":
        return {
            dict(
                zip(
                    ("I", "you (one)", "he", "she", "it", "we", "they"),
                    "myself yourself himself herself itself ourselves themselves".split(),
                )
            )[hint]
        }
    if mode == "owner":
        return {
            dict(zip("I you he she it we they".split(), "my your his her its our their".split()))[hint]
        }


def rows(bank, folder):
    if (folder / "records.ndjson").is_file():
        for line in (folder / "records.ndjson").open():
            yield json.loads(line)[1]
        return
    for *_, blocks in bank["tracks"]:
        for file, n in blocks:
            for group in json.loads((folder / (file + ".json")).read_text()):
                yield from group


def review(folder):
    bank = json.loads(
        (
            folder / ("dictionary.json" if (folder / "records.ndjson").is_file() else "index.json")
        ).read_text()
    )
    count = Counter()
    fail = Counter()
    for ref, author, text, mode, start, length, hint in rows(bank, folder):
        masked = text[:start] + "____" + text[start + length :]
        answers = predicted(mode, hint, text[:start])
        value = text[start : start + length].lower()
        if mode in ("modal", "support"):
            answers = solve(value, "VB")
            cue = (
                "goes"
                if value == "go"
                else (
                    value[:-1] + "ies"
                    if re.search(r"[^aeiou]y$", value)
                    else value + ("es" if re.search(r"(s|ch|x|sh|z)$", value) else "s")
                )
            )
            if cue not in solve(value, "VBZ"):
                answers = set()
        if mode == "expand":
            # The contraction appears in the prompt. Hide the proposed expansion.
            answers = {readings(value)}
            value = hint
        if mode == "sense":
            # The highlighted expression must match exactly one entry, across
            # the whole bilingual lexicon, regardless of the author's index.
            ids = [i for i, item in enumerate(bank["lex"]) if value in item[1].lower().split("~")]
            answers = set(ids)
            value = hint
        if answers is None:
            continue
        count[mode] += 1
        if value not in answers or mode == "sense" and len(answers) != 1:
            print(ref, mode, hint, value, ",".join(map(str, answers)) or "unknown", masked, sep="\t")
            fail[mode] += 1
    print(
        "Examined",
        sum(count.values()),
        count,
        "Disagreements",
        sum(fail.values()),
        fail,
        file=sys.stderr,
    )


if __name__ == "__main__":
    review(Path(sys.argv[1]))
