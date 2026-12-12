// The listener and the reader share stories and bookmarks. Listening with a
// grown-up never starts a comprehension check or creates a scored attempt.
import {pictureReaders} from './picture-readers.js';
import {readingProgress} from './reading-progress.js';

const forSharing = pictureReaders.filter(book => book.level === 'A1');
const pageSize = 6;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain = p => esc(p.replace(/\[\[([^\]]+)\]\]/g,'$1'));
const base = book => './assets/picture-readers/'+book.code+'/';
const nav = (label, action, value='', cls='') => `<button type="button" class="${cls}" data-action="${action}" data-value="${esc(value)}">${label}</button>`;

export function storyCover(book) {
  return `<img class="reader-cover story-cover" src="${base(book)}0.webp" loading="lazy" decoding="async" alt="">`;
}

export function storyPlayer(book, number, t) {
  const label = number === 'read' ? t('Listen to the whole story','Nghe cả truyện') : t('Listen to page','Nghe trang')+' '+number;
  return `<div class="story-player"><audio data-story-voice preload="none" controls aria-label="${label}" src="${base(book)}${number}.mp3"></audio><p role="status" hidden>${t('Audio unavailable. Reconnect or download Picture books with audio to listen offline.','Chưa nghe được. Hãy kết nối lại hoặc tải bộ Truyện tranh có lời đọc để nghe ngoại tuyến.')}</p></div>`;
}

export function storySpread(book, index, prose, t) {
  return `<div class="story-spread"><img class="story-picture" lang="en" src="${base(book)}${index+1}.webp" alt="${esc(book.pages[index].alt)}"><div class="reader-prose">${prose}${storyPlayer(book,index+1,t)}</div></div>`;
}

export function storyCredits(book, t) {
  const {author,illustrator,voice,license}=book.credit;
  const label='CC '+(license.includes('by-nc')?'BY-NC':'BY')+' '+license.split('/').at(-2);
  return `<details class="story-credit"><summary>${t('Story, art & narration','Tác giả, minh họa và giọng đọc')}</summary>
    <p>${t('Story by','Lời truyện')} ${esc(author)} · ${t('Illustrated by','Minh họa')} ${esc(illustrator)} · ${t('Read by','Giọng đọc')} ${esc(voice)}</p>
    <p><a rel="noopener noreferrer" target="_blank" href="https://www.storybookscanada.ca/stories/en/${book.code}/" lang="en">African Storybook · Storybooks Canada</a> · <a rel="noopener noreferrer" target="_blank" href="${esc(license)}">${label}</a></p>
    <p>${t('Adapted for Atlas with edited text, compressed media, word help and questions.','Bản dùng trên Atlas có hiệu đính lời truyện, nén ảnh và âm thanh, thêm giải nghĩa từ và câu hỏi.')}</p></details>`;
}

export function storyReplay(book,t) {
  return `<section class="story-replay"><h2>${t('Listen to the whole story','Nghe cả truyện')}</h2>${storyPlayer(book,'read',t)}
    <details><summary>${t('Read along','Đọc cùng giọng kể')}</summary><div class="reader-prose" lang="en" translate="no">${book.pages.flatMap(p=>p.paragraphs.map(text=>`<p>${plain(text)}</p>`)).join('')}</div></details>
    ${storyCredits(book,t)}</section>`;
}

export async function turnPictureBook(action, value, state, events, save) {
  if(action==='little-books') return {shelf:Math.max(0, Math.min(Math.floor((forSharing.length-1)/pageSize),Number(value)||0))};
  const open=action==='little-book-open';
  const book=forSharing.find(b=>b.id===(open ? value : state?.book));
  if(!book) return state;
  const previous=readingProgress(events).books.get(book.id);
  const finished=action==='little-book-end';
  const section=open ? (previous?.currentDone ? 0 : previous?.section??0) : finished ? state.section : Number(value);
  if(!Number.isInteger(section)||!book.pages[section]||(finished&&section!==book.pages.length-1)) return state;
  if(previous?.section!==section||previous?.currentDone!==finished){
    await save({experience:'reading-place-v1',book:book.id,section,finished});
  }
  return {shelf:state?.shelf??0,book:book.id,section,finished};
}

export function pictureBookView(state, events, t) {
  const book=forSharing.find(b=>b.id===state.book);
  const heading=t('Picture books','Truyện tranh');
  const shelf=state.shelf;
  if(!book) {
    const progress=readingProgress(events);
    const last=progress.unfinished.find(p=>forSharing.some(b=>b.id===p.book));
    const tile=b=>{
      const mark=progress.books.get(b.id);
      return nav(`${storyCover(b)}<span lang="en" translate="no">${esc(b.title)}</span>${mark?`<small>${mark.currentDone?t('Read again','Đọc lại'):t('Page','Trang')+' '+(mark.section+1)+' / '+b.pages.length}</small>`:''}`,'little-book-open',b.id,'shared-story');
    };
    return `<section class="companion-library shared-library">${nav('← '+t('Picture games','Trò chơi với tranh'),'little-menu','','back-link')}
      <h1>${heading}</h1><p>${t('Choose a book to hear the story.','Chọn tranh để nghe kể chuyện.')}</p>
      ${last?nav(t('Continue','Nghe tiếp')+' · '+esc(forSharing.find(b=>b.id===last.book).title),'little-book-open',last.book,'text-button'):''}
      <div class="shared-books">${forSharing.slice(shelf*pageSize,(shelf+1)*pageSize).map(tile).join('')}</div>
      <div class="reader-navigation">${shelf?nav('← '+t('Previous','Trang trước'),'little-books',shelf-1):''}<span>${shelf+1} / ${Math.ceil(forSharing.length/pageSize)}</span>${(shelf+1)*pageSize<forSharing.length?nav(t('More books','Xem thêm truyện')+' →','little-books',shelf+1,'primary'):''}</div></section>`;
  }
  const index=state.section;
  const name=`<h1 lang="en" translate="no">${esc(book.title)}</h1>`;
  const back=nav('← '+heading,'little-books',shelf,'back-link');
  const text=book.pages[index].paragraphs.map(p=>`<p lang="en" translate="no">${plain(p)}</p>`).join('');
  return `<section class="companion-library shared-library">${back}<article class="reader-sheet illustrated-reader">
    ${state.finished?`${name}${storyReplay(book,t)}<div class="reader-navigation">${nav(t('Choose a new story','Chọn truyện khác'),'little-books',shelf,'primary')}</div>`
    :`<p class="book-meta">${t('Page','Trang')} ${index+1} / ${book.pages.length}</p>${name}
      ${storySpread(book,index,text,t)}
      <div class="reader-navigation">${index?nav('← '+t('Previous','Trang trước'),'little-book-page',index-1):''}${index+1<book.pages.length?nav(t('Next','Trang tiếp')+' →','little-book-page',index+1,'primary'):nav(t('The end','Hết truyện'),'little-book-end','','primary')}</div>
      ${storyCredits(book,t)}`}
    </article></section>`;
}
