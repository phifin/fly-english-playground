import {foldTerms} from './lesson-search.js';

export const normalize=text=>foldTerms(text).replace(/\b(part|phan)([567])\b/g,'$1 $2');
const words=text=>normalize(text).split(' ').filter(Boolean);
const names=title=>Array.isArray(title)?title:[title];

// A sorted vocabulary supports prefixes without materialising every possible
// prefix of every title. Start with the smallest posting range for AND queries.
export function indexLessons(groups){
 const rows=[],postings=new Map(),types=new Map();
 for(const {kind,label,tag,terms,rows:items} of groups){
  const common=words([...label,tag,terms].join(' '));
  for(const [id,title,level='',keywords='',skills=[]] of items){
   const titles=names(title).map(normalize);
   const tokens=new Set([...common,...words([...titles,level,keywords].join(' '))]);
   if(kind==='type')types.set(tag+'/'+id,tokens);
   for(const key of skills)for(const word of types.get(tag+'/'+key)??[])tokens.add(word);
   const position=rows.length;
   rows.push({hit:{kind,label,tag,id,title,level},titles,skills});
   for(const word of tokens){
    if(!postings.has(word))postings.set(word,[]);
    postings.get(word).push(position);
   }
  }
 }
 const vocabulary=[...postings.keys()].sort();
 function prefix(term){
  let lo=0,hi=vocabulary.length;
  while(lo<hi){
   const mid=(lo+hi)>>>1;
   if(vocabulary[mid]<term)lo=mid+1;else hi=mid;
  }
  const lists=[];
  let count=0;
  for(let i=lo;vocabulary[i]?.startsWith(term);i++){
   const list=postings.get(vocabulary[i]);
   count+=list.length;lists.push(list);
  }
  return {lists,count};
 }
 return {rows,prefix,vocabulary};
}

function candidates(index,terms){
 const ranges=terms.map(index.prefix).sort((a,b)=>a.count-b.count);
 if(!ranges[0]?.count)return [];
 let ids;
 for(const {lists} of ranges){
  const next=new Set();
  for(const list of lists)for(const id of list)if(!ids||ids.has(id))next.add(id);
  if(!next.size)return [];
  ids=next;
 }
 // Stable tie breaking independent of shard or posting-list boundaries.
 return [...ids].sort((a,b)=>a-b);
}

// Scope is explicit: no profile, popularity, click log or journal in the index.
export function suggestions(indexes,query,scope={},limit=7){
 const phrase=normalize(query);
 if(!phrase)return [];
 const terms=[...new Set(phrase.split(' '))],best=[];
 const allowed=scope.ids&&new Set(scope.ids);
 for(const index of indexes){
  for(const i of candidates(index,terms)){
   const {hit,titles,skills}=index.rows[i];
   const {kind,id,level,tag}=hit;
   if(scope.kinds&&!scope.kinds.includes(kind)||scope.tag&&scope.tag!==tag||scope.level&&scope.level!==level)continue;
   if(kind==='type'){
    if(scope.types&&!scope.types.includes(id))continue;
   }else if(allowed&&!allowed.has(id))continue;
   if(scope.type&&kind==='paper'&&!skills.includes(scope.type))continue;
   // Prefer a complete title or an explicit type over a word in a description.
   let score=kind==='track'?85:kind==='type'?75:kind==='field'?0:5;
   const target=terms.length>1&&(level||tag)?terms.filter(term=>term!==tag&&term!==level.toLowerCase()).join(' ')||phrase:phrase;
   for(const title of titles){
    const value=title===target?130:title.startsWith(target)?95:title.includes(' '+target)?80:0;
    if(value)score=Math.max(score,value+(kind==='type'?30:kind==='track'?40:0));
   }
   if(best.length===limit&&score<=best.at(-1).score)continue;
   let pos=best.length;
   while(pos&&best[pos-1].score<score)pos--;
   best.splice(pos,0,{hit,score});
   if(best.length>limit)best.pop();
  }
 }
 return best.map(r=>r.hit);
}
