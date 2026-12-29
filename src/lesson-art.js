import {topicStamp,topicName} from './lesson-shelf.js';

// Other sheets are regular 5 × 5 grids. Only a visible stamp requests its sheet.
const grids = {
  method:'lens pad tabs archive quill compass puzzle laptop bulletin folders calendar magnet microscope blocks seedling signpost key chain eraser scales library tower cap backpack lamp',
  example:'rain jar tap chest purse violin abacus theatre bell parcel instant bookshelf teacup helmet lock pond hourglass bus tickets chess treehouse lighthouse suitcase train phone',
  subject:'stage duck knight tree mountain satellite moon sun rocket airplane gramophone radio microphone guitar dictionary basketball bicycle barn temple greenhouse fish pot pancakes tote glasses',
  wildlife:'goat wolf crab monkey mole crow dog frog bull sheep peacock rooster bee songbird dolphin hedgehog snake lion stork stag bear squirrel rabbit cat owl'
};
const cells = new Map();
for (const [sheet,names] of Object.entries(grids)) {
  names.split(' ').forEach((name,index)=>cells.set(name,{sheet,index}));
}

export function stamp(name) {
  const cell=cells.get(name);
  if(cell){
    const {sheet,index}=cell;
    return `<i class="lesson-stamp" aria-hidden="true" data-stamp="${name}" data-sheet="${sheet}" style="--sx:${index%5*25}%;--sy:${Math.floor(index/5)*25}%"></i>`;
  }
  return topicStamp(name);
}

