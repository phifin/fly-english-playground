"""Prepare context-constrained language tasks from CC BY 4.0 prose.

This produces staged candidate NDJSON. Keep the accepted editions in source
control. Do not rebuild them over an edition that learners have opened.
"""

from pathlib import Path
from collections import Counter, defaultdict
from hashlib import sha256
import csv
import json
import random
import sys
import re
from lemminflect import getInflection

stage = Path(sys.argv[1])
strategy = Path(__file__).parent
books = json.loads((stage / "books.json").read_text())
lexicon = json.loads((stage / "words.json").read_text())
for word, *entry in csv.reader(
    (strategy / "families.tsv").read_text().splitlines(), delimiter="\t"
):
    assert len(entry) == 4
    lexicon[word] = entry
# Do not use these old glosses outside the passage where they were written.
for (
    word
) in "application approach approaches direction major beliefs brand brands attention collection example advertisement effect effects force position market limitations online positive negative people introduction argument power result practice learning temperature employees employers benefits knowledge researchers organization interest present roles energy studies facilities final nature positive successful business academic single object universal singular social useful contribution common work experience research process language purpose competitive personal solution activity relevant professional communication".split():
    lexicon.pop(word, None)
grammar = {
    "n": ("NN", "noun", "danh từ"),
    "p": ("NNS", "plural noun", "danh từ số nhiều"),
    "a": ("JJ", "adjective", "tính từ"),
    "r": ("RB", "adverb", "trạng từ"),
}
enterprise = {
    "introduction-business",
    "business-ethics",
    "principles-marketing",
    "principles-of-management",
    "entrepreneurship",
}
suitable = re.compile(
    r"\b(?:sales?|production|suppliers?|delivery|firms?|groups?|partners?|product\w*|advertis\w*|employees?|employers?|market\w*|service\w*|brands?|profit\w*|buyers?|sellers?|organiz\w*|purchas\w*|promot\w*|leadership|leaders?|staff|personnel|executives?|customers?|companies|company|manufactur\w*|retail\w*|professionals?|workers?|team\w*|workplace|business\w*|projects?|industr\w*|entrepreneurs?|manag\w*)\b",
    re.I,
)
bad = re.compile(
    r"""\b(?:thi[sr]\s+question|those\s+same|last\s+(?:time|year)|subsequent|the\s+former|the\s+latter|\w+\s+\d\.|further\s+reading|discussed|the\s+other\s+hand|your\s+answers?|mentioned|\w+\s+is\s+shown|aforementioned|we\s+(?:have|will)\s+(?:learn|see|show|explain|examine|explore|find)|here\s+we|you\s+will\s+(?:see|explore|learn|find)|in\s+this\s+(?:unit|part|case|book|example|course|scenario|situation|context|way|paper|essay|instance))\b|^\w+\s+(?:of\s+)?(?:this|these|those|such)\b|\s/|/|[?]|\b(?:disaster|soft\s+drinks?|banned|intercourse|dead|pregnan\w*|smell|damag\w*|bomb\w*|bodies|unfair|impair\w*|injury|danger\w*|suffer\w*|gun\w*|conflict\w*|controvers\w*|nude|homeless\w*|rites|ritual\w*|tribal|religi\w*|revolution\w*|kill\w*|emergency|abortion|victim\w*|flood\w*|disaster\w*|plagiar\w*|hatred|hurt\w*|anatom\w*|disability|birth\w*|aggression|hostile|muscle\w*|hunger|starvation|endanger\w*|torture|died|dying|marriage|divorce|abandon\w*|disruptive|shame|mock\w*|recession|hazard\w*|cult|prejudic\w*|psychiatr\w*|insult\w*|bully\w*|mental\w*|ethnic\w*|reproductive|whites?|black|learner\s+styles?|learning\s+styles?|intelligence\s+test\w*|IQ)\b""",
    re.X | re.I,
)
unsafe_start = re.compile(
    r"^(?:To (?:do|illustrate|describe|see|understand|explain|show) (?:this|the|how)|We (?:know that|now)|As (?:has|we|with|in)|Since (?:the[yi]|it)|The (?:same|other|second|first|next|third|final|last|above|two|three|four|five|most common of)|A (?:second|third|fourth|final|last)|Some (?:other|of the|of these)|First\b|Second\b|Other\b|On the other hand|While (?:this|these|that)|One (?:such|other)|Of course|Most of (?:these|those)|Think (?:back|again)|After all|For this|Both\b|Clearly,|Even (?:these|if this|so,)|Although (?:they|he|she|it|this)|Not (?:all of|only)|Here\b|Indeed,|Despite|In (?:each|both|the same|our|that|these)|If (?:this|that|these)|An (?:example|alternative)|The result|To return|In sum|Using (?:this|the)|Yet\b|Consider (?:this|the|another)|According to|Once (?:you|we) have)\b",
    re.I,
)


def digest(value):
    return sha256(value.encode()).hexdigest()[:12]


def rank(row):
    return digest(row["book"] + "~" + row["source"])


