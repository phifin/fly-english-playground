import test from 'node:test';
import assert from 'node:assert/strict';
import {academicSets,academicSkills,academicTracks} from '../src/academic-content.js';
import {academicResult} from '../src/academic.js';
import extended from '../data/reviews/extended-blind.json' with {type:'json'};

// Separate response sheet, keyed by edition. A–D stand for displayed choices only.
const sheet = {
  ...Object.fromEntries(Object.entries(extended).map(([id,v])=>[id,v.map(x=>typeof x==='number'?String.fromCharCode(64+x):x)])),
  'tide-clock-v1': ['B','A','C','B','C','pole','notebook','plank','C'],
  'repair-index-v1': 'ABCABCACD',
  'shade-route-v1': ['A','B','C','D','D','wheel','bus','stretch','date'],
  'archive-silence-v1': ['A','B','C','B','A','C','A','B','D'],
  'office-sentences-v1': 'ABDCBCDB',
  'project-sentences-v1': 'CDCABCAD',
  'return-boxes-v1': 'BACD',
  'gallery-shifts-v1': 'CABD',
  'depot-visit-v1': 'ABCDB',
  'translation-order-v1': 'CABDC',
  'campus-notices-v1': 'BCADBC',
  'student-exchanges-v1': 'DBACBD',
  'field-sketch-v1': 'CADBAC',
  'street-names-v1': 'DBCADB',
  'map-letters-v1': ['ect','rity','bols','ains','ance','uced','rlap','ted'],
  'school-precision-v1': 'BCADBCAD',
  'school-derivation-v1': ['impartiality','inconclusive','reversibility','anonymity','consultation','deliberately','unprecedented','exclusively'],
  'school-recast-v1': ['not been','such was','little did we','were made to','no point','having copied','were the glass','no reference'],
  'school-connectors-v1': ['whereas','that','which','of','though','or','the','that'],
  'school-editor-v1': 'BCABDBCA',
  'school-argument-v1': 'BDCADBCA',
  'canal-tiles-check-v1': ['B','A','C','B','B','D','C','D','stands','cable','grip','A','C','B'],
  'school-journal-check-v1': ['B','C','A','D','B','justification','imperceptible','sequentially','relevance','unintended','not','in','far','be','not until Friday','with a view to','sooner had I','in lieu of'],
  'print-room-check-v1': 'BCADBCABDCAB',
  'replica-check-v1': ['C','A','D','B','C','D','A','C','B','ate','are','orded']
};
const originalIds = ['roof-v1','labels-v1','courier-v1','training-v1','forms-v1','rewrites-v1'];
const firstBanks = academicSets.filter(set=>!set.sources);
const newSets = firstBanks.filter(set=>!originalIds.includes(set.id));


test('the ordinary academic catalogue exposes the reviewed editions and task labels',()=>{
  assert.deepEqual(newSets.map(s=>s.id).sort(),Object.keys(sheet).sort());
  assert.equal(new Set(academicSets.map(s=>s.id)).size,academicSets.length);
  for(const [id,questions,sets] of [['ielts',46,6],['toeic',43,8],['toefl',32,5],['school',58,8]]){
    const track=firstBanks.filter(s=>s.track===id&&!s.checkpoint);
    assert.ok(academicTracks[id]);
    assert.equal(track.length,sets);
    assert.equal(track.reduce((sum,s)=>sum+s.items.length,0),questions);
  }
  for(const set of newSets){
    assert.equal(set.format.length,2,set.id);
    assert.ok(set.docs.every(p=>p.trim()===p&&p.length>25),set.id);
  }
});

