import {attemptPolicy,scoredPaper} from './academic-policy.js';
import {paperState,supportsRehearsal} from './academic-paper.js';
import {availablePapers, lookupSet, paperGeneration} from './academic-catalogue.js';
export {lookupSet} from './academic-catalogue.js';
import {currentAcademicPlan} from './academic-plan.js';

const normalize = value => value.normalize('NFC').trim().toLowerCase().replace(/\s+/gu, ' ');
const ordered = (a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id);
const validSession = id => typeof id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(id);

export function academicResult(payload) {
  const set = scoredPaper(lookupSet(payload?.setId),payload);
  if (!set || payload.experience !== 'academic-practice-v1' || !Array.isArray(payload.answers)
    || payload.answers.length !== set.items.length) return null;
  const rehearsal = supportsRehearsal(set) && payload.rehearsal === true && payload.conditionsVersion === 1
    && payload.supported === false && validSession(payload.sessionId) && Number.isSafeInteger(payload.elapsedMs)
    && payload.elapsedMs >= 0 && payload.elapsedMs <= set.targetMinutes * 60000;
  for (const answer of payload.answers) {
    if (typeof answer !== 'string' || answer.length > 160 || (!answer.trim() && !rehearsal)) return null;
  }
  const correct = set.items.map((item, i) => item.keys.some(key => normalize(key) === normalize(payload.answers[i])));
  const elapsedMs = set.checkpoint && Number.isSafeInteger(payload.elapsedMs) && payload.elapsedMs >= 0 ? payload.elapsedMs : null;
  return {set, answers: payload.answers, correct, score: correct.filter(Boolean).length, elapsedMs};
}

export function academicDraft(state) {
  return {
    activityId: 'academic-paper:' + state.set, experience: 'academic-draft-v1', setId: state.set,
    ...(state.workspace ? {workspace:structuredClone(state.workspace)} : {}),
    sessionId: state.sessionId, answers: [...state.answers], supported: state.supported, resumed: state.resumed
  };
}

let cachedEvents, cachedProgress, cachedGeneration;
export function examProgress(events) {
  if (events === cachedEvents && paperGeneration() === cachedGeneration) return cachedProgress;
  const relevant = events.filter(e => ['mission', 'draft'].includes(e.kind) && typeof e.payload?.experience === 'string'
    && e.payload.experience.startsWith('academic-')).sort(ordered);
  const history = [], seen = new Set(), active = new Map(), drafts = new Map(), openings = new Map();
  for (const event of relevant) {
    const p = event.payload, set = lookupSet(p.setId);
    if (!set) continue;
    if (event.kind === 'draft' && p.experience === 'academic-draft-v1' && validSession(p.sessionId)
      && p.activityId === 'academic-paper:' + set.id && Array.isArray(p.answers) && p.answers.length === set.items.length
      && p.answers.every(a => typeof a === 'string' && a.length <= 160)) {
      drafts.set(p.sessionId, p);
    }
    if (event.kind !== 'mission') continue;
    if (p.experience === 'academic-open-v1' && validSession(p.sessionId) && !openings.has(p.sessionId)) {
      const paper = {set, ...attemptPolicy(set,p), sessionId: p.sessionId, at: event.at, timed: Boolean(set.checkpoint && p.timed),
        rehearsal:Boolean(supportsRehearsal(set) && p.timed && p.rehearsal === true), familiar: seen.has(set.id)};
      openings.set(p.sessionId, paper);
      active.set(set.id, paper);
      seen.add(set.id);
      if(typeof set.supersededBy==='string')seen.add(set.supersededBy);
    }
    const opening = openings.get(p.sessionId);
    if (opening?.set === set && p.experience === 'academic-help-v1') opening.supported = true;
    if (opening?.set === set && p.experience === 'academic-resume-v1') opening.resumed = true;
    const result = academicResult(p);
    if (!result || (p.rehearsal && (opening?.set !== set || !opening.rehearsal))) continue;
    const recordedConditions = opening?.set === set && p.conditionsVersion === 1
      && typeof p.supported === 'boolean' && typeof p.resumed === 'boolean';
    const evidence = set.supersededBy?'superseded':!recordedConditions ? 'legacy' : (p.supported || opening.supported) ? 'supported' :
      set.checkpoint ? 'checkpoint' : 'practice';
    history.push({id: event.id, at: event.at, sessionId: p.sessionId, result, evidence,
      rehearsal: Boolean(recordedConditions && opening.rehearsal),
      workspace: recordedConditions && p.workspace ? paperState(set,p.workspace,opening.rehearsal) : null,
      familiar: recordedConditions ? opening.familiar : null, resumed: Boolean(recordedConditions && (p.resumed || opening.resumed))});
    seen.add(set.id);
    if(typeof set.supersededBy==='string')seen.add(set.supersededBy);
    if (active.get(set.id)?.sessionId === p.sessionId) active.delete(set.id);
  }
  for (const [id, opening] of active) {
    const draft = drafts.get(opening.sessionId);
    if (draft?.setId === id) active.set(id, {...opening, draft});
  }
  cachedEvents = events;
  cachedGeneration = paperGeneration();
  cachedProgress = {history: history.reverse(), seen, active, plan: currentAcademicPlan(events)};
  return cachedProgress;
}