def clean(row):
    text = row["text"]
    if re.search(
        r"\b(?:a[n]? one|other reason|at any rate|fourth|fifth|sixth|seventh|eighth|ninth|your turn|previously mentioned|look at|refer to|as well as we|read on|we can see|we see here|revisit|again|see the|as illustrated|review the|already seen|take a look|have seen|attorneys?|brokers?|financial advice|funds?|capital gains?|revenue|cash|investors?|money|budget|bank|banking|ETFs?|business valuation|currencies|risky|insure|financial|savings?|statute|accidents?|injur\w*|warfare|atomic|particles?|bullet|flashlight|combustion|telescope lens|laser|explosion|cutting|hunting|sodium|chemical|creatures?|DNA|coronavirus|gases?|power station|blood|heat engine|bacteri\w*|laboratory|experiment on|computer viruses|attack|ammunition|therap\w+|wounded|prejudice|conquests?|lawsuit|soldiers?|troops?|invasion|civilization|ancestors?|mummy|evolutionary|regulations|death|tomb|funeral|burial|fossils?|prehistoric|king|indigenous|natives?|kinship|migration|spiritual|democra\w*|ethnicity|poverty|struggle|bias|stigma|unethical|stealing|treatment|counseling|psychological)\b",
        text,
        re.I,
    ):
        return False
    if re.search(
        r"\b(?:preface|credit|derivatives|investing|shareholders|diversity|sex|marginalized|injustice|deviance|exercise|inequality|aging|animals?|duties|death|surgery|contact lenses|prescription|magnetic field|current density|resistors?|electromagnetic|resistance|charge|counseling|noise levels?|shock|rocket|X-rays?|brain|rays?|aging|mortgage|challenges facing|nations?|racial|extinction|crash|cultural bias|sovereign|armed|serious injuries|victim|colonial|priest|worship|controversy|sexual|energy absorption|murders?|medications?|addiction|empathy|antisocial|divorced|retirement|salaries|tort|creditors?|debt|taxpayer|external costs|accounting|estate|casino|gambling|deposits?|legal|terrorism|refugees?|voltage|trade credit|capitalism|billion|inappropriate|aggressive|taste buds|muscles?|senses?|hearings?|reinforcement|steroids?|negative consequences|trials?|election|false claims?|cognition|diets?|dreams?|sleep|discrimination|calories|driving|hazard|stress|weapon|fight|battle|firearms?|danger|white|male|corruption|tissue|eyes?|ears?|lenses?|skin|glands?|isotope|respiration|sunburn|asexual|attacks?|laser|accelerator|wavelength|atheists?|immune|human rights|assault|parenting|intelligence|monopoly power|debt|punish\w*|you need to buy|cash flows?|repayments?|business expenses?|deposit|commercial banks?|starvation|accidents?|steal|disability)\b",
        text + " " + row["title"],
        re.I,
    ):
        return False
    if re.search(
        r"\b(?:the following|the next step|the only way|you must|it is always|toothpaste|parents|healthcare|coronary|acceleration|timeshare|all good|prices vary|bodies|sexual|slavery|overweight|harassment|adjacent|metals|first aid|medicinal|villain|failure rate|socioeconomic|badly|your family|own business|employment rights|according to data|bonds|banking|financial|statements of cash flow|truism|trauma|airbags?|batteries|speeding|fear of|authorities|police|kinship|creation stories|indigenous|drowning|alcohol|historical figures|brain|earthquake|single mothers|orphans|poverty|high school students|unethical|war effort)\b",
        text,
        re.I,
    ):
        return False
    if re.search(
        r"^(?:Others|Third|Fourth|As it turns out|In truth|You may notice|The student then|In the wake|The presentation and|While strip malls|There is one other|To continue|Member Exchange|Principle|Dynamic Properties|Remember to|After reading|Although you|When you have read|As stated|We can also|As a consequence|In summary|As previously|In conclusion|Meyer|The team then|Rather,|So,? |The fact that|Additional|In the example|John is|A casual hiker|As soon as|For many of|Instead|To begin with|Along with|Additionally|To see why|The next|Given that|Unfortunately|For these reasons|To return|We saw|The point is|Some other|There are two other|A third|A fourth|For the same)\b|\b(?:in the example of|homographs|several studies have|theories have been|low-income|sexuality|wage|the most recent|social issues|learning style|salaries?|disability|credit|brain[s]?|salary|initiative to|infections?|recession|some time ago|the earlier|as mentioned|we will discuss|ethical obligation|the piece by|Weird Science|ether|DNA|gasoline|prejudice|dying|threatened|our discussion|an app for|philosophical theology|aggression|arrest|recent studies|bank[s]?|sister hypothesis|hedge fund|atomic|markets and investors|job losses|shareholder|negative experiences|uncertain future|historical trauma|childhood|kinship|his or her|we began with|textbook|discussed|critics of|blaming|shame)\b",
        text,
        re.I,
    ):
        return False
    if row["dependent"] or bad.search(text) or unsafe_start.match(text):
        return False
    if re.search(
        r"\b(?:itself|that|these|those|their|its|this|his|she|such|he|her|they|them)\b",
        text.split(".")[0][:55],
        re.I,
    ):
        return False
    if len([tok for tok in row["tokens"] if tok[2] == "NNP"]) > 6:
        return False
    return True


def source(row):
    title, slug, base = books[row["book"]]
    module, para = row["source"].split(":")
    return dict(
        title=title,
        slug=slug,
        module=module,
        paragraph=para,
        url=f"{base}/modules/{module}/index.cnxml",
    )


