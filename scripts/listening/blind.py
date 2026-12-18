"""Produce a key-hidden transcript or audio packet, or compare saved responses."""
import argparse
import hashlib
import json
from pathlib import Path

from render import MEDIA, filename


def sha(value):
    return hashlib.sha256(value.encode()).hexdigest()


def packet_digest(packet):
    return sha(json.dumps(packet, ensure_ascii=False))


def exercise(row, seed, audio=False, media=MEDIA):
    body = row["body"]
    public = {k: row[k] for k in ("id", "version", "level")}
    if audio:
        public["audio"] = filename(row)
        public["sha256"] = hashlib.sha256((media / public["audio"]).read_bytes()).hexdigest()
    else:
        public["script"] = body["script"]
    public["questions"] = []
    keys = ""
    for task in body["tasks"]:
        q, key, distractor = task[:3]
        choices = [key, distractor]
        if len(task) == 6:
            choices.append(task[5][0])
        choices.sort(key=lambda s: sha(seed + q + s))
        keys += "ABC"[choices.index(key)]
        public["questions"].append([q, *choices])
    public["digest"] = packet_digest(public)
    return public, keys


def exercises(args):
    for source in sorted(args.sources):
        rows = [json.loads(line) for line in source.read_text().splitlines()]
        for row in sorted(rows, key=lambda row: sha(args.seed + row['id']))[:args.count]:
            yield exercise(row, args.seed, args.audio, args.media)


def compare(entries, responses):
    submissions = json.loads(responses.read_text())
    total = correct = abstain = 0
    for public, keys in entries:
        entry = submissions.pop(public['id'])
        answers = entry['answers']
        if entry["digest"] != public["digest"] or len(answers) != len(keys):
            raise ValueError(public["id"] + " changed")
        for i, (answer, key) in enumerate(zip(answers, keys)):
            total += 1
            correct += answer == key
            abstain += answer == "?"
            if answer != key:
                print(public["id"], i + 1, answer, key)
    if submissions or not total:
        raise ValueError("Unexpected or missing reviews")
    print(total, "questions,", correct, "agreements,", abstain, "abstentions")
    return correct == total


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", nargs="+", type=Path)
    parser.add_argument("--responses", type=Path)
    parser.add_argument("--count", type=int, default=3, help="lessons per input")
    parser.add_argument("--seed", default="atlas-listen-1")
    parser.add_argument("--audio", action="store_true", help="use MP3 names and SHA-256 instead of transcripts")
    parser.add_argument("--media", type=Path, default=MEDIA)
    args = parser.parse_args()
    if args.count < 1:
        parser.error("Specify at least one lesson")
    if args.responses:
        raise SystemExit(0 if compare(exercises(args), args.responses) else 1)
    for row, _ in exercises(args):
        print(json.dumps(row, ensure_ascii=False))
