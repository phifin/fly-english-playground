// Fixed word locations in the two reviewed CC BY-SA editions. A word already
// assessed (including inside a phrase) never becomes a new gap. Take at most
// one occurrence of any spelling per sentence. No names, initials or fragments.
const families={
 article:'a an the',
 relation:'in into to from with at on by of for through towards toward near without between under across over around along among within during against off upon outside behind beyond throughout until before after above below beside via',
 verb:'is are was were has have had do does did can could should must may might will would shall be been being',
 connector:'and but or if because although however while whereas as when than since unless so though once whether despite therefore yet',
 reference:'who which that whose whom where their its these those this they them it such both each another other others',
 extent:'some most many much more few fewer less several various very often usually mainly mostly also only even not no all every almost about one two three four five second first still now always rarely never up approximately generally largely well especially',
};
const family=new Map();
for(const [key,terms] of Object.entries(families)){
 for(const term of terms.split(' '))family.set(term,key);
}
export const closeModes=['article','relation','verb','connector','reference','extent','ending','detail','lexical'];
export function targets(row,accept){
 const words=row[2].slice(0,-1).split(' ');
 const seen=new Set();
 const used=new Set();
 for(const [,start,n] of row[3])for(let j=start;j<start+n;j++)used.add(j);
 for(let i=0;i<words.length;i++){
  const word=words[i].replace(/,$/,'');
  if(!/^[a-z]+$/.test(word)&&!(i===0&&/^[A-Z][a-z]+$/.test(word)&&family.has(word.toLowerCase())))continue;
  const key=word.toLowerCase();
  if(used.has(i)||seen.has(key)||key.length>19)continue;
  const mode=family.get(key)??(key.length<3?null:/(ing|ed|ly|tion|ness|ment|ity|ive|ous|able|al|ful|ies|ers)$/.test(key)&&key.length>=6?'ending':key.length>=6?'lexical':'detail');
  if(!mode)continue;
  seen.add(key);
  accept(mode,i,key);
 }
}
