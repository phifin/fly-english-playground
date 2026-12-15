"""Second editorial pass. Keep the staging input and report exactly what was held."""

from pathlib import Path
from collections import Counter
import hashlib, sys, gzip, json, re, time

cache = Path(sys.argv[1])
home = Path(__file__).resolve().parents[2]
store = home / "content/objects"
if __name__ == "__main__":
    source = json.loads((cache / "staged/encyclopedia.json").read_text())
books = []
seen = set()
rejected = Counter()
totals = Counter()
risks = set("""
forces martyrs resistance militia rebellion invasion aggression militants siege veterans robbers riots rebel rebels civilwars wartime invaders massacre guerrillas warriors rifleman warrior assault gunmen defenders rockets fight hostage slave execution revolution clan injuries weapons cavalry battlefields defences conflict combatants killings killed battles destroyer armament settlers arsenals rifles detachment invasion reinforcement revolutions retaliated patrolling patrolled hostages raid wars fleet artillery rebels gunnery bomber helicopter helicopters pilots fort patriot insurgency cannons launchers guns terrorist ammunition munition troops tank tanks regiment fortifications defensive aggressive warriors fighters targetting expeditionary airforce massacre combatant armed occupied casualty threats threat raids naval missile firepower maritime patrol cruiser escort enemies combat terrorism recon prisoners cannon fighters raiders rockets burglary attack drones bullets extremist nationalist revolutionaries patrols warring fighting loyalists ships shipwreck shipbuilding infantry antiwar battleships injuries ammunition garrison rifle torpedoes razed attackers surrendered assault defeated battalions radar genocide violence warship cannons battalion aircraft commander army canon brigade barracks submarines casualties battles mounted
dementia body stress disorder syndrome symptoms damaged biological biopsy wounds eaten dormant depression nursing patients skin symptoms acids ill glucose neurotransmitter sick flu enzymes hiv co2 tissue cells sperm gene autism antibiotic vitamins bacteria bacterial illness emergency cognition deaths brain psychological psychiatry obesity metabolic genital skeletal surgery cancer acid health heart alcohol drinking births pregnant disorders injection injuries drug virus exercise pain blind disability distress shelters disorders clinics cancerous bacteria breathe depression infection contraception survival therapy mortality neurology blood liver immune bones diagnosis syndrome bacteria breathing hospitals drugs disease retina hearing impaired cure prescribed vaccination genetic diet genetic coronavirus diabetes heating mental spinal physiological reaction cure organs plasma tobacco breast interventions autism fertility urinary dna radiation neuroscience respiratory symptoms dosage diseases chemicals radiotherapy sick contaminants wellbeing medications lifespan nicotine cancers healthcare therapies conditions disorders pregnancy absorption harmful hazardous catalyst tablets addict medications fever therapies muscles toxic symptoms veins diseases radiation alcohol hazards infections body smoking clinical diabetes nutrients patients rescue stress depression birth baby smoke muscle malnutrition pharmaceutical ageing pregnancy disorders disabilities biological anxiety smoke anaesthesia
advisable assets rent purchases paid investments investor investors equity shares lenders loans capital tax income borrowing wealth debt currency dividends debts banking revenue insurance financial liabilities interest stocks cash dividend interest cashflow accounting loans investments interest unemployment monetary capitalisation enterprise investing profit annuity bankruptcy mortgages funds taxes dividends deferred securities invested earnings economy currency salary bonds shareholder marketing lending deposit premium dollars payment payments debt
propaganda displaced threat forced captured missionary expelled discriminatory parliament election politicians nobility islam sect monarchy ruler rights republic revolution indigenous government political protests protest democracy racism prison slavery gender inequality nationality crime migrants arrested ethnicity imprisoned diversity immigration nationalist ethnic protests anarchist constitutions ministry slavery parliament court rebellion victims compensation conservative liberal police persecution faith denomination temple convent monastery synagogue churches churches christ theology activists assaults priest king political campaigns monarch vote violence jews governors royal colony colonialism conquest prosecutions barbarian treated
alcohol criminal insult offensive sex marriage deaths threats bullied abuse teenage dating fatal hazardous rape slurs violent racist nudity teen deaths tragedy addiction punishment death profanity violence apartheid childhood kings execution abuse goddess gods police naked discrimination trafficking rebellion malnutrition execution
username passwords password applications vulnerability malware encrypted encryption authentication password legitimate exploits exploit token credentials login cyber intrusion attack hacking malicious exploit attacks attackers encryption vulnerability spyware viruses ransom vulnerabilities rootkit shellcode ftp telnet hacking networked attack penetration computerised server executable socket debugger privacy login login authentication protocol servers firewall hacker remote html javascript worms client antivirus injection abuse users sensitive
""".split())
words = re.compile("[a-z]+")
riskstem = re.compile(
    r"chromosom|pharmac|molecul|hormon|cogniti|immun|surgic|medicin|vaccin|metabol|neurol|neuron|reproduc|mortali|pharmac|dementia|melanoma|vascular|psychia|nutritio|chemother|ophthalm|biolog|endocrin|psychoth|malign|hypertens|depressi|hypothal|diabet|orthop|gastro|psychoanaly|malaria|heart rate|cerebro|pregnan|seizure|acidity|carcino|metasta|influenza|skelet|bacter|fighter|submarin|intercept|armour|militar|paratroop|gunboat|weapon|armament|revolver|artillery|battle|armored|torpedo|destroyer|gunfire|firearm|battalio|ammo|enlist|grenade|gunship|ammunition|hostage|cruiser|tank destroyer|regiment|patrol|assault|paramilit|incarcer|captured|extremist|conquest|fascist|communis|coloniali|religi|sectari|disciples|enslaved|racis|politic|invasi|imperial|christia|genocid|holocaust|suicid|supremac|sexis|induism|murder|ballistic|crash|accident|calor|assass|invad|fundamen.talism|bombing|arrest|prison|conquer|terrorism|concussion|complications|imprison|criminal|starvat|rebelli|trauma|persecut|homicid|psychoactive|epilep|alzheim|injur|sanitation|treatmen|eat disorders|bankrupt|gambl|taxation|trademark|prostitut|firefight|harass|sexua|suicid|piracy|earliest known human|financial|currency|insuranc|pension|slaugh|erotic|obscen|credit card|actress|sodom|suicide|sexism|assass|unsafe|heart disease|civil rights|workaround|ransomware|intrusion|firewall|authenticate|password"
)
issues = re.compile(
    r"\b(?:they|their) (?:sought|attempted|decided|refused|went|made|announced|agreed|accepted|promised|began|signed|established|arrived|had|set up)|\b(?:firstly|previously mentioned|current version|external references|up to date|present day|modern day|as of|highly recommended|it should be|it is important|it is essential|on balance|in my opinion|at the time|in response|cannot be verified|clearly|inconsistent|unfortunately|at that point|should never|it may be necessary|is advised|is suggested|may need|should always|in conclusion|more recently|nonetheless|is required to|one can|as noted|the authors|in the previous|they were|in those days)\b| (?:sloping|of|on|as|than|with|by|then|also|which|to|and|or|an|the|a|where|only|if|from|through|has|been|other than|rather|such|in order|had|being|can|until|between|for|their|into|around|so that|followed by|nearby the)\.$"
)
clean = re.compile("[^a-z]")