def compact(doc, ix):
    words = doc["tokens"]
    lo = hi = ix
    while lo and ix - lo < 3 and not words[lo][6] and words[lo - 1][0].isalpha():
        lo -= 1
    while hi + 1 < len(words) and hi - ix < 3 and words[hi + 1][0].isalpha():
        hi += 1
    return " ".join(w[0] for w in words[lo : hi + 1])


def valid_terms(doc):
    tokens = doc["tokens"]
    for ix, (word, start, tag, rel, head, lemma, lead) in enumerate(tokens):
        if word not in lexicon or lead:
            continue
        base, code, en, vi = lexicon[word]
        expected, role, vrole = grammar[code]
        if tag != expected or word == base:
            continue
        if code == "a" and (rel != "amod" or tokens[head][2] not in ("NN", "NNS")):
            continue
        if code == "r" and (rel != "advmod" or not word.endswith("ly")):
            continue
        if code in ("n", "p") and rel not in ("nsubj", "nsubjpass", "dobj", "attr", "pobj"):
            continue
        yield ix, word, base, code, en, vi


def school_item(doc, term, index):
    ix, word, base, code, en, vi = term
    _, role, vrole = grammar[code]
    tag = doc["tokens"][ix]
    head = doc["tokens"][tag[4]][0]
    proof = {
        "a": (f"The adjective describes “{head}”.", f"Tính từ bổ nghĩa cho “{head}”."),
        "r": (
            "The adverb tells you how, when or to what extent.",
            "Trạng từ chỉ cách thức, thời gian hoặc mức độ.",
        ),
        "p": (
            "The reference is to more than one.",
            "Danh từ chỉ nhiều đối tượng nên dùng dạng số nhiều.",
        ),
        "n": (
            "The noun identifies the idea or thing being discussed.",
            "Cần danh từ để gọi tên sự vật hoặc khái niệm đang được nói đến.",
        ),
    }[code]
    if tag[3] == "pobj" and head in (
        "of",
        "in",
        "for",
        "about",
        "with",
        "through",
        "from",
        "on",
        "to",
        "by",
    ):
        proof = (
            f"The noun is the object of “{head}”.",
            f"Danh từ làm tân ngữ của giới từ “{head}”.",
        )
    if code == "r" and base + "ly" == word:
        proof = (
            f"Add -ly to “{base}” to make the adverb.",
            f"Thêm đuôi -ly vào “{base}” để tạo trạng từ.",
        )
    phrase = compact(doc, ix)
    keys = [word]
    if word in ("organizations", "organizational"):
        keys.append(word.replace("z", "s"))
    if word.startswith("behavior"):
        keys.append(word.replace("behavior", "behaviour"))
    return dict(
        skill="form",
        part=role,
        prompt=f"Gap {index} · Form a word from {base.upper()} ({len(word)} letters).",
        keys=keys,
        why=[
            f"{proof[0]} In “{phrase}”, “{word}” means {en}.",
            f"{proof[1]} Trong cụm “{phrase}”, “{word}” nghĩa là {vi}.",
        ],
    )


