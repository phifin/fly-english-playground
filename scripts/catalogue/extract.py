"""Local acquisition step. Never places unreviewed extracts in a release."""

from pathlib import Path
import re, sys, hashlib, json, os
import duckdb

home = Path(__file__).resolve().parent
cache = Path(sys.argv[1])
short = os.getenv("ATLAS_SHORT") == "1"
blacklist = set("""
sex sexual sexually porn pornography adult adults prostitution intimacy intimate erotic nude aggression injury fatal violent violence
rape assault combat assaulting abusive abused abuse arrest crime crimes criminal criminals custody prison prisoner prisons sentenced
executes execution abduct captivity hostages shooting shot shotguns killings murder murders death deaths dead killing kill kills killed
suicide suicidal depression anxiety trigger hate terrorism terrorist offensive torture slaughter assassin genocide massacres massacre
attacks attack attacked assault injury died dying dies wounded gun guns pistol missile bullets rifle ammunition aircraft artillery
military army troops navy conflict war wars fighting fought police battle weapon weapons bomb bombs nuclear chemical toxic poison
alcohol drugs medicine surgery cancer health disease illness medical treatment drug treatments hospital patients diagnosis diabetes vaccine
debt taxes stock investment banking mortgage loan loans inflation interest salary bankruptcy discrimination racism racial racist slavery
pornographic reproductive gender gay homosexual racist racial rape porn kissing intimate kiss blood prostitution dying dating divorce
religious christian religion church islamic prophet catholic bible muslim priest god prayers political politics election elections
government president political governor voters coup parliament electoral democrat campaign ideology treaty colonial apartheid religion
colonization monarchy revolt army soldier soldiers force nazi nazi fascist deaths dictator conquests rebels invasion protest protests
alcoholic tobacco cigarettes smoking beer wine cannabis gamble gambling heroin alcohol brewery drunk drunk cancer organs died hospital
pregnancy chemical chemicals medications surgery epidemic virus pandemic covid smoking addiction abuse aggressive lawsuit arrest strike
accident crisis disaster floods storms earthquake destruction dangerous flood hazards hazardous injuries killed crashes poison stolen
violent riot terrorism conspiracy extinction disambiguation citation citations controversy controversial mayhem hell bastard ass
stupid stupidest shit damn bitch bloody fuck idiot idiots lunatic stupid crazy offensive danger breasts animal_test trigger
citation footnote references links external retrieved access archived discussion disputed presumably purportedly alleges critics
alleged allegedly update recently currently today nowadays presentday probably apparently reportedly controversial primary_sources
squad competition played goals football soccer basketball coached player coach season seasons championship teams league sports
released single singles track album albums episode episodes directed actor played film films movie characters fictional comics
singer cast published book novel magazine song songs lyrics author poem poems game games novels story stories television series
episodes played stars starring track chart charts awards nominated won trophy poster championship rankings tour born died son
daughter wife husband divorced married marriage his her him she he career children personal family parents retired acted starred
see below following above examples example here elsewhere mentioned latter former respectively date fig source missing list
""".split())
stems = re.compile(
    r"fuck|bitch|nigg|rapist|porn|penis|pussy|sexual|erotica|nudity|masturb|orgasm|vagina|suicid|tortur|homicid|murder|depress|genocid|massacr|terroris|pistol|firearm|rifle|ammunition|shooting|shooters|explosiv|weapon|bombing|bombers|assassinat|arrest|slavery|racism|segregation|handgun|abortion|prostitut|cigarett|molest|intoxic|wreck|addict|viruses|vaccin|cocaine|fascis|attacker|antisemi|pregnan|threaten|cannabi|opioid|illness|influenza|plague|covid|heart attack|suicid|disaster|killers|injured|missiles|alcohol|sexism|disease|killed|treatment|insurg|conquer|execution|deadly|tragedy|trauma|malaria|disease|earthquake|cultist|wounded|persecut|carnage|drug use|sexes|exploded|accusation|jihad|extremis|mortality|funeral|militia|vandal|deaths|violence|cannibal|disease|bankrupt|robbery|disabled|ballet dancer|slaves|immigrat|holocaust"
)
begin = re.compile(
    r"^(?:These|They|This|Such|Those|Thereby|That|Thus|It|Its|Their|Another|One|However|Therefore|His|Her|She|He|In fact|I|But|We|Some of|Others|Other|As a result|As such|And|Hence|Then|Here|Most of them|Also|Accordingly|For example|For instance|Both|This was|These were|In addition|The (?:first|latter|former|second|last|other|two|third|next|following|same|resulting|above)|By then|More recently|Nevertheless|Furthermore|At this|In this|On this|With this|During this|Today)\b"
)
valid = re.compile(r"^[A-Z][A-Za-z ,'-]+[a-z]\.$")
titleOK = re.compile(r"^[A-Za-z][A-Za-z '\-,]{1,68}$")
split = re.compile(r"(?<=\.) +|\n+")
bad = re.compile(
    r"[^A-Za-z]'|'(?:[^s]|s[A-Za-z])|[^A-Za-z]-|-[^A-Za-z]|,,|  | ,|,[^ ]|[a-z][A-Z]|[A-Z]{2}|\b[A-Z]\b"
)
verbs = set(
    "was were has have had is are can may would often must usually could should does do did typically might will".split()
)
common = set(
    "by in a of an the and to on which for with their from through that as its or at than where during into without".split()
)


