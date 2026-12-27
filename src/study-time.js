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

function* observedIntervals(events, since, until) {
  const spans = [];
  for (const {kind,payload} of events) {
    if (kind !== 'mission' || payload?.experience !== 'study-time-v1') continue;
    const {start,end} = payload;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end <= start || end-start > checkpoint + idleGap) continue;
    const from = Math.max(start,since), to = Math.min(end,until);
    if (from < to) spans.push([from,to]);
  }
  spans.sort((a,b)=>a[0]-b[0]);
  let covered = since;
  for (const [from,to] of spans) {
    if (to > covered) yield [Math.max(from,covered),to];
    covered = Math.max(covered,to);
  }
}

export function observedStudySeconds(events, since, until = Date.now()) {
  let elapsed = 0;
  for (const [from,to] of observedIntervals(events,since,until)) elapsed += to-from;
  return Math.floor(elapsed / 1000);
}

// Split the union of visible intervals at local midnight, including 23/25-hour days.
export function studyTimeByDay(events, until = Date.now()) {
  const days = new Map();
  for (const [start,end] of observedIntervals(events,0,until)) {
    const date = new Date(start);
    let day = date.setHours(0,0,0,0);
    for (let from = start; from < end;) {
      const next = date.setDate(date.getDate()+1);
      const to = Math.min(end,next);
      days.set(day,(days.get(day)??0)+to-from);
      from = to;
      day = next;
    }
  }
  return days;
}
