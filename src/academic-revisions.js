// Revisions operate on copies of the licensed extract specifications. Old papers
// still assemble from the untouched v1 data, including the old order of choices.
const edits = {
  'ielts-the-daily-rise-of-the-sea': [['the Moon’s differential force','the differential force exerted by the Moon']],
  'toeic-knowing-the-local-market': [['the same of that','the same as that']],
  'toeic-adapting-to-the-client': [['with real time information','using real-time information']],
  'toeic-existing-accounts': [
    ['is around serving the existing customer','involves serving existing customers'],
    ['repeat purchases, and upsell of existing products','repeat purchases, and opportunities to sell upgrades'],
    ['educating on product application','showing customers a practical application of the product']
  ],
  'toeic-claiming-a-rebate': [
    ['completes certain information','provides information'],
    ['as it is being offered at a perceived cheaper price','because the perceived cost is lower']
  ],
  'toeic-recording-expenses': [
    ['given the solitary nature of the sales professional, it is typically prone to happen more often with them','the solitary nature of some sales work typically makes it harder to detect'],
    ['the work of the sales professional is fairly independent from','a sales professional is often independent of']
  ],
  'school-reading-actively': [
    ['Plan to spend at least twice as long to read actively than to read passages without taking notes or otherwise marking select elements of the text.',
     'Reading actively can take twice as long as reading without taking notes or marking key points.']
  ],
  'school-time-and-the-verb': [
    ['In every English variety, the form of the verb changes to indicate whether something is happening currently or has happened already.',
     'In any variety of English, verb forms can indicate whether something is happening currently or has already happened.'],
    ['If an action or description occurs now or occurs regularly, in the present time, writers use the present tense.',
     'A description of a regular action often uses the simple present tense.'],
    ['Conversely, if the action occurred in the past and no longer occurs, writers use the past tense.',
     'For a past habit that no longer continues, writers can use the simple past tense.']
  ],
  'toefl-the-paths-of-comets': [
    ['than those of the asteroids','than asteroids do'],
    ['perihelion, the comets','perihelion, the point in the orbit closest to the Sun, the comets']
  ],
  'toefl-models-and-predictions': [
    ['and are known to be complex mathematically','yet the mathematics involved can be complex']
  ],
};

// Keep the source word constraints. More than one word in the old extracts
// fitted several of the notes, even after reading the whole paragraph.
const noteEdits = {
  'ielts-life-on-land-and-in-water': {
    4:'Warmer water can hold more dissolved oxygen than cold water.',
    5:'The passage compares capacity. It is cold water that can hold more dissolved oxygen.',
    6:'Bài so sánh khả năng hòa tan khí. Nước lạnh có thể chứa nhiều ôxy hòa tan hơn.'
  },
  'ielts-flexible-interviews': {2:'The researcher can spend more time on a smaller part of the main topic, called a *subtopic*.'},
  'ielts-recruiting-for-a-team': {0:'The aim of selection is to identify the best *candidates* for a job. Use the plural form.'},
  'ielts-writing-from-memory': {0:'A memoir may describe incidents from a particular *period* of time.'},
  'ielts-proposing-a-solution': {
    0:'In the opening sentence, the writer calls for at least one *workable* solution.',
    2:'In the final sentence, one point of disagreement is whether the solutions are *viable*.'
  },
  'ielts-the-shape-of-a-paragraph': {
    0:'As well as developing an idea, a paragraph can take the discussion in a new *direction*.',
    1:'An overly short paragraph may lack examples as well as *evidence*.'
  },
  'ielts-opening-an-academic-paper': {1:'Alongside “subject”, the writer uses the word *stance* for a position on that subject.'}
};

// The first occurrence is sometimes a definition or a list of possibilities.
// Pin the sentence that actually supports the note, even on the earlier paper.
export const noteEvidence = {
  'ielts-recruiting-for-a-team': {personality:'harder to change'},
  'ielts-the-shape-of-a-paragraph': {long:'readers can lose', evidence:'it often lacks'},
  'ielts-pronouns-and-groups': {singular:'acts as a single unit', members:'add the word'},
  'ielts-a-giant-planet-s-field': {interplanetary:'dominates over'}
};

