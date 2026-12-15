"""Durable, resumable scratch index. A whole shard and its checkpoint commit together."""

import sqlite3, sys, hashlib, json, re, time
from collections import Counter
from pathlib import Path
from recover import digest

home = Path(__file__).resolve().parents[2]
cache = Path(sys.argv[1])
db = sqlite3.connect(cache / "survey.db", timeout=60)
db.executescript("""
pragma cache_size=-87000;
pragma journal_mode=wal;
pragma synchronous=normal;
pragma temp_store=file;
create table if not exists seen(id integer primary key,subject text, body text);
create table if not exists overlap(id integer primary key);
create table if not exists inputs(name text primary key,sha text,stats text);
""")


def older():
    for f in (home / "data/published/fields").glob("book-*.json"):
        for unit in json.loads(f.read_text()):
            if "source" in unit:
                yield from re.split(r"(?<=[.?!]) +", unit["source"])
            for line in unit.get("lines", []):
                yield line[2]
    for f in (home / "data/published/drills").glob("book-*.json"):
        for group in json.loads(f.read_text()):
            for row in group:
                yield row[2]


normal = lambda s: " ".join(re.findall("[a-z]+", s.lower()))
if not db.execute("select 1 from inputs limit 1").fetchone():
    with db:
        db.executemany(
            "insert or ignore into overlap values(?)", ((digest(normal(s)),) for s in older() if len(s) > 50)
        )
        db.execute("insert into inputs values('older','','{}')")


def importfile(name):
    src = cache / (name + ".candidate")
    while not src.exists():
        if "--wait" not in sys.argv:
            raise FileNotFoundError(src)
        time.sleep(3)
    sha = hashlib.sha256(src.read_bytes()).hexdigest()
    found = db.execute("select sha from inputs where name=?", (name,)).fetchone()
    if found:
        if found != (sha,):
            raise ValueError("Use a fresh scratch database for changed input " + name)
        return
    cnt = Counter()
    t = time.time()
    with db:
        for line in src.open():
            frame, topic, raw = line.rstrip().split("\t")
            _, title, text, tasks = json.loads(raw)
            if not tasks:
                continue
            # Two unique nonoverlapping 80% windows exclude shared-text boilerplate.
            words = normal(text).split()
            cut = max(2, len(words) // 5)
            whole = digest(" ".join(words))
            begin = digest("^" + " ".join(words[:-cut]))
            end = digest("$" + " ".join(words[cut:]))
            if db.execute("select 1 from overlap where id in (?,?,?)", (whole, begin, end)).fetchone():
                cnt["repeated text"] += 1
                continue
            if not db.execute("insert or ignore into seen values(?,?,?)", (int(frame), topic, raw)).rowcount:
                cnt["repeated frame"] += 1
                continue
            db.executemany("insert into overlap values(?)", [(whole,), (begin,), (end,)])
            cnt.update(x[0] for x in tasks)
            cnt["tasks"] += len(tasks)
            cnt["excerpt"] += 1
        db.execute("insert into inputs values(?,?,?)", (name, sha, json.dumps(cnt)))
    print(name, round(time.time() - t, 2), dict(cnt), flush=True)


for shard in ["simple", *map(str, range(41))]:
    importfile(shard)
db.execute("create index if not exists directory on seen(subject)")
print("DONE", sum((Counter(json.loads(s)) for s, in db.execute("select stats from inputs")), Counter()))