export const academicHistory = events => examProgress(events).history;

export function restorePaper(owner, opening, resumed) {
  const {set, sessionId, timed, draft} = opening;
  return {owner, track: set.track, set: set.id, ...attemptPolicy(set,opening), sessionId, startedAt: timed ? Date.parse(opening.at) : null,
    rehearsal: Boolean(opening.rehearsal), workspace: paperState(set,draft?.workspace,opening.rehearsal),
    answers: draft ? [...draft.answers] : Array(set.items.length).fill(''), supported: Boolean(opening.supported || draft?.supported),
    resumed: Boolean(resumed || draft?.resumed), familiar: opening.familiar, gloss: null};
}

export function trackSkills(records) {
  const skills = new Map(), visited = new Set();
  // Count distinct questions from the latest response to each paper. Replaying a
  // familiar set cannot inflate the number of skills or questions encountered.
  for (const record of records) {
    const {set, correct} = record.result;
    if (set.supersededBy||visited.has(set.id)) continue;
    visited.add(set.id);
    set.items.forEach((item, index) => {
      if (!record.result.answers[index].trim()) return;
      const row = skills.get(item.skill) ?? {skill: item.skill, total: 0, missed: 0, supported: 0, firstCheck: 0};
      row.total++;
      if (!correct[index]) row.missed++;
      if (record.evidence === 'supported') row.supported++;
      if (record.evidence === 'checkpoint' && record.familiar === false && !record.resumed) row.firstCheck++;
      skills.set(item.skill, row);
    });
  }
  return [...skills.values()].sort((a, b) => b.missed - a.missed || b.total - a.total || a.skill.localeCompare(b.skill));
}

function daysUntil(date, now) {
  if (!date) return null;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.parse(date + 'T00:00:00Z') - today) / 86400000);
}

export function nextExamStudy(track, progress, now = new Date()) {
  const sets = availablePapers().filter(set => set.track === track);
  if (!sets.length) return null;
  const draft = [...progress.active.values()].filter(paper => paper.set.track === track).sort((a,b) => b.at.localeCompare(a.at))[0];
  if (draft) return {set: draft.set, reason: 'resume'};
  const plan = progress.plan?.track === track ? progress.plan : null;
  const minutes = plan?.minutes ?? 15;
  const days = daysUntil(plan?.examDate, now);
  const records = progress.history.filter(e => e.result.set.track === track&&!e.result.set.supersededBy);
  const completed = new Set(records.filter(r => !r.result.set.checkpoint).map(r => r.result.set.id));
  const checkpoint = sets.find(s => s.checkpoint && !progress.seen.has(s.id));
  if (checkpoint && minutes >= checkpoint.targetMinutes && (completed.size >= 3 ||
      (completed.size >= 1 && days !== null && days >= 0 && days <= 7))) return {set: checkpoint, reason: 'check'};
  const weak = trackSkills(records).find(row => row.missed)?.skill;
  const ordinary = sets.filter(s => !s.checkpoint);
  const fresh = ordinary.filter(s => !progress.seen.has(s.id));
  const pool = fresh.length ? fresh : ordinary;
  const target = weak && pool.filter(s => (s.skills?.includes(weak) ?? s.items.some(item => item.skill === weak)));
  const candidates = target?.length ? target : pool;
  function distance(set) {
    if (set.indexed) return Math.max(0,set.guide.minutes - minutes);
    const words = set.docs.join(' ').split(/\s+/u).length;
    // A planning aid only. Short sessions favour short stimuli and fewer items.
    return Math.max(0, Math.ceil(words / 100 + (set.count ?? set.items.length)) - minutes);
  }
  const lastVisit = s => records.find(r => r.result.set.id === s.id)?.at ?? '';
  const set = [...candidates].sort((a,b) => distance(a) - distance(b) || lastVisit(a).localeCompare(lastVisit(b)))[0];
  return {set, skill: target?.length ? weak : null, reason: !fresh.length ? 'revisit' : target?.length ? 'transfer' : 'new'};
}