// Condense the adapted checkpoint extracts, remove cross-document answer
// leaks, and avoid asking learners for the same word twice on one paper.
const checkpointText = {
  'toeic-recruiting-the-right-person':
    'Finding the right person for the job is an important part of a sales manager’s role. Managers often look for recent college graduates to fill sales positions. In addition, they may recruit people with sales experience and train them in the products and regulations of the industry. Either way, finding the right mix of skills can be challenging.',
  'toeic-making-expectations-clear':
    'For a sales team to be effective, its members must understand how their performance will be assessed. Managers can set objectives for individuals as well as for the entire team. They usually set revenue goals for a specific period and explain clearly how progress will be measured. They may also set targets for attracting new customers and retaining existing ones.',
  'toeic-keeping-experienced-staff':
    'Hiring and training a sales team can be expensive for companies. A manager should specify the skill requirements for each vacancy and decide how much product knowledge applicants need. Good time management is valuable in a job that involves many appointments. Successful salespeople also tend to show initiative and empathy and to maintain a network of contacts.',
  'toeic-when-goods-can-spoil':
    'The journey from factory to shop can look quite different for fresh juice and for crackers. The juice needs to stay cold throughout the journey. Temperature control is therefore one of the most important factors in choosing a partner. For companies that make perishable goods, the choice depends on how well that partner can store, handle and transport the goods.',
  'toeic-comparing-sales-channels':
    'Revenue alone tells a supplier little about a partner’s ability to operate profitably. A partner may generate high sales but fail to control distribution costs effectively. The supplier must ultimately decide whether the partnership can meet its financial goals. A high volume of orders may be of little benefit if the cost of shipping them leaves no margin.',
  'toeic-a-retailer-s-own-products':
    'A retailer may sell its own brand of a product alongside a national brand. This gives consumers a choice of price points. The store brand is typically the less expensive of the two. By offering various brands in a single category, a retailer can reach more than one segment of the market.',
  'school-a-claim-needs-support':
    'A position paper needs reasoning and evidence to support its central claim. By offering strong support, writers seek to persuade their audience to accept a viewpoint or take action. In a college class, the audience usually consists of an instructor and classmates. Outside an academic setting, anyone might read the argument, including employers, colleagues and neighbours.',
  'school-taking-a-position':
    'People present a position in everyday life, whether they are persuading a friend to try a restaurant or asking a supervisor to change their work schedule. The reasons they give show the importance of the issue to them. This skill is also valuable in public life. Letters to the editor express opinions on current events. Local government departments, public organizations and political campaigns may all present detailed views on one side of a debate.',
  'school-changing-a-reader-s-mind':
    'The purpose of a position paper is to persuade readers to adopt a viewpoint. Choose a debatable issue and support your thesis with reasons that your audience will find convincing. In addition, consider the language your audience is comfortable with. A formal style is generally acceptable in a research setting, but you may have good reasons for challenging that convention.',
  'school-rules-of-social-life':
    'Many social expectations operate at a cultural level. Young people learn about these expectations by watching others. In some schools, for instance, students attach considerable importance to dating and romantic relationships. New students may quickly sense pressure to have a significant other, even if they have no interest in dating. Leaving formal education can bring a new set of expectations.',
  'toefl-when-a-plan-changes':
    'Schedules often need to change. Experienced project managers know that something unexpected nearly always happens. One approach is to leave a little extra time for each task. In essence, managers are planning for problems, mistakes or delays before work begins. A small allowance will often ensure that a single issue does not derail the entire project.',
  'toefl-what-motivates-us':
    'Motivation can influence how students approach a difficult task. Their reasons for studying may make the difference between success and failure. A strong personal reason can enable you to engage with learning material in a way that not only suits your needs but also gives you a sense of ownership over your learning.'
};
const newTargets = {
  'toeic-a-retailer-s-own-products':['consumers','choice','typically','various'],
  'school-changing-a-reader-s-mind':['purpose','readers','convincing','addition','generally']
};

