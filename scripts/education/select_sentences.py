"""Prepare a local candidate stream from Tatoeba detailed English TSV.
Run from the repository root with the 2026-12-13 downloaded bz2 as the first
argument. It never writes to the public tree. A candidate is not an accepted item.
"""

import bz2, hashlib, json, re, sys
from pathlib import Path

ban = r"""kill|guns?|shot|shoot|lethal|war|dead|died|dying|die|drunk|drinking|beer|alcohol|liquor|bar|whisk[ey]+|wine|booze|toilets?|fat|ugly|paed|steal|stole|terrori|suicid|opioid|ass|bloody|hooker|nazi|slave|kiss|pregnan|wife|divorc|affair|tortur|terror|race|rape|religio|christ|god|homosex|gay|viol|racis|weapon|explos|ammo|kniv|knife|attack|rob|crush|hit|brick|racist|jail|prison|police|sex|sexy|cop|hate|fool|jerk|demons?|stupid|damn|shame|filthy|crime|crimi|arrest|pervert|abuse|assault|depress|abduct|priest|death|hurt|injur|blood|smok|tobacco|cigar|cancer|disease|cure|pill|drug|hospital|surgery|dumb|insane|crazy|shut|threat|idiot|moron|bastard|victim|burie|bur[yial]|funeral|kidnap|bullet|rifle|sword|slap|stab|punch|scream|terror|evil|enemy|revenge|murd|shooting|dogma|prayer|faith|church|bomb|sexism|overweight|fired|prank|punish|asshole|terrorist|poison|thief|explod|cheat|ruin|breast|swear|breathless|killing|baby|throat|choke|pierc|prisoner|fell|stalk|cheat|suck|beat|teas|drown|burn|cursed|fear|accident|fault|medicine|government|president|democrat|republican|hell|miserable|divine|mad|wife|widow|girlfriend|boyfriend|boyfriends|husband|mistress|kissing|unconscious|criminal|pregnant|blood|blind|fat|skinny|danger|sick|catholic|muslim|islam|christian|disaster|revolt|loser|fart|butt|piss|racism|drank|cocaine|bath|shower|naked|stink|hate|silly|temper|violent|cops|pistol|attack|strip|fatty|riot|drugs|sin|allah|psycho|lousy|prayer|politi|women|girl|boy|brat|satan|witch|cheat|horny|guilty|punish|obese|advice|doctor|health|pregnancy|delinqu|smuggl|prostitut|assass|pregnan|strangl|drugg|corps|revolt|navy|army|military|abort|vodka|fight|broke|deserv|catholic|mormon|kidnapp|chinese|jew|revenge|buddh|mad|spank|attackers?|soldier|betray|prison|shotgun|soldiers|poor|abortion|communist|protest|homo|hentai|slur|iraq|drunken|dying|dangerous|holocaust|cough|indian|church|stink|silly|dump|threat|bodies|angry|insult|swore|black|white|rich|bikini|bitter|drive|rape|guns|buying|stocks?|cash|bet|dividend|investment|loan|dollar|percent|allerg|itch|pain|nurse|gender|men|woman|man|loser|trump|stupid|election|patient|knife|idiots?|ugly|drinking|pot|drives?|drove|alien|corrupt|wound|prank|spit|treat|bleed|abortion|crazy|invade|weapons|nuclear|insults?|fought|pacific war|slave|violence|bomb|slang|married|marry|date|horrible|spied|painful|darn|lips|girlfriend|pity|murder|punishment|torture|illeg|meanest|bribe|evil|democracy|fight|racial|priest|slave|prejudice|steroids|tragedy|fired|terror|suffer|pathetic|despise|dislik|permission|religious|homeless|liar|lies|li[e]d?|liars|trash|curses?|fuck|shit|crap|nasty|sexual|facist|speeding|assholes|unemploy|jerks?|fascist|bitch|deaf|gods|satan|belly|insane|drinking|sex|assassin|unfair|threaten|annoying|robber|offensive|freak|anxious|hurt|weird|atheist|slaughter|fire|bar|convict|hell|romantic|handsome|obnoxious|hostile|disturb|rub|lgbt|vaccine|vitamin|car crash|burgl|ache|country|cocaine|prayer|fight|tats|tatoeba|berber|magnet|gay|stripp|illegal|right-wing|left-wing|emergency|addict|overdose|panic|debt|dating|honey|divorce|drinking|dressed|girls|boys|betrayal|unhappy|execution|executed|kissed|pigs?|depressed|diet|crime|boss|exercise|ill|insult|cats? and dogs|swallowed|disgusting|problems? with you|ridiculous|cheater|bleeding|regrett|offend|coward|marriage|obsess|accused|avoid|bored|fat|mad|prison|jerk|fired|lazy|shorter|boring|uglier|useless|mentally|depressed|jealous|disabled|hit|rude|judge|strang|snap|haunt|kick|destroy|abandon|harm|criminal|sin|thrown|throw|lawsuit|naked|gorgeous|hotter|drinking|bankrupt|violent|alcoholic|pregnant|terror|insult|policeman|guys?|seduce|prettier|dancing with|stalking|devil|falling|disease|fall in love|foul|intimate|bullet|teeth|flirt|court|bank|spy|stupid|laws?|gang|treatments?|heart|boss|accused|cheating|you are a|you're a"""
block = re.compile(
    r"\b(?:"
    + ban
    + r")(?:s|ly|ing|ed|er|al|en|ity|ies|ers|ous|es)?\b|fuck|shit|porn|cock|asshole|vagin|intercourse|suic|drug|terror|assass|penis|homoph|sex|violen|abus|racis|tortur|genoc|obes|abduct|nigg|retard|bitch|kill|depress|bomb|stab|nude|pregnan|weapon|bully|fagg|piss|bastard|cigar|rapist|crap|pistol|murder|idiot|fool|whore|dick|naked|\byou('re| are| look| seem) (?:so |very |such )?",
    re.I,
)
valid = re.compile(r"[A-Z][A-Za-z' ,]+[.?!]$")
name = re.compile(
    r"\b(?:Tom|Mary|John|Alice|Boston|Paris|New York|Tokyo|Japan|English|French|Canada|Australia|London|Spanish)\b"
)
omit = re.compile(
    r"(?:\b(?:angry|idiotic|broken|guilt|politics|sad|tired of|assault|cry|crying|hates?|crazy|beat|fight|prostitute|rude|sue|mad|suspicious|nasty|insurance|money|jokes?|terror|toe|blood|foot|legs?|lick|marrying|ghost|drank|drugs?|abused?|noses?|alcohol|devils?|handsome|diet|sore|baths?|petting|clothes off|president|nude|sex|blame|dangerous|punch|harm|money|unconscious|child|accidents?|illness|hit|crimes?|stupid|childhood|blonde|religion|shame|kiss|gender|poorer|guy|prison|rape|stealing|hurt|skin|evil|flirting|bother|age|voices|mama|cows?|sheep|tried to|shorter|spend|married|afraid|prays?|loved|pregnant|bet|treatment|cheat|dating|break up|knocked|smell|shout|age|rid of|to sleep with|frightened|ruined|boss|lie|devil|feelings|bank|catch a cold|alcohol|fault|richest|waste|decent|opposite|used to be|fight|my ex|scared|eat you|well off|threw|scar|stole|badly|hate|pathetic|got rid|enemy|scared|owe|embarrassed|pain|sadly|sick|scold|illegals?|driving|health|illness|terror|wife|african|american|japanese|frenchman|arab|falling|mental|horribly|russia|became|romantic|skin|punish|you should|bully|apologize|wrong with|shut|looks like|you look|you'll never|beggar|cash|fired|border|crashed|ass|children|credit card|can afford|brother|marriage|licking|nobody likes|stinks?|awful|worse|worst|trouble|stayed with|court|blanket|hole|blame|sick|ugly|guilty|money|sleeping|powerful|coward|underwear|spy|mug|japan|japanese|boys|young|acts like|foreigners?|pirates?|hostage|cursed|skinny|fast asleep|bad|nuts|crazy|insulted|overweight|thin|age|short|blood|fear|crazy|mind your|polite|famous|wrong|beautiful|gorgeous|medicine|cry|terrible|cigars?|secret|charms?|marry|proud|stressed|hospital|bed|eyes|feet|fat|heavier|back pain|dear|dating|nonsense|annoy|knock|vote|eat less|quit|girls?)\b|scream|sick|naked|religio|die[d ]|drunk|complain|election|anger|suffe|weap|viol|scold|kick|threat|stink|punch|dumb|hook|beat |politi|lov(e|ing) (her|him|Tom|Mary|me|you)|accus|alcohol|suic|terror|jealous|scandal|robbe|injur|steal|embarras|coward|apolog|bankrupt|algeria|columbus|cheat|fright|conspir|abduct|corrupt|propos|congress|criticiz|hostil|unpleas|disappoint|harass|torture|suspect|enemy|stalk|relig|arrest|insult|offend|heart|stab|death|hostage|drug|gun|divorc|kiss|murder|prison|hunger|nude|ate too|crime|naughty|thiev|punish|turkish|spaniard|afghan|savage|grief|homeless|stolen|worry|asleep|wearing a|punish|poison|silent|strange|lying|bloody|arrogant|nervous|immigra|dislike|handsome)",
    re.I,
)
# Hide recycled frames even across multiple books and submitted variants.
pronouns = re.compile(
    r"\b(?:he|she|it|i|we|you|name|they|me|him|her|us|my|your|their|our|his|its|them|that|this|these|those|a|an|the|is|am|are|was|were)\b"
)


