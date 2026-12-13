// Stable within an edition and across reloads. Persist the chosen value.
export function permute(items,seed){
 const values=items.slice();
 let x=2166136261;
 for(const c of String(seed))x=Math.imul(x^c.charCodeAt(0),16777619);
 for(let i=values.length-1;i>0;i--){
  x^=x<<13;x^=x>>>17;x^=x<<5;
  const j=(x>>>0)%(i+1);
  [values[i],values[j]]=[values[j],values[i]];
 }
 return values;
}
