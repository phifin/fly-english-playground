"""Replay key-hidden packets, separating historical decisions from the current edition."""
import itertools
import json
from pathlib import Path
from blind import exercise, packet_digest

directory = Path(__file__).resolve().parent
source = directory.parents[1] / 'content/sources/listening'
rows = {r['id']: r for name in source.glob('*.ndjson') for r in map(json.loads, name.read_text().splitlines())}
log = list(map(json.loads, (directory / 'reviews.ndjson').read_text().splitlines()))
included = set()
exact = held = 0
for entry in log:
    name = entry['id']
    included.add(name)
    row = rows[name]
    packet, _ = exercise(row, 'review')
    packet.pop('digest')
    packet['questions'] = entry['questions']
    assert packet_digest(packet) == entry['digest'], name
    for q, answer, task in zip(entry['questions'], entry['answers'], row['body']['tasks'], strict=True):
        options = task[1:3] + ([task[5][0]] if len(task) == 6 else [])
        if q[0] != task[0] or set(q[1:]) != set(options):
            held += 1
            continue
        exact += 1
        assert answer in 'ABC' and q[ord(answer) - 64] == task[1], name

# Fully reconstruct the historical display order with the saved packet digest
# before consulting any keys. No newly permuted order is scored.
audio = json.loads((directory / 'review-audio.json').read_text())
checked = 0
for name, result in audio.items():
    row = rows[name]
    packet, _ = exercise(row, 'review', True)
    packet.pop('digest')
    qs = packet['questions']
    for order in itertools.product(*(itertools.permutations(q[1:]) for q in qs)):
        packet['questions'] = [[q[0], *o] for q, o in zip(qs, order, strict=True)]
        if packet_digest(packet) == result['digest']:
            break
    else:
        raise ValueError('Missing original audio packet for ' + name)
    for q, answer, task in zip(packet['questions'], result['answers'], row['body']['tasks'], strict=True):
        assert answer in 'ABC' and q[ord(answer) - 64] == task[1], name
        checked += 1
print(dict(transcript_packets=len(log), exact=exact, changed=held, audio_decisions=checked,
           distinct_lessons=len(included.union(audio))))
