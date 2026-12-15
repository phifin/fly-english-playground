"""Encode actual targets. Candidate batches remain hidden until separately accepted."""

from collections import Counter
import gzip, hashlib, json, re, sqlite3, sys, os, time, random
from pathlib import Path
from recover import digest, signals

home = Path(__file__).resolve().parents[2]
cache = Path(sys.argv[1])
objects = home / "content/objects"
drafts = cache / "staged"
drafts.mkdir(exist_ok=True)
imported = json.loads((cache / "meta.json").read_text()) + json.loads((cache / "simple.json").read_text())
source = [{"path": x["path"], "sha256": x["lfs"]["oid"]} for x in imported]
vocab = [s.split("|") for s in Path(__file__).with_name("signals.psv").read_text().splitlines()]
assert len(signals) == len(vocab)
# Copyediting exclusions found in spot checks. Hold out whole risk families.
caution = re.compile(
    r"\b(?:cultural places|demonstrates rare|socioeconomic characteristics|acts? of violence|qualifying place|tornado|hurricane|sinkhole|flooding|disabilities|disabled|hunger|pills?|rescue|scandal|mosque|cathedral|this species|catholics?|buddhist|tribal|ethnicity|clans?|military|fighter|sailors?|dynasty|concentration camp|roman empire|regiments?|saint|indian reservation|foreign minister|reinforcements?|aliens?|emergency|illicit|chemical|arms?|armed|destroyers?|planes?|pursuit|detainees?|naval|shoot|army|captured|explosions?|gulf war|unarmed|iconography|primitive|virus|pharmaceutical|genetic|cerebral|organs?|dna|rna|oxides?|hydrogen|hydroxide|oxygen|breathing|pollutants?|poisonous|illnesses|hospital|pesticides?|gastro\w+|cholera|coronary|kidney|intestine|intestinal|toxins?|ophthalm\w+|viral|mice|carcin\w+|nutrition|nerve|bacteria\w*|neurological|cruel|mental|sperm|excised|rats?|subspecies|subfamily|is a species|amino acid|muscular|lesions?|poisons?|complication|syndromes?|radiation|air force|marsupial|terror|contracept\w+|aggress\w+|prostate|sexuality|medicine|medical|hereditary|headache|sexually|obesity|cannabis|suffering|abnormal|biops\w+|anatomical|vessels?|birth|insulin|sugar levels?|receptors?|strains?|symptoms?|epidemic|alcohol|steroids?|hypothal\w+|antibiotics?|oral|syphilis|wounds?|courtroom|hazardous|urine|lungs?|immigrants?|executed|convicted|airmen|rocket|enemies|accidents?|laws?|government|revolutionary|executions?|genitals?|medal|invasion|anxiety|homicide|pregnan\w+|gang|conflicts?|bias|religions?|fraud|hanged|assault|casualt\w+|strike|battles?|collapse|burned|drowned|drunk|hungary uprising|severely|thefts?|crash|cyclone|incidents?|communism|armed|ethnic|dictatorship|monarchy|inmates?|refugee|deported|islamist|uprising|elections?|voters?|representatives|communists?|nationalist\w*|state assembly|churches|parish|synagogue|philosopher|divine|deit\w+|jews|protestant|peasants?|delinquen\w+|suffering|infections?|cattle slaughter|elderly|execution|ancestors?|disaster|burial|afterlife|buried|tragedy|evacuat\w+|prohibited|atrocit\w+|diseases?|vitamin|injuries|resuscitat\w+|rifles?|battlefield|legal|offences?|alleged|self-harm|rape|suicid\w+|orphans?|puberty|maternity|orphans?|murders?|trafficking|enslaved|politically|resigned|party|lawyers?|capitalism|pope|council|insurance|dividends?|personal data|internet access|security|tariffs?|profits?|lawyers?|attorney|federal|arson|explosives?|explosion|license|guns?|defeat|battalion|wwii|seizure|poisoning|flames?|sunk|fortress|brigade|surrender|shelling|conspiracy|massacre|attacks?|abusive|explosives?|prisons?|rifles?|commanders?|barrage|measures against|ethnicity|smoking|rap group|ghosts?|stupid|homosexuality|death|flooded|witchcraft|demon|cartridge|barrel|gospels?|missionaries|congressional|racecourse|gambling|gamble|slur|bisexual|activist|racist|vandalism|genocide|imperialism|far right|far left|pathogen\w*|breasts?|male|female|pornography)\b"
)


