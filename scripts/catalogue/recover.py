"""Select distinct assessed operations in authentic English. Outputs are candidates."""

from pathlib import Path
from collections import Counter
import re, json, hashlib, sqlite3, sys, gzip, os, time

here = Path(__file__).resolve().parent
signals = {s.split("|")[0] for s in (here / "signals.psv").read_text().splitlines()}
dictionary = set()
for variety in ["american", "british"]:
    dictionary.update(
        w
        for w in Path("/usr/share/dict/" + variety + "-english").read_text().splitlines()
        if w.isalpha() and w.islower()
    )
dictionary.update(
    "online global digital internet website email worldwide biodiversity development sustainable regional international national modern tourism mobile designed environmental regional services used communications experience economic railway centres organisations organizations technology transportation located historical centre culture rural industry across areas community area including along species engineering current includes open except railway station".split()
)
roots = {}
for w in sorted(dictionary):
    if len(w) < 6:
        continue
    for suf, tail in [
        ("ly", ""),
        ("ment", ""),
        ("ness", ""),
        ("able", ""),
        ("ful", ""),
        ("less", ""),
        ("ness", ""),
        ("ally", "al"),
        ("ally", ""),
        ("ic", ""),
        ("al", ""),
        ("tion", "te"),
        ("ation", "e"),
        ("er", ""),
        ("ing", ""),
        ("ing", "e"),
        ("ed", ""),
        ("ed", "e"),
        ("ies", "y"),
        ("ments", ""),
        ("ions", "e"),
        ("ation", ""),
        ("ity", "e"),
        ("ity", ""),
        ("es", ""),
    ]:
        if not w.endswith(suf):
            continue
        stem = w[: -len(suf)] + tail
        if len(stem) >= 4 and stem in dictionary and (len(w) - len(stem)) >= 2:
            roots[w] = stem
            break
