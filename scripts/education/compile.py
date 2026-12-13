"""Compile candidate exercises outside public inputs. See docs/quality.md."""

from eligibility import reject
from collections import Counter, defaultdict
from hashlib import blake2s
from pathlib import Path
import sys, json, re, random

here = Path(__file__).parent
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def compact(text):
    return int.from_bytes(blake2s(text.encode(), digest_size=8).digest(), "big")


authors = (
    "CK CM AlanF_US Hybrid sundown CH CF CT Eccles17 DJ_Saidez Nuel TRANG Swift Spamster CC CKT".split()
)
lex = []
lookup = {}
for line in (here / "contrasts.psv").read_text().splitlines():
    if not line or line.startswith("#"):
        continue
    category, *cells = line.split("|")
    for cell in cells:
        cues, en, vi = cell.split("/")
        for cue in cues.split("~"):
            assert cue.lower() not in lookup
            lookup[cue.lower()] = len(lex)
        lex.append([category, cues, en, vi])
marker = re.compile(
    r"\b(?:" + "|".join(map(re.escape, sorted(lookup, key=len, reverse=True))) + r")\b", re.I
)
expand = {
    s + "'" + short: s + " " + full
    for short, full, items in [
        ("m", "am", ["i"]),
        ("re", "are", ["we", "they", "you"]),
        ("ll", "will", ["i", "you", "he", "she", "it", "we", "they"]),
        ("ve", "have", ["i", "we", "they", "you"]),
    ]
    for s in items
}
expand.update(
    {
        s + "n't": s + " not"
        for s in "is are was were have has had do does did could should would must".split()
    }
)
expand.update({"can't": "cannot", "won't": "will not"})
irregular = {}
for (
    triplet
) in """go went gone,come came come,take took taken,begin began begun,bring brought brought,build built built,buy bought bought,catch caught caught,choose chose chosen,do did done,draw drew drawn,eat ate eaten,feel felt felt,find found found,give gave given,grow grew grown,hear heard heard,keep kept kept,know knew known,leave left left,lend lent lent,lose lost lost,make made made,meet met met,pay paid paid,ride rode ridden,ring rang rung,run ran run,say said said,send sent sent,sing sang sung,sit sat sat,sleep slept slept,speak spoke spoken,spend spent spent,stand stood stood,swim swam swum,teach taught taught,tell told told,think thought thought,understand understood understood,wear wore worn,win won won,write wrote written,fall fell fallen,show showed shown,become became become,hold held held,feed fed fed,sell sold sold,shake shook shaken,throw threw thrown""".split(
    ","
):
    b, v, p = triplet.split()
    irregular[b] = (v, p)
double = set(
    "stop plan begin get run prefer admit occur sit swim shop put win forget refer drop cut set fit let chat regret".split()
)


def inflect(lemma, mode):
    y = bool(re.search("[^aeiou]y$", lemma))
    if mode in ("plural", "present"):
        return {
            "have": "has",
            "do": "does",
            "go": "goes",
            "person": "people",
            "foot": "feet",
            "tooth": "teeth",
            "mouse": "mice",
            "child": "children",
        }.get(
            lemma,
            lemma[:-1] + "ies" if y else lemma + ("es" if re.search("(s|ch|x|sh|z)$", lemma) else "s"),
        )
    if mode == "progress":
        return (
            lemma[:-1]
            if lemma.endswith("e") and not lemma.endswith(("ee", "ye"))
            else lemma + (lemma[-1] if lemma in double else "")
        ) + "ing"
    if lemma in irregular:
        return irregular[lemma][int(mode == "perfect")]
    return (
        lemma[:-1] + "ied"
        if y
        else lemma + (lemma[-1] if lemma in double else "") + ("d" if lemma.endswith("e") else "ed")
    )


