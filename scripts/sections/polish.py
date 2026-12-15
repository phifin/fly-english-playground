"""Apply the editorial decisions following the first independent reader pass.

Process staged drafts only, before acceptance. Dropping a standalone item also
drops its citation. Never renumber unrelated sets or republish changed bytes.
"""

from collections import Counter
from pathlib import Path
import json
import re
import sys

# Keep one sense when the dictionary gloss would span several readings.
meanings = {
    "25d9fb": {"closely": ("to a high degree", "rất sát, ở mức cao")},
    "52f125": {"active": ("showing frequent involvement", "hoạt động thường xuyên")},
    "be5a70": {
        "distribution": (
            "supplying products to places where they can be sold",
            "sự phân phối sản phẩm",
        )
    },
    "e148b3": {"physical": ("related to the material world", "thuộc về vật lý")},
    "0dd988": {"critically": ("with careful judgement", "một cách có suy xét")},
    "37465f": {"distribution": ("the way something is spread over an area", "sự phân bố")},
    "0f8459": {"closely": ("with great care", "kỹ lưỡng")},
    "36e9ae": {"virtually": ("almost", "hầu như")},
    "2563a6": {"individuals": ("separate people", "từng cá nhân")},
    "ee185e": {"variety": ("a range of different kinds", "nhiều loại khác nhau")},
    "668639": {"sources": ("origins from which something is obtained", "các nguồn cung cấp")},
    "9fac32": {"active": ("involving deliberate participation", "chủ động")},
    "a66595": {"composition": ("the parts that make up something", "thành phần cấu tạo")},
    "3974ce": {"composition": ("the parts that make up something", "thành phần cấu tạo")},
    "682c30": {
        "addition": (
            "a supplement, used in a phrase meaning ‘as well as’",
            "sự bổ sung trong cụm mang nghĩa “ngoài … ra”",
        )
    },
    "f55baf": {
        "addition": (
            "a supplement, used in a phrase meaning ‘as well as’",
            "sự bổ sung trong cụm mang nghĩa “ngoài … ra”",
        )
    },
    "71f2ad": {"activities": ("things people do", "các hoạt động")},
    "86f01c": {
        "original": ("existing at the start", "ban đầu"),
        "closely": ("with little space between things", "sát nhau"),
    },
}
# Preserve only the source form in contexts that require a singular alternative,
# a degree adverb takes the adjective, or distinct refers to established classes.
allow_alternate = {
    "c185a4",
    "c9090f",
    "61b7a0",
    "97faf3",
    "1c6ba1",
    "8b5277",
    "5a9094",
    "4bf2da",
    "eb7389",
    "72e8eb",
    "82ce96",
    "c523f8",
    "b566f5",
    "058dff",
    "3aa08b",
    "01b611",
    "2340a3",
}
# Detached pronouns / lead-ins, potentially ambiguous modifiers, and errors in
# the source prose. Do not silently rewrite a cited sentence.
drop_sentence = re.compile(
    r"\b(?:Often times|called sales leads|of them will|use them for|order getter to|stable of unstable|in return,|Similarly,|have responded by|without ___ customers|by ___ leaders|You will still|in default until|informed decisions about which|in this respect|the above|a previous|the next page)\b",
    re.I,
)
drop_context = re.compile(
    r"^(?:We’ve .*talked about|Rogers’s .*way of looking|Counterpower[.] Finally|There is another .*we can take|How much it has decelerated|The total quantity of pollution will|To understand what we mean|You also may|An \[1\] of Mechanistic|The F test for the equality|Sociological research is a fairly)|\b(?:tfilm|samples sizes|as we saw|as discussed|on the previous|see figure)\b",
    re.I,
)
stats = Counter()


def polish(row):
    b = row["body"]
    track = b["track"]
    prefix = b["id"].split("-")[2][:6]
    standalone = b["guide"]["standalone"]
    if not standalone and drop_context.search(b["docs"][0]):
        stats["document"] += 1
        stats["items held"] += len(b["items"])
        return
    if track == "toeic":
        for i in range(len(b["items"]) - 1, -1, -1):
            if drop_sentence.search(b["items"][i]["prompt"]):
                b["items"].pop(i)
                b["sources"].pop(i)
                stats["items held"] += 1
        if len(b["items"]) < 4:
            stats["items held"] += len(b["items"])
            return
        row["source"] = b["sources"][0]["url"]
    for item in b["items"]:
        word = item["keys"][0]
        if track == "school" and word == "different" and prefix in allow_alternate:
            item["keys"].append("differing")
            item["why"][
                0
            ] += " “Differing” can also describe things that vary from one another."
            item["why"][1] += " “Differing” cũng diễn tả các sự vật khác nhau."
            stats["alternatives"] += 1
        if track == "ielts" and word in meanings.get(prefix, {}):
            en, vi = meanings[prefix][word]
            item["prompt"] = re.sub("meaning “.*” [(]", f"meaning “{en}” (", item["prompt"])
            item["why"][1] = re.sub(
                "có nghĩa là .*?[.] Giữ", f"có nghĩa là {vi}. Giữ", item["why"][1]
            )
            stats["senses"] += 1
    stats[track] += len(b["items"])
    return row


if __name__ == "__main__":
    stage = Path(sys.argv[1])
    dest = stage / "reviewed"
    dest.mkdir(exist_ok=True)
    for mode in ("school", "toefl", "toeic", "ielts"):
        name = mode + ".ndjson"
        with (dest / name).open("w") as out:
            for line in (stage / name).read_text().splitlines():
                row = polish(json.loads(line))
                if row:
                    out.write(json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(stats)
