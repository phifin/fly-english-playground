import {dialogues} from './studio-dialogues.js';
import {recordings, narrations} from './studio-recordings.js';

export {dialogues, recordings, narrations};
export const dialogueFor = id => dialogues.find(s => s.id === id);
export const recordingFor = id => recordings.find(c => c.id === id);
export const storyFor = id => narrations.find(s => s.id === id);

const oldest = (a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id);
const validRun = run => typeof run === 'string' && run.length > 0 && run.length <= 80;

export function dialoguePath(scenario, choices) {
  if (!scenario || !Array.isArray(choices) || choices.length > Object.keys(scenario.nodes).length) return null;
  let key = 'start';
  const history = [];
  for (const index of choices) {
    const node = scenario.nodes[key];
    const choice = Number.isInteger(index) && node?.choices?.[index];
    if (!choice?.next || !scenario.nodes[choice.next]) return null;
    history.push({partner: node.line, learner: choice.text});
    key = choice.next;
  }
  const node = scenario.nodes[key];
  return {node, key, history, complete: !node.choices};
}

function validDialogue(payload) {
  if (payload?.experience !== 'studio-dialogue-v1' || !validRun(payload.run)) return false;
  const path = dialoguePath(dialogueFor(payload.scenarioId), payload.choices);
  if (!path || typeof payload.complete !== 'boolean' || path.complete !== payload.complete) return false;
  if (payload.repair != null && (!Number.isInteger(payload.repair) || !path.node.choices?.[payload.repair]?.response)) return false;
  return true;
}

// Keep the furthest point in a run so a stale tab cannot reopen a finished scene.
export function latestDialogues(events) {
  const runs = new Map();
  for (const e of events.filter(e => e.kind === 'mission' && validDialogue(e.payload)).sort(oldest)) {
    const p = e.payload, prior = runs.get(p.run);
    if (!prior || (p.scenarioId === prior.payload.scenarioId && p.choices.length >= prior.payload.choices.length)) runs.set(p.run, e);
  }
  return new Map([...runs.values()].sort(oldest).map(e => [e.payload.scenarioId, e.payload]));
}
export function completedDialogues(events) {
  return new Set(events.filter(e => e.kind === 'mission' && e.payload?.complete && validDialogue(e.payload)).map(e => e.payload.scenarioId));
}

export function startDialogue(id, events, practiceAgain = false) {
  if (!dialogueFor(id)) return null;
  const prior = latestDialogues(events).get(id);
  if (prior && !practiceAgain) return {...prior, choices: [...prior.choices]};
  return {experience: 'studio-dialogue-v1', scenarioId: id, run: crypto.randomUUID(), choices: [], repair: null, complete: false};
}

export function chooseReply(state, index) {
  if (!state || state.complete || !Number.isInteger(index)) return null;
  const scenario = dialogueFor(state.scenarioId), path = dialoguePath(scenario, state.choices);
  const choice = path?.node.choices?.[index];
  if (!choice) return null;
  if (choice.response) return {...state, repair: index};
  const choices = [...state.choices, index], next = dialoguePath(scenario, choices);
  return {...state, choices, repair: null, complete: next.complete};
}