pron = set(
    "i me my we us our he his she her it its they them you your their this these that those tom mary a an the what who which when why where".split()
)
weak = pron | set(
    "be not have do can to for in on at and or there of go so want know would will could how if very one just still get make say never any as than love like think really".split()
)
boring = set(
    "someone somebody everyone everybody anyone anybody nobody something everything anything nothing someone somewhere anything another around things really something very yourself himself herself themselves always neither among never there those about himself could would without should getting thought before after again doing better always little still perhaps often almost enough where while today likely going anything every know usually sometimes only doesn thing whoever whatever together near nearly else just ought somehow suddenly important really much many understand having great other here always because being going probably seems yesterday tomorrow wanted person people".split()
)
plausible = re.compile(r"^[a-z]{2,16}$")
avoid = re.compile(
    r"\b(?:petty|funeral|lizards?|promise me|sorry for yourself|somebody like you|apolog\w+|guys?|sick|ugly|mistress|run away|excuses?|danger\w*|fault|gossip|raids?|shame|killed|alcohol|fatal|harm\w*|terror\w*|revenge|anxiety|hurt|beaten|kicked|romantic|passed away|vicious|enemy|ruined|silly|prisons?|beggar|scandal|secrets?|handcuffs?|wound\w*|violent|crash\w*|japan|america|covid|religion|skin|father|shooter|suicide|bleed\w*|funny looking|abandon\w*|drugs?|military|females?|foreigner\w*|hungrier|shower|dirty|tattoos?|weapon\w*|skinny|drool|liars?|tribe|emergency|felony|kidding|ain't|won't likely|politics|rebels?|racist|revenge|fool\w*|trick\w*|rich|died|oldest|lethal|abuse\w*|guaranteed|best in the world|youngest|shut up|tears?|depressed|horr\w+|troublemaker|tom is a|mary is a|money|tax|fed up|arrest\w*|wild animals?|sex\w*|quit school|spank\w*|schoolchildren|fugitive|sword\w*|murder\w*|selfish|stupid|weird|idiots?|scared|guilty|sharks?|fighting|prayer|illness|marriage|violat\w*|indecent|fingerprints?|dead|drink\w*|court|foreigners|race|fear|religious|meat|married|marry|chinese|robbery|lesbian|espionage|overweight|muslim|untrue|complain\w*|deprived|mortgage|husband|bullet|gross|curse\w*|naked|beating|donate|dread\w*|bones?|teeth|prison|pregnant|arguing|gambl\w*|refugee|hate|desperate|selfish|deaf|naughty|praise|chase\w*|fugitive|cats and dogs|surgery|election|faith|creep\w*|income|japan\w*|america\w*|flirt\w*|racis\w*|korea\w*|loser|useless|health|crime|mental|detain\w*|insult\w*|slave\w*|racial|medical|scold\w*|stink\w*|body|blind|thank god|sexist|lousy|unfaithful|orphan|waste|idiotic|miserab\w*|illiterate|beef|suicid\w*|abortion|stole\w*|jealous|impatient|tears|tragedy|masks?)\b",
    re.I,
)
topics = {
    "work": r"work\w*|meetings?|reports?|jobs?|team\w*|sales|staff|offices?|interviews?|employees?|customers?|company|companies|business|schedule\w*|manager\w*|project\w*|services?|orders?|client\w*|proposals?|plans?|emails?|contracts?|appointment\w*|conferences?|presentation\w*|deadline\w*|receipts?|messages?|reply|postpone\w*|budget\w*",
    "study": r"read\w*|classes|class|study\w*|studied|student\w*|education\w*|university|courses?|teacher\w*|libraries|library|schools?|homework|college\w*|test\w*|exams?|examinations?|essays?|experiment\w*|research\w*|questions?|answers?|learn\w*|teacher\w*|write\w*|wrote|language\w*|mean\w*|books?|notes?|articles?|history|science|examples?|explain\w*|theor\w*|evidence|observ\w*|sentences?|information|papers?",
    "travel": r"trains?|buses|bus|stations?|travel\w*|cars?|airports?|flights?|trips?|tours?|arriv\w*|directions?|street\w*|hotels?|tickets?|bicycles?|bikes?|passengers?|planes?|tourist\w*|parks?|journey\w*|boston|london|paris|roads?|island\w*|routes?|holidays?|vacations?|visits?|next stop|abroad|stayed|beaches?|beach|cities|city|luggage|passport\w*|bridge\w*|maps?|coast",
    "digital": r"program\w*|data|files?|emails?|computer\w*|screen\w*|web\w*|software|electronic\w*|printers?|machines?|system\w*|tools?|internets?|technical|online|photos?|calculat\w*|electric\w*|technology|digital|phones?|smartphone\w*|videos?|telephones?|cameras?|equipment|devices?|typing",
}
topic_rx = {k: re.compile(r"\b(?:" + v + r")\b", re.I) for k, v in topics.items()}


def classify(s):
    for k in ("digital", "work", "study", "travel"):
        if topic_rx[k].search(s):
            return k
    return "talk" if s[-1] == "?" else "life"


