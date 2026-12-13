from pathlib import Path
import re

unsuitable = re.compile(
    r"\b(?:\w*(?:ache|knife|knives|handgun|violence|warfare|stolen|bomb|crime|cide|trigger|weapon|theft|killer|jail|prison|pills|disease|crawl|soldier|attack|virus|throat|injury|drunk|police|liquor|drugs|drug|beer|cigarettes?|kissing|bikini|alcohol|arsenic|gossip|alcoholic|kisses|explosive|casino|addict|bully|wound|shame|killer|wives|steal|stole|hostage|drank|wine|racism|gender|inhaler|battle|dollar|birth|foreigner|corpse|armed|scam|wedding|hurt|wrinkles|deaths|punishment|ghost|army|illness|tragedy|pistol|blood|insect|threat|pregnancy|malaria|disease|murder|lawyer|gambling|broke|stalk|punch|drinking|abuse|asthma|bullying|lawsuit|bullets?|criminal|sharks?|insult|overdose|conviction|liar|kidnap|depression|betray|anxiety|bribe|pain|accuse|beaten|fired|gamble|medicines?|fighting|hanged|pregnant|surgeon|frightened|ghosts|danger|ambulance|earthquake|faith|weight|vaccine|doctors?|symptoms?|homeless|unemployed|regiment|wounded|medication|emergency|vitamin|needle|welfare|refunds?|taxes|bankruptcy)\w*|can opener|make fun of|sleep with|slept with|slept together|sleep together|slept her way|in bed|bed together|bed with|night with|sleeping with|spend the night|went to bed with|nasty|bathing|bathe|bedroom|nude|breath|struck|reek|sneak|drank|poker|brandy|vodka|whisky|caffeine|take the life|flesh|pregnan\w*|racist|sex\w*|romance|romantic|funeral|stolen|forgive|bully|aveng\w*|affair|sweetheart|seduc\w*|nationality|gonna|gotta|wanna|ain't|oughta|bonk|bump off|cock\w*|hang myself|your mouth|strangle|stab|weigh\w*|creepy|shut up|hands off|sneak|rumor\w*|gang|scandal|lesbian|gay|panties|wanna|stubborn|utter fool|dislocated|personal problems|asleep at the wheel|rehab|on the rocks|have a crush|breathless|divorce|oral|drastic|slave|troops?|pregnan\w*|skeleton|drunkard|disaster|kiss|survived?|evil|sacrifice|suicid\w*|argue|fatal|dangerous|shameful|drug\w*|broke up|alcohol|wicked|shameless|pub|politic\w*|pray\w*|gun\w*|gambl\w*|cruel|culture shock|rude|grief|threaten\w*|snakes?|robbery|hate|warrant|calories|son of a|trap|indecent|god\w*|steer|cheat|cigars?|scold|tobacco|frustrat\w*|anorex\w*|stalking|bullying|underage|prejudice|naught\w*|awful|explosions?|robbed|accidents?|hospital|medical|scared|drowned|sick|cheat\w*|cancer|engaged|jew\w*|horrible|crying|scary|knife|hunting|unfair|shit|lousy|robber\w*|substance|committed|broke into|corpse|biggest idiot|marry|killer|pain\w*|drinking|rubber|murder\w*|gangster|to right|to left|not so smart|poop\w*|chicken\w* out|good a sport|alarm clock went of)\b",
    re.I,
)
blocked = set()
# An exclusion applies to all uses of a sentence.
for line in Path(__file__).with_name("review.txt").read_text().splitlines():
    if line and not line.startswith("#"):
        blocked.add(int(line.split()[0]))


