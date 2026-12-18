"""Render Atlas speech privately from the exact transcript in an authoring file.

MP3s and record duration are release inputs. The authoring environment and
models are never needed in the web app or by the ordinary build.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
WORK = Path(os.environ.get("ATLAS_SPEECH_HOME", Path.home() / "atlas-work/audio"))
PIN = "787e2bde51f316fdd6727dbe37b765f37c766413"
MODELS = {
    "en_US-ljspeech-medium": (
        "6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22",
        "141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860",
    ),
    "en_GB-vctk-medium": (
        "fc3d92d266b1a6c03af2a38215e0eee430ca7fb360f641d7c3dcb17c7670c0f3",
        "8cc5a7678bf893c35cb6fde5d0812fb7e2b63e1eef54db250afd525277471f2d",
    ),
}
LJ = "LJ Speech, Keith Ito and Linda Johnson, LibriVox, public domain, https://keithito.com/LJ-Speech-Dataset/"
GB = ("CSTR VCTK 0.92, Yamagishi, Veaux & MacDonald, University of Edinburgh, "
      "https://doi.org/10.7488/ds/2645 + Hi-Fi TTS, Bakhturina et al., NVIDIA, "
      "LibriVox reader 92, https://openslr.org/109/ (datasets CC BY 4.0, "
      "https://creativecommons.org/licenses/by/4.0/)")
RATE = 22050
MEDIA = ROOT / "content/media"
os.environ["OPENBLAS_NUM_THREADS"] = "1"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def fetch():
    WORK.mkdir(parents=True, exist_ok=True)
    for model, hashes in MODELS.items():
        for ext, expected in zip([".onnx", ".onnx.json"], hashes):
            f = WORK / (model + ext)
            if not f.exists():
                src = f"https://huggingface.co/rhasspy/piper-voices/resolve/{PIN}/en/{model.replace('-', '/')}/{f.name}"
                with urlopen(src, timeout=120) as response:
                    data = response.read()
                if digest(data) != expected:
                    raise ValueError(src)
                f.write_bytes(data)
            if digest(f.read_bytes()) != expected:
                raise ValueError(f)


def voices(body):
    return body["credit"][0].split(" · ")[-1].split(" / ")


def credit(names):
    return ["Synthetic English · Piper · " + names, "Giọng tiếng Anh tổng hợp · Piper · " + names]


def render(record, destination):
    import numpy as np
    import onnxruntime as rt
    from piper_tts import PiperConfig, PiperVoice, SynthesisConfig

    body, level = record["body"], record["level"]
    cast = voices(body)
    models, chunks, tags = {}, [], []
    opts = rt.SessionOptions()
    opts.intra_op_num_threads = opts.inter_op_num_threads = 1
    rt.set_seed(int(digest(body["script"].encode())[:7], 16))
    lines = body["script"].splitlines()
    if len(cast) > len(lines):
        raise ValueError("missing turn")
    silence = lambda duration: np.zeros(int(duration * RATE), dtype=np.float32)
    chunks.append(silence(.12))
    for i, line in enumerate(lines):
        who = cast[i % len(cast)]
        name = list(MODELS)[0 if who == "LJ" else 1]
        if name not in models:
            file = WORK / (name + ".onnx")
            models[name] = PiperVoice(
                config=PiperConfig.from_dict(json.loads(file.with_suffix(".onnx.json").read_text())),
                session=rt.InferenceSession(str(file), sess_options=opts, providers=["CPUExecutionProvider"]),
            )
            tags.append(LJ if who == "LJ" else GB)
        voice = models[name]
        scale = {"A1": 1.27, "A2": 1.18, "B1": 1.11, "B2": 1.06, "C1": 1.03, "C2": 1.0}[level]
        config = SynthesisConfig(speaker_id=0 if who == "LJ" else voice.config.speaker_id_map[who],
                                 length_scale=scale, noise_scale=.36, noise_w_scale=.34)
        parts = list(voice.synthesize(line, config))
        if not parts:
            raise ValueError(line)
        if i:
            chunks.append(silence(.36))
        for j, chunk in enumerate(parts):
            if j:
                chunks.append(silence(.26 if level.startswith("A") else .16))
            wave = chunk.audio_float_array
            rms = np.sqrt(np.mean(wave ** 2))
            if rms < .005 or not np.isfinite(rms):
                raise ValueError(line)
            chunks.append(wave * min(.11/rms, .82/max(abs(wave.min()), abs(wave.max()))))
    chunks.append(silence(.24))
    data = np.concatenate(chunks)
    note = "Atlas Original. Piper synthetic speech (" + ", ".join(cast) + "), mixed and compressed. " + " | ".join(tags)
    stage = destination.with_suffix(".part")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                    "-ac", "1", "-i", "-", "-codec:a", "libmp3lame", "-b:a", "32k",
                    "-metadata", "title=" + record["title"][0], "-metadata", "artist=Atlas Original",
                    "-metadata", "comment=" + note, "-metadata", "transcript_sha256=" + digest(body["script"].encode()),
                    "-threads", "1", "-f", "mp3", str(stage)], input=data.astype("<f4").tobytes(), check=True)
    stage.replace(destination)


def probe(mp3):
    return json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-of", "json",
                      "-show_entries", "format=duration:format_tags", str(mp3)]))["format"]


def filename(record):
    name = record["body"]["audio"]
    if not re.fullmatch(r"[a-z][a-z0-9-]*\.mp3", name):
        raise ValueError(name)
    return name


def build(records, out=MEDIA):
    out.mkdir(parents=True, exist_ok=True)
    for record in records:
        body = record["body"]
        mp3 = out / filename(record)
        if not mp3.exists():
            print(record["id"], flush=True)
            render(record, mp3)
        info = probe(mp3)
        if (info["tags"]["transcript_sha256"] != digest(body["script"].encode())
                or ', '.join(voices(body)) not in info["tags"]["comment"]):
            raise ValueError(f"Existing audio mismatch. Use a new edition and filename for {mp3}.")
        body["seconds"] = round(float(info["duration"]), 3)


if __name__ == "__main__":
    if sys.argv[1:] == ["fetch"]:
        fetch()
    elif len(sys.argv) == 3:
        fetch()
        output = Path(sys.argv[2])
        rows = [json.loads(line) for line in Path(sys.argv[1]).read_text().splitlines()]
        build(rows, output / "media")
        (output / "lessons.ndjson").write_text("".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n" for r in rows))
    else:
        raise SystemExit("Usage: render.py fetch | render.py input.ndjson staging_directory")