def useful(text):
    if short:
        if "  " in text:
            return False
        if not 44 <= len(text) <= 180 or not 9 <= len(text.split()) <= (24 if text.startswith("A ") else 11):
            return False
        if bad.search(text[2:] if text.startswith("A ") else text):
            return False
    elif len(text) < 57 or len(text) > 237 or bad.search(text):
        return False
    if not valid.fullmatch(text) or begin.match(text):
        return False
    words = text[:-1].split()
    if (
        len(words) < (9 if short else 12)
        or len(words) > 34
        or sum(x[0].isupper() for x in words) > (2 if short else 4)
    ):
        return False
    if any(len(w) > 19 for w in words):
        return False
    low = text[:-1].lower().replace(",", "").replace("-", " ")
    vocab = set(low.split())
    if (
        len(vocab) < (9 if short else 11)
        or len(vocab & common) < (1 if short else 2)
        or not verbs.intersection(vocab)
        and (short or not any(w.endswith(("es", "ed", "ts", "ns", "ys")) for w in vocab))
    ):
        return False
    if not vocab.isdisjoint(blacklist) or stems.search(low):
        return False
    if vocab.intersection(
        ("them", "themselves", "these", "such", "those", "these", "itself", "these", "this", "that’s", "former")
    ):
        return False
    if len(vocab - common - verbs) < (5 if short else 6):
        return False
    return True


def read(shard):
    filename = cache / (shard + ".parquet")
    expected = json.loads((cache / ("simple.json" if shard == "simple" else "meta.json")).read_text())[
        0 if shard == "simple" else int(shard)
    ]
    with filename.open("rb") as f:
        assert hashlib.file_digest(f, "sha256").hexdigest() == expected["lfs"]["oid"]
    db = duckdb.connect(config={"threads": 1, "memory_limit": "220MB"})
    out = cache / ((shard + "s" if short else shard) + ".tsv")
    if out.exists():
        return
    q = db.execute("select id,title,text from read_parquet(?) where length(text)>200", [str(filename)])
    pages = n = 0
    with out.with_suffix(".part").open("w") as target:
        while rows := q.fetchmany(64):
            for id, title, text in rows:
                if (
                    not titleOK.fullmatch(title)
                    or not set(title.lower().split()).isdisjoint(blacklist)
                    or stems.search(title.lower())
                ):
                    continue
                if len(title.split()) > 6 or title.startswith(
                    ("List of", "Outline of", "History of", "Timeline of", "Index of", "Names of", "Criticism of")
                ):
                    continue
                sample = text[:520].lower()
                if re.search(
                    r"\b(?:born|married|actress|athlete|songwriter|actor|footballer|politician|albums?|novels?|series|television|episode|studio|films?|character|album|band|music group|video game|disambiguation|refers to|military|war|militia|treatments?|disease|election|police|battle|conflict|disaster|murder|syndrome|assassination|drug|controversy|missile|military|may refer|published by|biography|people with|born in|political|prison|advice|medication|medical|copyright|weapons?|royal navy|revolution)\b",
                    sample,
                ) or stems.search(sample):
                    continue
                count = 0
                for line in split.split(text[:90000]):
                    if len(line) > 1 and line in (
                        "References",
                        "External links",
                        "Notes",
                        "Further reading",
                        "Bibliography",
                        "Sources",
                        "See also",
                    ):
                        break
                    if not useful(line):
                        continue
                    print(id, title, line, sep="\t", file=target)
                    count += 1
                    if count >= 42:
                        break
                if count:
                    pages += 1
                    n += count
    db.close()
    os.replace(out.with_suffix(".part"), out)
    print(shard, pages, n, flush=True)


for name in sys.argv[2:]:
    read(name)