// Use only public catalogue titles, never prompts or answers. Prefer a
// concrete subject to a general skill. The English title is stable across
// languages, searches, recommendations and later visits to the same set.
const subjects = [
  ['rain',/\b(rain|rains|rainfall|rainy|umbrellas?)\b/],
  ['tap',/\b(taps?|leaks?|leaking|faucet)\b/],
  ['treehouse',/\btree ?houses?\b/],
  ['tree',/\b(trees?|forests?|woodlands?)\b/],
  ['mountain',/\b(mountains?|peaks?|hiking|hills?|climbing)\b/],
  ['greenhouse',/\b(greenhouses?|nursery|botanical)\b/],
  ['barn',/\b(farms?|farming|barns?|harvest|crops?)\b/],
  ['pond',/\bponds?\b/],
  ['fish',/\b(fish|fishes|reef|aquarium|coral)\b/],
  ['lighthouse',/\b(lighthouses?|beacons?)\b/],
  ['satellite',/\bsatellites?\b/],
  ['moon',/\b(moons?|lunar|eclipse)\b/],
  ['sun',/\b(sun|sunshine|sunny|sunlight|solar)\b/],
  ['rocket',/\b(rockets?|launch|spacecraft|astronauts?)\b/],
  ['airplane',/\b(aeroplanes?|airplanes?|flights?|airports?|pilots?|aviation)\b/],
  ['bicycle',/\b(bikes?|bicycles?|cyclists?|cycling)\b/],
  ['bus',/\b(bus|buses|shuttle)\b/],
  ['train',/\b(trains?|railways?|railroad|rail)\b/],
  ['suitcase',/\b(travel\w*|trips?|luggage|packing|holiday|vacations?)\b/],
  ['phone',/\b(phones?|telephone|calls?|calling|voicemail)\b/],
  ['tickets',/\btickets?\b/],
  ['parcel',/\b(deliver\w*|parcels?|shipping|packages?)\b/],
  ['purse',/\b(prices?|fees?|money|payments?|costs?|budget|coins?|cash)\b/],
  ['tote',/\b(shopping|groceries|bags?)\b/],
  ['pot',/\b(cook\w*|kitchen|soup|recipes?|pots?)\b/],
  ['pancakes',/\b(pancakes?|breakfast)\b/],
  ['teacup',/\b(tea|cups?|teapot)\b/],
  ['jar',/\b(jars?|honey|jam)\b/],
  ['guitar',/\b(guitars?|bands?)\b/],
  ['violin',/\b(violin\w*|orchestra|concerts?)\b/],
  ['stage',/\b(theat(?:re|er)s?|stage|drama|musical|actors?|performances?)\b/],
  ['radio',/\b(radio|broadcast\w*)\b/],
  ['microphone',/\b(speeches|speech|announcements?|interview\w*|podcasts?)\b/],
  ['gramophone',/\b(music|recordings?)\b/],
  ['basketball',/\b(basketball|sports?|athletes?)\b/],
  ['knight',/\bknights?\b/],
  ['chess',/\bchess\b/],
  ['helmet',/\b(helmets?|armou?r|warriors?)\b/],
  ['lock',/\b(locks?|locked|security|privacy)\b/],
  ['chest',/\b(treasure|chests?)\b/],
  ['temple',/\b(temples?|ancient|archaeolog\w*|ruins)\b/],
  ['calendar',/\b(dates?|appointments?|calendar)\b/],
  ['dictionary',/\b(definitions?|dictionar\w+|vocabulary|idioms?|synonyms?)\b/],
  ['archive',/\b(archives?|historical|documents?)\b/],
  ['laptop',/\b(computers?|laptops?|internet|websites?|online|software)\b/],
  ['bridge',/\b(bridges?|canals?)\b/],
  ['garden',/\b(gardens?|gardeners?|plants?|leaves|leaf|soil|shade|roots?)\b/],
  ['library',/\blibrar\w+\b/],
  ['scales',/\b(justice|courts?|law\w*|verdict|rights|judges?|legal|equality|constitution\w*)\b/],
  ['quill',/\b(authors?|poets?|poetry|novelists?|poems?|literature)\b/],
  ['tower',/\b(buildings?|skyscrapers?|headquarters|corporate|apartments?)\b/],
  ['cap',/\b(graduat\w+|degrees?|diplomas?|scholarships?)\b/],
  ['microscope',/\b(cells?|bacteria|biology|microscop\w*|viruses|germs?)\b/],
  ['nature',/\b(flowers?|butterfl\w+|insects?|ecosystems?|biodiversity|habitats?|conservation)\b/],
  ['telescope',/\b(telescopes?|stars?|galax\w+|stellar|astronom\w+|quasars?)\b/],
  ['planet',/\b(planets?|solar|orbits?|moon|comets?|mercury|rings?|mars|martian|titan|uranus|dwarfs|photon|spacecraft|gravity)\b/],
  ['camera',/\b(cameras?|photos?|photograph\w*|digital|film|video|technology|pictures?)\b/],
  ['painting',/\b(art|draw|colou?rs?|sketch\w*|paintings?|museum|gallery|display|replica|exhib\w+)\b/],
  ['weather',/\b(weather|climate|storms?|rain|sun|shower|wind|shadow|temperature|hot|cold|clouds?|atmosphere\w*|wet|dry)\b/],
  ['clock',/\b(clocks?|times?|schedule\w*|deadlines?|minutes?|hours?|delay\w*|morning|routines?|queue|daily)\b/],
  ['boat',/\b(sea|ocean|water|rivers?|lakes?|fish\w*|boats?|sailing|coast\w*|ships?|harbou?r)\b/],
  ['lab',/\b(science|chemistry|chemical|fieldwork|labs?|laborator\w+|research\w*|measur\w*|experiments?|energy|density|data|genetic\w*)\b/],
  ['audio',/\b(voice|ear|speech|loud|quiet|listen\w*|music|sound|audio|podcasts?|recordings?)\b/],
  ['cafe',/\b(caf[eé]|restaurant|snack|breakfast|coffee|kitchen|cake|eat|meals?|dinner|lunch|tea)\b/],
  ['market',/\b(market|shopping|shop|retail|store|food|fruit|trade|sweet|sour|buy\w*)\b/],
  ['map',/\b(maps?|street\w*|routes?|journe\w+|location|travel\w*|directions?|way|trip|airport|platform|station|lost|bus)\b/],
  ['typing',/\b(print|editor\w*|rewrit\w*|writer\w*|sentences?|verbs?|tense\w*|first draft)\b/],
  ['houses',/\b(houses?|home|door|rooms?|family|town|neighbou?r\w*|city|community)\b/],
  ['mail',/\b(invit\w*|mail|email\w*|letters?|messages?|notices?|delivery|parcel|post|reply)\b/],
  ['work',/\b(work|working|job\w*|team\w*|office|staff|sales|manag\w*|business|project|service|order|internship|company|trust|leadership)\b/],
  ['campus',/\b(campus|college|universit\w*|school\w*|curriculum)\b/],
  ['talk',/\b(hello|answer|debating|contact|meeting|speaking|debate|questions?|questioning|ask\w+|discuss\w*|conversation\w*|communication|interview\w*|feedback|touch|leaving|accepting)\b/],
  ['notes',/\b(ledger|notes?|notebook|journal|plans?|planning|draft|writing|quotations?|memory|learning|practice|record)\b/],
  ['fox',/\b(fox|foxes|sleep\w*|dream\w*|torpor)\b/],
  ['books',/\b(text|passage|read|reading|stories|story|books?|library|sources?)\b/],
  ['globe',/\b(worlds?|international|languages?|culture|geography|society|history|global)\b/]
];

