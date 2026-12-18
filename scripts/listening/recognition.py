"""Optional offline screening. Recognition disagreement is a review cue, never a scoring key."""
from difflib import SequenceMatcher
import json
from pathlib import Path
import re
import os
import subprocess
import sys

from vosk import KaldiRecognizer, Model, SetLogLevel

SetLogLevel(-1)
root = Path(__file__).resolve().parents[2]
model = Model(sys.argv[1])
for batch in sorted(sys.argv[2:]):
    for line in Path(batch).read_text().splitlines():
        record = json.loads(line)
        body = record["body"]
        path = Path(os.environ.get("ATLAS_REVIEW_MEDIA",root / "content/media")) / body["audio"]
        pcm = subprocess.check_output(["ffmpeg", "-nostdin", "-loglevel", "error", "-threads", "1",
                                       "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
        decoder = KaldiRecognizer(model, 16000)
        decoder.AcceptWaveform(pcm)
        candidate = json.loads(decoder.FinalResult())["text"]
        words = re.findall("[a-z]+", body["script"].lower())
        recognised = re.findall("[a-z]+", candidate.lower())
        diff = SequenceMatcher(None, words, recognised, autojunk=False)
        misses = [[" ".join(words[i:j]), " ".join(recognised[a:b])] for op, i, j, a, b in diff.get_opcodes() if op != "equal"]
        print(json.dumps({"id": record["id"], "similarity": round(diff.ratio(), 3),
                          "voices": body["credit"][0], "differences": misses,
                          "asr": candidate}, ensure_ascii=False), flush=True)