wordlist = defaultdict(set)
for name in ("american-english", "british-english"):
    for raw in Path("/usr/share/dict", name).read_text().split():
        if raw.islower() and raw.isalpha():
            for m in range(max(3, len(raw) // 2), len(raw) - 1):
                wordlist[len(raw), raw[:m]].add(raw)


def unique_stems(doc):
    for ix, (word, start, tag, rel, head, lemma, lead) in enumerate(doc["tokens"]):
        if (
            not re.fullmatch("[a-z]{6,14}", word)
            or lead
            or tag not in ("NN", "NNS", "JJ", "RB", "VBG", "VBN", "VB", "VBP", "VBZ", "VBD")
        ):
            continue
        if len(re.findall(r"\b" + word + r"\b", doc["text"], re.I)) != 1:
            continue
        if word.startswith(
            (
                "behavio",
                "organi",
                "colou",
                "analy",
                "trave",
                "civil",
                "specia",
                "recogn",
                "centr",
                "theatr",
                "practi",
                "realiz",
                "labou",
                "labo",
                "criticiz",
                "program",
                "offenc",
                "defenc",
                "judg",
                "favo",
            )
        ) or word.endswith(
            (
                "ized",
                "izing",
                "ization",
                "ize",
                "ises",
                "ise",
                "ized",
                "izing",
                "isation",
                "izations",
            )
        ):
            continue
        if (
            start
            and doc["text"][start - 1] == "-"
            or doc["text"][start + len(word)] in ("-", "’", "'")
        ):
            continue
        for n in range(len(word) // 2, min((2 * len(word) + 2) // 3, len(word) - 2) + 1):
            if wordlist[len(word), word[:n]] == {word}:
                yield ix, word, word[:n], word[n:]
                break


roles = {
    "NN": ("noun", "danh từ"),
    "NNS": ("plural noun", "danh từ số nhiều"),
    "JJ": ("adjective", "tính từ"),
    "RB": ("adverb", "trạng từ"),
    "VBN": ("past participle", "quá khứ phân từ"),
    "VBG": ("verb in the -ing form", "động từ dạng -ing"),
    "VB": ("base verb", "động từ nguyên thể"),
    "VBP": ("present-tense verb", "động từ ở thì hiện tại"),
    "VBZ": ("third-person singular verb", "động từ ngôi thứ ba số ít"),
    "VBD": ("past-tense verb", "động từ ở thì quá khứ"),
}


def letter_item(doc, term, index):
    ix, word, stem, missing = term
    phrase = compact(doc, ix)
    tag = doc["tokens"][ix][2]
    part, vi = roles[tag]
    gloss = lexicon.get(word)
    if gloss and grammar[gloss[1]][0] == tag:
        more = "Here it means " + gloss[2] + "."
        extra = "Ở đây từ này nghĩa là " + gloss[3] + "."
    elif tag == "NNS":
        more = "The plural ending is part of the answer."
        extra = "Nhớ điền cả đuôi số nhiều."
    elif tag == "VBG":
        more = "Keep the -ing ending when you reconstruct the word."
        extra = "Nhớ giữ đuôi -ing khi khôi phục từ."
    elif tag == "RB" and word.endswith("ly"):
        more = "Check the final -ly as well as the root."
        extra = "Kiểm tra cả gốc từ và đuôi -ly."
    else:
        more = f"Check that the {part} fits the surrounding words."
        extra = f"Đọc lại cả cụm để xem {vi} này có phù hợp không."
    return dict(
        skill="lexis",
        prompt=f'Gap {index} · {stem}{"_"*len(missing)} · Write only the missing {len(missing)} letters.',
        keys=[missing],
        why=[
            f"“{stem}” + “{missing}” gives “{word}” in “{phrase}”. {more}",
            f"Ghép “{stem}” với “{missing}” để có “{word}” trong cụm “{phrase}”. {extra}",
        ],
    )


# One workplace sentence per item, one grammatical choice. Never offer both
# simple past and present as options where both time readings are possible.
def work(doc):
    words = doc["tokens"]
    for ix, (word, start, tag, dep, head, base, lead) in enumerate(words):
        if (
            lead
            or len(word) < 4
            or base
            in (
                "be",
                "have",
                "do",
                "let",
                "lie",
                "read",
                "put",
                "set",
                "run",
                "cut",
                "cost",
                "lead",
                "fit",
                "hit",
                "bet",
                "pay",
                "go",
            )
            or not word.isalpha()
            or not word.islower()
        ):
            continue
        prev = words[ix - 1][0].lower()
        if (
            ix + 1 >= len(words)
            or not words[ix + 1][0].isalpha()
            or prev
            not in (
                "to",
                "can",
                "may",
                "might",
                "must",
                "should",
                "will",
                "would",
                "could",
                "by",
                "without",
                "is",
                "was",
                "are",
                "were",
                "be",
                "been",
                "has",
                "have",
                "had",
            )
        ):
            continue
        if not re.match("[a-z]+$", base):
            continue
        forms = [
            getInflection(base, tag=t, inflect_oov=False) for t in ("VB", "VBZ", "VBG", "VBN")
        ]
        if any(len(opts) != 1 for opts in forms):
            continue
        root, third, doing, done = [opts[0] for opts in forms]
        options = [root, third, doing, done]
        if len(set(options)) != 4 or word not in options:
            continue
        has_object = any(w[4] == ix and w[3] == "dobj" for w in words)
        if (
            word == root
            and tag == "VB"
            and prev in ("can", "may", "might", "must", "should", "will", "would", "could")
            and words[ix - 1][2] == "MD"
        ):
            reason = (
                f"After the modal “{prev}”, use the bare infinitive “{root}”.",
                f"Sau động từ khuyết thiếu “{prev}”, dùng động từ nguyên thể “{root}” không có to.",
            )
        elif (
            word == root
            and tag == "VB"
            and prev == "to"
            and words[ix - 1][2] == "TO"
            and words[ix - 1][4] == ix
            and dep in ("xcomp", "advcl")
            and not re.search(
                r"(?:look(?:s|ed|ing)? forward|committed|accustomed|dedicated|used|limited|contributes?|contributed|opposed|approach|key|related|approaches|prefer) to $",
                doc["text"][:start],
            )
        ):
            reason = (
                f"“To” introduces an infinitive here. The base form is “{root}”.",
                f"“To” mở đầu cụm động từ nguyên thể nên theo sau là “{root}”.",
            )
        elif word == doing and tag == "VBG" and prev in ("without", "by") and has_object:
            reason = (
                f"The verb after the preposition “{prev}” takes the -ing form “{doing}”.",
                f"Sau giới từ “{prev}”, động từ có dạng -ing là “{doing}”.",
            )
        elif (
            word == done
            and tag == "VBN"
            and prev in ("is", "are", "was", "were", "be", "been")
            and words[ix - 1][3] == "auxpass"
            and words[ix + 1][0] in ("by", "as", "to", "from", "with")
            and not has_object
        ):
            # Avoid active progressive alternatives altogether.
            options = [root, third, "has " + done, done]
            reason = (
                f"The subject receives the action. Use “{prev}” with the past participle “{done}” for the passive.",
                f"Chủ ngữ chịu tác động nên dùng dạng bị động “{prev}” kèm quá khứ phân từ “{done}”.",
            )
        elif (
            word == done
            and tag == "VBN"
            and prev in ("has", "have", "had")
            and words[ix - 1][3] == "aux"
            and has_object
        ):
            reason = (
                f"“{prev.capitalize()}” needs a past participle to form the perfect tense. Use “{done}”.",
                f"Thì hoàn thành dùng “{prev}” với quá khứ phân từ “{done}”.",
            )
        else:
            continue
        yield ix, word, options, reason


# Only select a complete, self-contained sentence. A second task can never
# reuse the rest of a paragraph selected here.
def work_sentences(doc):
    starts = [t[1] for t in doc["tokens"] if t[6]] + [len(doc["text"])]
    for ix, word, options, reason in work(doc):
        at = doc["tokens"][ix][1]
        lower = max(i for i in starts if i <= at)
        higher = min(i for i in starts if i > at)
        sentence = doc["text"][lower:higher].strip()
        if (
            not 10 <= len(sentence.split()) <= 32
            or not re.fullmatch("[A-Z][^.!?]+[.]", sentence)
            or sentence.count(word) != 1
        ):
            continue
        if (
            re.match(
                r"^(?:Because|Following|When (?:the|a)|With a|During|Although|Review|Understand|This|Since|Then|Next|Unlike|Its|These|Once|One of|Such)\b",
                sentence,
            )
            or not suitable.search(sentence)
            or bad.search(sentence)
            or unsafe_start.match(sentence)
            or re.search(
                r"^(?:He|People like|As a result|In contrast|In addition|Hence|Therefore|For example|To illustrate|By contrast|However|Furthermore|In fact|One example|As such|For instance|Therefore|Instead|For the same|But|And|Another|Finally|In other words|Often, the|If they|When they|Like|After all|You can see|Thus|Here)\b|\b(?:it|its|this|these|such|those|his|her|she|we|that way|other hand|earlier|he|ours|also|previously)\b",
                sentence,
                re.I,
            )
        ):
            continue
        if re.search(
            r"\b(?:financial|avoid legal|enforcement|FDA|fulfill an order after|dangerous|mass production|patent|stock|alcohol|defective|partial credit|restricted|capital gains|drugs|strategies can be used to|work permit|guarantee|payment plans|compensation|career opportunities are)\b",
            sentence,
            re.I,
        ):
            continue
        if re.search(
            r"^(?:That|So|They|Even so|Moreover|As a|Likewise|Ultimately|Using|Additionally|Especially|That’s|What remains|Instead|Rather|Others|Recently|Next|The point|For this|The trend|Yet|These|In fact|The importance|As in|Their|There are also|Then|In this|One more|Meanwhile|In our|If they|Note that|Simply|Part of|The above|Consequently|Not only|Therefore|In other words|The second|If the|Note|In my|Following|To accomplish this)\b|\b(?:Fiedler|Forrester|both theories|that need|that future|[A-Z]\d+s?|that day|that manner|that same|slot machine|negative experience|inside the box|just described|obligated|all three|adequate protection|banking|investors?|rights|ethics|ethical|unethical|theirs|they are confident|payments?|the above|legal|risk|exploitation|MBO|privacy|banks|financial|income|foreclosure|inequity|aggression|federal|suspicious|high-priced|advertised claims|tobacco|consumers from|the example|money|stereotypes|court|change agents?|government|fines|authority|jurisdiction|equity|cultural sensitivity|financially|loan|ethically|laws|discrimination|peer pressure|monies|danger|debt|insurance|promises|raises|want you|privacy|death|ownership|can never|an advantage that|in mind when|legal action|regulations)\b",
            sentence,
            re.I,
        ):
            continue
        short = sentence[: at - lower] + "___" + sentence[at - lower + len(word) :]
        if short.replace("___", word) != sentence:
            continue
        item = dict(
            prompt=short, skill="grammar", keys=[word], options=options, why=list(reason)
        )
        yield item


# The subject vocabulary in a gloss must be separate from every target.
def cues(doc, entries):
    return [[w, en, vi] for i, w, b, c, en, vi in entries if re.search(r"\b" + w + r"\b", doc)]


def collect(doc, terms, limit, frequency, cap, mode):
    terms = [
        t
        for t in terms
        if frequency[t[1]] < cap
        and len(re.findall(r"\b" + t[1] + r"\b", doc["text"], re.I)) == 1
        and t[1] not in doc["title"].lower()
    ]
    terms.sort(key=lambda term: (frequency[term[1]], digest(doc["source"] + term[1])))
    picked = []
    for next_term in terms:
        ix, word = next_term[:2]
        start = doc["tokens"][ix][1]
        if not doc["text"][start - 1].isspace() or doc["text"][start + len(word)] in (
            "-",
            "’",
            "'",
        ):
            continue
        if any(
            abs(t[0] - ix) < 2
            or t[1][:4] == word[:4]
            or t[2] == next_term[2]
            or mode == "toefl"
            and t[3] == next_term[3]
            for t in picked
        ):
            continue
        picked.append(next_term)
        if len(picked) == limit:
            break
    return sorted(picked)


def assemble(doc, targets, mode):
    text = doc["text"]
    items = []
    offset = 0
    result = []
    for i, term in enumerate(targets, 1):
        ix, word = term[:2]
        start = doc["tokens"][ix][1]
        assert text[start : start + len(word)] == word
        masked = "[" + str(i) + "]"
        if mode == "toefl":
            masked += " " + term[2] + "_" * len(term[3])
            item = letter_item(doc, term, i)
        else:
            item = school_item(doc, term, i)
        result.append(text[offset:start] + masked)
        offset = start + len(word)
        item["doc"] = 0
        items.append(item)
    result.append(text[offset:])
    return "".join(result), items


labels = {
    "school": (
        "formation",
        "form",
        "Use word families to complete a passage",
        "Biến đổi từ trong đoạn văn",
        "Choose the form that fits each gap. Check its role, meaning and letter count.",
    ),
    "toefl": (
        "letters",
        "form",
        "Restore missing letters in an academic text",
        "Khôi phục từ trong đoạn văn học thuật",
        "Read the whole sentence before supplying just the missing letters. Each line shows the length.",
    ),
    "toeic": (
        "sentences",
        "clause",
        "Choose the verb form in workplace sentences",
        "Dạng động từ trong công việc",
        "Choose one expression to complete each sentence. Read both sides of the gap.",
    ),
    "ielts": (
        "vocabulary",
        "scan",
        "Scan for words using meaning and grammar clues",
        "Tìm từ theo nghĩa và vai trò ngữ pháp",
        "Warm-up for reading. Keep the original spelling.",
    ),
}
sequence = Counter()


def edition(pack, mode, docs, items, notes=None):
    src = [source(row) for row in pack]
    topic = pack[0]["title"]
    if mode == "toeic":
        topic = "Workplace verbs · " + src[0]["title"]
    if topic.endswith("."):
        topic = topic[:-1]
    if topic == "Introduction":
        topic = src[0]["title"]
    if len(topic) > 84:
        topic = src[0]["title"]
    seq = (mode, topic)
    sequence[seq] += 1
    title = topic + " · " + str(sequence[seq]) if sequence[seq] > 1 else topic
    key = "read-" + mode + "-" + digest(",".join(rank(row) for row in pack)) + "-v1"
    tag, skill, goal, vi, directions = labels[mode]
    headings = [title, vi + " · " + title]
    guide = dict(
        types=[tag],
        objective=goal,
        minutes=10 if len(items) > 6 or mode == "ielts" else 5,
        standalone=mode == "toeic",
    )
    body = dict(
        id=key,
        title=headings,
        track=mode,
        guide=guide,
        docs=docs,
        sources=src,
        items=items,
        notes=notes or [],
        skills=list(dict.fromkeys(t["skill"] for t in items)),
    )
    review = {
        "toefl": "Unique visible stem and length in two dictionaries, restored against the pinned passage.",
        "school": "Word family and part-of-speech checks with a letter count, source restoration and spelling variants.",
        "toeic": "Parsed context and inflected alternatives checked against the original workplace sentence.",
        "ielts": "Single source match to each meaning by initial, part of speech and length. Independent lexical warm-up.",
    }[mode]
    estimated = (
        "B1"
        if mode == "toeic"
        else (
            "C1"
            if any(
                r["book"]
                in (
                    "astronomy",
                    "statistics",
                    "introduction-philosophy",
                    "university-physics",
                    "college-physics",
                )
                for r in pack
            )
            else "B2"
        )
    )
    return dict(
        kind="paper",
        id=key,
        version=1,
        title=headings,
        level=estimated,
        paths=[mode],
        skills=[skill],
        license="CC BY 4.0",
        source=src[0]["url"],
        review=review,
        body=body,
    )


def sentence_tasks(row):
    text = row["text"]
    tests = list(valid_terms(row))
    starts = [t[1] for t in row["tokens"] if t[6]] + [len(text)]
    for term in tests:
        ix, word, base, code, en, vi = term
        # Reserve this practice for derivation. A change of number alone
        # belongs to the connected-text tasks.
        if (
            word.startswith(base)
            and word[len(base) :] in ("s", "es")
            or base.startswith(word)
            and base[len(word) :] in ("s", "es")
        ):
            continue
        if (
            word
            in (
                "primary",
                "market",
                "critically",
                "company",
                "opportunities",
                "responsibilities",
                "study",
                "effective",
                "direct",
                "popular",
                "close",
                "current",
                "available",
                "professional",
                "environmental",
                "effective",
                "individual",
                "college",
                "geographical",
                "complex",
                "nearly",
                "environment",
                "industry",
                "interactions",
                "personal",
                "workers",
                "communication",
                "weekly",
                "observations",
                "learning",
                "coverage",
                "features",
                "economy",
                "role",
                "research",
                "financial",
                "scope",
                "general",
            )
            or len(word) < 6
        ):
            continue
        at = row["tokens"][ix][1]
        lower = max(i for i in starts if i <= at)
        higher = min(i for i in starts if i > at)
        sentence = text[lower:higher].strip()
        if (
            not 9 <= len(sentence.split()) <= 30
            or not re.fullmatch("[A-Z][^.!?]+[.]", sentence)
            or len(re.findall(r"\b" + word + r"\b", sentence, re.I)) != 1
        ):
            continue
        if re.search(
            r"^(?:Both|In any case|Eventually|During|No matter|All of|For many of|One of|In particular|To address|To solve|Rather)\b|\b(?:that person|the same|conclusion about|data show|a study in|a survey of|low-income|the company|the example|figure|mentioned)\b",
            sentence,
            re.I,
        ):
            continue
        if not clean({**row, "text": sentence, "dependent": False}):
            continue
        if re.search(
            r"^(?:He|When|As|Since|Like|Although|Even|Such|It|After|Because|First|As a result|In contrast|In addition|Hence|Therefore|For example|To illustrate|By contrast|However|Furthermore|In fact|One example|As such|For instance|In other words|Accordingly|Despite|Moreover|Consequently|Next|While|Instead|For the same|But|And|Another|Finally|In other words|Often, the|If they|When they|After all|You can see|Thus|Here)\b|\b(?:it|its|also|this|these|those|his|her|she|we|above|other hand|earlier|he|ours|previously|today|usually called|consider|secondly|extreme|family relationships|private|climate change|tax\w*|rights|discriminat\w*|emergency|radiat\w*|illness|earthquake|stress|blood|authorities|nuclear|voltage|fuel|laboratory|laser|projectile|light rays?|driving|forces?|pressure|collision|acceleration|friction|cells?|machine|fiscal|experiment|conflict|capital|crisis|certificate|domestic|insurance|privacy|ethical concerns|money|arrest|counsel\w*|social issues|belief systems)\b",
            sentence,
            re.I,
        ):
            continue
        if not text[at - 1].isspace() or text[at + len(word)] not in " .,:":
            continue
        gap = sentence[: at - lower] + "___" + sentence[at - lower + len(word) :]
        if gap.replace("___", word) != sentence:
            continue
        item = school_item(row, term, 0)
        item["prompt"] = f"{base.upper()} · {len(word)} letters — {gap}"
        yield item


def choose(rows):
    # Remove recurring contexts and close paraphrases across all tracks.
    seen = set()

    def shared(doc):
        words = re.findall("[a-z]+", doc["text"].lower())
        shingles = {digest(" ".join(words[i : i + 9])) for i in range(len(words) - 8)}
        if len(seen & shingles) >= 2:
            return True
        seen.update(shingles)
        return False

    rows = [d for d in sorted(rows, key=rank) if not shared(d)]
    independent = [d for d in rows if clean(d)]
    print("Context / distinct / all", len(independent), len(rows))
    used = set()
    rounds = defaultdict(list)

    def select(mode, pack, docs, items, notes=None):
        assert all(rank(d) not in used for d in pack)
        used.update(rank(d) for d in pack)
        rounds[mode].append(edition(pack, mode, docs, items, notes))

    hist = defaultdict(Counter)
    candidates = []
    for d in independent:
        n = len(d["text"].split())
        if not 32 <= n <= 155:
            continue
        if d["book"] in ("college-physics", "university-physics", "statistics") and re.search(
            r"\d|\b(?:current|transformer|circuit|volt\w*|radiat\w*|power\s+supply|coil|accelerat\w*|rifle|canon|cannon|rocket|bullet|collision|neutron|decay|laser|fuse|electro\w*|sodium|receiver|x-ray|proton|thermo\w*|charge\w*|magnet\w*|pressure|electric\w*)\b",
            d["text"],
            re.I,
        ):
            continue
        lex = list(valid_terms(d))
        school = [
            t
            for t in lex
            if t[2]
            not in (
                "purposeful",
                "general",
                "intensity",
                "opportune",
                "advantageous",
                "industries",
                "situate",
                "individually",
                "major",
                "necessary",
                "researcher",
                "science",
                "specify",
                "society",
                "successful",
                "effects",
                "choices",
                "science",
                "responsibility",
                "technology",
                "organize",
                "study",
            )
            and not t[1].endswith(("ers", "ies", "ors"))
            or t[1]
            in (
                "managers",
                "leaders",
                "writers",
                "abilities",
                "readers",
                "researchers",
                "workers",
                "consumers",
                "customers",
                "opportunities",
                "activities",
                "managers",
            )
        ]
        letters = list(unique_stems(d))
        # Preserve a real contextual cue whenever possible, without leaking a target.
        candidates.append((d, school, letters, lex, n))

    # Lexical scanning warm-ups are distinct from summary and note completion
    # in an exam. The initial and a meaning locate precisely one source word.
    def clues(d, entries):
        terms = []
        for ix, w, base, code, en, vi in entries:
            size = len(w)
            same = {
                word.lower()
                for word in re.findall(r"\b[a-zA-Z]+\b", d["text"])
                if len(word) == size and word[0].lower() == w[0]
            }
            if (
                len(same) != 1
                or size < 5
                or w in d["title"].lower()
                or re.search(r"\b" + w + r"\b", en, re.I)
            ):
                continue
            if hist["ielts"][w] >= 5 or w in (
                "college",
                "college",
                "major",
                "critical",
                "species",
                "assumptions",
                "current",
                "personal",
                "people",
                "users",
                "role",
                "growth",
                "students",
                "study",
                "price",
                "industry",
                "product",
                "time",
                "survey",
                "behavior",
                "methods",
                "system",
                "potential",
                "survival",
                "individual",
                "primary",
                "results",
                "space",
                "present",
                "production",
                "surface",
                "value",
                "tasks",
                "resources",
                "economic",
                "social",
                "geographical",
                "development",
                "elements",
                "corporate",
                "communication",
                "position",
                "surface",
                "knowledge",
                "distant",
                "population",
                "managers",
                "leaders",
                "writers",
            ):
                continue
            if len(re.findall(r"\b" + w + r"\b", d["text"], re.I)) != 1:
                continue
            if any(q[1] == w or q[1][:4] == w[:4] for q in terms):
                continue
            terms.append((ix, w, base, code, en, vi))
        return terms

    for d, school, letters, lex, n in sorted(candidates, key=lambda v: len(v[1]) + len(v[2])):
        if len(letters) >= 7 or len(school) >= 5:
            continue
        matches = clues(d, lex)[:4]
        if len(matches) < 2:
            continue
        if len(matches) == 2 and max(len(letters), len(school)) > 3:
            continue
        new = []
        for ix, w, base, code, en, vi in matches:
            hist["ielts"][w] += 1
            _, pos, vip = grammar[code]
            new.append(
                dict(
                    doc=0,
                    skill="detail",
                    anchor=w,
                    prompt=f"Copy ONE WORD from the extract. Find the {pos} meaning “{en}” ({len(w)} letters, starting with {w[0].upper()}).",
                    keys=[w],
                    why=[
                        f"Look at “{compact(d,ix)}”. The {pos} “{w}” matches the meaning. Copy its exact form.",
                        f"Trong cụm “{compact(d,ix)}”, {vip} “{w}” có nghĩa là {vi}. Giữ nguyên dạng trong bài.",
                    ],
                )
            )
        select(
            "ielts",
            [d],
            [d["text"]],
            new,
            [[w, en, vi] for _, w, _, _, en, vi in lex if w not in {q[1] for q in matches}][:1],
        )
    for d, school, letters, lex, n in sorted(
        candidates, key=lambda v: -min(max(len(v[1]), len(v[2])), 12)
    ):
        if rank(d) in used:
            continue
        a = collect(d, school, min(10, n // 6), hist["school"], 19, "school")
        b = collect(d, letters, min(10, n // 6), hist["toefl"], 9, "toefl")
        if len(a) < 3 and len(b) < 3:
            continue
        mode = "school" if len(a) >= 3 and (len(b) < 4 or len(a) + 1 >= len(b)) else "toefl"
        targets = a if mode == "school" else b
        text, items = assemble(d, targets, mode)
        visible = cues(text, lex)
        select(mode, [d], [text], items, visible[:1])
        hist[mode].update(t[1] for t in targets)
    print(
        "Targeted texts",
        [
            (
                m,
                len(v),
                sum(len(r["body"]["items"]) for r in v),
                sum(len(r["body"]["notes"]) for r in v),
            )
            for m, v in rounds.items()
        ],
    )
    pools = defaultdict(list)
    for row in rows:
        if row["book"] not in enterprise or rank(row) in used:
            continue
        opt = next(
            (item for item in work_sentences(row) if hist["toeic"][item["keys"][0]] < 7), None
        )
        if not opt or rank(row) in used:
            continue
        hist["toeic"][opt["keys"][0]] += 1
        rng = random.Random(rank(row))
        rng.shuffle(opt["options"])
        pools[row["book"]].append((row, opt))
    for book, choices in pools.items():
        for i in range(0, len(choices), 7):
            part = choices[i : i + 7]
            if len(part) < 4:
                continue
            pack, items = zip(*part)
            select("toeic", pack, [labels["toeic"][4]], items)
    groups = defaultdict(list)
    for row in rows:
        if rank(row) in used or row["book"] in (
            "university-physics",
            "college-physics",
            "statistics",
            "principles-finance",
        ):
            continue
        opt = next(
            (item for item in sentence_tasks(row) if hist["isolated"][item["keys"][0]] < 6),
            None,
        )
        if not opt:
            continue
        hist["isolated"][opt["keys"][0]] += 1
        groups[row["book"]].append((row, opt))
    for book, choices in groups.items():
        for i in range(0, len(choices), 6):
            part = choices[i : i + 6]
            if len(part) < 4:
                continue
            pack, items = zip(*part)
            select(
                "school",
                pack,
                [
                    "Change the word in capitals to fit the gap. Use the indicated length in US spelling. Equivalent British spellings are accepted."
                ],
                items,
            )
            target = rounds["school"][-1]
            title = "Word families · " + books[book][0] + " · " + str(1 + i // 6)
            headings = [title, "Họ từ · " + books[book][0] + " · " + str(1 + i // 6)]
            target["title"] = headings
            target["body"]["title"] = headings
            target["body"]["guide"].update(
                standalone=True,
                types=["forms"],
                objective="Use word families in individual sentences",
            )
    print(
        "Total tasks",
        [(m, len(v), sum(len(r["body"]["items"]) for r in v)) for m, v in rounds.items()],
    )
    print("Unused", len(rows) - len(used))
    return rounds


if __name__ == "__main__":
    rows = [json.loads(line) for line in (stage / "parsed.ndjson").read_text().splitlines()]
    for mode, records in choose(rows).items():
        with (stage / (mode + ".ndjson")).open("w") as out:
            for row in records:
                out.write(json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n")