def frame(s):
    return " ".join(
        pronouns.sub(" ", name.sub("Name", s).lower().replace("'s", "").replace(",", "")[:-1]).split()
    )


def digest(x):
    return hashlib.blake2b(x.encode(), digest_size=12).digest()


def acceptable(s):
    if (
        not valid.fullmatch(s)
        or not 5 <= len(s.split()) <= 23
        or "  " in s
        or s.count(",") > 1
        or block.search(s)
    ):
        return False
    if re.search(
        r"\b(?:drinks?|alcohol|elbow|calories|drunken|stole|kidnap|weight|drinking|lover|exams? and|hate|fascist|failure|liar|cruel|liars?|sniff|lousy|weird|harsh|drowning|believe in|hypocrite|orphan|prostitute|shoots?|villains?|hug|dead|violence|criminal|girls?|woman|love|silly|hated|sins?|grief|evil|immoral|kid|only country|christ|suicide|terrorism|shot|screw|stupid|sly|nonsense|sake|loans?|toes?|witches|enemy|bathroom|tears|so ugly|tall|ugly|girlfriend|jealous|owe|donate|parents|silly|lies|lose|lost|blow|lazy|scary|desperate|insane|liquor|death|crazy|naughty|abuse|silly|die|murder|engaged|danger|heart|blood|heaven|enemy|racism|rul(ing|er)|sexy|underwear|punished|fight|married|drinking|threat|wedding|beauty|bites?|hit|hypocrisy|spoil|disgrace|damned|funeral|gay|hide|recovered|diet|insanity|lovely|bite|bathing|servant|bald|nude|torture|bathing|crash|freedom|blood|medical|toe|ill|depress|marry|heavier|visa|creep|drunk|sex|pregnant|depressed|stole|knives|robbery|hunts?|hunted|shoot|boss|lie|pretty|crazy|lying|idiotic|balls?|masks?|fool|angels?|screaming|die|kiss|deadly)\b",
        s,
        re.I,
    ):
        return False
    if re.search(
        r"\b(?:hypocrit\w*|insult\w*|anorexi\w*|ass\w{0,2}|overwork\w*|cunn\w+|orphan\w*|toxic|resent\w*|suffer\w*|oppres\w*|bully\w*|harass\w*|slur\w*|pregnan\w*|shot\w*|drunken\w*|thief|genocid\w*|slaughter\w*|hurt\w*|offend\w*|riot\w*|blackmail\w*|assassin\w*|mutilat\w*|strang\w*|robbed|weapon\w*|liquor|terror\w*|abandon\w*|collapse\w*|robber\w*|missing person|vulgar|ill\w*|fascist\w*|raci\w*|stab\w*|miser\w*|jails?|threaten\w*|huge|illness|shot|defend|blood\w*|antibioti\w*|prescri\w*|crow|diagnos\w*|drowned|execution\w*|bribe\w*|unkind|won't live|died|afterlife|pray\w*|slav\w*|starv\w*|rapist|diseas\w*|fed up|waste\w*|sex\w*|gays?|protest\w*|vote\w*|prince|nazi\w*|religi\w*|cops?|cocaine|marijuana|pusher|declar\w*|baths?|ill\w*|drinks?|intimat\w*|malici\w*|grave\w*|hell\w*|idiot\w*|insane\w*|suspic\w*|damn\w*|unhappy|trag\w*|bankrupt\w*|taller|old enough|older|richer|leg\w{0,1}|lov\w+|injur\w*|insult\w*|insens\w*|disabil\w*|burn\w*|tiger|tease\w*|stalk\w*|death\w*|father|firing|paying for|selfish\w*|crazy|smoking|driv\w+|drown\w*|trash|alcohol\w*|traged\w*|scare\w*|dumb|jews?|suffer\w*|wors\w+|terrib\w*|pervert\w*|hospitals?|financial|fight\w*|cancer\w*|fever|convict\w*|mislead\w*|mental\w*|overdose\w*|illeg\w*|diabet\w*|tribe|pain\w*|plague|hung|viol\w*|criminal\w*|fraud\w*|rape\w*|stinks?|arrow\w*|hell|priest\w*|explos\w*|warfare|tortur\w*|prison\w*|skin\w*|ages?|suspici\w*|wealth\w*|hell|heavens?|obese|evil|president|blood|responsible for|steal\w*|weight|pleasur\w*|divorc\w*|enemy|buddh\w*|militar\w*|jails?|nasty|patients?|profane|prostitut\w*|obscene|homeless|horror|male|female|hugged|race|crippl\w*|jesus|marri\w+|proposed|weddings?|scold\w*|embarras\w*|sick\w*|nursing|nurs\w*|poison\w*|larger|die|diet|birth|tears?|bomb\w*|cheat\w*|nightmare\w*|prett\w*|coward\w*|shells?|fire\w*|flirt\w*|disappoint\w*|bodies|nude|pregnan\w*)\b",
        s,
        re.I,
    ):
        return False
    if omit.search(s) or s.count("Tom") + s.count("Mary") > 1:
        return False

    if re.search(
        r"\b(?:maggots?|fetuses|worms?|birth|sweat|blood|satan|masks?|bald|vomit|your fault|bedroom|political|males?|female|women|eat less|lazy|chased|suspicious|COVID|coronavirus|miserable|emergency|pain|risky|snake|naughty|physical|threat|crash|germs?|bugs?|gasoline|itch|anger|embarrassed|pregnancy|thumb|bullet|obesity|smartest|richest|shame|unemployment|unemployed|stealing|debts?|treatment|badly|fighting|handgun|lonely|dead|tricked|secret|fight|taxes|vitamins?|mosquito|sexual|lies|troubled|divorce|discrimination|religion|burglary|scream|tragedy|explosives?|lipstick|fainted|physical|punch|fights?|medicine|surgery|stalker|fate|thieves|weird|crime|sharks?|driving|brothers?|boy|clothes|medicine|suspension|religious|gay|crazier|medication|therapy|smoking|children|diaper|males?|unconscious|sad|desperate|temper|froze|misery|fever|stressed|drunk|horrible|bodies|brave|hurt|lethal|racism|treatment|virus|secrets?|jails?|blamed|nasty|testament|foreigner|homeless|resident|knives|attacks?|older|nuclear|severe|dates?|nationality|lies|destruction|insult|consequences|bears?|armed|deaths?|dating|throwing|nonsense|landlord|appearance|illegally|undressed|conflict|meat|smell|teeth|evil|arguments?|shouting|scary|insects?|catch a cold|accusations?|gambling|money|religious|banned|violence|forced|unpleasant|cramps|blood|legal|lying|assault|slapped|rotten|buried|problems? with you)\b| you are (?:too|so)|wearing|medical|kidnapp|depress|harass|violent|gun|terroriz|death|injur|causes? of|sexual|bribe|murder|vulg|curs|sex|Frenchman|idiot|french fries|french toast|vomit|dying|threat|drugs?|drunk|aggress|insect|criminal|injur|suspiciou|poison|impris|scream|shout|obscen|step on|religio|overdos|illness|lawsuit|manslaughter|unlawful|pregnan|unemploy|arrest|brutal|goddam|dead|stinki|put your hands|be quiet|shut up|accuse|shoot|hates?|devil|indecent|revenge|embarras|racis|refugee",
        s,
        re.I,
    ):
        return False
    return True


def select(file):
    seen = set()
    for b in Path("data/published/fields").glob("book-*.json"):
        for u in json.loads(b.read_text()):
            for _, _, line, _ in u.get("lines", []):
                seen.add(digest(frame(line)))
    authors = (
        "CK",
        "CM",
        "Hybrid",
        "AlanF_US",
        "sundown",
        "CH",
        "CF",
        "CT",
        "Eccles17",
        "DJ_Saidez",
        "Nuel",
        "TRANG",
        "Swift",
        "Spamster",
        "CC",
        "CKT",
    )
    for line in bz2.open(file, "rt"):
        i, language, s, a, *_ = line.split("\t")
        if language != "eng" or a not in authors or not acceptable(s):
            continue
        if ("--extra" in sys.argv) == (6 <= len(s.split()) <= 18):
            continue
        key = frame(s)
        if len(key) < 12 or len(key.split()) < 3 or digest(key) in seen:
            continue
        seen.add(digest(key))
        print(i, a, s, sep="\t")


if __name__ == "__main__":
    select(sys.argv[1])
