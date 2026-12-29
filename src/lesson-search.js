import {escapeText as esc} from './ui.js';
// Search visible English and Vietnamese labels without changing displayed spelling.
export function foldTerms(text) {
  return String(text??'').normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/đ/g,'d')
    .replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

// Index immutable lesson metadata on demand. Replacing a catalogue or edition
// supplies new objects, so the old labels can be garbage-collected.
export function lessonIndex(labels) {
  const terms = new WeakMap();
  return entry => {
    if (!terms.has(entry)) terms.set(entry, foldTerms(labels(entry).join(' ')));
    return terms.get(entry);
  };
}

export function lessonMatcher(query) {
  const terms = foldTerms(query).split(' ').filter(Boolean);
  return terms.length ? index => terms.every(term => index.includes(term)) : () => true;
}


// Submit explicitly. Results replace the list only after the learner finishes typing.
export function collectionSearch(query,label,count,t,{notebook=false}={}) {
 const clear=notebook?'notebook-clear':'course-collection-clear';
 return `<form role="search" class="collection-search" data-form="${notebook?'notebook-search':'collection-search'}">
   <input name="text" type="search" maxlength="80" value="${esc(query)}" placeholder="${esc(label)}" aria-label="${esc(label)}">
   <button type="submit">${t('Search','Tìm')}</button>
   <div class="collection-summary" tabindex="-1"><span role="status">${count?t(count+(count===1?' result':' results'),count+' kết quả'):t('No matches. Try a shorter search.','Không có kết quả. Thử tìm bằng ít từ hơn.')}</span>
   ${query?`<button type="button" class="text-button" data-action="${clear}">${t('Clear search','Xóa tìm kiếm')}</button>`:''}</div>
  </form>`;
}
