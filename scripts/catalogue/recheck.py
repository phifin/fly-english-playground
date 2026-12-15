"""Recheck affected families across staged volumes after blind solving.

The text-scope and reference exclusions also apply to any new concise batch.
Run before a receipt is issued. Never change an accepted edition.
"""

import re, sys, json, hashlib, gzip
from collections import Counter
from pathlib import Path

home = Path(__file__).resolve().parents[2]
objects = home / "content/objects"
hazards = set("""deflation rollovers medication minimum-wage wage wages workers-compensation damage hazardous
survivors deaths firepower invading colonialists skin wounded pressure-treatment diabetic endocrine
depression allergic hormones health complications neurological endocrine pathology pharmaceutical
fatal biological injection antibiotic infections procedure surgery physicians substances disorders
clinical receptor metabolic toxicity reproductive chemicals overdose hypertension patients breast adult
sexuality lethal risks hazards carrier treatment radioactive gunpowder army cannons ammunition
officers lieutenant gunner missile artillery military artillery safety protective fighting gunship
molestation weapons combat gunmen murder rape infantry guerrilla assassinated firefighting
quarrel warrior wars warfare bayonet fortification cavalry ethnic convict prisoners terrorism prison
troops invasion explosive terrorists shooters crime racial troops refugees settler invasion offensive
oppression shooting firearm naval capture rebels murderer civilian guerrillas pregnancy
alcohol virus viral riot fires injury deaths collision earthquakes toxic hazardous underage
medication infected cancer tabloid psychometrics psychometricists merger insurance restrictions
advisors investing statutory passwords firewall exploit cloning vulnerability explosive malware
vulnerabilities crime kidnapping telemedicine bishop threat protest policeman spiritual beliefs
slavery religion revolts resistance regime nationalist parliament surgery criminal tax debt laws
voters attack counterattack squadron defences deflation troop rioters defensive terror extremist
race-car judicial property-tax political protectionism bargaining attorney athlete addictions sex
trademarks fear homosexuality religious suicide referendum faith muslim legislation armenian-genocide
psychotherapy censorship occupation arrest gambling public-safety evacuation imprisoned
repression prejudice revolutions fertility suicide clinical hepatitis gunfire fatalities alcohol
underage health slavery acute heart-disease transmission infection patent prosecution""".split())
badtext = re.compile(
    r"\b(?:red sea, half the back|some individuals may be|the ringing continued|meat, fiber, and pet breeds|undertaker|sufi writings|is a name for|in the way mentioned|as described|over the past|the authors|shown here|recent years|in this case|at the moment|under certain conditions|when used properly|contraindicated|side effects|medical advice|according to the above|however, it|terrorism|more information|as of today|licking|donated blood|latest version|more than the national minimum|the default password|rainfall warning|insurgents|ordered the troops|political party|high speed crashes|anesthesia)\b",
    re.I,
)
splitcase = re.compile(
    r" (?:In|On|By|With|Into|Of|For|And|The|To|Are|At|Or|From|Was|Were|Is|Has|After|When|While|Which|Where|This|That|It|They|Although|Generally|However|Some|Typically|Unlike|Also|As|Not|Including|An|Since|Before|During|Be|According|There|Because|Often|If|About|Between|Than|Those|Without|Can|Furthermore|One|Their|All) "
)
hazards.update(
    """powder explosives pyrotechnics ignition powder explosive detonation combustion fuse blasting flashpowder primer mixtures hazards fireworks
magnesium nitrate perchlorate potassium ignition fuse percussion arms ammunition propulsion projectile handgun machinegun riot ordnance
annexes psychometrics madey psychometricists""".split()
)
reviewed = re.compile(
    r"warm nights produced|either organically or planned|six columns completes|attention at the municipality|modified points leader|seven independent Works|, of a highly cited|attention at the public|ash powder|alkaloid|radioactivity|pyrotechn|nitrocell|oxidizer|flammable|guncotton|gunpowder|munition|explosi|firing|detonat|incendiary|treatments?|pharma|vaccin|amputat|antibodi|leukemi|contagious|cerebell|inhal|pathogen|osteopor|anatomy|depressi|bacterial|revolutionar|mutilat|miscarriage|endocrine|psychiatr|narcotic|illicit|fascines|limestone figures|strafe|homicide|a few annexes|drowning|carcinogen|suffered|missile",
    re.I,
)
aux = set(
    "was is has had will could can would might must do does have did shall may should were are became made said took give gave hold held call built gave ran got grew found came went began won set rise left known fell gave stood kept grew brought held used led came put broke became continued contains become say include form use represent start stretch live cover range serve grow consist begin start play offer".split()
)
# Withhold likely agreement errors and require a manual decision on collective nouns.
agreement = re.compile(
    r"\b(?:[a-z]+s and [a-z]+s? in (?:[a-z]+ ){0,3}[a-z]+s (?:hampers|causes|makes|increases|provides|is|was|has)|a (?:particular |specific )?(?:class|group|type|series|category) of [^.,]{1,72} (?:have|were|are)|(?:vulgar|profane|obscene) language|needle-remover|typical dosage)\b",
    re.I,
)