for(const set of newSets){
  test(set.id+' accepts the stimulus-based response sheet and valid alternatives',()=>{
    const answers=[...sheet[set.id]].map((response,i)=>{
      const item=set.items[i];
      return item.options ? item.options[response.charCodeAt(0)-65] : response;
    });
    assert.equal(answers.length,set.items.length);
    const payload={experience:'academic-practice-v1',setId:set.id,answers};
    const correct=academicResult(payload).correct;
    for(const [i,item] of set.items.entries()){
      const name=set.id+' #'+(i+1);
      assert.equal(correct[i],true,name+': '+answers[i]);
      assert.ok(academicSkills[item.skill],name);
      assert.equal(item.why.length,2,name);
      for(const explanation of item.why){
        assert.ok(explanation.length>=28&&explanation.normalize('NFC')===explanation,name);
      }
      if(item.options){
        assert.equal(new Set(item.options.map(o=>o.toLowerCase())).size,item.options.length,name);
        assert.ok(item.options.includes(item.keys[0]),name);
      }
      if(item.prompt.includes('ONE WORD from the passage')){
        assert.match(item.keys[0],/^\p{L}+$/u,name);
        assert.match(set.docs.join(' ').toLowerCase(),new RegExp('(?<!\\p{L})'+item.keys[0]+'(?!\\p{L})','u'),name);
      }
      if(item.skill==='syntax'&&item.prompt.includes(' → ')){
        const [,word,count]=item.prompt.match(/^(\w+) · (\d+) words/);
        for(const key of item.keys){
          assert.equal(key.split(' ').length,Number(count),name);
          assert.ok(key.split(' ').includes(word.toLowerCase()),name);
        }
      }
      for(const key of item.keys){
        const submitted=answers.with(i,'  '+key.toUpperCase()+'  ');
        assert.equal(academicResult({...payload,answers:submitted}).correct[i],true,name);
      }
    }
    assert.equal(academicResult({...payload,answers:answers.with(0,'wrong answer')}).score,answers.length-1);
    assert.equal(academicResult({...payload,answers:answers.slice(1)}),null);
  });
}

test('letter-completion gaps match the connected passage, actual words and number of letters',()=>{
  const set=newSets.find(s=>s.id==='map-letters-v1');
  const words=['select','priority','symbols','explains','distance','reduced','overlap','omitted'];
  const matches=[...set.docs.join(' ').matchAll(/\[(\d+)\] ([a-z]+)(_+)/g)];
  assert.equal(matches.length,words.length);
  for(const [i,[,number,prefix,blanks]] of matches.entries()){
    const suffix=sheet[set.id][i];
    assert.equal(Number(number),i+1);
    assert.equal(prefix+suffix,words[i]);
    assert.equal(blanks.length,suffix.length);
  }
});

test('reserved checkpoints have separate stimuli, an editorial time target and complete transformations',()=>{
  const checkpoints=academicSets.filter(s=>s.checkpoint);
  assert.deepEqual(checkpoints.filter(s=>!s.sources).map(s=>[s.id,s.items.length,s.targetMinutes]),[
    ['canal-tiles-check-v1',14,20],['school-journal-check-v1',18,25],
    ['print-room-check-v1',12,15],['replica-check-v1',12,15],
    ['museum-wait-check-v1',14,20],['linen-orders-check-v1',14,15],
    ['sound-lab-check-v1',18,18],['panel-vote-check-v1',16,25]
  ]);
  const practice=new Set(academicSets.filter(s=>!s.checkpoint).flatMap(s=>s.docs));
  const oldPrompts=new Set(academicSets.filter(s=>!s.checkpoint).flatMap(s=>s.items.map(i=>i.prompt)));
  for(const set of checkpoints){
    set.docs.forEach(p=>assert.equal(practice.has(p),false,set.id));
    set.items.forEach(item=>assert.equal(oldPrompts.has(item.prompt),false,item.prompt));
  }
  const school=checkpoints.find(s=>s.track==='school');
  const completed=school.items.slice(-4).map(item=>item.prompt.split(' → ')[1].replace('___',item.keys[0]));
  assert.deepEqual(completed,[
    'It was not until Friday that the cast heard the revised lines.',
    'They widened the doorway with a view to improving access.',
    'No sooner had I closed the case than I heard a knock.',
    'The actor accepted two tickets in lieu of payment.'
  ]);
  const gaps=checkpoints.find(s=>s.id==='replica-check-v1').docs.at(-1);
  const words=[...gaps.matchAll(/\[(1[0-2])\] ([a-z]+)(_+)/g)].map(([,n,stem,blanks])=>{
    const suffix=sheet['replica-check-v1'][Number(n)-1];
    assert.equal(suffix.length,blanks.length);
    return stem+suffix;
  });
  assert.deepEqual(words,['locate','compare','recorded']);
});