// Accept equivalent written forms in these recordings. Punctuation and case do
// not describe hearing. Keep lexical distinctions such as fifteen and fifty.
const equivalent = new Map(Object.entries({
  '3':'three', '7':'seven', '8':'eight', '15':'fifteen',
  kilometers:'kilometres', kilometer:'kilometre', 'o’clock':'oclock',
  "they're":'they are', "there's":'there is', "i'd":'i would', "you'll":'you will',
  "you'd":'you had', "o'clock":'oclock', "it's":'it is',
}));
// Retain the exact scoring rules used by earlier dictation editions.
const illustratedScripts = new Set(recordings.filter(clip=>clip.book).map(clip=>clip.script));
const storyForms = new Map(Object.entries({
  '1':'one', "she's":'she is', "i'm":'i am', "didn't":'did not', "weren't":'were not', mamma:'mama'
}));
function words(value, illustrated) {
  return value.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'")
    .replace(/\bo[ '\u2019]+clock\b/g, 'oclock')
    .replace(/[^a-z0-9'\s]/g, ' ').trim().split(/\s+/)
    .flatMap(word => ((illustrated ? storyForms.get(word) : undefined) ?? equivalent.get(word) ?? word).split(' ')).filter(Boolean);
}
export function compareDictation(script, answer) {
  if (typeof answer !== 'string' || answer.length > 320 || !answer.trim()) return null;
  const illustrated = illustratedScripts.has(script);
  const target = words(script, illustrated), given = words(answer, illustrated);
  if (!given.length) return null;
  // Longest common subsequence keeps repeated and misplaced words in context.
  const table = Array.from({length: target.length + 1}, () => new Uint16Array(given.length + 1));
  for (let i = target.length - 1; i >= 0; --i) for (let j = given.length - 1; j >= 0; --j) {
    table[i][j] = target[i] === given[j] ? 1 + table[i+1][j+1] : Math.max(table[i+1][j], table[i][j+1]);
  }
  const missing = [], extra = [];
  let i = 0, j = 0;
  while (i < target.length || j < given.length) {
    if (i < target.length && j < given.length && target[i] === given[j]) { ++i; ++j; }
    else if (i < target.length && (j === given.length || table[i+1][j] >= table[i][j+1])) missing.push(target[i++]);
    else extra.push(given[j++]);
  }
  return {correct: !missing.length && !extra.length, matched: table[0][0], total: target.length, missing, extra};
}

function validDictation(p) {
  const clip = recordingFor(p?.clipId);
  if (p?.experience !== 'studio-dictation-v1' || !clip || !validRun(p.run) || typeof p.heard !== 'boolean' ||
    typeof p.transcriptUsed !== 'boolean' || (!p.heard && !p.transcriptUsed)) return false;
  const result = compareDictation(clip.script, p.answer);
  return result && result.correct === p.correct && result.total === p.total && result.matched === p.matched;
}
export function dictationHistory(events) {
  const last = new Map(), completed = new Set(), drafts = new Map();
  for (const {kind, payload:p} of events.filter(e => e.payload?.experience === 'studio-dictation-v1' || e.payload?.experience === 'studio-dictation-draft-v1').sort(oldest)) {
    const clip = recordingFor(p.clipId);
    if (!clip || !validRun(p.run) || typeof p.answer !== 'string' || p.answer.length > 320 ||
      typeof p.heard !== 'boolean' || typeof p.transcriptUsed !== 'boolean') continue;
    if (kind === 'mission' && p.experience === 'studio-dictation-v1') {
      if (validDictation(p)) {
        completed.add(p.run);
        last.set(p.clipId, p);
      }
    } else if (kind === 'draft' && p.experience === 'studio-dictation-draft-v1' && p.activityId === 'dictation-' + p.clipId) {
      // Replace insertion order too, so the most recent unfinished draft resumes.
      drafts.delete(p.clipId);
      drafts.set(p.clipId, p);
    }
  }
  for (const [key, p] of drafts) if (completed.has(p.run)) drafts.delete(key);
  return {last, drafts};
}

export function openDictation(events, level, clipId = null, next = false) {
  const {last, drafts} = dictationHistory(events);
  const band = ['A1','A2'].includes(level) ? level : 'B1';
  const defaultDraft = !clipId && [...drafts.values()].at(-1);
  const starting = recordingFor(clipId ?? defaultDraft?.clipId);
  const inBand = recordings.filter(clip => clip.level === (starting?.level ?? band));
  const following = inBand[(inBand.indexOf(starting) + 1) % inBand.length];
  const clip = next ? following : starting ?? inBand.find(c => !last.has(c.id)) ??
    inBand.find(c => !last.get(c.id).correct || last.get(c.id).transcriptUsed) ?? inBand[0];
  const draft = drafts.get(clip.id);
  return {clipId: clip.id, run: draft?.run ?? crypto.randomUUID(), answer: draft?.answer ?? '',
    heard: draft?.heard ?? false, transcriptUsed: draft?.transcriptUsed ?? false, showText: draft?.transcriptUsed ?? false,
    familiar: last.has(clip.id), feedback: null};
}
export function dictationDraft(d) {
  if (!d || d.feedback || (!d.answer && !d.transcriptUsed && !d.heard && !d.dirty)) return null;
  return {experience:'studio-dictation-draft-v1', activityId:'dictation-' + d.clipId, clipId:d.clipId,
    run:d.run, answer:d.answer, heard:d.heard, transcriptUsed:d.transcriptUsed};
}
export function dictationResult(d) {
  const clip = recordingFor(d?.clipId);
  if (!clip || d.feedback || (!d.heard && !d.transcriptUsed)) return null;
  const result = compareDictation(clip.script, d.answer);
  if (!result) return null;
  const {matched, total, correct} = result;
  return {result, payload:{experience:'studio-dictation-v1', clipId:d.clipId, run:d.run, answer:d.answer,
    heard:d.heard, transcriptUsed:d.transcriptUsed, familiar:d.familiar, matched, total, correct}};
}

function validStoryAnswer(p) {
  return p?.experience === 'studio-story-v1' && Number.isInteger(p.index) && Number.isInteger(p.choice) &&
    storyFor(p.storyId)?.questions[p.index]?.options[p.choice] !== undefined;
}
export function studioStudyEvents(events) {
  const runs = new Set();
  return events.filter(e => e.kind === 'mission' && e.payload?.experience?.startsWith?.('studio-')).sort(oldest).filter(({payload:p}) => {
    if (validStoryAnswer(p)) return true;
    if (!(p.complete && validDialogue(p)) && !validDictation(p)) return false;
    const key = p.experience + ':' + p.run;
    if (runs.has(key)) return false;
    runs.add(key);
    return true;
  });
}
export function storyAnswers(events, story) {
  const answers = new Map();
  for (const {payload} of events.filter(e => e.kind === 'mission' && e.payload?.experience === 'studio-story-v1' && e.payload?.storyId === story.id).sort(oldest)) {
    if (validStoryAnswer(payload)) answers.set(payload.index, payload.choice);
  }
  return answers;
}