def exclusion(title, text):
    full = (title + " " + text).lower()
    if not risks.isdisjoint(words.findall(full)) or riskstem.search(full):
        return "topic"
    if issues.search(text.lower()):
        return "context"
    if (
        text.count(",") > 5
        or " , " in text
        or re.search(
            r"\b(?:had had|and and|is is|in in|is was|as as|from from|that the the|of of|the the|was was|a a|to to|it it|of some of|are are|for for|in the in|with with|by by|as a the)\b",
            text.lower(),
        )
    ):
        return "copy"
    digest = hashlib.sha256(clean.sub("", text.lower()).encode()).digest()[:8]
    if digest in seen:
        return "near"
    seen.add(digest)


def main():
    for num, (sha, topic, count, counts) in enumerate(source["books"]):
        data = (store / sha[:2] / (sha + ".bin")).read_bytes()
        assert hashlib.sha256(data).hexdigest() == sha
        rows = json.loads(gzip.decompress(data))
        kept = []
        hist = Counter()
        for row in rows:
            article, title, text, targets = row
            reason = exclusion(title, text)
            if reason:
                rejected[reason] += len(targets)
                continue
            kept.append(row)
            hist.update(t[0] for t in targets)
        if not kept:
            continue
        payload = gzip.compress(json.dumps(kept, separators=(",", ":")).encode(), compresslevel=6, mtime=0)
        digest = hashlib.sha256(payload).hexdigest()
        path = store / digest[:2] / (digest + ".bin")
        path.parent.mkdir(exist_ok=True)
        if not path.exists():
            path.write_bytes(payload)
        books.append([digest, topic, len(kept), hist])
        totals.update(hist)
        if num % 150 == 0:
            print(num, rejected, totals, flush=True)
    source["books"] = books
    target = home / "content/batches/encyclopedia.json"
    target.with_suffix(".tmp").write_text(json.dumps(source, indent=1) + "\n")
    target.with_suffix(".tmp").replace(target)
    print("DONE", rejected, totals, sum(totals.values()), flush=True)


if __name__ == "__main__":
    main()