def tokens(s, tags):
    pts = {int(x[0]): (x[2], x[3]) for w in tags.split() if len(x := w.split("/")) == 4}
    for m in re.finditer("[a-zA-Z']+", s):
        text = m[0]
        label, lemma = pts.get(m.start(), ("", ""))
        yield (text.lower(), label, lemma, m.start(), m.end())


owners = dict(my="I", your="you", our="we", his="he", her="she", their="they", its="it")
reflexive = dict(
    myself="I",
    yourself="you (one)",
    ourselves="we",
    himself="he",
    herself="she",
    themselves="they",
    itself="it",
)


def options(s, words):
    values = []
    for i, (w, tag, base, a, b) in enumerate(words):
        if w in expand:
            values.append(("speech", "expand", a, len(w), expand[w]))
        if i == 0 or not plausible.fullmatch(w) or not plausible.fullmatch(base):
            continue
        prev = words[i - 1][0]
        if (
            w in owners
            and tag == "PRP$"
            and i + 1 < len(words)
            and words[i + 1][1] in ("NN", "NNS")
            and s[a:b] == w
        ):
            values.append(("reference", "owner", a, len(w), owners[w]))
        if w in reflexive and tag == "PRP" and not re.search(r"\bby\s*$", s[:a].lower()):
            values.append(("reference", "self", a, len(w), reflexive[w]))
        if (
            w in ("am", "is", "are", "was", "were")
            and prev in ("i", "he", "she", "it", "we", "they", "you", "tom", "mary")
            and not re.search(
                r"\b(if|wish|unless|as though|as if|would|rather|were to|suppose|though|like)\b", s, re.I
            )
        ):
            plural = prev in ("we", "they", "you")
            if w == ("were" if plural else "was") or w == (
                "are" if plural else "am" if prev == "i" else "is"
            ):
                values.append(
                    ("reference", "agreement", a, len(w), "past" if w in ("was", "were") else "present")
                )
        if (
            w != s[a:b]
            or base
            in "be lay lie read get fit hang cost hurt put shut cut learn dream burn travel prove spell shine practice wake light smell tear fly lead have bid bear hide see deal focus cancel forget welcome".split()
        ):
            continue
        if tag == "VBG" and prev in (
            "am",
            "is",
            "are",
            "was",
            "were",
            "i'm",
            "she's",
            "he's",
            "we're",
            "they're",
            "you're",
            "been",
            "isn't",
            "aren't",
            "weren't",
            "wasn't",
            "be",
            "it's",
        ):
            mode = "progress"
        elif tag == "VBN" and prev in (
            "has",
            "have",
            "had",
            "i've",
            "you've",
            "we've",
            "they've",
            "hasn't",
            "haven't",
            "hadn't",
        ):
            mode = "perfect"
        elif (
            tag == "VBD"
            and base != "do"
            and not re.search(r"\b(?:if|wish|would|rather|only|suppose|like)\b", s, re.I)
        ):
            mode = "past"
        elif tag == "VBZ" and prev in (
            "he",
            "she",
            "it",
            "tom",
            "mary",
            "who",
            "which",
            "that",
            "someone",
            "nobody",
            "everybody",
            "anyone",
        ):
            mode = "present"
        elif (
            tag == "NNS"
            and prev
            in (
                "two",
                "three",
                "four",
                "five",
                "six",
                "seven",
                "eight",
                "ten",
                "several",
                "many",
                "these",
                "those",
                "both",
                "few",
                "various",
                "multiple",
            )
            and base
            not in (
                "fish",
                "sheep",
                "fruit",
                "food",
                "work",
                "life",
                "person",
                "news",
                "penny",
                "glass",
                "clothes",
                "good",
                "time",
            )
        ):
            mode = "plural"
        elif (
            tag == "VB"
            and base == w
            and prev
            in (
                "can",
                "will",
                "should",
                "must",
                "might",
                "may",
                "would",
                "could",
                "can't",
                "won't",
                "shouldn't",
                "wouldn't",
                "couldn't",
                "i'll",
                "you'll",
                "we'll",
                "they'll",
                "he'll",
                "she'll",
            )
            and w != "do"
        ):
            values.append(("syntax", "modal", a, len(w), prev))
            continue
        elif (
            tag == "VB"
            and base == w
            and prev in ("didn't", "doesn't", "don't", "do", "does", "did")
            and w != "do"
        ):
            values.append(("syntax", "support", a, len(w), prev))
            continue
        else:
            continue
        if base == w or inflect(base, mode) != w:
            continue
        values.append(("form", mode, a, len(w), base))
    return values


