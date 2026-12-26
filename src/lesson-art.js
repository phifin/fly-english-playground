// A single transparent sheet, shared across paged lists. Coordinates are
// [left, top, width, height] in the original 1254 by 1254 illustration.
const stamps = {
  bridge:[23,24,245,240], planet:[273,39,229,211], camera:[502,52,250,197],
  houses:[753,27,244,239], garden:[999,24,236,239],
  painting:[46,265,211,252], clock:[287,265,197,252], notes:[502,277,252,239],
  boat:[754,270,236,238], weather:[993,264,245,245],
  mail:[25,541,237,188], work:[266,525,236,209], market:[503,525,236,210],
  campus:[740,507,250,238], map:[991,519,247,217],
  telescope:[32,748,231,255], lab:[296,749,182,253], globe:[509,745,213,257],
  fox:[733,767,265,231], nature:[1000,749,232,259],
  cafe:[19,1022,247,206], talk:[267,1015,237,213], audio:[507,1008,221,224],
  books:[733,1011,252,222], typing:[989,1008,245,225]
};

// Use only public catalogue titles, never prompts or answers. Prefer a
// concrete subject to a general skill. The English title is stable across
// languages, searches, recommendations and later visits to the same set.
const subjects = [
  ['bridge',/\b(bridges?|canals?)\b/],
  ['garden',/\b(gardens?|plants?|trees?|leaves|leaf|farming|soil|shade|roots?)\b/],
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

export function lessonStamp(title, collection) {
  const text = title.toLowerCase();
  const name = subjects.find(([,pattern])=>pattern.test(text))?.[0] ??
    (Object.hasOwn(collections,collection) ? collections[collection] : collection);
  const [x,y,w,h] = Object.hasOwn(stamps,name) ? stamps[name] : stamps.books;
  return `<i class="lesson-stamp" aria-hidden="true" style="--sx:${x};--sy:${y};--sw:${w};--sh:${h}"></i>`;
}
