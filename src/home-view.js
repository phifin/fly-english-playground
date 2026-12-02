import {guideArt} from './guide-art.js';
import {escapeText as esc, studyDoors, translate} from './learning-doors.js';

export function homeView({language='en',name='',resume=false,readerReady=true,returnToCourse=false,suggestion,assignment=''}){
 const t=translate(language);
 const next=suggestion??(readerReady
  ? {action:returnToCourse&&!resume?'course':'quick-start',title:t('A little practice for today','Luyện một chút hôm nay'),copy:t('Five questions at your chosen level.','Năm câu ở mức học bạn đã chọn.'),label:resume?t('Continue practice','Làm tiếp bài đang học'):t('Start practice','Bắt đầu luyện tập'),art:'practice'}
  : {action:'little-open',title:t('Listen, look and play','Cùng nghe, cùng chơi'),copy:t('Pick a picture with Nim and listen to its name.','Cùng Nim chọn tranh và nghe tên gọi.'),label:t('Play with pictures','Chơi với tranh'),art:'pictures'});
 const play=[
  ['little-open','pictures',t('Pictures & sounds','Tranh và âm thanh'),t('Tap, listen and find.','Chạm, nghe và tìm hình.')],
  ['atlas','stories',t('Build with Nim','Xây cùng Nim'),t('Make a place of your own.','Tự xây một nơi cho riêng mình.')],
  ['adventures','manual',t('Story adventures','Khám phá câu chuyện'),t('Follow the clues on the map.','Theo manh mối trên bản đồ.')]
 ];
 const playSection=`<section class="home-play"><div class="play-scene"><img src="./assets/atlas-scenes/play.webp" width="560" height="373" loading="lazy" decoding="async" alt=""></div><div class="play-choices"><h2>${t('Play with Nim','Chơi cùng Nim')}</h2><div class="play-doors">${play.map(([action,art,title,copy])=>`<button type="button" class="play-door" data-action="${action}">${guideArt(art,{compact:true})}<span><strong>${title}</strong><small>${copy}</small></span><span aria-hidden="true">→</span></button>`).join('')}</div></div></section>`;
 const study=`<section class="home-study"><div class="shelf-heading"><h2>${t('Choose a learning path','Chọn hướng học')}</h2><button class="text-button" data-action="library">${t('All study tools','Tất cả công cụ học')} →</button></div>${studyDoors(t,{arrival:!readerReady})}</section>`;
 return `<section class="experience-home"><header class="home-heading"><h1>${t('Hello,','Chào')} <span translate="no">${esc(name)}</span>!</h1></header>
 <section class="home-recommendation daily-hero" aria-labelledby="recommended-heading"><div><h2 id="recommended-heading">${esc(next.title)}</h2><p>${esc(next.copy)}</p><div class="daily-actions"><button class="primary" data-home-recommended data-action="${esc(next.action)}" data-value="${esc(next.value)}" data-id="${esc(next.id)}">${esc(next.label)} →</button><button class="text-button" data-action="goals">${t('My learning goal','Mục tiêu của tôi')}</button></div></div><div class="home-panorama" aria-hidden="true"><img src="./assets/atlas-scenes/harbor.webp" srcset="./assets/atlas-scenes/harbor-small.webp 600w, ./assets/atlas-scenes/harbor.webp 1080w" sizes="(max-width: 650px) 95vw, (max-width: 1280px) 48vw, 640px" width="1080" height="432" decoding="async" alt=""></div></section>
 ${assignment}${readerReady?study+playSection:playSection+study}
 <div class="home-next"><button class="text-button" data-action="journal">${t('My progress','Tiến bộ của tôi')} →</button>${readerReady?`<button class="text-button" data-action="review">${t('Mistake notebook','Sổ tay ôn tập')} →</button>`:''}</div></section>`;
}