exclude = set(
    "used to|let us|a train|the train|a flight|the flight|the address|the solution|a solution|a couple of|a little|going to|about to|going on|at home|one of them|the chance|a chance|would you|twice|as long as|as well as|always|something|nothing|everyone|a pair of|each other|could you|may i|where|when|why|how long|the appointment|exactly|nearly|almost|at most|a few|of course|everybody|not enough|too much|how old".split(
        "|"
    )
)


def concepts(s):
    values = []
    for m in marker.finditer(s):
        bit = m[0].lower()
        if (
            bit in exclude
            or s.lower().count(bit) != 1
            or s[m.end() :].startswith("'")
            or s[: m.start()].endswith("'")
        ):
            continue
        if re.search(
            r"\b(?:hardly|not|almost|never|nearly|instead|isn't|doesn't|rarely|so|very|too|as|is)\s*$",
            s[: m.start()].lower(),
        ):
            continue
        if bit in ("have to", "had to", "has to") and re.search(
            "do with|nothing|something|what|anything|everything|to be|to say|to tell|to offer", s, re.I
        ):
            continue
        if bit.startswith(("i ", "i'", "how ", "what ")) and m.start():
            continue
        if bit in (
            "never",
            "someone",
            "somebody",
            "no one",
            "too many",
            "everyone",
            "nobody",
        ) and re.search(
            "mind|else|hardly|like|wrong|nearly|not|ever say|almost|or other|new|as always", s, re.I
        ):
            continue
        cue = lookup[bit]
        values.append((lex[cue][0], "sense", m.start(), len(bit), cue))
    return values


# Exact reconstruction asks about one credited utterance. Multiple other
# sentences may be acceptable English. Never grade this as unique free writing.
def rebuild(s, words, rng):
    slots = []
    vocabulary = []
    for i, (w, tag, base, a, b) in enumerate(words):
        if (
            5 <= len(w) <= 15
            and i
            and plausible.fullmatch(w)
            and tag in ("NN", "NNS", "JJ", "RB", "VBD", "VB", "VBG", "VBN", "VBZ", "VBP")
            and w == s[a:b]
            and base not in weak
            and w not in boring
            and s.lower().count(w) == 1
        ):
            vocabulary.append(
                ("spelling", "ending", a, len(w), base if tag in ("NN", "JJ", "VBP", "VB", "RB") else "")
            )
        for size in (3, 4, 5, 6):
            if i + size > len(words) or size >= len(words) - 1:
                continue
            group = words[i : i + size]
            part = s[a : group[-1][4]]
            if (
                "," in part
                or len(set(x[0] for x in group)) < size
                or sum(x[2] not in weak for x in group) < 1
            ):
                continue
            if (
                sum(
                    x[1] in ("NN", "NNS", "JJ", "VB", "VBP", "VBN", "VBZ", "VBD", "VBG", "RB", "WRB")
                    for x in group
                )
                < 1
            ):
                continue
            if any(
                x[0] in ("mary", "tom", "boston", "australia", "canada", "london", "english", "french")
                or (x[1] == "NNP" and x[0] != "i")
                for x in group
            ):
                continue
            if s.lower().count(part.lower()) != 1:
                continue
            tags = [x[1] for x in group]
            rule = (
                "connect"
                if tags[0] in ("IN", "WRB", "WP", "TO")
                else (
                    "question"
                    if s.endswith("?") and i == 0
                    else "action" if any(t.startswith("VB") for t in tags) else "group"
                )
            )
            if size >= 4 and rule != "group":
                slots.append(("build", rule, a, len(part), ""))
            if size in (3, 4) and not any(x[1] == "CD" for x in group):
                slots.append(("listen", "hear", a, len(part), ""))
            if (
                size == 3
                and (i + 3 >= len(words) or words[i + 3][1] not in ("NN", "NNS", "NNP"))
                and rule == "connect"
                and tags[0] == "IN"
                and tags[-1] in ("NN", "NNS")
                and group[1][1] in ("DT", "PRP$", "JJ", "NNS", "NN")
            ):
                slots.append(("partners", "prep", a, len(part), ""))
            if (
                size == 3
                and (i + 3 >= len(words) or words[i + 3][1] not in ("NN", "NNS", "NNP"))
                and tags[0].startswith("VB")
                and tags[-1] in ("NN", "NNS")
                and group[1][1] in ("DT", "PRP$", "JJ", "NNS", "NN")
            ):
                slots.append(("partners", "object", a, len(part), ""))
            if (
                size == 3
                and (i + 3 >= len(words) or words[i + 3][1] not in ("NN", "NNS", "NNP"))
                and tags[0] in ("JJ", "DT", "PRP$")
                and tags[1] in ("JJ", "NN", "NNS")
                and tags[-1] in ("NN", "NNS")
            ):
                slots.append(("partners", "noun", a, len(part), ""))
    return slots + vocabulary