def reject(row):
    ref, author, text, mode, a, n, clue = row
    if ref in blocked:
        return "review"
    if unsuitable.search(text):
        return "context hold"
    raw = text[a : a + n].lower()
    if mode == "sense":
        if (
            raw in ("apart from", "nearby", "thank you", "no longer", "the question", "a question")
            or "on the way out" in text.lower()
        ):
            return "ambiguous expression"
        if re.search(
            r"\b(?:email address|meeting (?:room|point|hall|place)|bus (?:stop|driver|ticket|ride|station|route|fare)|kitchen \w+|report card|question mark|library (?:card|book|books)|weather forecast|weather report|message board|train station|picture frame)\b",
            text,
            re.I,
        ):
            return "compound"
        if (
            raw
            in (
                "i wish",
                "i hope",
                "i think",
                "i wonder",
                "i doubt",
                "i forgot",
                "i remember",
                "i suppose",
            )
            and len(text.split()) <= 5
        ):
            return "short stance"
        if raw in ("i think", "i suppose") and re.match(
            r" (?:about|of|back|over|so)\b", text[a + n :], re.I
        ):
            return "stance"
        if raw in ("today", "tomorrow", "yesterday", "never") and len(text.split()) <= 5:
            return "short time"
        if (
            raw
            in (
                "look for",
                "looking for",
                "look after",
                "looking after",
                "try to",
                "tried to",
                "tries to",
            )
            and "forward" in text
        ):
            return "phrase ambiguity"
        if raw in ("probably", "possibly", "certainly", "definitely") and re.search(
            r"\b(?:never|not|no|can't|cannot|couldn't|won't|without|hardly)\b", text, re.I
        ):
            return "negative scope"
        if raw in (
            "i wish",
            "i hope",
            "i think",
            "i suppose",
            "i wonder",
            "i remember",
            "i agree",
            "i forgot",
        ) and text[a + n :].startswith(","):
            return "stance"
        if raw in (
            "have to",
            "has to",
            "had to",
            "need to",
            "needed to",
            "needs to",
            "want to",
            "wanted to",
            "wants to",
        ) and (
            not re.match(r" [a-z]+", text[a + n :])
            or re.search(
                r"\b(?:what|who|how many|how much|all|do you|don't|didn't|doesn't|no|barely|hardly|not|never)\b",
                text[:a],
                re.I,
            )
        ):
            return "modal scope"
    if mode in ("modal", "support") and (
        text.endswith("?")
        and len(text[:a].split()) < 4
        or re.search(
            r"(^|[ ,])(?:can|will|do|does|did|would|could|should|must|may|might) $", text[:a], re.I
        )
        and not re.search(
            r"\b(?:they|you|we|I|who|he|she|it|Tom|Mary|that|someone|people|anyone|everybody|nobody|everyone) \w+ $",
            text[:a],
            re.I,
        )
    ):
        return "inversion"
    if mode == "sense":
        if raw in {
            "possibly",
            "right away",
            "no one",
            "somebody",
            "seldom",
            "how much",
            "how many",
            "how often",
            "at least",
            "more than",
            "less than",
            "in case",
            "by ourselves",
            "apparently",
            "whose",
            "at the station",
            "this time",
            "earlier",
            "personally",
            "a letter",
            "the letter",
            "too many",
            "so far",
        }:
            # Polysemy, modifiers or uncertainty in the sense of the expression.
            if raw in {"how much", "how many", "how often"} and not (text.endswith("?") and not a):
                return "sense scope"
            if raw not in {
                "how much",
                "how many",
                "how often",
                "seldom",
                "somebody",
                "no one",
                "by ourselves",
                "at the station",
            }:
                return "sense scope"
        if re.search(
            r"\b(?:never mind|no one else|no one knows what|too often|more often|as often|often enough|not only|not always|not necessarily|rather than not|i think of|i think about|i think back|i hope so|i wish you|i agree to|i remember to|i remember how to|i wonder if you could|feel free to|sooner than|any change|need to know basis|someone or|what it takes|never too|will never do|i hope to|have to say|have to admit|have to do with|i forgot to|you want to be careful|need to be|want to bet|look forward to seeing what|take time|every day life|everyday life)\b",
            text,
            re.I,
        ):
            return "idiom"
    if mode == "progress" and raw in [
        "interesting",
        "boring",
        "amazing",
        "surprising",
        "exciting",
        "missing",
        "tiring",
        "disappointing",
        "annoying",
        "willing",
        "confusing",
        "charming",
        "amusing",
        "exhausting",
        "shocking",
        "frightening",
        "pleasing",
        "relaxing",
        "challenging",
        "misleading",
        "upsetting",
        "convincing",
        "encouraging",
        "fascinating",
        "embarrassing",
        "moving",
        "entertaining",
        "inspiring",
        "satisfying",
        "demanding",
        "frustrating",
        "surprising",
        "disgusting",
        "promising",
    ]:
        return "possible adjective"
    if mode in ("modal", "support") and (
        raw
        in (
            "to",
            "ought",
            "need",
            "dare",
            "must",
            "can",
            "may",
            "had",
            "will",
            "might",
            "would",
            "could",
            "should",
            "shall",
            "is",
            "was",
            "were",
            "am",
            "are",
            "has",
            "must",
            "let",
        )
        or raw.endswith(("oes", "es", "s"))
        and raw
        not in (
            "pass",
            "cross",
            "miss",
            "guess",
            "discuss",
            "kiss",
            "address",
            "express",
            "dress",
            "focus",
            "press",
        )
    ):
        return "base"
    if mode in ("object", "noun", "prep") and (
        raw.endswith(
            (
                " of",
                " lot",
                " kind",
                " sorts",
                " sort",
                " part",
                " number",
                " couple",
                " piece",
                " pair",
                " ones",
                " ones",
                " way",
                " rest",
                " mind",
                " likes",
                " times",
                " type",
                " means",
            )
        )
        or any(
            w in raw.split()
            for w in (
                "much",
                "many",
                "little",
                "thing",
                "things",
                "bit",
                "lot",
                "really",
                "same",
                "some",
                "there",
                "here",
                "what",
                "was",
                "is",
                "it",
                "all",
                "such",
                "if",
                "because",
                "when",
                "unless",
                "whether",
                "that",
                "than",
                "time",
                "one",
                "very",
                "do",
                "so",
                "why",
                "how",
                "where",
                "as",
                "while",
                "then",
                "done",
                "which",
                "think",
                "have",
                "any",
            )
        )
    ):
        return "fragment"
    if mode == "ending" and (
        len(raw) < 6 or raw.startswith(("some", "any", "every", "other", "what", "where"))
    ):
        return "low information"
    return ""