# A source spelling stem is orthographic, not automatically an etymological relationship.
be = {"am", "is", "are", "was", "were", "been", "being", "be"}
modal = set("may might can could will would should must shall".split())
have = {"has", "have", "had"}
aux = modal | have | be | {"to", "do", "does", "did"}
links = (
    set(
        "a the an all their its any several each some other most very many both or and also quite largest more still often as than new usually much only first two three four time later same that which not then such we who it well now after before few directly from over higher between around third second one they another about you too common part while within now very early during every at until such most less other even those many these when then this next no one several large been high them smaller under near among other side across in on through out off into when start began located each where but own outside his her old along general same usually different parts little wide mainly most city north south east west".split()
    )
    | aux
)
pairs = {p for group in """
to:according due owing prior similar related compared close adjacent opposed addition home response access contribute contributes contributed lead leads led applied devoted dedicated approach belong belongs connected added referred respect relation alternative addition return returned moved moving linked limited exposed adapted designed used ability able possible intended referred open available known tend tends tend began
of:consist consists consisting composed made part result number variety group form type kind use series collection range member members forms lack types kinds majority example examples means area system history evidence end beginning amount set network role process development name capable independent aware instead regardless because typical combination construction presence absence use side edge centre center top bottom coast population source basis importance part selection pair
for:known used designed required intended responsible suitable famous named available provided preparation need use demand basis reason support necessary provides popular opportunity search allow allows intended built space named important
in:located situated found interested involved resulted results result increase change changes differences based established founded included developed built constructed specialized common available participate participates participation differences important role used success increase decrease divided active
from:derived different varies vary ranges range ranging made obtained comes come came originate originates originated separate separated taken developed formed received results resulted apart away distinct differ differs varying
on:based depends depend dependent relies rely focused focuses focus located situated impact effect emphasis influence information work
with:associated together along compared combined covered connected filled dealing deals equipped related linked accordance interaction relationship popular similar contrast work cooperation met
as:known referred used regarded described seen recognized recognised considered served serves such classified viewed well acts act identified designated established listed defined
by:surrounded followed caused replaced accompanied characterized characterised covered dominated led founded designed built created maintained operated owned written published used formed influenced managed supported called provided produced completed developed determined
into:divided split classified grouped converted translated developed changed
between:difference differences relationship link connection distinction
at:aimed looking look point based located
about:information concerned learn
""".strip().splitlines() for prep, first in [group.split(":")] for a in first.split() for p in [a + " " + prep]}
irregular = dict(
    x.split("/")
    for x in """known/know been/be built/build become/become made/make written/write taken/take seen/see given/give told/tell taught/teach found/find held/hold left/leave led/lead lost/lose brought/bring kept/keep grown/grow driven/drive spread/spread shown/show drawn/draw chosen/choose begun/begin come/come put/put spoken/speak done/do set/set sent/send sold/sell understood/understand used/use run/run named/name laid/lay cut/cut moved/move paid/pay read/read spent/spend grown/grow gone/go flown/fly replaced/replace used/use located/locate developed/develop served/serve considered/consider provided/provide""".split()
)
topics = [
    (
        "nature",
        "animal species flower plant plants birds bird forest tree trees leaf leaves fauna flora fish fruits fruit habitat wildlife grass insect insects flowers stem wing butterfly moth wild breeding nests nesting nest feathers wings birds eggs roots genus native shrub habitats larvae garden gardens seed seeds forests animals crop crops soil grassland woodlands",
    ),
    (
        "travel",
        "road roads bus passenger passengers railway train railroad line trains station stations line metres route street streets avenue transport transportation transit downtown traffic express route junction highway highways bridge vehicles bus platform track tram airport airports rail car cars bicycle railway terminus freight ship ships canal sailing ferry tunnel harbour",
    ),
    (
        "places",
        "lake valley hill mountain river coast islands island hills mountains village villages ocean park bay region north town city county south capital east west district western southern eastern northern border area borough ridge community town population settlement centre local rural coast land stream water square located municipality cities",
    ),
    (
        "design",
        "building buildings construction art architectural design music built painting culture tower structures house houses brick floor garden stone wood museum fire wall style structure walls window windows hall roof rooms paintings central carved front gallery entrance architecture design dance orchestra sound musical language languages words word term text letter letters names name translation",
    ),
    (
        "work",
        "trade business economy economic product production equipment commercial retail industrial agriculture company factory market employees industry service companies project bank energy office services professional business company association organisations organization group society school schools college colleges university education students course classes training student library public campus teachers learning education research institute organisations",
    ),
    (
        "science",
        "scientific light power technology science physical air wind rain sun nature heat surface temperature space system data distance time point speed size earth electrical engine metal machines machine materials material software internet digital computer computers information signal method model network programming code theory process cell systems radio mass pressure energy devices research design process change different methods",
    ),
]
groups = {w: i for i, (_, v) in reversed(list(enumerate(topics))) for w in v.split()}
extra = re.compile(
    r"\b(?:biopsy|surgery|surgical|cancerous|thyroid|syndrome|protein|immune|hormone|cardiac|endocrine|neural|genetic|cells?|anatomy|patient|law|legal|judicial|judge|court|senate|copyright|mandatory|illegal|royalty|royal|corvette|rifles?|rocket|torpedo|destroyers?|carrier|marines|naval|fighter|warship|uniform|cadets|pilot|helicopters?|warriors?|armor|submarine|battalion|knight|regiment|missionary|temple|faith|gods?|religions?|elected|nominated|politicians?|mayor|prime minister|parties|party|king|reign|emperor|bishop|republican|communist|revolution|occupation|socialist|queen|lord|saint|princess|policemen|security|evidence against|and so on|my|your|you|our|us|we|very best|worst|best option|damages?|injur\w+|antibod\w+|toilet|breasts?|pregnant|breast|private life|organs?|nerves?|humans?|salary|corruption|colonial|safe|safety|diagnos\w+|ethnic|symptom\w+|therapy|hero|democracy|democratic|policies|treated|professor|advice|recommend\w*|diet|exposure|infec\w+|extinct|pain|syndromes?|fungal|genus|species of|named after|eaten|cemetery|aforementioned|indigenous|native americans|banks?|costs?|prices?|budget|cash|income|tax|money|funds?|muscles?|jail|policies|pope|siege|air force|security|slur|insult|mythology|chronic|problems? with|the two|the former|the latter|most recent|more recent|at the time|by then|in turn|in particular|however|furthermore|singer|boxing|tournament|wrestling|referred to above|in question|so-called|thus|former|mentioned|see also|militant\w*|worship\w*|occurs? in humans?|males?|females?|died|white people|colou?red people|race|minority|gland\w*|deity|saints?|clerg\w*|soldiers?|enemy|strategic|command\w*|ruler|knives|swords?|dangers?|rules? of|the same year|banned|restricted|demonstrations?|fired|ceremony|harmful|deputy|independence|mating|journalist|agreed to|circa|disputed|proposal for|smoke|settlers|colony|conservative|liberal|concerns?|did not|best known for)\b"
)
badstart = re.compile(
    "^(?:at that|by that|despite that|until then|next |only then|in that|since then|after that|following that|later,|in addition,|some,|which |the following|at present|each of |many of |in order to avoid|all of |in contrast,|for that|most of |therefore|the same |on the other hand|from then)"
)


