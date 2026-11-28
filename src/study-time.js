// Count only intervals between observed actions in a foreground learning task.
const idleGap = 90_000;
const checkpoint = 120_000;

export function studyTimeMeter(write) {
  let owner = null, start = 0, last = 0;
  function flush() {
    if (owner && last - start >= 1000) write(owner, {experience:'study-time-v1', start, end:last});
    start = last;
  }
  function enter(next, now = Date.now()) {
    if (owner === next) return;
    flush();
    owner = next;
    start = last = now;
  }
  function interact(now = Date.now()) {
    if (!owner) return;
    if (now < last || now - last > idleGap) {
      flush();
      start = last = now;
      return;
    }
    last = now;
    if (last - start >= checkpoint) flush();
  }
  return {enter, interact};
}

export function observedStudySeconds(events, since, until = Date.now()) {
  const spans = [];
  for (const {kind,payload} of events) {
    if (kind !== 'mission' || payload?.experience !== 'study-time-v1') continue;
    const {start,end} = payload;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end <= start || end-start > checkpoint + idleGap) continue;
    const from = Math.max(start,since), to = Math.min(end,until);
    if (from < to) spans.push([from,to]);
  }
  spans.sort((a,b)=>a[0]-b[0]);
  let covered = since, elapsed = 0;
  for (const [from,to] of spans) {
    elapsed += Math.max(0, to-Math.max(from,covered));
    covered = Math.max(covered,to);
  }
  return Math.floor(elapsed / 1000);
}
