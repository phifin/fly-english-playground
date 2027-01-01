import {escapeText as esc, translate} from './ui.js';
import {sectionTabs} from './section-tabs.js';
import {littleArt} from './little-play.js';
import {creationPreview} from './workshop-view.js';
import {islandArt} from './world.js';
import {guidePortrait,homeGreeting} from './guide-art.js';
import {studyDoors} from './learning-doors.js';

function playSection(t){
  const games=[
    {action:'little-open',key:'pictures',title:['Picture games','Chơi với tranh'],copy:['Listen, count or find the missing picture. No reading needed.','Nghe từ, đếm hình hoặc tìm tranh biến mất. Bé chưa cần biết đọc.'],art:`<span class="picture-tile">${littleArt('cat')}</span><span class="picture-tile">${littleArt('fish')}</span>`},
    {action:'memory-open',key:'memory',title:['Memory pairs','Lật thẻ tìm đôi'],copy:['Match two pictures and say the word aloud.','Lật từng cặp thẻ. Tìm được đôi nào, cùng gọi tên đôi đó.'],art:`<span class="memory-tile hidden-card">?</span><span class="memory-tile">${littleArt('apple')}</span><span class="memory-tile">${littleArt('apple')}</span>`},
    {action:'atlas',key:'harbor',title:['Build with Nim','Xây cùng Nim'],copy:['Decorate the harbor or follow clues about where things go.','Tự trang trí bến cảng hoặc giúp Nim đặt đồ theo lời nhắn.'],art:creationPreview({water:'boat',sky:'kite',tree:'lantern'})},
    {action:'adventures',key:'story',title:['Story adventures','Phiêu lưu qua truyện'],copy:['Read clues and solve five English puzzles on the map.','Theo dấu manh mối, giải năm câu đố để khám phá bản đồ.'],art:islandArt('A1',1)}
  ];
  return `<section class="home-play"><div class="play-choices">${guidePortrait()}<div><h2>${t('English games','Trò chơi tiếng Anh')}</h2><p>${t('Play by ear, match pictures or follow a story.','Cùng Nim nghe từ, tìm tranh hoặc khám phá bến cảng.')}</p></div></div><div class="play-doors">${games.map(game=>`<article class="game-choice"><div class="game-preview game-preview--${game.key}" aria-hidden="true">${game.art}</div><div class="game-description"><h3><button type="button" class="game-link" data-action="${game.action}">${t(...game.title)}<span aria-hidden="true">→</span></button></h3><p>${t(...game.copy)}</p></div></article>`).join('')}</div></section>`;
}

export function homeView({language='en',name='',resume=false,readerReady=true,returnToCourse=false,suggestion,assignment='',planHtml='',todayHtml=''}){
  const t=translate(language);
  const next=suggestion??(readerReady
    ? {action:returnToCourse&&!resume?'course':'quick-start',title:t('Five questions for today','Hôm nay luyện 5 câu'),copy:t('A short practice at your level.','Một bài luyện ngắn vừa sức.'),label:resume?t('Continue practice','Làm tiếp bài'):t('Start practice','Bắt đầu'),art:'practice'}
    : {action:'little-open',title:t('Listen and find a picture','Nghe và tìm tranh'),copy:t('Choose a picture with Nim and hear its name.','Cùng Nim chọn tranh và nghe tên gọi.'),label:t('Play with pictures','Chơi với tranh'),art:'pictures'});
  const focus=next.action==='path-open'?t('Your study path','Lộ trình của bạn')
    :next.action==='quick-start'?t('Quick practice','Luyện nhanh')
    :next.action==='little-open'?t('Play with Nim','Chơi cùng Nim'):t('Suggested for you','Gợi ý cho bạn');
  const study=`<section class="home-study"><div class="shelf-heading"><h2>${t('Explore by subject','Chọn nội dung học')}</h2><button class="text-button" data-action="library">${t('All study tools','Góc học tập')} →</button></div>${studyDoors(t,{arrival:!readerReady})}</section>`;
  const play=playSection(t);
  return `<section class="experience-home"><div class="home-welcome">
    <header class="home-heading">${homeGreeting()}
      <h1>${t('Hello,','Chào')} <span translate="no">${esc(name)}</span>!</h1>
      <button type="button" class="text-button atlas-tour-link" data-action="atlas-tour"><span>${t('Explore Atlas','Khám phá Atlas')}</span></button>
    </header>
    ${todayHtml?`<div class="today-line" data-guide-group>${todayHtml}</div>`:''}
  </div>
    ${sectionTabs('home',t('Home','Trang chủ'),[
     ['study',t('Study today','Học hôm nay'),'book',`<section class="home-recommendation daily-hero" aria-labelledby="recommended-heading"><div>${planHtml}<span class="daily-focus">${focus}</span><h2 id="recommended-heading">${esc(next.title)}</h2><p>${esc(next.copy)}</p><div class="daily-actions"><button class="primary" data-home-recommended data-action="${esc(next.action)}" data-value="${esc(next.value)}" data-id="${esc(next.id)}">${esc(next.label)} →</button><button class="text-button" data-action="goals">${t('Learning goal','Mục tiêu học')}</button></div></div><div class="home-panorama" aria-hidden="true"><img src="./assets/atlas-scenes/harbor.webp" srcset="./assets/atlas-scenes/harbor-small.webp 600w, ./assets/atlas-scenes/harbor.webp 1080w" sizes="(max-width: 650px) 95vw, (max-width: 1280px) 51vw, 680px" width="1080" height="432" decoding="async" alt=""></div></section>
    ${assignment}${study}`],
     ['games',t('Games with Nim','Chơi cùng Nim'),'play',play]
    ])}
    <nav class="home-next" aria-label="${t('Your Atlas','Atlas của bạn')}"><button class="text-button" data-action="journal">${t('My progress','Tiến bộ của tôi')} →</button>${readerReady?`<button class="text-button" data-action="review">${t('Review mistakes','Ôn câu sai')} →</button>`:''}</nav></section>`;
}
