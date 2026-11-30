/** © 2026 Tso KY - All Rights Reserved
 * Protected against reverse engineering and unauthorized modification · v1.5.1
 * 八堂親子動態課程，原教材順序與三段v2.0影片。
 */
import {createPresentationNavigation} from './presentation-nav.js?v=1.5.1';
import {pptStudents} from './ppt-student.js?v=1.5.1';
import {pptGuidance} from './ppt-guidance.js?v=1.5.1';
import {curriculum} from './curriculum.js?v=1.5.1';
import {animateGameFeedback} from './teaching-motion.js?v=1.5.1';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slide=$('#slide'),next=$('#next'),prev=$('#prev'),replay=$('#replay'),pause=$('#pause'),notes=$('#notes');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const stageNames=['先猜先玩','概念聊天','動手小遊戲','AI操作與選擇','實測與生活情境','今天的發現'];
const clocks=['0～2','2～6','6～10','10～19','19～23','23～25'];
const firstClocks=['0:00～0:45','0:45～1:00','1:00～1:30','1:30～3:30','3:30～6:30','6:30～10:30','10:30～19:00','19:00～23:00','23:00～25:00'];
let lesson=null,page=0,step=1,card=0,cardChoice='',cardAnswer=false,transferAnswer=false,motion=[],paused=false,token=0;
let gameStars=0,gameWon=false,gameBug=false,gameMessage='先說你預期的結果，再按按鈕。';
const allSlides=curriculum.lessons.map(l=>l.id===1?[
 {kind:'opening',title:curriculum.opening[0].title,lines:curriculum.opening[0].lines},
 {kind:'history',title:curriculum.opening[1].title,lines:curriculum.opening[1].lines},
 {kind:'picture',title:'四次改變世界的工具',lines:curriculum.revolution.quadrants.map(q=>q.title)},
 ...l.slides.map(([title,lines],stage)=>({kind:'stage',stage,title,lines}))
]:l.slides.map(([title,lines],stage)=>({kind:'stage',stage,title,lines})));
function current(){return lesson===null?null:allSlides[lesson][page];}
function hasVideo(){const s=current();return s?.kind==='stage'&&curriculum.lessons[lesson].video?.stage===s.stage+1;}
function stop(){token++;motion.forEach(a=>a.cancel());motion=[];paused=false;const v=$('#lesson-video');if(v)v.pause();pause.textContent='暫停動作';pause.disabled=true;replay.disabled=true;}
function updateRoute(){history.replaceState(null,'',lesson===null?location.pathname:'#'+(lesson+1)+'/'+(page+1));}
function resetPage(){step=1;card=0;cardChoice='';cardAnswer=false;transferAnswer=false;gameStars=0;gameWon=false;gameBug=false;gameMessage='先說你預期的結果，再按按鈕。';}
function openLesson(id,p=0){stop();lesson=id;page=Math.max(0,Math.min(p,allSlides[id].length-1));resetPage();render();window.scrollTo({top:0,behavior:'instant'});}
function menu(){stop();lesson=null;render();window.scrollTo({top:0,behavior:'instant'});}
function eyebrow(text){return `<p class="eyebrow">第 ${String(lesson+1).padStart(2,'0')} 堂 · ${esc(text)}</p>`;}
function visibleLines(lines){return lines.map((x,i)=>`<p class="reveal-line ${i===lines.length-1?'current':''}">${esc(x)}</p>`).join('');}
function art(){return '<div class="art-panel ppt-original-art"><img class="course-art" src="assets/cover.webp" alt="原PPT的機器人、方塊校園與鑰匙插畫"></div>';}
function trackAnimations(animations){const t=token;motion=motion.filter(a=>a.playState!=='finished'&&a.playState!=='idle'&&a.effect?.target?.isConnected);motion.push(...animations);replay.disabled=false;pause.disabled=false;paused=false;pause.textContent='暫停動作';Promise.all(animations.map(a=>a.finished)).then(()=>{if(t===token&&motion.every(a=>a.playState==='finished'||a.playState==='idle')){pause.disabled=true;paused=false;pause.textContent='暫停動作';}}).catch(()=>{});}
function world(color='blue',think=false){return `<div class="world" aria-label="方塊校園的北門與南門"><span class="world-status" id="world-status">先找規則，再下結論</span><img class="door north" src="assets/door.webp" alt="北門"><img class="door south" src="assets/door.webp" alt="南門"><span class="door-label north-label">北門</span><span class="door-label south-label">南門</span><img class="robot" src="assets/${think?'robot-think':'robot'}.webp" alt="方塊軍師"><img class="key" src="assets/key-${color}.webp" alt="${color==='blue'?'藍':'紅'}鑰匙"></div>`;}
function keyMotion(target,success){
 const key=$('.key'),door=$('.'+target);if(!key||!door)return;
 const t=token;if(!key.complete||!door.complete){Promise.all([key.decode(),door.decode()]).then(()=>{if(t===token)keyMotion(target,success);}).catch(()=>{});return;}
 const a=key.getBoundingClientRect(),b=door.getBoundingClientRect(),dx=b.left+b.width*.55-a.left-a.width*.5,dy=b.top+b.height*.45-a.top-a.height*.5;
 $('#world-status').textContent=success?'依規則，這把鑰匙能開北門':'紅鑰匙應該開南門';
 replay.disabled=false;
 if(reduce.matches){key.style.transform=`translate(${dx}px,${dy}px)`;return;}
 motion=[key.animate([{transform:'translate(0,0)'},{transform:`translate(${dx}px,${dy}px)`}],{duration:1400,easing:'ease-in-out',fill:'forwards'})];
 pause.disabled=false;Promise.all(motion.map(a=>a.finished)).then(()=>{if(t===token){pause.disabled=true;paused=false;pause.textContent='暫停動作';}}).catch(()=>{});
}
function cardOptions(){return [['照規則','看例子學習','生成內容'],['能檢查','要補條件','不需真實個資'],['支持','不符','資料不足'],['先選一個玩法','寫清楚規則','實際測試'],['先說預期','觀察實際','重測一次'],['停下找大人','查已知官方入口','還需要確認'],['當面找本人','用已知電話','保留不確定'],['說明分工','展示證據','說出限制']][lesson];}
function choiceSelected(x){return Array.isArray(cardChoice)?cardChoice.includes(x):cardChoice===x;}
function cardsHTML(){const l=curriculum.lessons[lesson],c=l.cards[card],chosen=Array.isArray(cardChoice)?cardChoice.join('、'):cardChoice;return `<div class="activity"><p class="card-count">${l.video&&card===0?'暖身 · 影片已談過':'情境卡'} ${card+1} / ${l.cards.length}</p><p class="scenario">${esc(c[0])}</p><div class="choices" role="group" aria-label="先選想法，再說理由">${cardOptions().map(x=>`<button data-choice="${esc(x)}" class="${choiceSelected(x)?'chosen':''}" aria-pressed="${choiceSelected(x)}">${esc(x)}</button>`).join('')}</div><p class="small">${chosen?'你選了「'+esc(chosen)+'」。請說出理由。':'先各自想五秒，彼此不用搶快。'}${lesson===0?'分類可能重疊，可以選不只一項。':''}</p>${cardAnswer?`<p class="answer" role="status">${esc(c[1])}</p>`:''}<div class="card-controls"><button id="card-reveal">${cardAnswer?'再想一次':'揭曉依據'}</button><button id="card-next" ${card===l.cards.length-1?'disabled':''}>下一張情境卡</button></div></div>`;}
function videoHTML(){const v=curriculum.lessons[lesson].video;return `<section class="video-section" aria-label="課堂原影片"><div class="video-heading"><strong>${esc(v.title)}</strong><small>${v.seconds}秒 · v2.0</small></div><video id="lesson-video" controls playsinline preload="metadata" poster="assets/${lesson===2?'cover':'wall'}.webp" aria-label="第${lesson+1}堂原課程影片"><source src="${esc(v.file)}" type="video/mp4"></video><p id="video-status" class="video-status" role="status">提問卡清楚顯示時會停下，讓兩人先想、再一起回答。</p><div class="video-actions"><button id="video-play" class="primary">播放影片</button><button id="video-restart">從頭播放</button><button id="video-expand">放大影片</button></div><p class="video-hint">字幕已在畫面上。影片沒有配音，由家長朗讀；${lesson===6?'語音條是畫面示意，沒有播放仿冒人聲。':'有輕柔音效。'}<br>手機可按「放大影片」閱讀畫面。影片與討論都算在本頁的原課時內。</p></section>`;}
function bindVideo(){const v=$('#lesson-video'),spec=curriculum.lessons[lesson].video,button=$('#video-play'),status=$('#video-status');let held=false;
 const play=()=>v.play().catch(()=>{status.textContent='尚未開始播放，請按影片自己的播放按鈕。';});
 const update=()=>{button.textContent=v.ended?'再看一次':v.paused?(held?'討論後繼續播放':'播放影片'):'暫停影片';pause.disabled=v.paused;pause.textContent='暫停動作';replay.disabled=false;};
 const checkpointAt=spec.pause+0.5;
 const checkpoint=()=>{if(!held&&v.currentTime>=checkpointAt&&!v.ended){held=true;v.pause();if(v.currentTime>checkpointAt+.5)v.currentTime=checkpointAt;status.classList.add('checkpoint');status.textContent='停下討論：'+spec.question+' 先各自想，再一起說理由。';update();}};
 v.addEventListener('seeking',()=>{if(v.currentTime<checkpointAt-.5){held=false;status.classList.remove('checkpoint');status.textContent='已倒回影片，提問卡清楚顯示時會再次停下。';update();}});
 v.addEventListener('timeupdate',checkpoint);v.addEventListener('play',update);v.addEventListener('pause',update);v.addEventListener('ended',()=>{status.classList.remove('checkpoint');status.textContent='影片結束。'+spec.warmup;update();});
 v.addEventListener('error',()=>{status.classList.add('video-error');status.textContent='影片暫時無法載入，可重整再試，或開帶課提示使用紙卡備案。';});
 button.addEventListener('click',()=>{if(v.ended){held=false;v.currentTime=0;}if(v.paused){status.classList.remove('checkpoint');play();}else v.pause();});
 const restart=()=>{held=false;v.currentTime=0;status.classList.remove('checkpoint');status.textContent='重新播放，仍會在教學提問點停下。';play();};
 $('#video-restart').addEventListener('click',restart);$('#video-expand').addEventListener('click',async()=>{try{if(v.requestFullscreen)await v.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();}catch{status.textContent='請使用影片控制列的全螢幕按鈕放大。';}});v._restart=restart;update();
}
function gameHTML(){return `<div class="game-demo ${gameWon?'open':''}"><p class="demo-label">課堂示範 · 原創「星星開門」</p>${lesson===4?`<div class="game-switch"><button data-mode="normal" aria-pressed="${!gameBug}">依三顆規則試玩</button><button data-mode="bug" aria-pressed="${gameBug}">教學模擬錯誤版</button></div>`:''}<p>規則：每次探索加一顆，最多三顆；三顆才能開門。</p><div class="game-world"><img src="assets/door.webp" alt="${gameWon?'已過關的門':'尚未打開的門'}"></div><div class="star-display" aria-label="${gameStars}顆星">${'★'.repeat(gameStars)+'☆'.repeat(3-gameStars)}</div><div class="game-buttons"><button id="explore" ${gameWon?'disabled':''}>探索</button><button id="open-door" ${gameWon?'disabled':''}>開門</button><button id="reset-game">重來</button></div><p class="game-status" role="status">${esc(gameMessage)}</p></div>`;}
function bindGame(){const refresh=()=>{const old=$('.game-demo'),wasWon=old.classList.contains('open'),previousStars=Number.parseInt(old.querySelector('.star-display').getAttribute('aria-label'),10);old.outerHTML=gameHTML();bindGame();animateGameFeedback($('.game-demo'),{stars:gameStars,previousStars,won:gameWon,wasWon,reduce:reduce.matches,onAnimations:trackAnimations});};$('#explore')?.addEventListener('click',()=>{gameStars=Math.min(3,gameStars+1);gameMessage='現在有'+gameStars+'顆星。你預期開門會發生什麼？';refresh();});$('#open-door')?.addEventListener('click',()=>{gameWon=gameStars>=(gameBug?2:3);gameMessage=gameWon?(gameBug&&gameStars===2?'教學模擬：只有兩顆，卻過關了。哪條規則沒做到？':'過關！探索與開門已鎖定。'):'還需要星星，現在不能過關。';refresh();});$('#reset-game')?.addEventListener('click',()=>{gameStars=0;gameWon=false;gameMessage='已回到零顆，門關閉，可以重新探索。';refresh();});document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{gameBug=b.dataset.mode==='bug';gameStars=0;gameWon=false;gameMessage=gameBug?'這是刻意準備的錯誤情境，先照原規則測試。':'依三顆星的規則，重做剛才的測試。';refresh();}));}
function render(){
 stop();updateRoute();$('#navigation').hidden=lesson===null;$('#teacher').hidden=lesson===null;$('#contents').hidden=lesson===null;
 if(lesson===null){slide.innerHTML=`<section class="curriculum"><div class="course-welcome"><p class="menu-lead">八堂親子動態課程</p><h1>AI 遊戲實驗室</h1><p class="lead">打造自己的遊戲，<br>也學會保護作品與帳號。</p><p class="small">每堂20～30分鐘，由家長陪同。<br>準備紙筆，先各自想，再一起說。</p><p class="small">第03、06、07堂附原課程影片，可直接在課堂中播放。</p></div><ol class="lesson-list">${curriculum.lessons.map((l,i)=>`<li><button class="lesson-entry" data-lesson="${i}"><span class="number">${String(l.id).padStart(2,'0')}</span><span><strong>${esc(l.title)}</strong><small>${esc(l.question)}</small></span><span class="media-label">${l.video?'附影片':allSlides[i].length+'頁'}</span></button></li>`).join('')}</ol></section>`;document.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>openLesson(Number(b.dataset.lesson))));navigationUI.update(null);document.title='AI 遊戲實驗室｜八堂動態課程 v1.5.1';return;}
 const faithfulPages=new Set(['1/5','1/9','3/5','3/6','7/2','7/5','7/6']);
 const original=pptStudents[lesson][page],l=curriculum.lessons[lesson],s=current(),isVideo=hasVideo(),clock=lesson===0?firstClocks[page]:clocks[s.stage],stage=s.kind==='stage'?stageNames[s.stage]:s.kind==='picture'?'看圖找差別':'親子開場';
 let left=eyebrow(stage)+`<h1>${esc(s.title)}</h1>`,right='',after='';
 if(s.kind==='picture'){
  left+=`<p class="lead">${esc(curriculum.revolution.quadrants[step-1].caption)}</p><p class="deck-note">指一指：哪一格有好多設備連在一起？</p>`;
  right=`<div class="picture-quadrants"><img src="assets/revolutions.webp" alt="四格原創教學插畫：蒸汽、電力生產線、單機電腦控制、設備智慧連網"><div>${curriculum.revolution.quadrants.map((q,i)=>`<button class="quadrant q${i} ${step===i+1?'active':''}" data-quadrant="${i+1}" aria-pressed="${step===i+1}"><span>${esc(q.title)}</span><em>${esc(q.caption)}</em></button>`).join('')}</div></div><p class="stage-caption">AI生成的教學示意。技術會持續並存，不考年代。</p>`;
 }else if(s.kind==='opening'||s.kind==='history'){
  left+=visibleLines(original.lines);right=art(s.kind==='history'?'AI也是智慧連網時代的重要工具':'一起試，也一起查');
 }else if(s.stage===2){
  if(lesson===2){left+=`<p class="question-count">情境 ${card+1} / 3</p><div class="ppt-questions">${original.lines.map((line,i)=>`<p class="quote ${i===card?'current-question':''}">${esc(line)}</p>`).join('')}</div><div class="choices">${cardOptions().map(x=>`<button data-choice="${esc(x)}" class="${cardChoice===x?'chosen':''}" aria-pressed="${cardChoice===x}">${esc(x)}</button>`).join('')}</div><p class="hint">先各自選、說理由，再揭曉依據。</p>${cardAnswer?`<p class="answer" role="status">${esc(l.cards[card][1])}</p>`:''}<div class="card-controls"><button id="card-reveal">${cardAnswer?'再想一次':'揭曉依據'}</button><button id="card-next" ${card===2?'disabled':''}>下一張情境卡</button></div>`;right=world(card===0?'red':'blue',card===2)+`<div class="rules-reminder"><span>①藍鑰匙開北門</span><span>②紅鑰匙開南門</span><span>③每把只能開一次</span></div>`;}
  else {left+=visibleLines(original.lines);right=cardsHTML();}
 }else{
  left+=visibleLines(original.lines);
  if(isVideo){left+='<button class="task-action" id="narration">家長旁白稿</button>';right=videoHTML();}
  else if(s.stage===3&&(lesson===3||lesson===4)){right=gameHTML();}
  else if(s.stage===4){right=`<div class="transfer-panel"><p class="demo-label">先想想這個情境</p><p class="transfer-question">${esc(l.transfer)}</p><button class="task-action" id="transfer-reveal">${transferAnswer?'收起參考說法':'說過理由，再看參考說法'}</button>${transferAnswer?`<p class="answer" role="status">${esc(l.answer)}</p>`:''}</div>`;}
  else if(s.stage===1&&(lesson===1||lesson===5)){right=art(l.question);}
  else right=art(s.stage===5?l.hook:l.question,lesson===5||lesson===6);
  if(s.stage===3)left+='<button class="task-action primary" id="open-prompt">家長開啟提示詞</button>';
  // 原學生頁保留原稿；詳細理解檢核放在帶課提示。
 }
 const sourceFaithful=faithfulPages.has(l.id+'/'+(page+1));
 if(sourceFaithful){if(isVideo||s.stage===4)after=`<div class="source-activity">${right}</div>`;right='';}
 left+=`<p class="lesson-clock">${sourceFaithful?esc(original.clock):'25分鐘帶課版 · '+esc(clock)+(lesson===0&&page<3?'':' 分鐘')}</p>`;
 slide.innerHTML=`<section class="slide ${sourceFaithful?'ppt-source-page':''} ${s.kind==='picture'?'picture-slide':''} ${s.kind==='history'?'history-lines':''}" data-lesson="${l.id}" data-page="${page+1}" data-stage="${s.stage??s.kind}"><div class="copy">${left}</div><div class="scene-wrap">${right}</div></section>${after}`;
 $('#position').textContent=`${page+1} / ${allSlides[lesson].length} 頁`;$('#version').textContent='第'+String(l.id).padStart(2,'0')+'堂 · 八堂親子課程 v1.5.1';
 prev.disabled=page===0;
 next.textContent=page<allSlides[lesson].length-1?'下一頁':lesson<7?'開始下一堂':'回八堂目錄';next.disabled=false;
 navigationUI.update({lesson,page,slides:allSlides[lesson],title:l.title,videoStage:l.video?l.video.stage-1:null});
 if(isVideo)bindVideo();else if(lesson===2&&s.stage===2&&cardAnswer&&card<2)keyMotion('north',card===1);else if(lesson===2&&s.stage===2&&card===2)$('#world-status').textContent='鑰匙的位置：規則沒有提供';
 // 學生文字與卡片保持靜止，只有規則、操作或狀態改變時才動。
 // 原圖保持靜止；鑰匙與開門的動作只由實際操作觸發。
 bindCards();bindGame();document.querySelectorAll('[data-quadrant]').forEach(b=>b.addEventListener('click',()=>{step=Number(b.dataset.quadrant);render();}));
 $('#open-prompt')?.addEventListener('click',()=>showNotes('prompt'));$('#narration')?.addEventListener('click',()=>showNotes('narration'));$('#transfer-reveal')?.addEventListener('click',()=>{transferAnswer=!transferAnswer;render();});
 document.title='第'+l.id+'堂 '+s.title+'｜AI遊戲實驗室 v1.5.1';
}
function bindCards(){document.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{const value=b.dataset.choice;if(lesson===0){const selected=Array.isArray(cardChoice)?cardChoice:[];cardChoice=selected.includes(value)?selected.filter(x=>x!==value):[...selected,value];}else cardChoice=value;render();[...document.querySelectorAll('[data-choice]')].find(x=>x.dataset.choice===value)?.focus();}));$('#card-reveal')?.addEventListener('click',()=>{cardAnswer=!cardAnswer;render();});$('#card-next')?.addEventListener('click',()=>{card=Math.min(2,card+1);cardChoice='';cardAnswer=false;render();});}
function dialogOpen(){return !!document.querySelector('dialog[open]');}
function forward(){if(dialogOpen()||lesson===null)return;if(page<allSlides[lesson].length-1){page++;resetPage();render();window.scrollTo({top:0,behavior:'instant'});}else if(lesson<7)openLesson(lesson+1);else menu();}
function back(){if(dialogOpen()||lesson===null||page===0)return;page--;resetPage();render();window.scrollTo({top:0,behavior:'instant'});}
function pauseForDialog(){const v=$('#lesson-video');if(v)v.pause();if(!v&&!pause.disabled&&!paused){paused=true;motion.filter(a=>a.playState==='running').forEach(a=>a.pause());pause.textContent='繼續動作';}}
function showNotes(mode='guide'){
 if(lesson===null)return;const l=curriculum.lessons[lesson],s=current();pauseForDialog();
 const para=(title,text)=>`<h3>${title}</h3><p>${esc(text)}</p>`;
 let body='';
 if(mode==='prompt'){body='<p>由家長檢視後，複製到自己使用的AI服務。只用虛構資料；本站不會代為送出。</p><textarea class="prompt-text" readonly aria-label="本堂完整提示詞">'+esc(l.prompt)+'</textarea><div class="notes-prompt-actions"><button id="copy-prompt">複製提示詞</button><span id="copy-status" class="copy-notice" role="status"></span></div>'+para('操作帶法',l.practice)+para('等待或設備備案',l.backup);}
 else if(mode==='narration'&&l.video){body='<p>原影片v2.0沒有配音，使用原家長旁白稿v1.0。影片版本與旁白版本不同是正常的。</p><div class="narration">'+esc(l.video.script)+'</div>';}
 else {
  body=para('核心問題',l.question)+para('當堂成果',l.outcome)+para('課前準備',l.prep)+para('本頁帶法',s.kind==='opening'?curriculum.opening[0].narration:s.kind==='history'?pptGuidance.historyIntro:s.kind==='picture'?curriculum.revolution.narration:[l.slides[0][1].join('；'),l.talk,l.game,l.practice,l.transfer,l.exit][s.stage]);
  if(pptGuidance.pages[l.id+'/'+(page+1)])body+=para('本頁新版帶法',pptGuidance.pages[l.id+'/'+(page+1)]);
  body+='<h3>家長要掌握的概念</h3><ul class="notes-list">'+l.concept.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+para('容易教錯的地方',l.misconception);
  if(s.kind==='history'||s.kind==='picture')body+=para('歷史與插畫界線',s.kind==='history'?curriculum.openingFact:curriculum.revolution.factNote);
  if(s.stage===2)body+='<h3>情境與參考說法</h3>'+l.cards.map(c=>'<p><strong>'+esc(c[0])+'</strong><br>'+esc(c[1])+'</p>').join('');
  if(l.video&&hasVideo())body+=para('影片與原課時',`本頁播放${l.video.seconds}秒影片，約${l.video.pause}秒停下討論：${l.video.question}。${l.video.warmup}`)+para('無影片備案',l.video.noVideo)+para('畫面與情境界線',l.video.note);
  if(l.video&&hasVideo()){const g=pptGuidance.videos[l.id];for(const [label,key] of [['25分鐘版影片安排','budget25'],['20分鐘版影片安排','budget20']])body+=`<h3>${label}</h3><ul class="notes-list">${g[key].map(([text,seconds])=>`<li>${esc(text)}：${seconds}秒</li>`).join('')}</ul>`;body+=para('播放時機',g.when)+para('真正理解檢核',g.transfer)+para('影片30分鐘延伸',g.extra30);}
  body+=para('理解檢核',l.exit)+para('可接受的證據',l.expected)+para('沒有模型或設備時',l.backup)+'<h3>20／25／30分鐘</h3><p>25分鐘依本頁標示。一般六階段：20分鐘為2、3、3、7、3、2分鐘；30分鐘為2、5、5、11、5、2分鐘。第一堂先用45、15、30秒開場，再分配剩餘六階段為20分鐘：2、2、3、6.5、3、2；30分鐘：2、4、5、10.5、5、2。影片、朗讀及討論全部包含在原階段，不加時。</p>'+para('30分鐘延伸',l.extension)+'<p>每人保留最後的說明時間。家長記下兩人的原話或例子、實際用時與最投入的活動；不排名。課前由家長依當時適齡規則安排AI帳戶，不請孩子自行註冊。不要輸入真實姓名、學校、地址、照片、聲音、密碼或驗證碼。</p>';
  body+='<h3>概念來源</h3><ul class="notes-list">'+l.sources.map(k=>{const a=curriculum.sources[k];return '<li><a href="'+esc(a.url)+'" target="_blank" rel="noopener noreferrer">'+esc(a.title)+'</a></li>';}).join('')+'</ul><p class="note">規則、活動與角色是課程自創；插畫是AI生成示意。外部AI輸出由家長操作與檢視，本站不呼叫AI服務。</p>';
 }
 $('#notes-title').textContent=mode==='prompt'?'家長提示詞':mode==='narration'?'家長旁白稿':'第'+l.id+'堂帶課提示';$('#notes-body').innerHTML=body;notes.showModal();
 $('#copy-prompt')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(l.prompt);$('#copy-status').textContent='已複製';}catch{$('.prompt-text').select();$('#copy-status').textContent='請使用複製快捷鍵';}});
}
next.addEventListener('click',forward);prev.addEventListener('click',back);$('#contents').addEventListener('click',menu);$('#teacher').addEventListener('click',()=>showNotes());$('#close-notes').addEventListener('click',()=>notes.close());
replay.addEventListener('click',()=>{const v=$('#lesson-video');if(v)v._restart();else render();});pause.addEventListener('click',()=>{const v=$('#lesson-video');if(v){v.pause();return;}paused=!paused;motion.filter(a=>a.playState!=='finished').forEach(a=>paused?a.pause():a.play());pause.textContent=paused?'繼續動作':'暫停動作';});
document.addEventListener('keydown',e=>{if(dialogOpen()||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('video,input,textarea,select'))return;if(e.key===' '&&e.target.closest('button,a'))return;if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();forward();}if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();back();}});
function readRoute(){const m=location.hash.match(/^#([1-8])\/(\d+)$/);if(m)openLesson(Number(m[1])-1,Number(m[2])-1);else menu();}
const navigationUI=createPresentationNavigation({goPage:p=>openLesson(lesson,p),forward,back,onOverviewOpen:pauseForDialog});
window.addEventListener('hashchange',readRoute);reduce.addEventListener('change',render);readRoute();