const wordForms = {
  organization:['organisation'], organizations:['organisations']
};
export function acceptedForms(word) {
  return [word,...(wordForms[word]??[])];
}

const shortId = id => id.replace(/-v1$/,'');
function reviseFragment(old) {
  const id=shortId(old.id), targets=[...(newTargets[id] ?? old.targets)];
  let text=checkpointText[id] ?? old.text;
  for(const [from,to] of edits[id]??[]) {
    if (!text.includes(from)) throw Error('Missing sentence to edit in '+id);
    text=text.replace(from,to);
  }
  Object.assign(targets,noteEdits[id]);
  return {...old,text,targets};
}

export function revisedExtract(track,old) {
  const key=shortId(old.id);
  const variant=track==='school' && old.targets?.some(w=>wordForms[w]);
  if(track!=='toeic' && !variant && !noteEdits[key] && !edits[key] &&
    !old.extracts?.some(f=>checkpointText[shortId(f.id)]) && !checkpointText[key]) return null;
  const revised=old.extracts ? {...old,extracts:old.extracts.map(reviseFragment)} : reviseFragment(old);
  return {...revised,id:key+'-v2',previous:old.id};
}

// One lexical competitor in addition to two form distractors. With the same
// part of speech available, the reader must check meaning as well as syntax.
const competitors = {
  ability:'intention', accurately:'occasionally', actively:'independently', activities:'expenses',
  activity:'policy', addition:'contrast', advertising:'packaging', analysis:'summary',
  application:'description', attention:'permission', audience:'presenter', availability:'reliability',
  behavior:'reputation', benefits:'costs', brand:'price', brands:'policies', choice:'offer',
  clearly:'recently', closely:'briefly', collection:'storage', common:'temporary', communication:'production',
  companies:'consumers', competitive:'financial', complexity:'popularity', conditions:'decisions',
  consideration:'accountability', consumer:'supplier', consumers:'suppliers', context:'purpose',
  convenient:'affordable', coverage:'capacity', critical:'optional', current:'previous',
  currently:'previously', customers:'suppliers', decision:'price', decisions:'estimates',
  development:'research', different:'similar', directly:'partly', distribution:'production',
  diverse:'experienced', easier:'quicker', easily:'rarely', effective:'expensive', effectively:'regularly',
  effectiveness:'duration', effects:'estimates', elements:'costs', emotions:'opinions',
  employees:'employers', employers:'employees', engagement:'investment', environment:'budget',
  environmental:'economic', equal:'additional', essential:'optional', ethical:'financial',
  eventually:'immediately', example:'comparison', existing:'proposed', expansive:'limited',
  expectations:'instructions', experience:'estimate', external:'internal', facilities:'policies',
  factors:'forecasts', familiar:'satisfied', flexibility:'stability', freedom:'responsibility',
  frequently:'recently', generally:'occasionally', geographical:'political', goals:'figures',
  helpful:'costly', highly:'partly', important:'ordinary', impossible:'unlikely', independent:'dependent',
  industry:'product', information:'permission', intensive:'selective', interactions:'obligations',
  interesting:'preliminary', internal:'external', introduction:'decline', knowledge:'preference',
  location:'schedule', longer:'sooner', loyalty:'awareness', major:'minor', management:'production',
  market:'industry', materials:'payments', message:'payment', methods:'results', natural:'temporary',
  nature:'duration', offerings:'suppliers', online:'physical', opportunities:'requirements',
  opportunity:'obligation', organization:'occupation', organizations:'occupations', particularly:'partly',
  perceived:'fixed', personal:'public', physical:'digital', positive:'neutral', possible:'available',
  powerful:'limited', preference:'requirement', presentation:'estimate', process:'outcome',
  product:'customer', production:'delivery', products:'payments', promotional:'administrative',
  properly:'frequently', questions:'instructions', relationship:'disagreement', relationships:'differences',
  relatively:'consistently', requirements:'achievements', responsibilities:'opportunities',
  responsibility:'option', responsible:'available', result:'cause', role:'rule', significant:'temporary',
  similar:'separate', simply:'partly', singular:'familiar', situation:'solution', smaller:'larger',
  specifically:'frequently', strategic:'temporary', strategies:'outcomes', strength:'cost', success:'failure',
  successful:'profitable', system:'requirement', traditionally:'recently', typically:'occasionally',
  ultimately:'initially', universal:'individual', usually:'rarely', variations:'similarities',
  variety:'total', various:'identical', varying:'fixed'
};