def digest(v):
    return int.from_bytes(hashlib.blake2b(v.encode(), digest_size=8).digest(), "big", signed=True)


def readraw(sentence):
    if sentence.startswith(
        (
            "Meanwhile",
            "Later,",
            "For that",
            "In some cases, it",
            "In contrast,",
            "On the other hand",
            "At first, it",
            "In the same",
            "In particular, it",
            "By contrast,",
            "As a result,",
            "Then,",
            "As well as",
            "However,",
            "And ",
            "Today,",
            "In fact,",
            "More recently,",
        )
    ):
        return
    if (
        sentence.startswith(
            (
                "Although ",
                "Despite ",
                "Though ",
                "Because ",
                "While ",
                "Unless ",
                "Whether ",
                "Even though ",
                "After ",
                "Before ",
                "When ",
                "Since ",
                "As ",
                "If ",
            )
        )
        and ", " not in sentence
    ):
        return
    ws = sentence[:-1].split()
    words = [w.lower().rstrip(",") for w in ws]
    # Only work with familiar orthography. No more than two unrecognised common words.
    unknown = sum(
        w not in dictionary and "-" not in w and "'" not in w and (i == 0 or not ws[i][0].isupper())
        for i, w in enumerate(words)
    )
    if unknown > 2 or (unknown == 2 and len(ws) < 16):
        return
    if not any(
        w in be | have | modal or w.endswith(("ed", "es", "ts", "rs", "ns", "ys", "ls", "ds", "ks")) for w in words
    ):
        return
    s = " ".join(words)
    if badstart.match(s):
        return
    return ws, words, s


def theme(words, title):
    hits = [0] * 7
    for w in words + title.lower().split() * 2:
        if w in groups:
            hits[groups[w]] += 1
    n = len(words)
    score = n + sum(max(0, len(w) - 6) for w in words) * 0.8
    return (
        ("B1" if score < 22 else "B2" if score < 34 else "C1")
        + "-"
        + (topics[hits.index(max(hits))][0] if any(hits) else "world")
    )


ab = set(
    "of and for that with or as on into to from at by using near through over in who which a an across during while when along since around between where during without throughout but within from before after although was were are is at includes including among until along under several all until different only both as consists its".split()
)


