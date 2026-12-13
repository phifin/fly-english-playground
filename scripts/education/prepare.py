"""Tag future authoring batches on a local machine. No app dependency."""

import random
import sys
from pathlib import Path
import spacy


def annotate(candidates, output):
    nlp = spacy.load("en_core_web_sm", disable=["ner", "parser"])
    rows = [r.rstrip().split("\t") for r in Path(candidates).open()]
    random.Random(372).shuffle(rows)
    with Path(output).open("x") as out:
        for row, doc in zip(rows, nlp.pipe((r[2] for r in rows), batch_size=256), strict=True):
            tags = " ".join("/".join([str(w.idx), w.pos_, w.tag_, w.lemma_.lower()]) for w in doc)
            print(*row, tags, sep="\t", file=out)


if __name__ == "__main__":
    annotate(*sys.argv[1:])
