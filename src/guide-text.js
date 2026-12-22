import {escapeText} from './learning-doors.js';

// Only editors mark phrases in static UI guidance. No keyword matching in
// questions, lesson titles, examples, learner input or search results.
const emphasis=/\*\*([^*\n]+)\*\*/g;
export const plainGuide=text=>text.replace(emphasis,'$1');
export const guideText=text=>escapeText(text).replace(emphasis,'<strong class="guide-focus">$1</strong>');