def chunks(ws, words, seed, used, kind):
    n = len(ws)
    order = kind == "order"
    size = (5 + (seed % 3)) if order else (3 + seed % 2)
    poss = []
    for i in range(n):
        if i in used or words[i] not in ab and i and ws[i - 1][-1] != ",":
            continue
        for k in range(min(size, n - i), 3 if order else 2, -1):
            j = i + k
            if any(a in used for a in range(i, j)) or words[j - 1] in ab or words[j - 1] in links:
                continue
            if any("," in w for w in ws[i : j - 1]):
                continue
            if j < n and not ws[j - 1].endswith(",") and words[j] not in ab:
                continue
            bit = words[i:j]
            if len(set(bit)) < k or any(not w.isalpha() for w in bit):
                continue
            sig = [w for w in bit if w not in links]
            if len(sig) < (2 if order else 1) or not any(len(w) >= 5 for w in sig) or sum(len(w) for w in bit) > 45:
                continue
            if not order and any(
                w not in dictionary or (ws[i + x][0].isupper() and i + x) for x, w in enumerate(bit)
            ):
                continue
            if order and sum(v[0].isupper() for v in ws[i:j]) > 2:
                continue
            poss.append((k, i))
            break
    if poss:
        return sorted(poss, reverse=True)[(seed // 17) % min(2, len(poss))]


def choose(ws, words, s, seed):
    n = len(ws)
    used = set()
    targets = []
    candidates = []
    for i, w in enumerate(words):
        if w in roots and ws[i][0].islower() and len(w) >= 7:
            candidates.append((4, "build", i, 1, roots[w]))
        if i + 1 >= n or ws[i].endswith(","):
            continue
        b = words[i + 1]
        if w in aux and b.isalpha() and ws[i + 1][0].islower() and b in dictionary:
            stem = irregular.get(b) or (roots.get(b) if b.endswith(("ed", "ing")) else None)
            if w in be | have and stem and (b.endswith("ed") or b in irregular) and b != stem:
                candidates.append((1, "perfect" if w in have else "part", i + 1, 1, stem))
            elif w in be and b.endswith("ing") and stem:
                candidates.append((1, "ing", i + 1, 1, stem))
            elif (
                w in modal
                and b not in links - {"have", "be", "do"}
                and not b.endswith(("ing", "ed", "ly", "es", "s"))
            ):
                candidates.append((1, "modal", i + 1, 1, b))
        if w + " " + b in pairs and w != "well" and i + 2 < n and not ws[i + 1].endswith(","):
            candidates.append((2, "pair", i + 1, 1, w))
        for r in range(min(n, i + 4), i, -1):
            if " ".join(words[i:r]) in signals and not any(x.endswith(",") for x in ws[i : r - 1]):
                if (
                    w
                    in [
                        "also",
                        "including",
                        "among",
                        "within",
                        "later",
                        "throughout",
                        "never",
                        "often",
                        "sometimes",
                        "across",
                        "without",
                        "always",
                    ]
                    and seed % 4 == 1
                ):
                    break
                if i and words[i - 1] in [
                    "not",
                    "never",
                    "hardly",
                    "less",
                    "neither",
                    "no",
                    "rather",
                    "almost",
                    "too",
                    "more",
                    "only",
                    "except",
                    "just",
                    "quite",
                    "even",
                    "rarely",
                ]:
                    break
                if w == "known" and b == "as" and words[i - 1] == "well":
                    break
                candidates.append((0, "signal", i, r - i, None))
                break

    def add(kind, i, k, clue=None):
        targets.append([kind, i, k] + ([clue] if clue else []))
        used.update(range(i - (kind in ["perfect", "pair", "part", "ing", "modal"]), i + k))

    limit = 3 if n >= 16 else 2
    # Independent operations only. The first two have priority over reconstruction.
    for rank, kind, i, k, clue in sorted(
        candidates, key=lambda t: ((t[0] if t[0] < 3 else (1 if seed % 4 == 1 else 4)), (t[2] + seed) % n)
    ):
        if len(targets) == limit or any(
            t[0] == kind
            or (kind in ("part", "ing", "modal", "perfect") and t[0] in ("part", "ing", "modal", "perfect"))
            for t in targets
        ):
            continue
        if any(a in used for a in range(i - (rank in [1, 2]), i + k)):
            continue
        if kind == "build" and targets and seed % 3 and len(targets) >= limit - 1:
            continue
        if kind == "modal" and (ws[i - 1] == "May" or clue not in bare):
            continue
        if kind in ["build", "part", "perfect", "ing"] and clue not in dictionary:
            continue
        if kind == "build" and any(t[0] in ["ing", "perfect", "part"] for t in targets):
            continue
        add(kind, i, k, clue)
    for kind in (["order", "note"] if seed % 5 < 3 else ["note", "order"]):
        if len(targets) >= limit:
            break
        span = chunks(ws, words, seed, used, kind)
        if span:
            k, i = span
            add(kind, i, k)
    return targets


bare = set(
    "be have do make become take give play see include find use get go provide help contain grow cause lead offer show support bring reach occur continue appear form allow serve mean need receive vary move create produce increase remain change follow refer explain begin keep perform carry live need improve affect work travel run develop cover come open exist pass extend hold apply build provide give result move appear represent express act experience meet suggest happen produce result influence develop read turn create replace travel lead drive stand change call depend reach require reach rise occur enter deliver return view produce leave face stay feed make move start grow expect write look allow play become consider conduct enjoy bring understand choose perform estimate know learn provide find employ design improve help reduce indicate develop encourage build create experience obtain extend allow come arise affect result grow send move add spread start buy read occur form refer continue".split()
)


def raw(cache, idx):
    source = cache / (str(idx) + ".tsv")
    target = cache / (str(idx) + ".candidate")
    if target.exists():
        return
    counts = Counter()
    with target.with_suffix(".tmp").open("w") as f:
        for line in source.open():
            ident, title, sentence = line.rstrip().split("\t")
            counts["source"] += 1
            low = (title + " " + sentence).lower()
            if extra.search(low) or risk.search(low):
                continue
            result = readraw(sentence)
            if not result:
                continue
            ws, words, s = result
            seed = digest(s)
            ts = choose(ws, words, s, seed)
            if not ts:
                continue
            # Collapse case, names and low-information variations across all chapters.
            frame = " ".join(
                w if not ws[i][0].isupper() or not i and w in dictionary else "#" for i, w in enumerate(words)
            )
            if len(set(frame.split()) - links) < 4:
                continue
            counts.update(t[0] for t in ts)
            counts["excerpts"] += 1
            print(
                digest(frame),
                theme(words, title),
                json.dumps(
                    [(-1 if idx == "simple" else 1) * int(ident), title, sentence, ts], separators=(",", ":")
                ),
                sep="\t",
                file=f,
            )
    target.with_suffix(".tmp").replace(target)
    print(idx, dict(counts), flush=True)


risk = re.compile(
    r"hunting|destroyed|gunship|battleship|cruiser|corvette|marshall law|confederat|infantry|wreck|prot(ein|ozo)|neuro|hormone|endocrin|bioassay|orthop|medicin|urinary|patholog|parasite|cholesterol|cancer|immun|court|molecul|pulmon|epidemi|muscular|cardio|chromosom|\b(?:axon|allele|health|organic compound|genes?|jews?|pollution|virgin|drinking|rescue|rights?|labour|labor|brain|slaves?|ethnicity|pirates?|soviet|hunt|healing|metabolism|cognitive|deaf|eyesight|enzymes?|spinal|prey|flesh|fangs?|mosquito|witch|insects? bite|tragic|hazard|preparedness|hate|fire|raids?|racial|human body|authorities|blood|liver|brain|workers? union|navy|corporation|infant|young people|reaction|syndrome|urine|stomach|phosphate|injury|license|licensed|fireworks?|vessels?|supply chain|strike|stern|elected|voters?|candidates?|coalition|patrol|submarines?|destroyer|illegal|embassy|tourism industry|retention of|invaders?|allies|guerrilla|conquest|invaded|officers?|brigade|fleet|warfare|brigadier|defen[sc]e|holocaust|army|attack|fraud|slang|aftermath|vital|congress|captain|airfield|squadron|detention|pacific command|armed|inmates?|commander|tactical|defensive|terror|artillery|treason|dictatorship|refugees?|propaganda|resistance movement|imperial|nativity|governing|conservative|occupying|unity party|strike|voting|ideological|arab|homelessness|rebellion|dictator|anatomical|explosion|invade|presidential|rebel|expulsion|abolition|jail|fighter|garrison|nationalism|panic|disorders?|treating|public policy|democrats?|executed|policies|gender|judges?|damaged|jesus|jesuit|gospel|bishops?|buddhis\w+|christianity|monastery|sacred|islam|journalists?|golf|player|series|rugby|airlines?|crown|diocese|democrac\w+|sin|gun|goddess|reincarnation|religious|senator|mayoral|dietary|abuse|respiratory|adult|sedative|coronavirus|psychological|psychology|illegal|unlawful|medication)\b"
)
if __name__ == "__main__":
    for shard in sys.argv[2:]:
        raw(Path(sys.argv[1]), shard)