def clean(targets, words, frame, tally, seen):
    kept = []
    for k, i, n, *extra in targets:
        end = i + n
        ans = " ".join(words[i:end])
        if k == "signal":
            assert ans in signals
            if ans in ("prior to", "in addition to", "during", "mostly", "above") and end == len(words):
                continue
            if ans == "also" and i and words[i - 1] == "but":
                continue
            if (
                ans
                in [
                    "due to",
                    "led to",
                    "leads to",
                    "rather than",
                    "nearly",
                    "as well as",
                    "later",
                    "includes",
                    "across",
                ]
                and i == 0
            ):
                continue
            if ans == "due to" and (
                end == len(words)
                or words[end]
                in {
                    "be",
                    "take",
                    "open",
                    "close",
                    "arrive",
                    "start",
                    "begin",
                    "have",
                    "go",
                    "launch",
                    "come",
                    "complete",
                    "occur",
                    "change",
                    "expire",
                    "appear",
                    "leave",
                    "run",
                    "join",
                    "return",
                    "make",
                    "end",
                    "continue",
                    "replace",
                    "move",
                    "carry",
                    "fall",
                    "finish",
                }
            ):
                continue
            if (
                ans
                in (
                    "sometimes",
                    "especially",
                    "never",
                    "generally",
                    "particularly",
                    "typically",
                    "usually",
                    "mainly",
                    "always",
                    "also",
                    "including",
                    "during",
                )
                and words.count(ans) > 1
            ):
                continue
        elif k in ("order", "note"):
            if ans.split()[-1] in ("not", "then", "any", "had", "has", "through", "only", "included", "located"):
                continue
        elif k == "modal":
            if words[i - 1] in ("may", "will") and i == 1 and words[0] == "will":
                continue
        elif k == "build":
            # Do not present guessed roots as real derivations. Only spelling, with
            # literal prefix and remainder verified against the printed word.
            extra = []
            if len(set(ans[-4:])) < 3:
                continue
        elif k in ("perfect", "part", "ing"):
            extra = []
        window = " ".join(words[max(0, i - 4) : end + 4])
        if k in ("order", "note"):
            window = ans
        token = digest(window)
        if token in seen:
            tally["same target or context"] += 1
            continue
        seen.add(token)
        kept.append([k, i, n, *extra])
    return kept


def writepack(subject, rows, stats):
    raw = json.dumps(rows, separators=(",", ":")).encode()
    data = gzip.compress(raw, compresslevel=6, mtime=0)
    assert len(data) < 200 * 1024 and len(raw) < 2097152
    sha = hashlib.sha256(data).hexdigest()
    counts = Counter(x[0] for r in rows for x in r[-1])
    filename = objects / sha[:2] / (sha + ".bin")
    filename.parent.mkdir(exist_ok=True)
    if not filename.exists() or hashlib.sha256(filename.read_bytes()).hexdigest() != sha:
        filename.with_suffix(".tmp").write_bytes(data)
        filename.with_suffix(".tmp").replace(filename)
    stats.update(counts)
    stats["bytes"] += len(data)
    stats["excerpts"] += len(rows)
    return [sha, subject, len(rows), counts]


if __name__ == "__main__":
    db = sqlite3.connect(cache / "survey.db")
    db.execute("pragma cache_size=-56000")
    if db.execute("select count(*) from inputs").fetchone()[0] != 43:
        raise ValueError("Incomplete input survey")
    db.execute("create index if not exists directory on seen(subject)")
    db.commit()
    parts = []
    tally = Counter()
    stats = Counter()
    seen = set()
    review = {}
    rng = random.Random(7123)
    t0 = time.time()
    for (subject,) in db.execute("select distinct subject from seen order by subject"):
        # Hash-order disperses neighbouring prose from a source, yet rebuilds deterministically.
        batch = []
        for idx, raw in db.execute("select id,body from seen where subject=? order by id", (subject,)):
            id, title, text, qs = json.loads(raw)
            if caution.search((title + " " + text).lower()):
                tally["context"] += len(qs)
                continue
            words = text[:-1].lower().replace(",", "").split()
            ready = clean(qs, words, idx, tally, seen)
            if not ready:
                continue
            batch.append([id, title, text, ready])
            for k, i, n, *_ in ready:
                sample = review.setdefault(subject + "-" + k, [])
                if len(sample) < 2 or rng.randrange(2000) == 0:
                    if len(sample) >= 2:
                        sample.pop(0)
                    sample.append([id, title, text, k, i, n])
            if len(batch) == 1280:
                parts.append(writepack(subject, batch, stats))
                batch = []
        if batch:
            parts.append(writepack(subject, batch, stats))
        print(subject, len(parts), round(time.time() - t0, 1), stats, flush=True)
    out = dict(
        format="extracts-v1",
        id="encyclopedia-nov23",
        source="https://huggingface.co/datasets/wikimedia/wikipedia",
        license="CC BY-SA 4.0",
        edition="20231101",
        files=source,
        signals=vocab,
        books=parts,
    )
    (drafts / "encyclopedia.json").write_text(json.dumps(out, indent=1) + "\n")
    (cache / "survey-review.json").write_text(json.dumps(review, indent=1) + "\n")
    print(tally, stats, "total", sum(sum(p[3].values()) for p in parts))
