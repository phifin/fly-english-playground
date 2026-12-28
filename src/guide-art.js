/** Original Atlas illustrations. Fixed artwork only: no external resources or SVG IDs. */
export const GUIDE_ART_KINDS=Object.freeze(['welcome','beginner','placement','manual','pictures','practice','listening','stories','celebrate','help']);
const ink='#31594a';
const leaf=(x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 0q-16-25-35-22Q-36-2 0 0Z" fill="#8cae73"/><path d="M0 0q5-31 29-34Q35-9 0 0Z" fill="#639b78"/><path d="M0 10V0m0 0-17-11m17 11 13-18" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/></g>`;
const star=(x,y,r=9,fill='#e7b45b')=>`<path d="m${x} ${y-r} ${r*.32} ${r*.68} ${r*.68} ${r*.32}-${r*.68} ${r*.32}-${r*.32} ${r*.68}-${r*.32}-${r*.68}-${r*.68}-${r*.32} ${r*.68}-${r*.32}Z" fill="${fill}"/>`;
function nim(x=160,y=107,scale=1,pose='wave'){
 const eyes=pose==='celebrate'?'<path d="m-17-1 5-4 5 4m14 0 5-4 5 4" fill="none"/>':'<ellipse cx="-12" cy="-2" rx="3.5" ry="5" fill="#31594a" stroke="none"/><ellipse cx="12" cy="-2" rx="3.5" ry="5" fill="#31594a" stroke="none"/>';
 const arms=pose==='wave'?'<path d="M-35 14q-14-6-19 3m89-3q17-7 16-27"/>':pose==='celebrate'?'<path d="M-35 8q-16-6-21-25m91 25q16-6 21-25"/>':pose==='point'?'<path d="M-35 13q-13 8-14 20m84-20q22 0 31-14"/>':'<path d="M-35 15q-10 17 4 23m66-23q10 17-4 23"/>';
 return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><ellipse cy="52" rx="47" ry="9" fill="#31594a" opacity=".1" stroke="none"/><path d="M-35 36V-5C-35-57 35-57 35-5v41q0 14-14 14h-42q-14 0-14-14Z" fill="#f3d17c"/><path d="M-27-7q0-28 16-30" fill="none" stroke="#fff0b9" stroke-width="6"/><path d="M-4-43q-11-16 6-18 13-1 13 11" fill="none"/><path d="m-22 48-4 6m49-6 4 6"/><g fill="none">${arms}</g>${eyes}<ellipse cx="-23" cy="9" rx="7" ry="4" fill="#e8a28b" stroke="none"/><ellipse cx="23" cy="9" rx="7" ry="4" fill="#e8a28b" stroke="none"/><path d="M-8 13q8 10 16 0" fill="none"/><path d="M-29 27q29 12 58 0l-5 10q-25 8-48 0Z" fill="#8cb8a4" stroke="none"/><path d="m16 33 11 6-9 16-8-13Z" fill="#8cb8a4" stroke="none"/></g>`;
}
const book=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"><path d="M-47-31q25-7 47 6 22-13 47-6v65q-25-5-47 6-22-11-47-6Z" fill="#80afa5"/><path d="M-40-36q21-4 40 8 19-12 40-8v62q-22-2-40 9-18-11-40-9Z" fill="#fffaf0"/><path d="M0-25v60" fill="none"/><path d="M-28-14q9 0 16 4m-16 12q9 0 16 4m-16 12q9 0 16 4m24-34q9-4 16-4m-16 16q9-4 16-4" fill="none" stroke="#95aaa0" stroke-width="3"/><path d="M20-34v28l7-5 6 4v-29" fill="#df967f" stroke="none"/></g>`;
const picture=(x,y,type='sun',angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="-35" y="-43" width="70" height="86" rx="11" fill="#fffaf0"/><rect x="-28" y="-36" width="56" height="62" rx="6" fill="${type==='sun'?'#e4edde':'#e3eff0'}"/>${type==='sun'?'<circle cy="-5" r="14" fill="#f2cd75"/><path d="M0-28v4m0 38v4m-23-23h4m38 0h4m-40-16 3 3m28 28 3 3m-34 0 3-3m28-28 3-3" stroke="#c4943e"/><path d="M-5-7v1m10-1v1m-10 7q5 5 10 0" fill="none" stroke-width="2"/>':'<path d="m-19-10-2-20 16 10m11 0 16-10-2 20" fill="#e9b779"/><ellipse cy="-3" rx="22" ry="20" fill="#e9b779"/><path d="M-8-6v1m16-1v1m-10 7 2 2 2-2m-2 2v4m-8 0q4 5 8 0 4 5 8 0" fill="none" stroke-width="2"/>'}<path d="M-13 34h26" stroke="#9eb3a5" stroke-width="4"/></g>`;
const frame=inner=>`<ellipse cx="160" cy="105" rx="132" ry="77" fill="#e8eee0"/><circle cx="264" cy="39" r="13" fill="#f1d6a0"/><circle cx="52" cy="47" r="7" fill="#bad8ce"/>${inner}`;
const artwork={
 listening:()=>frame(`${nim(156,112,.96,'hold')}<g fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"><path d="M115 113V90a41 41 0 0 1 82 0v23"/><path d="M108 105v22m96-22v22" stroke="#80afa5" stroke-width="15"/><path d="M237 75v37m0-29 19-5" stroke-width="4"/></g><ellipse cx="229" cy="114" rx="10" ry="7" fill="#80afa5"/>${star(72,81,13)}`),
 welcome:()=>frame(`<path d="M44 164q109-36 232 0" fill="none" stroke="#bfd4b4" stroke-width="11" stroke-linecap="round"/>${leaf(68,145,.68)}${book(214,128,.86)}${nim(126,105,1.05,'wave')}${star(214,43,12)}${star(286,107,7)}`),
 beginner:()=>frame(`<ellipse cx="210" cy="162" rx="44" ry="8" fill="#c6d7bc"/><path d="m189 127 6 30h33l6-30Z" fill="#d9a17a" stroke="${ink}" stroke-width="2.5"/>${leaf(211,124,.82)}${nim(116,113,.9,'point')}<path d="m162 103 17 8m-12 1 11 6" fill="none" stroke="#7dafa9" stroke-width="3" stroke-linecap="round"/>${star(226,55,10)}`),
 placement:()=>frame(`${picture(92,113,'sun',-10)}${nim(196,108,.96,'hold')}<g transform="translate(244 94) rotate(-22)" stroke="${ink}" stroke-width="4"><circle r="23" fill="#d5e9dc" fill-opacity=".8"/><path d="M0 24v27" stroke-width="10" stroke-linecap="round"/><path d="m-8 1 6 6 11-14" fill="none" stroke-width="3"/></g>${star(139,52,9)}`),
 manual:()=>frame(`<path d="m52 67 58-10 51 13 56-13v101l-56 12-51-12-58 11Z" fill="#fff8e6" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M110 57v101m51-88v100" stroke="#c6d7b8" stroke-width="2"/><path d="M71 145q-13-37 25-35t22-28q36 2 34 35" fill="none" stroke="#b88a56" stroke-width="3" stroke-dasharray="4 7" stroke-linecap="round"/><circle cx="75" cy="144" r="7" fill="#8fb7a0" stroke="${ink}" stroke-width="2"/>${nim(230,116,.8,'point')}${star(170,105,11)}`),
 pictures:()=>frame(`${picture(113,101,'sun',-12)}${picture(191,104,'cat',12)}${nim(258,147,.46,'celebrate')}<g fill="none" stroke="#739f91" stroke-width="3" stroke-linecap="round"><path d="M48 80q-10 12 0 24m-8-31q-15 20 0 38"/></g>${star(240,48,10)}`),
 practice:()=>frame(`${nim(98,106,.88,'hold')}${book(203,126,1.1)}<g transform="translate(258 87) rotate(24)"><path d="M-6-27H6v58l-6 15-6-15Z" fill="#e9b961" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-6-17H6" stroke="${ink}" stroke-width="2.5"/><path d="m-3 39 3 7 3-7" fill="${ink}"/></g>${star(176,46,10)}`),
 stories:()=>frame(`<path d="M45 153q34-10 62 0t61 0 61 0 48 0" fill="none" stroke="#86b9ba" stroke-width="8" stroke-linecap="round"/><path d="m58 127 109 1-18 27H79Z" fill="#bb8c61" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M111 125V43m-6 9-41 66h41m14-66 40 66h-40" fill="#e6ad83" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>${nim(226,112,.92,'wave')}<path d="M111 43q16-11 32 0l-8 7 8 8q-16-11-32 0" fill="#91b99b" stroke="${ink}" stroke-width="2"/>${star(187,48,10)}`),
 celebrate:()=>frame(`${nim(160,110,1.02,'celebrate')}${star(80,78,20)}${star(241,66,17)}${star(230,135,9)}<g fill="none" stroke-linecap="round" stroke-width="5"><path d="m65 117-7 7m207-13 8 5m-73-79 4-9" stroke="#82b5aa"/><path d="m111 41-5-7m-17 119-5 4m155-61 5-3" stroke="#dc987f"/></g>`),
 help:()=>frame(`${nim(143,115,1.02,'point')}<path d="M206 42h61q13 0 13 13v24q0 13-13 13h-27l-20 16 4-16h-18q-13 0-13-13V55q0-13 13-13Z" fill="#fff9e9" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>${leaf(238,81,.43)}${star(76,62,11)}`)
};

/** Decorative SVG; the adjacent heading/button supplies its meaning. */
export function guideArt(kind='help',{compact=false}={}){
 const safe=GUIDE_ART_KINDS.includes(kind)?kind:'help';
 return `<svg class="guide-art guide-art--${safe}${compact?' guide-art--compact':''}" viewBox="0 0 320 200" width="320" height="200" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${artwork[safe]()}</svg>`;
}

/** A readable Nim at coach size, using the same original character drawing. */
export function guidePortrait(celebrate=false){
 return `<svg class="guide-art guide-portrait" aria-hidden="true" focusable="false" viewBox="-52 -64 112 126" width="40" height="45">${nim(0,0,1,celebrate?'celebrate':'point')}</svg>`;
}

/** A waving Nim on the same paper as the learner's name. */
export function homeGreeting(){
 return `<svg class="home-nim" viewBox="0 0 162 144" width="90" height="80" aria-hidden="true" focusable="false">
  ${leaf(33,119,.82)}${nim(78,78,1,'wave')}
  ${star(131,33,12,'#d99039')}${star(150,54,6)}${star(25,54,6,'#79a598')}
 </svg>`;
}
