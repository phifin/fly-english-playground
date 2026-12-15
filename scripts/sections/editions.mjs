// A learner may skip a correction or use an older public release after rollback.
// Exercise multi-step family history in a separately scoped catalogue.
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {apply,atomic} from '../catalogue/register.mjs';
import {publication,anchor} from '../catalogue/publish.mjs';
import {availablePapers,preparePapers,lookupSet,loadPaper} from '../../src/academic-catalogue.js';
import {examProgress,trackSkills} from '../../src/academic-session.js';

const dir=mkdtempSync(join(tmpdir(),'atlas-editions-'));
const original=JSON.parse(readFileSync('content/sources/exams/checkpoints.ndjson','utf8').trim().split('\n')[0]);
const reason='Isolated immutable paper family regression fixture.';
const ids=['sample-paper-v1','sample-paper-v2','sample-paper-v3'];
try{
  const heads=ids.map((id,i)=>{
    const row=structuredClone(original);
    row.id=id;row.version=i+1;row.body.id=id;
    if(i)row.supersedes=ids[i-1];
    row.body.items[0].keys=['word'+i];
    const path=join(dir,'sources/fixtures/'+id+'.ndjson');
    atomic(path,JSON.stringify(row)+'\n');
    return apply(dir,'accept',[path],reason).head;
  });
  const rollback=process.argv.includes('--rollback');
  if(rollback)apply(dir,'restore',[heads[0]],reason);
  const active=ids[rollback?0:2],previous=ids[rollback?2:0];
  const directory=join(dir,'out');
  const {document}=publication({base:dir,directory});
  atomic(join(directory,anchor),document);
  globalThis.document={baseURI:'https://example.invalid/atlas/'};
  globalThis.fetch=async path=>new Response(readFileSync(join(directory,path)));
  const session=(id,n)=>({at:new Date(n*1000).toISOString(),id:'open'+n,kind:'mission',
    payload:{experience:'academic-open-v1',setId:id,sessionId:'study'+n}});
  const answers=original.body.items.map((q,i)=>i?q.keys[0]:'word'+ids.indexOf(previous));
  const saved={at:new Date(2000).toISOString(),id:'done',kind:'mission',payload:{experience:'academic-practice-v1',
    setId:previous,sessionId:'study1',answers,conditionsVersion:1,supported:false,resumed:false}};
  const events=[session(previous,1),saved];
  assert(await preparePapers(events,false));
  assert.deepEqual(availablePapers().filter(p=>p.indexed).map(p=>p.id),[active]);
  assert.equal(lookupSet(previous).supersededBy,active);
  assert.equal(lookupSet(active),undefined,'A previous score must not fetch the unopened reserved paper');
  const progress=examProgress(events);
  assert.equal(progress.history[0].result.score,answers.length);
  assert.equal(progress.history[0].evidence,'superseded');
  assert.equal(progress.seen.has(active),true);
  assert.deepEqual(trackSkills(progress.history),[]);
  await loadPaper(active);
  const reopened=examProgress([...events,session(active,3)]);
  assert.equal(reopened.active.get(active).familiar,true);
  assert.equal(reopened.history[0].result.score,answers.length);
  assert.notEqual(lookupSet(active).items[0].keys[0],answers[0]);
}finally{rmSync(dir,{recursive:true,force:true});}
