// A conservative second pass on licensed excerpts. Run without --stage to
// inspect scope first. Only stage a new edition, never rewrite accepted books.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {root} from './register.mjs';
import {readBook} from './volumes.mjs';

const concerns = [
  ['missing words', /\b(?:despite (?:is|was|are|were|has|have)|(?:from|with|using|into|for|on) (?:set|combination|pair|variety|mixture|number) of|absence of (?:hind|front) (?:toe|leg|foot)|side-by-side room arrangement|(?:is|was) (?:second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)-(?:busiest|largest|highest|most|longest))\b/i],
  ['number or agreement', /(?<!-)\b(?:(?:two|three|four|five|six|seven|eight|nine|(?<!big )ten|several|many|various) (?:different )?(?:public |private )?(?:school district|university|school|building|village|town|island|river|airport|branch|place|location|city|region|year|day|member)|there (?:is|was) (?:several|two|three|four|five|many) [a-z]+s|(?:they|we|these|those) (?:has|is|was)|(?:there|which) are a (?:single|small|large) (?:town|village|school))\b(?=[,.]| (?:are|were|in|of|to|have|which|with|that|was|is|from|on|for|at|by|before|later|early|ago)\b)/i],
  ['doubled word or faulty determiner', /(?<!-)\b(?:an (?:small|large|new|single|local|full|private|traditional|national|major|long|recent|second)|a (?:important|example|area|island|early|official|additional|independent|international|original|annual|active|individual|unusual)|the (?:a|an|their|its) (?:large|new|small|first)|(?:a|an) the (?:first|new|other)|(?:is are|is has|are is|was is|were is|were was|is were|have has|has have|have been been|can can be))\b/i],
  ['truncated or repetitive prose', /^(?:First [^,.]{1,45}, which [^,.]+, and [^,.]{1,42}, which [^,.]+\.|To ([a-z]{4,}) [^,.]{1,72}, .+ to \1\.)$/i],
  ['possible abbreviation break', /\b(?:Mt|Dr|Mr|Mrs|Prof|Rev|Gen|Capt|Col|Lt|Sgt|Hon|Gov|Sen|St|Ft|No|Nos|Vol|Figs?|Dept|Asst|Pres|Maj|Brig|Supt|Ms|Messrs|approx|ca|vs|pp|[cp])\.$/],
  ['letter order', /\bteh\b/],
  ['awkward context', /\b(?:commutates of|where two streets crossed that|is oddly oriented|near the village is flowing|the shape is dissimilar to any other|has been later dismissed|shankha, wishing|became a part the|from the (?:from|in|of) the|consists of of|considered as one the|infront of|alongwith|alot of|upto the|seperate|recieve|occured|existance|accomodate|wich is|achived|developement|succesful|severals|untill|maintainance|commonly refered to)\b/i],
];
const [stem,flag] = process.argv.slice(2);
assert(stem && /^[a-z0-9-]+$/.test(stem) && (!flag || flag==='--stage'));
const initial=join(root,'batches',stem+'.json');
const next=join(root,'batches',stem+'-reviewed.json');
const edition=JSON.parse(readFileSync(initial));
const report={source:edition.id, reviewed:0, excluded:0, questions:0, booksChanged:0, reasons:{},examples:{}};
const books=[];
for(const info of edition.books){
  const [sha,subject,n,,previous=[]]=info;
  const original=JSON.parse(gunzipSync(readBook(root,sha)));
  assert.equal(n+previous.length,original.length);
  const rows=[],omit=[],skipped=new Set(previous);
  for(const [index,row] of original.entries()){
    if(skipped.has(index)){omit.push(index);continue;}
    report.reviewed++;
    const reason=concerns.find(([,pattern])=>pattern.test(row[2]))?.[0];
    // Distinguish proper names and embedded clauses such as "where it was is ...".
    const relative=reason?.startsWith('doubled')
      && /\b(?:when|where|what|which|that|who|how|as) [^,.]{1,40} (?:was is|is has|are is|were is|is were)\b/i.test(row[2]);
    const name=reason?.startsWith('number') && /\b(?:University of [A-Z]|City of [A-Z]|Chatham Two building|day to day)\b/.test(row[2]);
    if(!reason || relative || name){rows.push(row);continue;}
    omit.push(index);
    report.excluded++;
    report.questions+=row[3].length;
    report.reasons[reason]=(report.reasons[reason]??0)+1;
    const examples=report.examples[reason]??=[];
    if(examples.length<150)examples.push(row[2]);
  }
  if(n===rows.length){books.push(info);continue;}
  report.booksChanged++;
  if(!rows.length)continue;
  const counts={};
  for(const row of rows)for(const [mode] of row[3])counts[mode]=(counts[mode]??0)+1;
  books.push([sha,subject,rows.length,counts,omit]);
}
if(flag){
  assert(report.excluded>0 && books.length);
  const updated={...edition,id:edition.id+'-r2',supersedes:edition.id,books};
  const text=JSON.stringify(updated,null,1)+'\n';
  if(existsSync(next))assert.equal(readFileSync(next,'utf8'),text,'Use a fresh revision file');
  else writeFileSync(next,text,{flag:'wx'});
}
console.log(JSON.stringify(report,null,2));