def area(what):
    if what in ("owner", "self", "agreement"):
        return "reference"
    if what in ("present", "past", "perfect", "progress", "plural", "modal", "support", "expand"):
        return "grammar"
    if what in ("hear",):
        return "listen"
    if what in ("ending",):
        return "words"
    if what in ("object", "prep", "noun"):
        return "partners"
    if what == "sense":
        return "read"
    return "writing"


def intersects(p, q):
    return max(0, min(p[2] + p[3], q[2] + q[3]) - max(p[2], q[2]))


# Every candidate has a distinct, content-bearing frame. Remove single-word
# substitutions in the same sentence frame, including place/name variations.
seen = set()
frames = set()
target = Counter()
total = Counter()
skips = Counter()
pools = defaultdict(list)
only = Counter()
cap = {
    "grammar": 101000,
    "read": 82000,
    "words": 49500,
    "partners": 59500,
    "listen": 63300,
    "writing": 72500,
    "reference": 30000,
}


def add(row):
    ref, author, text, tags = row.rstrip().split("\t")
    previous = prior.get(ref)
    if previous and previous[4] != text:
        raise ValueError("Source mismatch")
    assessed = previous and previous[2] != "model"
    if avoid.search(text) or text.count("'") >= 3 or any(ch in text for ch in ("  ", "\u2019", "'ve'd")):
        skips["suitability"] += 1
        return
    rng = random.Random(int(ref))
    words = list(tokens(text, tags))
    if any(
        tag == "NNP"
        and w
        not in (
            "i",
            "tom",
            "mary",
            "english",
            "boston",
            "canada",
            "australia",
            "london",
            "paris",
            "sunday",
            "saturday",
            "monday",
            "friday",
            "wednesday",
            "tuesday",
            "thursday",
            "january",
            "february",
            "march",
            "april",
            "may",
            "june",
            "july",
            "august",
            "september",
            "october",
            "november",
            "december",
            "french",
        )
        for w, tag, _, _, _ in words
    ):
        skips["name"] += 1
        return
    if " ".join(w[0] for w in words) != text.lower().rstrip(".?!").replace(",", ""):
        skips["punctuation"] += 1
        return
    frame = [w if tag not in ("NNP", "PRP", "PRP$", "CD") else tag for w, tag, _, _, _ in words]
    parts = [compact(" ".join(frame[:i] + ["*"] + frame[i + 1 :])) for i in range(len(frame))]
    lexical = " ".join(
        w for w in frame if w not in pron and w not in ("NNP", "PRP", "PRP$", "CD", "a", "an", "the")
    )
    if len(lexical) < 10 or compact(lexical) in seen or any(p in frames for p in parts):
        skips["frame"] += 1
        return
    if (
        len(
            {
                lemma
                for w, t, lemma, a, b in words
                if lemma not in weak and t not in ("NNP", "PRP", "PRP$", "CD")
            }
        )
        < 2
    ):
        skips["low context"] += 1
        return
    topic = classify(text)
    complexity = (
        1 * (len(words) >= 10)
        + 1 * (len(words) >= 14)
        + 1
        * any(
            w[1] in ("WDT", "WP", "IN")
            and w[0]
            in (
                "that",
                "although",
                "unless",
                "which",
                "until",
                "because",
                "since",
                "whether",
                "while",
                "even",
            )
            for w in words
        )
        + 1 * any(len(w[0]) >= 10 for w in words)
    )
    band = ["A2", "B1", "B2", "B2", "B2"][min(4, complexity)]
    options1 = options(text, words) + concepts(text)
    if (
        len(words) <= 8
        and not complexity
        and not any(len(w[0]) >= 8 for w in words)
        and not any(w[1] in ("VBN", "VBG") for w in words)
        and topic in ("life", "talk")
    ):
        band = "A1"
    options2 = rebuild(text, words, rng)
    eligible = []
    for opt in options1 + options2:
        family, mode, a, n, clue = opt
        raw = text[a : a + n].lower()
        kind = area(mode)
        if assessed and (
            kind not in ("grammar", "read", "reference", "partners")
            or previous[2] == "form"
            and kind == "grammar"
            or previous[3] in raw.split()
            or max(a, previous[0]) < min(a + n, previous[1])
        ):
            continue
        if kind == "reference" and target[mode, raw] >= 850:
            continue
        if total[kind] >= cap[kind] or (mode == "expand" and total[mode] >= 22500):
            continue
        if mode == "ending" and (not re.search(r"[aeiou]", raw) or raw.endswith("ing") and len(raw) < 7):
            continue
        if kind == "listen" and (
            "," in text
            or any(
                x in text.lower().split()
                for x in [
                    "read",
                    "lead",
                    "live",
                    "bow",
                    "wind",
                    "close",
                    "tear",
                    "wound",
                    "bass",
                    "record",
                    "minute",
                    "use",
                    "object",
                    "present",
                    "does",
                    "refuse",
                    "produce",
                    "desert",
                    "dove",
                    "tom",
                    "mary",
                ]
            )
            or text.count("'") > 1
        ):
            continue
        if mode == "sense" and (
            target[mode, raw] >= 1300 or "wish" in raw and "wish you" in text.lower()
        ):
            continue
        if kind in ("writing", "listen", "partners") and (
            "something" in raw or "anything" in raw or "do that" in raw or len(raw) < 10
        ):
            continue
        key = compact(raw)
        if kind in ("writing", "listen", "partners") and target["phrase", key] >= 1:
            continue
        if mode == "ending" and target["word", key] >= 40:
            continue
        if kind == "grammar" and target[mode, raw] >= (1200 if mode == "expand" else 450):
            continue
        context = " ".join(
            ("*" if a <= w[3] < a + n else w[0] if w[1] not in ("NNP", "PRP", "PRP$", "CD") else w[1])
            for w in words
        )
        if compact(context) in seen:
            continue
        priority = {
            "read": 6.5,
            "grammar": 5.8,
            "partners": 4.8,
            "writing": 3.5,
            "listen": 3.5,
            "words": 3.1,
            "reference": 4.2,
        }[kind] + rng.random() * 2
        priority += (
            1.6 * (mode in ("perfect", "progress", "plural", "present", "prep", "object", "noun"))
            - 2 * min(1, target[mode, raw] / (800 if mode in ("sense", "expand") else 65))
            - 0.9 * (mode == "expand")
        )
        eligible.append((priority, opt, compact(context)))
    chosen = []
    for _, opt, ck in sorted(eligible, reverse=True):
        family, mode, a, n, clue = opt
        kind = area(mode)
        raw = text[a : a + n].lower()
        key = compact(raw)
        rejection = reject([int(ref), 0, text, mode, a, n, clue])
        if rejection:
            skips[rejection] += 1
            continue
        if chosen:
            prev = chosen[0]
            if kind == area(prev[1]) or intersects(prev, opt) or len(words) < 6:
                continue
            if {area(prev[1]), kind}.issubset({"writing", "listen"}):
                continue
            if {area(prev[1]), kind}.issubset({"writing", "listen", "partners"}) and len(words) < 9:
                continue
            if "words" in {kind, area(prev[1])} and len(words) < 7:
                continue
            if "listen" in {kind, area(prev[1])} and "words" in {kind, area(prev[1])}:
                continue
            if area(prev[1]) == "grammar" and mode == "sense" and family == "phrases":
                continue
        chosen.append(opt)
        total[kind] += 1
        total[mode] += 1
        target[mode, raw] += 1 if kind in ("read", "grammar", "reference") else 0
        if kind in ("writing", "listen", "partners"):
            target["phrase", key] += 1
        if mode == "ending":
            target["word", key] += 1
        seen.add(ck)
        pools[(kind, topic, band)].append([int(ref), authors.index(author), text, mode, a, n, clue])
        if len(chosen) == 2 or assessed:
            break
    if chosen:
        frames.update(parts)
        seen.add(compact(lexical))
    only[len(chosen)] += 1


prior = json.load(open(sys.argv[3]))
for linenum, line in enumerate(open(sys.argv[1])):
    if linenum % 25000 == 0:
        print(linenum, total, only, flush=True)
    add(line)
print("before packing", total, skips, only, flush=True)
with (out / "records.ndjson").open("w") as f:
    for key, rows in sorted(pools.items()):
        for row in rows:
            print(encode([key, row]), file=f)
(out / "dictionary.json").write_text(encode(dict(authors=authors, lex=lex)))
