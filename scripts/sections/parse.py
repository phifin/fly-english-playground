"""Prepare candidate paragraphs, excluding references, quotations and previous papers."""

from pathlib import Path
import collections
import sys
import re
import json
import xml.etree.ElementTree as ET

root = Path(sys.argv[1])
books = json.loads((root / "books.json").read_text())
old = set(json.loads((root / "legacy.json").read_text()))
skip = re.compile(
    r"""[“”"\[\]<>\\_{}=©™®$@#~^]|https?:|\bwww\.|\.com\b|^\d|\b\d{4}\b|
   \b(?:figure|chapter|page|lesson|section|exercise|diagram|resource|textbook|video|quiz|link|illustration|chart|table|summar[y]|glossary)s?\b|
   \b(?:above|below|aforementioned|previous|earlier|following|author|excerpt|reprinted|image|example\s+\d|today|recently|currently|nowadays)\b|
   \b(?:et\s+al|hiv|death|dna|rna|rna|adolescence|adolescents|children|patients?|drugs?|beer|wine|mixing|alcohol|blood|smok\w+|human\s+body|hormones?|cancer|testes|breast|kidney|abdomen|genitals?|egg|wounds?|diseases?|illness|chronic|offenders?|prisons?|organ|depress\w+|health|infection|diagnos\w+|reproduction|diets?|anxiety|brain\s+damage|disorder|mental|memory\s+loss|neurotransmitter|stress|therapy|immunity|toxic|germs?|acids?|radiation|poison|chemicals?|body\s+weight|calories|hunger|obesity|weight\s+loss|transplant|trauma|dietary|plague|antibodies|defect|drunk|ill|suicide|pregnan\w*|addiction|covid|pandemic|kill\w*|crime\w*|tobacco|violence|violent|vulnerabilit\w*|politic\w*|religio\w*|army|anti|terrorism|explosives?|protest\w*|police|abuse|genocid\w*|president|genders?|parliament|election|democrats?|republicans?|race|court|wars?|soviet|jail|refugee\w*|persecut\w*|poor|poverty|minorities|colonial\w*|hack\w*|passwords?|nuclear|guns?|bombs?|attacks?|military|arms|weapons?|jews?|israel|muslim\w*|hindu\w*|buddha|christian\w*|islam\w*|god|bible|useless|losers?|insurance|tax\w*|billion\s+dollars?|bonds?|investment\w*|loans?|bankruptcy|dividend\w*|inflation|money\s+market|mortgag\w*|debt|laws?|illegal|legal|liabilit\w*|copyright|stocks?|patents?|fraud|security|lawsuit|risk|safety|casino|lottery|polic\w*|harass\w*|cheat\w*|controversial|discrimination|stereotyp\w*|latinos?|religious|church|doctors?|male|female|men|women)\b|
   suicid|terror|assassin|sexual|porn|religion|geneti|bacteri|mutati|viral|pathogen|virus|syndrome|pharmac|sexual|disability|psychotherap|psychia|slave|racial|racis|nazis?|shooting|penis|vagin|nigg|\bsex|vaccine|\bmedic
""",
    re.I | re.X,
)
lead = re.compile(
    r"""^(?:As\s+(?:a\s+result|mentioned|noted|discussed|you\s+can\s+see)|They|Their|This|That|These|Those|These|He|She|Her|His|Thus|Whereas|Such|While\s+(?:he|she|it)|Hence|We\s+(?:have|saw|can\s+now)|Next|But|Its|Our|Similarly|Thereafter|Consequently|Nevertheless|Nonetheless|Finally|Moreover|One\s+of\s+these|Because\s+(?:they|he|she|it)|For\s+(?:instance|example)|However|Another|To\s+illustrate|By\s+contrast|In\s+(?:addition|contrast|fact|other\s+words|this|the\s+previous)|Accordingly|Besides|And|Let|Also|By\s+(?:now|then)|After\s+(?:this|that)|Since\s+then|Despite\s+(?:this|that)|Take\s+another|Returning|Recall|If\s+(?:they|he|she|it)|When\s+(?:they|he|she|it)|Why|Now|Then|Except|Look|Earlier|Furthermore)\b|^It\b(?! (?:is|can be|may be|takes)\b)""",
    re.I | re.X,
)


def tree_text(node):
    return " ".join("".join(node.itertext()).split())


def eligible(container):
    for node in container:
        if node.tag.endswith("}section"):
            yield from eligible(node)
        if (
            node.tag.endswith("}para")
            and node.get("id")
            and not node.get("class")
            and all(
                c.tag.split("}")[-1] in ("emphasis", "term", "foreign")
                for c in list(node.iter())[1:]
            )
        ):
            yield node


def stage():
    seen = set()
    for key in books:
        path = root / key
        if key == "biology-bundle":
            continue  # omit technical laboratory and medical tasks
        assert (path / "LICENSE").read_text().startswith("Attribution 4.0 International")
        for source in sorted(path.glob("*.cnxml")):
            data = ET.parse(source).getroot()
            if data.find("{*}title") is None or data.find("{*}content") is None:
                continue
            title = tree_text(data.find("{*}title"))
            if not title or skip.search(title):
                continue
            for para in eligible(data.find("{*}content")):
                addr = source.stem + ":" + para.get("id")
                text = tree_text(para)
                if addr in old or text in seen or skip.search(text):
                    continue
                if (
                    not 22 <= len(text.split()) <= 155
                    or not re.match("[A-Z]", text)
                    or not text.endswith(".")
                ):
                    continue
                if (
                    text.count("(") != text.count(")")
                    or text.count("(") > 2
                    or "%" in text
                    or len(re.findall(r"\d+", text)) > 4
                ):
                    continue
                if re.search(
                    r"\b(?:i\.e|e\.g|[A-Z])\.|\b(?:Mr|Mrs|Dr|vs)\.|\.\.|[!:]|\(\d+\)", text
                ):
                    continue
                seen.add(text)
                yield dict(
                    book=key,
                    title=title,
                    source=addr,
                    text=text,
                    dependent=bool(lead.search(text)),
                )


if __name__ == "__main__":
    rows = list(stage())
    print(
        "Independent leads by book",
        collections.Counter(r["book"] for r in rows if not r["dependent"]),
        flush=True,
    )
    print("Total", len(rows), flush=True)
    if "--count" in sys.argv:
        sys.exit()
    import spacy

    nlp = spacy.load("en_core_web_sm", disable=["ner"])
    with (root / "parsed.ndjson").open("w") as out:
        for row, doc in zip(rows, nlp.pipe([r["text"] for r in rows], batch_size=48)):
            row["tokens"] = [
                [t.text, t.idx, t.tag_, t.dep_, t.head.i, t.lemma_, t.is_sent_start]
                for t in doc
            ]
            out.write(json.dumps(row, ensure_ascii=False) + "\n")
