import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

test('additional exam editions publish, decode, score, resume, and show their evidence',()=>{
  // Keep fetch, the index and the lazy edition map isolated from bundled-only
  // regression tests run with --test-isolation=none.
  const text=execFileSync(process.execPath,['scripts/sections/check.mjs'],{
    cwd:fileURLToPath(new URL('..',import.meta.url)),encoding:'utf8'
  });
  const report=JSON.parse(text);
  assert(report.ordinary>=8000);
  assert(report.reserved>=180);
  assert(report.sections>=2);
  assert.equal(report.proofs,report.ordinary+report.reserved);
  assert(report.independentPractice>=150);
  assert.equal(Object.keys(report.tracks).length,4);
});

test('an editable highlight includes its visible label in the accessible name and escapes source text',async()=>{
  const {markedText}=await import('../src/passage-marks.js');
  const mark={start:0,end:11,note:''},en=first=>first,vi=(first,second)=>second;
  const text='A "B" & <C>';
  assert.match(markedText([mark],en)(text),/aria-label="A &quot;B&quot; &amp; &lt;C&gt; · Edit highlight 1"/);
  const render=markedText([mark],vi);
  assert.match(render('A '),/aria-label="A  · Sửa phần tô sáng 1"/);
  assert.match(render('"B" & <C>'),/aria-label="&quot;B&quot; &amp; &lt;C&gt; · Sửa phần tô sáng 1"/);
  assert(!markedText([mark],en,true)(text).includes('role="button"'));
});

test('a new opening pins the form rubric and option order without changing earlier sessions',async()=>{
  const {academicSets}=await import('../src/academic-content.js');
  const {academicResult,editionPolicy,examProgress,restorePaper,paperSubmission}=await import('../src/academic.js');
  const {paperOptions}=await import('../src/academic-paper.js');
  const {academicCorrection}=await import('../src/academic-review-evidence.js');
  function open(set,policy){
    const events=[{id:'start',at:'2026-01-01T00:00:00.000Z',kind:'mission',payload:{
      experience:'academic-open-v1',setId:set.id,sessionId:'opening',...policy
    }}];
    return restorePaper('reader',examProgress(events).active.get(set.id),true);
  }
  let revised=0, original=0, reordered=0, checked=0, clarified=0;
  for(const set of academicSets){
    const policy=editionPolicy(set);
    const current=open(set,policy),earlier=open(set,{});
    const choices=[];
    for (const [i,q] of set.items.entries()){
      checked++;
      const proof=academicCorrection(set,i);
      assert(proof.model||proof.excerpts.length,set.id);
      assert(proof.excerpts.every(x=>set.docs[x.doc].includes(x.text)));
      if(q.options?.length===4){
        const options=paperOptions(set,i,current);
        assert.deepEqual(options.toSorted(),q.options.toSorted());
        choices.push(options.indexOf(q.keys[0]));
        if(policy.paperPolicy){
          assert.deepEqual(paperOptions(set,i,earlier),q.options);
          assert.deepEqual(paperOptions(set,i,open(set,policy)),options);
        }
      }
      if(set.track!=='school'||!q.keys.includes('different'))continue;
      const form=new Map(set.items.map((question,n)=>['q'+n,i===n?'differing':question.keys[0]]));
      const saved=paperSubmission(earlier,set,form);
      assert(!academicResult(saved).correct[i]);
      const result=academicResult(paperSubmission(current,set,form));
      const changedClue=set.id==='school-community-and-leadership-check-v2';
      assert.equal(result.correct[i],Boolean(policy.paperPolicy&&!changedClue));
      if(changedClue){
        clarified++;
        assert.match(result.set.items[i].prompt,/meaning distinct/);
        assert(!q.prompt.includes('meaning distinct'));
      }else if(policy.paperPolicy){
        revised++;
        assert.equal(result.answers[i],'differing');
        const correction=academicCorrection(result.set,i,result.answers[i]);
        assert.equal(correction.key,'differing');
        assert(correction.excerpts.some(e=>e.parts?.some(p=>p.focus&&p.text==='differing')));
        assert(result.set.items[i].why.every(s=>s.includes('Differing')));
        assert(!academicResult(saved).correct[i]);
      }else original++;
      assert.deepEqual(q.keys,['different']);
    }
    if(choices.length>=6){
      for(let period=1;period<=4;period++)assert(!choices.every((n,i)=>n===choices[i%period]),set.id);
      if(policy.paperPolicy)reordered++;
    }
  }
  assert.deepEqual({revised,original,reordered,clarified,checked},{revised:8,original:4,reordered:2,clarified:1,checked:2007});
});

test('attempts stay on their own keys across two corrections and a release rollback',()=>{
  for(const args of [[],['--rollback']]){
    execFileSync(process.execPath,['scripts/sections/editions.mjs',...args],{
      cwd:fileURLToPath(new URL('..',import.meta.url)),encoding:'utf8'
    });
  }
});
