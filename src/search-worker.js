import {lookup} from './search-provider.js';
let latest;
self.onmessage=async({data})=>{
 latest=data.id;
 try{
  const result=await lookup(data);
  if(data.id===latest)self.postMessage({id:data.id,...result});
 }catch{
  self.postMessage({id:data.id,failed:true,items:[]});
 }
};