const collections = {
  ielts:'books', toeic:'work', toefl:'campus', school:'notes',
  grammar:'typing', expressions:'notes', communication:'talk', reading:'books',
  listening:'audio', dialogues:'talk', usage:'notes', phrases:'typing', fiction:'books',
  fables:'books', places:'map', science:'lab', history:'globe', learning:'notes',
  questions:'talk', patterns:'typing', words:'notes', order:'typing', read:'books',
  firstwords:'books', turns:'talk', possession:'houses', agreement:'typing', articles:'notes',
  time:'clock', timeform:'clock', quantity:'market', listen:'audio', dictation:'audio', meaning:'books', form:'typing', clause:'notes',
  repair:'talk', register:'talk', scan:'notes', limits:'notes', collocation:'typing', evidence:'lab',
  study:'books', travel:'map', digital:'camera', life:'cafe', design:'painting', world:'globe'
};

const animals = new Map(grids.wildlife.split(' ').map(name=>[name,name]));
for(const [word,name] of Object.entries({
  wolves:'wolf',ox:'bull',oxen:'bull',lamb:'sheep',fox:'fox',foxes:'fox',cock:'rooster',
  raven:'crow',viper:'snake',lark:'songbird',nightingale:'songbird',hare:'rabbit',deer:'stag',duck:'duck'
}))animals.set(word,name);

// For abstract titles, spread the collection's motifs across the catalogue.
// Only resolve collisions on the displayed page, even on very large shelves.
const study='books notes tabs quill lens glasses pad typing dictionary folders puzzle eraser magnet blocks chain archive key bookshelf laptop'.split(' ');
const related = new Map();
for(const [themes,choices] of [
  ['lab telescope planet sun moon satellite','lab telescope planet microscope satellite rocket lens globe moon sun'],
  ['globe archive','globe archive temple quill clock chest books map glasses lens tabs notes hourglass folders dictionary bookshelf scales'],
  ['map boat bridge bus train suitcase','map boat bridge train bus suitcase compass signpost airplane lighthouse bicycle globe mountain'],
  ['work mail calendar','work mail laptop tower folders bulletin calendar parcel phone notes clock pad typing'],
  ['talk','talk phone microphone notes mail laptop pad books puzzle dictionary key glasses radio'],
  ['audio microphone radio gramophone','audio phone guitar violin stage bell radio microphone gramophone talk'],
  ['campus','campus cap backpack library pad calendar books folders microscope dictionary tree bulletin tabs laptop notes glasses'],
  ['tree garden nature weather','tree garden nature seedling greenhouse barn mountain sun rain'],
  ['cafe market','cafe market pot tote pancakes teacup jar purse'],
  ['houses','houses treehouse tower barn'],
  ['camera painting','camera painting instant stage temple'],
  ['clock','clock hourglass calendar']
]){
  const list=choices.split(' ');
  for(const theme of themes.split(' '))related.set(theme,list);
}

function choose(title,collection,used){
  const text=title.toLowerCase();
  const available=name=>!used?.has(name);
  let subject;
  if(collection==='fables'){
    for(const word of text.match(/[a-z]+/g)??[]){
      const animal=animals.get(word)??animals.get(word.replace(/s$/,''));
      if(animal&&available(animal))return animal;
    }
  }
  for(const [name,pattern] of subjects){
    if(!pattern.test(text))continue;
    if(available(name))return name;
    subject??=name;
  }
  const fallback=Object.hasOwn(collections,collection)?collections[collection]:collection;
  const base=subject??topicName(fallback);
  if(!used||(!text&&available(base)))return base;
  let hash=0;
  for(let i=0;i<text.length;i++)hash=(Math.imul(31,hash)+text.charCodeAt(i))>>>0;
  const theme=related.get(base);
  for(const pool of theme?[theme,study]:[study]){
    for(let i=0;i<pool.length;i++){
      const choice=pool[(hash+i)%pool.length];
      if(available(choice))return choice;
    }
  }
  return base;
}

export function lessonStamp(title,collection){
  return stamp(choose(title,collection));
}

// One allocator per rendered shelf. Repeated attempts of the same set keep
// its thumbnail. No state survives a render or depends on learner results.
export function shelfArt(){
  const used=new Set(),saved=new Map();
  return (title,collection,id)=>{
    if(id&&saved.has(id))return saved.get(id);
    const name=choose(title,collection,used);
    used.add(name);
    const html=stamp(name);
    if(id)saved.set(id,html);
    return html;
  };
}
