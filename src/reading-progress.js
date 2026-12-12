// Stable editions and bookmarks are kept independently of the size of the text bundle.
const day = 86_400_000;
const wordIntervals = [1, 3, 7, 14, 30];
export const bookLengths = Object.freeze({
  'picture-0001-v1': 11,
  'picture-0002-v1': 8,
  'picture-0003-v1': 8,
  'picture-0004-v1': 8,
  'picture-0006-v1': 6,
  'picture-0008-v1': 8,
  'picture-0009-v1': 8,
  'picture-0027-v1': 16,
  'picture-0030-v1': 5,
  'picture-0067-v1': 8,
  'picture-0087-v1': 8,
  'picture-0089-v1': 8,
  'picture-0095-v1': 12,
  'picture-0110-v1': 12,
  'picture-0112-v1': 8,
  'picture-0120-v1': 8,
  'picture-0129-v1': 7,
  'picture-0156-v1': 5,
  'picture-0201-v1': 20,
  'picture-0231-v1': 8,
  'picture-0234-v1': 8,
  'picture-0243-v1': 20,
  'picture-0271-v1': 5,
  'picture-0291-v1': 13,
  'picture-0294-v1': 10,
  'picture-0296-v1': 12,
  'picture-0302-v1': 8,
  'picture-0315-v1': 18,
  'picture-0324-v1': 16,
  'picture-0327-v1': 8,
  'picture-0337-v1': 11,
  'picture-0342-v1': 12,
  'red-box-v1': 3, 'last-bus-v1': 3, 'borrowed-window-v1': 3,
  'quiet-map-v1': 3, 'tideline-v1': 3, 'weight-of-a-minute-v1': 3,
});

function history(events, experience) {
  return events.filter(event => event.kind === 'mission' && event.payload?.experience === experience && Number.isFinite(Date.parse(event.at)))
    .sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
}

export function readingProgress(events) {
  const books = new Map();
  for (const event of history(events, 'reading-place-v1')) {
    const {book, section, finished} = event.payload;
    if (!Object.hasOwn(bookLengths, book) || !Number.isInteger(section) || section < 0 || section >= bookLengths[book] || typeof finished !== 'boolean') continue;
    if (finished && section !== bookLengths[book] - 1) continue;
    const previous = books.get(book);
    books.set(book, {book, section, finished: finished || previous?.finished === true, currentDone:finished, at: event.at});
  }
  const recent = [...books.values()].sort((a, b) => b.at.localeCompare(a.at));
  return {books, unfinished:recent.filter(book => !book.currentDone), finished:recent.filter(book => book.finished)};
}

export function wordKey(value) {
  return typeof value === 'string' ? value.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim() : '';
}

function validEntry(entry) {
  return typeof entry.term === 'string' && entry.term.trim().length > 0 && entry.term.length <= 100 &&
    typeof entry.meaning === 'string' && entry.meaning.trim().length > 0 && entry.meaning.length <= 1200 &&
    ['lesson', 'reader', 'wordnet', 'academic'].includes(entry.source) &&
    ['vi', 'example', 'context', 'origin'].every(key => entry[key] == null || (typeof entry[key] === 'string' && entry[key].length <= 1500));
}

export function vocabularyProgress(events, now = Date.now()) {
  const cards = new Map();
  for (const event of history(events, 'word-collection-v1')) {
    const data = event.payload, key = wordKey(data.term);
    if (!key || key.length > 100) continue;
    let card = cards.get(key);
    if (data.action === 'save' && validEntry(data)) {
      if (!card) {
        card = {term:data.term, meaning:data.meaning, vi:data.vi, example:data.example, context:data.context, origin:data.origin, source:data.source,
          saved:false, savedAt:event.at, due:Date.parse(event.at), reviews:0, independentDays:0, streak:0, lastIndependentDay:null, lastExposureDay:null, last:null};
        cards.set(key, card);
      }
      if (!card.saved) card.savedAt = event.at;
      card.saved = true;
      // Saving exposes the answer. A correct practice round later on that
      // date can give feedback, but only a later day starts spaced recall.
      card.lastExposureDay = event.at.slice(0, 10);
    } else if (card?.saved && data.action === 'remove') {
      card.saved = false;
    } else if (card?.saved && data.action === 'recall' && typeof data.shown === 'boolean' && typeof data.answer === 'string' && data.answer.length <= 120 && (data.shown || wordKey(data.answer))) {
      const time = Date.parse(event.at), date = event.at.slice(0, 10);
      const correct = !data.shown && wordKey(data.answer) === key;
      card.reviews++;
      card.last = data.shown ? 'shown' : correct ? 'recalled' : 'retry';
      if (correct && card.lastIndependentDay !== date && card.lastExposureDay !== date) {
        card.independentDays++;
        card.streak++;
        card.lastIndependentDay = date;
      }
      if (!correct) {card.streak = 0;card.lastExposureDay = date;}
      card.due = time + (correct ? day * wordIntervals[Math.max(0, Math.min(wordIntervals.length - 1, card.streak - 1))] : 10 * 60_000);
    }
  }
  const saved = [...cards.values()].filter(card => card.saved).sort((a, b) => b.savedAt.localeCompare(a.savedAt) || a.term.localeCompare(b.term));
  const due = saved.filter(card => card.due <= now).sort((a, b) => a.due - b.due || a.term.localeCompare(b.term));
  return {saved, due, cards};
}
