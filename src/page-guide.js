// A visit follows the task visible on screen. A search result or saved draft
// can land here without passing through the collection's first screen.
export const courseGuides={
 home:'everyday', listening:'listening-shelf', lesson:'lesson-start', practice:'lesson-questions', results:'lesson-results',
 readings:'reader-shelf', reader:'reader-word', 'book-end':'reader-finish', 'book-check':'reader-check',
 words:'dictionary-search', vocabulary:'saved-words', 'word-practice':'saved-recall', 'word-end':'saved-finish',
 grammar:'grammar-reference', 'grammar-note':'grammar-note'
};
export const studioGuides={
 conversations:'conversation-shelf',dialogue:'reply',stories:'story-shelf',story:'story-player',dictation:'dictation',retell:'retell'
};

export const panelGuides={
 'tab-everyday-tools':'everyday-tools','tab-study-level':'study-level','tab-home-games':'home-games',
 'tab-progress-skills':'progress-skills','tab-progress-games':'progress-games','tab-review-mistakes':'mistakes',
 'tab-goals-reminders':'reminders','tab-account-learners':'learners','tab-offline-install':'install',
 'tab-settings-display':'display','tab-settings-backup':'backup','tab-settings-family':'family-settings',
 'tab-family-assignment':'assignment'
};

function pathGuide(path,has){
 if(path.failure)return 'unavailable';
 if(path.page==='lesson'){
  if(path.index!=null)return 'path-question';
  return has('[data-exam-next]')?'exam-overview':'path-intro';
 }
 if(path.study){
  if(path.finished)return 'book-results';
  if(path.index<0)return 'book-intro';
  return has('[data-action="path-book-cover"]')?'book-recall':'book-question';
 }
 if(path.field)return has('.field-layout')?'field-question':has('[data-action="path-field-again"]')?'field-results':'field-example';
 if(path.round)return has('.drill-prompt')?'drill-question':'drill-results';
 if(path.trackKey)return 'drill-track';
 if(path.drills)return 'drill-shelf';
 return path.page==='program'?'path-program':'path-room';
}

export function pageTopic({ui,path,course,studio,academic,tab,has,activity}){
 if(panelGuides[tab])return panelGuides[tab];
 switch(ui.screen){
  case 'profiles':return ui.entering?'new-learner':'welcome';
  case 'onboard':return 'onboard';
  case 'entry':return ui.entryManual?'manual-level':'level-options';
  case 'starting':return 'starting';
  case 'placement':return has('[data-placement-item]')?'placement-controls':'placement-result';
  case 'help':return 'help-page';
  case 'home':case 'settings':case 'offline':case 'goals':case 'workshop':return ui.screen;
  case 'account':return has('[data-tabs="account"]')?'account':'guest-account';
  case 'family':return 'family-access';
  case 'guardian':return has('[data-tabs="family"]')?'family-learning':'family-start';
  case 'library':return 'learning';
  case 'journal':return 'progress';
  case 'review':return 'review';
  case 'checks':return has('[data-form="personal-check"]')?'check-controls':has('.evidence-list')?'check-results':'check-start';
  case 'paths':return pathGuide(path,has);
  case 'workshops':return has('[data-action="context-retry"]')?'unavailable':
   has('[data-action="context-begin"]')?'context-read':has('[data-action="context-again"]')?'context-results':
   has('.context-lesson')?'context-question':'context-library';
  case 'course':
   if(course.page==='lesson'&&has('[data-action="course-resume"]'))return 'lesson-resume';
   if(course.page==='book-check'&&course.checkAnswers)return 'reader-results';
   return courseGuides[course.page];
  case 'studio':return studioGuides[studio.page]??'retell';
  case 'academic':
   if(academic.record)return 'exam-review';
   if(academic.set)return has('.exam-rehearsal')||has('.practice-clock')?'exam-clock':'exam-paper';
   if(!academic.track)return 'exam-track';
   if(tab==='tab-exam-'+academic.track+'-lessons')return 'exam-lessons';
   if(tab==='tab-exam-'+academic.track+'-checks')return 'exam-checks';
   if(tab==='tab-exam-'+academic.track+'-history')return 'exam-history';
   if(tab==='tab-exam-'+academic.track+'-plan')return 'exam-plan';
   return academic.catalog?.paper||academic.catalog?.type?'exam-matches':'exam-library';
  case 'quick':return ui.quick?.index<ui.quick?.ids.length?activity:'quick-finish';
  case 'atlas':case 'adventures':return 'adventure-library';
  case 'mission':
   if(ui.stage==='route')return 'route-game';
   if(ui.stage==='discovery')return 'discovery';
   if(ui.stage==='clue')return 'story-clue';
   return ui.stage==='activity'?activity:'adventure';
  case 'pictures':return 'pictures';
  case 'memory':return has('[data-memory-complete="true"]')?'memory-finish':'memory';
  case 'little':
   if(ui.pictureStory)return ui.pictureStory.finished?'shared-finish':ui.pictureStory.book?'shared-reader':'shared-shelf';
   if(has('.little-finished'))return 'picture-finish';
   return ui.little?'picture-'+ui.little.mode:'picture-menu';
 }
}
