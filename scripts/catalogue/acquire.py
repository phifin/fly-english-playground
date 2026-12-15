"""Fetch only hash-pinned public editions, one shard at a time."""

import subprocess, sys, hashlib, json
from pathlib import Path

home = Path(__file__).resolve().parents[2]
cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)
files = json.loads((home / "content/batches/encyclopedia.json").read_text())["files"]
for label in ["simple", "meta"]:
    rows = [
        {"path": r["path"], "lfs": {"oid": r["sha256"]}}
        for r in files
        if (".simple" in r["path"]) == (label == "simple")
    ]
    (cache / (label + ".json")).write_text(json.dumps(rows))
for name in sys.argv[2:]:
    item = files[-1 if name == "simple" else int(name)]
    url = "https://huggingface.co/datasets/wikimedia/wikipedia/resolve/main/" + item["path"] + "?download=true"
    target = cache / (name + ".parquet")
    if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == item["sha256"]:
        continue
    temp = target.with_suffix(".tmpfetch")
    subprocess.run(["curl", "-fLsS", "--retry", "4", "--max-time", "600", "-o", str(temp), url], check=True)
    with temp.open("rb") as f:
        assert hashlib.file_digest(f, "sha256").hexdigest() == item["sha256"]
    temp.replace(target)
    print("Verified", name, flush=True)
