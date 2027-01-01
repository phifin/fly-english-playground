import {worker,backup,project} from './content-delivery.js';
import {escapeText} from './ui.js';

const media=/* media digests */ {};
// Preserve native seeking on first visit and in private browsing. Once the
// service worker controls the page it verifies and caches complete files.
export function mediaSource(path){
 const sha=media[path.slice(2)];
 if(!sha||!globalThis.document?.baseURI?.startsWith(project)||navigator.serviceWorker?.controller)
  return 'src="'+escapeText(path)+'">';
 return '>'+[worker,backup].map(host=>'<source type="audio/mpeg" src="'+host+'/library/'+sha+'.mp3">').join('');
}
