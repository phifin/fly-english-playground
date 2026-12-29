// Shared HTML primitives. Keep this module independent of page data and icons.
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
const entity = character => entities[character];
export function escapeText(value) {
  const text = String(value ?? '');
  return /[&<>"']/.test(text) ? text.replace(/[&<>"']/g, entity) : text;
}
export const english = value => `<span lang="en" translate="no">${escapeText(value)}</span>`;
const useEnglish = en => en;
const useVietnamese = (en, vi) => vi;
export const translate = language => language === 'vi' ? useVietnamese : useEnglish;

// Only pass template markup here. For titles, words and other data use textButton.
export function markupButton(content, action, attributes = '', classes = '') {
  return `<button type="button" class="${escapeText(classes)}" data-action="${escapeText(action)}"${attributes ? ' '+attributes : ''}>${content}</button>`;
}

export function valueButton(content, action, value = '', classes = '', attributes = '') {
  const data = `data-value="${escapeText(value)}"`;
  return markupButton(content, action, attributes ? data+' '+attributes : data, classes);
}

export function textButton(label, action, value, classes, attributes, icon = '') {
  return valueButton(icon + escapeText(label), action, value, classes, attributes);
}

export function helpButton(label, explanation) {
  return `<button type="button" class="context-help" aria-label="${escapeText(label)}" aria-expanded="false" data-explanation="${escapeText(explanation)}"><span aria-hidden="true">?</span></button>`;
}

export function selectOption(value, label, selected, inEnglish = false) {
  return `<option value="${escapeText(value)}"${value === selected ? ' selected' : ''}${inEnglish ? ' lang="en" translate="no"' : ''}>${escapeText(label)}</option>`;
}
