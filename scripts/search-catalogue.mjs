// Public discovery metadata only. Never serialize a lesson, a prompt or a learner record.
import {academicSets} from '../src/academic-content.js';
import {examPaths,paperGuide,typeKeywords,warmupLabel} from '../src/academic-discovery.js';
import {courseUnits} from '../src/course-bank.js';
import {expressionUnits} from '../src/course-expressions.js';
import {listeningUnits} from '../src/course-listening.js';
import {lessonText} from '../src/course-discovery.js';
import {grammarNotes} from '../src/grammar-notes.js';
import {readingBooks} from '../src/reading-books.js';
import {units,paths} from '../src/path-model.js';
import {titleFor} from '../src/path-view.js';
import {studyTerms,coreSkills,extractEntries,shelves} from '../src/book-study.js';
import {fieldKinds,strands} from '../src/field-tasks.js';
import {retiredFields} from '../src/field-library.js';
import {topics} from '../src/language-workshops.js';
import {areas,contexts} from '../src/drill-tasks.js';
import {dialogues,recordings,narrations} from '../src/studio-practice.js';

const pair=fn=>[fn((en)=>en),fn((en,vi)=>vi??en)];
const join=(a,b)=>a.map((text,i)=>text+' · '+b[i]);

// Keep repeated terms on the group instead of copying them into every title.
export function searchCatalogue({listings,extracts},read){
 const packs={};
 function group(pack,kind,label,tag='',terms=''){
  const rows=[];
  (packs[pack]??=[]).push({kind,label,tag,terms,rows});
  return (id,title,level='',keywords='',types=[])=>{
   const row=[id,title,level,keywords,types];
   while(row.length>2&&!row.at(-1)?.length)row.pop();
   rows.push(row);
  };
 }
 const sets=academicSets.filter(s=>!s.checkpoint).map(s=>({...s,summary:paperGuide(s)}));
 for(const p of listings.paper)if(p.active&&!p.summary.checkpoint)sets.push({...p,track:p.summary.track});
 for(const [track,path] of Object.entries(examPaths)){
  const papers=sets.filter(p=>p.track===track);
  const label=track==='school'?[path.label,'Thi chuyên Anh']:[path.label,path.label];
  const category=group('exams','track',['Exam practice','Luyện thi'],track);
  category(track,label,'',path.section);
  const type=group('exams','type',label,track);
  const paper=group('exams','paper',label,track,path.section);
  for(const id of new Set(papers.flatMap(p=>p.summary.types))){
   const name=id==='vocabulary'?warmupLabel:path.types[id];
   if(!name)throw Error('Missing question type '+track+'/'+id);
   type(id,name,'',typeKeywords[id]);
  }
  for(const {id,title,summary,level} of papers)paper(id,title,level,[summary.objective,...studyTerms({id})].join(' '),summary.types);
 }
 const course=group('study','course',['Everyday English','Tiếng Anh hằng ngày']);
 for(const u of [...courseUnits,...expressionUnits])course(u.id,u.title,u.level,lessonText(u));
 const listening=group('study','audio',['Listening','Luyện nghe']);
 for(const u of listeningUnits)listening(u.id,u.title,u.level,lessonText(u));
 const reading=group('study','reader',['Reading library','Thư viện bài đọc']);
 for(const b of readingBooks)reading(b.id,b.title,b.level,[b.topicVi,...b.intro,...b.words.flatMap(w=>[w.term,w.vi])].join(' '));
 const grammar=group('study','grammar',['Grammar handbook','Sổ tay ngữ pháp']);
 for(const note of grammarNotes)grammar(note.unit,note.title,note.level,note.pattern);
 const path=group('study','path',['Study paths','Lộ trình']);
 for(const u of units.values()){
  const name=paths.find(p=>p.lessons.includes(u))?.id;
  path(u.id,pair(t=>titleFor(u,t)),u.level,[name,...u.goal].join(' '));
 }
 const mission=group('study','mission',['Story adventures','Phiêu lưu qua truyện']);
 for(const m of read('atlas').missions)if(!m.retired)mission(m.id,[m.title.en,m.title.vi],m.level);
 const scene=group('study','scene',['Conversations','Luyện hội thoại']);
 for(const u of dialogues)scene(u.id,u.title,u.level,u.goal.join(' '));
 const clip=group('study','clip',['Dictation & shadowing','Nghe chép và nói theo']);
 for(const r of recordings)clip(r.id,r.label,r.level);
 const story=group('study','story',['Stories read aloud','Nghe kể chuyện']);
 for(const r of narrations)story(r.id,r.title);
 const skills=new Map(coreSkills);
 for(const {active,summary:{skill}} of listings.lesson)if(active&&skill)skills.set(skill.id,skill.title);
 for(const kind of ['lesson','listening','extract']){
  const book=group('books',kind,shelves[kind]);
  for(const r of (kind==='extract'?extractEntries(extracts):listings[kind])){
   if(!r.active)continue;
   const {goal,skill}=r.summary;
   const title=kind==='extract'?join(r.title,goal):r.title;
   book(r.id,title,r.level,[...r.paths,...studyTerms(r),...r.skills.flatMap(k=>skills.get(k)??[k]),...(goal??[]),...(skill?.title??[])].join(' '));
  }
 }
 const byTopic=new Map();
 for(const [id,topic,title,level,,,,terms] of read('workshops/index')){
  if(!byTopic.has(topic))byTopic.set(topic,group('context','context',topics[topic].slice(0,2),topic));
  byTopic.get(topic)(id,title,level,terms);
 }
 const fields=new Map();
 for(const [id,kind,title,level] of read('fields/catalog')){
  if(retiredFields.has(id))continue;
  const {strand}=fieldKinds[kind];
  if(!fields.has(strand))fields.set(strand,group('fields','field',strands[strand],strand));
  fields.get(strand)(id,title,level);
 }
 const drill=group('drills','drill',['Focused practice','Luyện theo kỹ năng']);
 for(const [area,context,level] of read('drills/index').tracks)
  drill([area,context,level].join('-'),join(areas[area].slice(0,2),contexts[context]),level);
 return packs;
}