// Avoid a distractor that fits as well as the key once the definitions are
// removed. These options belong to the exact contexts in the reserved texts.
const checkpointOptions = {
  important:['importance','importantly','import'], role:['roll','rule','routine'],
  addition:['additional','adding','additionally'], industry:['industrial','industrially','industrialise'],
  effective:['effectiveness','effectively','effect'], usually:['usual','usage','useful'],
  goals:['grows','grown','growing'], clearly:['clearest','clearing','clarity'],
  companies:['compete','competitive','competing'], requirements:['required','requiring','requires'],
  knowledge:['knowledgeable','knowingly','known'], management:['managed','manages','managerial'],
  different:['difference','differently','differ'], factors:['factored','factoring','factual'],
  ability:['able','ably','enable'], distribution:['distributes','distribute','distributed'],
  effectively:['effective','effectiveness','effects'], ultimately:['ultimate','ultimatum','ultimatums'],
  consumers:['consumes','consume','consumed'], choice:['choosing','chooses','chosen'],
  typically:['typical','type','types'], various:['variety','varies','vary']
};
export function revisedOptions(fragment,word,former,checkpoint) {
  const choices = checkpoint ? [...checkpointOptions[word]] : [...former.slice(0,2), competitors[word]];
  // A stable shuffle, including distractors. Keep the same screen order on
  // resume, review and restore. No learner information is part of the seed.
  choices.push(word);
  let n=2166136261;
  for(const c of fragment.id+'|'+word) n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;
  for(let i=3;i>0;i--){
    const k=(n>>>8)%(i+1);
    [choices[k],choices[i]]=[choices[i],choices[k]];
    n=Math.imul(n^n>>>16,2246822519)>>>0;
  }
  return choices;
}

export function senseInContext(fragment,word,entry) {
  const id=shortId(fragment.id);
  if(word==='application'&&id==='toeic-existing-accounts') return ['apply','n','a practical use of something','cách sử dụng trong thực tế'];
  if(word==='longer'&&fragment.text.includes('no longer')) return ['long','r','part of “no longer”, meaning that something has ceased to be true','trong “no longer”, nghĩa là không còn nữa'];
  if(word==='longer'&&fragment.text.includes('takes longer')) return ['long','r','for a greater amount of time','lâu hơn'];
  if(word==='likely'&&/(?:is likely made|will likely be|You likely express)/.test(fragment.text)) return ['likelihood','r','probably','có lẽ'];
  if(word==='intensive'&&id==='toeic-choosing-a-few-retailers') return ['intensity','a','covering as many outlets as possible','phủ rộng đến tối đa các điểm bán'];
  if(word==='significant'&&fragment.text.includes('significant other')) return ['significance','a','part of “significant other”, a person’s romantic partner','trong “significant other”, nghĩa là người yêu hoặc bạn đời'];
  if(word==='physical'&&fragment.text.includes('physical store')) return ['physically','a','in a building people can visit','có địa điểm thực tế để khách ghé thăm'];
  if(word==='physical'&&fragment.text.includes('physical locations')) return ['physically','a','in a place people can visit','có địa điểm thực tế để khách ghé thăm'];
  return entry;
}
