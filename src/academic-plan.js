// Kept independent of the lazily loaded examination bank for Home and Progress.
export const examGoals = ['ielts', 'toeic', 'toefl', 'school'];
export const sessionMinutes = [5, 10, 15, 20, 30];

function validDate(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export function examPlan(track, minutes, examDate = '', target = '') {
  if (!examGoals.includes(track) || !sessionMinutes.includes(minutes) || !validDate(examDate)
    || typeof target !== 'string' || target.length > 100) return null;
  return {track, minutes, examDate, target: target.trim()};
}

export function currentAcademicPlan(events) {
  let latest;
  for (const event of events) {
    const p = event.payload;
    if (event.kind !== 'mission' || p?.experience !== 'academic-plan-v1') continue;
    const plan = examPlan(p.track, p.minutes, p.examDate, p.target);
    if (p.action !== 'clear' && !plan) continue;
    if (!latest || latest.event.at < event.at || (latest.event.at === event.at && latest.event.id < event.id)) {
      latest = {event, plan: p.action === 'clear' ? null : plan};
    }
  }
  return latest?.plan ?? null;
}