def reject(title, s):
    if agreement.search(s):
        return "language or sensitivity"
    if "  " in s or splitcase.search(s):
        return "embedded heading"
    if re.search(
        r"\b(?:emol is|the windows in the upper part|said it had|the number or individuals|in the general sense it|in its history,|it is rare and|in its first years|breeding phenology|abdomen|stained glass windows|is a false dome|psychometric|testament|aquifers exploited|multi-media filters|workforce optimization|source needed|citation needed|works cited|et al|unreferenced|much of the hall|sig tag|which now remained|a running board|a young woman with parasol|a connected thermostat|market the municipality|a native of|causing damage|heat stroke|mixing chemicals|acidic|by inhalation|hazardous|ignition|sodium|sulphur|damaged by|gasoline|flammable|petroleum|uranium|gestational|uterus|anatomy|children under|adults? only|unexploded|diagnosed|dosage|heart rate|blood pressure|nerve endings|a low dose|inhibited|sexual|genitals|HIV|ovarian|nausea|burning|doctor|irradiation|embryos?|thyroid|methane|cardiovascular|atherosclerosis|genome|vigilantes?|eating disorder|artillery|airstrike|punishment|earthquake|detonator|alcoholic|carcinogenic|retaliation|armed forces|ideological|adult content|inhalation|touching the|boiling point|molten|solvents?|oestrogen|hormone|inflamed|policing|terror|militant|assassin|gambling|discrimination|coronary|threats|religious|sexuality|menstrual|hate speech|suspect|historical sources indicate|warm nights produced|drinking water|theological|acted as a|reserve currency|century bc|the later version|threatening|pesticides?|antigens?|genetics?|antibody|anaesthetic|narcotic|toxins?|hunting|riot|lethal|risk of|suffer from|terrorist|regimes?|invasions?|quarantine|medical|cartridge|hijack|revolts?)\b",
        title + " " + s,
        re.I,
    ):
        return "editorial risk"
    if (
        reviewed.search(title + " " + s)
        or badtext.search(s)
        or not hazards.isdisjoint(
            (title + " " + s).lower().replace(",", "").replace(".", "").replace("-", " ").split()
        )
    ):
        return "context or sensitivity"
    words = s[:-1].lower().replace(",", "").split()
    if not aux.intersection(words) and not any(
        w.endswith(
            (
                "ed",
                "tes",
                "hes",
                "des",
                "ces",
                "ges",
                "ses",
                "ows",
                "ges",
                "nts",
                "sts",
                "kes",
                "ves",
                "ches",
                "ies",
                "tes",
                "ins",
                "cts",
                "nds",
                "uns",
                "ts",
                "ls",
                "ms",
                "rs",
                "ps",
                "ys",
            )
        )
        for w in words[1:-1]
    ):
        return "possible fragment"
    return ""


def prune(item):
    ident, title, s, tasks = item
    cause = reject(title, s)
    if cause:
        return [], cause
    ws = s[:-1].split()
    kept = []
    for t in tasks:
        mode, i, n, *_ = t
        if mode in ["modal", "pair", "build", "part", "perfect", "ing"] and not ws[i].islower():
            continue
        if mode == "signal" and ws[i].lower() == "due" and " to be " in s.lower():
            continue
        if mode == "order" and len(set(w.lower().strip(",") for w in ws[i : i + n])) < n:
            continue
        kept.append(t)
    return kept, "form"


def main(src, out):
    a = json.loads(src.read_text())
    held = Counter()
    total = Counter()
    books = []
    for sha, topic, n, before in a["books"]:
        data = (objects / sha[:2] / (sha + ".bin")).read_bytes()
        assert hashlib.sha256(data).hexdigest() == sha
        previous = json.loads(gzip.decompress(data))
        rows = []
        counts = Counter()
        for row in previous:
            checked, reason = prune(row)
            held[reason] += len(row[3]) - len(checked)
            if checked:
                rows.append(row[:3] + [checked])
                counts.update(t[0] for t in checked)
        if not rows:
            continue
        if before != counts:
            payload = gzip.compress(json.dumps(rows, separators=(",", ":")).encode(), compresslevel=6, mtime=0)
            sha = hashlib.sha256(payload).hexdigest()
            path = objects / sha[:2] / (sha + ".bin")
            path.parent.mkdir(exist_ok=True)
            if not path.exists():
                path.write_bytes(payload)
        books.append([sha, topic, len(rows), counts])
        total.update(counts)
    a["books"] = books
    out.with_suffix(".part").write_text(json.dumps(a, indent=1) + "\n")
    out.with_suffix(".part").replace(out)
    print(held, total, sum(total.values()))


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
