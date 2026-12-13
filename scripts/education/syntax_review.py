"""A second pass with full dependency parsing, after span selection.
Flag a questionable relationship for exclusion rather than inferring a rule
from position alone. No private learner input. Input is staging records.ndjson.
"""

import json, sys, spacy
from collections import Counter

nlp = spacy.load("en_core_web_sm", disable=["ner"])


def examples():
    for line in open(sys.argv[1]):
        (area, *_), row = json.loads(line)
        if area in ("grammar", "reference", "partners") and row[3] not in ("expand", "self"):
            yield row[2], row


def check(doc, row):
    ref, author, text, mode, a, n, c = row
    span = doc.char_span(a, a + n)
    if not span:
        return "unaligned"
    t = span[0]
    last = span[-1]
    if mode in ("support", "modal", "progress", "perfect"):
        if t.i < 1:
            return "no-aux"
        prev = doc[t.i - 1]
        if prev.dep_ == "neg" and t.i > 1:
            prev = doc[t.i - 2]
        if prev.dep_ != "aux" or prev.head != t or t.pos_ != "VERB":
            return "aux"
    if mode == "agreement":
        subs = [x for x in t.head.children if x.dep_ in ("nsubj", "nsubjpass")]
        if len(subs) != 1 or subs[0].i != t.i - 1:
            return "subject"
    if mode == "owner" and (t.dep_ != "poss" or t.head.pos_ != "NOUN"):
        return "possessive"
    if mode == "plural" and t.pos_ != "NOUN":
        return "count"
    if mode in ("present", "past") and t.pos_ not in ("AUX", "VERB"):
        return "verb"
    if mode == "object" and (t.pos_ != "VERB" or last.head != t or last.dep_ != "dobj"):
        return "object"
    if mode == "noun" and (last.pos_ != "NOUN" or any(w.head != last for w in span[:-1])):
        return "modifier"
    if mode == "prep" and (t.pos_ != "ADP" or last.head != t or last.dep_ != "pobj"):
        return "preposition"


stats = Counter()
for i, (doc, row) in enumerate(nlp.pipe(examples(), as_tuples=True, batch_size=192)):
    result = check(doc, row)
    if result:
        print(row[0], row[3], result, sep="\t")
    stats[result] += 1
    if i % 30000 == 0:
        print(i, stats, file=sys.stderr)
print(i + 1, stats, file=sys.stderr)
