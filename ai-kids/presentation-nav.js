/** © 2026 Tso KY - All Rights Reserved
 * Protected against reverse engineering and unauthorized modification · v1.3
 * 整頁導覽、頁面縮圖與觸控手勢；保留題目自己的互動。
 */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const interactive='button,a,input,textarea,select,video,audio,[contenteditable],.activity,.choices,.video-section,.transfer-panel,.game-demo,.picture-quadrants';

export function createPresentationNavigation({goPage,forward,back,onOverviewOpen}){
 const deck=document.querySelector('#presentation'),bar=document.querySelector('#navigation');
 const opener=document.querySelector('#page-overview'),dialog=document.querySelector('#pages'),grid=document.querySelector('#pages-grid');
 let state=null,gesture=null,ignoreClickUntil=0;
 const measure=()=>document.documentElement.style.setProperty('--course-nav-height',bar.hidden?'0px':bar.getBoundingClientRect().height+'px');
 new ResizeObserver(measure).observe(bar);
 const blocked=target=>!state||document.querySelector('dialog[open]')||target.closest(interactive);

 opener.addEventListener('click',()=>{
  if(!state)return;
  onOverviewOpen();
  document.querySelector('#pages-title').textContent='第'+(state.lesson+1)+'堂 · 頁面總覽';
  document.querySelector('#pages-intro').textContent=state.title+'，點縮圖直接前往。';
  grid.innerHTML=state.slides.map((s,i)=>{
   const picture=s.kind==='picture',video=s.kind==='stage'&&s.stage===state.videoStage;
   const asset=picture?'revolutions':video?'cover':s.stage===3?'door':'wall';
   return `<button class="page-thumbnail" data-go-page="${i}" ${i===state.page?'aria-current="page"':''}><span class="page-preview" aria-hidden="true"><span class="preview-copy"><b>${esc(s.title)}</b><span>${esc(s.lines.slice(0,2).join('／'))}</span></span><span class="preview-art"><img src="assets/${asset}.webp" alt="">${video?'<span>課堂影片</span>':picture?'':'<i></i><i></i><i></i>'}</span></span><span class="page-thumbnail-number">第 ${i+1} 頁${i===state.page?' · 目前頁面':''}</span><strong>${esc(s.title)}</strong></button>`;
  }).join('');
  grid.querySelectorAll('[data-go-page]').forEach(b=>b.addEventListener('click',()=>{
   const destination=Number(b.dataset.goPage),same=destination===state.page;
   dialog.close();if(!same)goPage(destination);
  }));
  dialog.showModal();dialog.scrollTop=0;
  grid.querySelector('[aria-current="page"]')?.focus({preventScroll:true});
  grid.querySelector('[aria-current="page"]')?.scrollIntoView({block:'nearest'});
 });
 document.querySelector('#close-pages').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

 deck.addEventListener('click',e=>{
  if(performance.now()<ignoreClickUntil){e.preventDefault();e.stopPropagation();return;}
  if(blocked(e.target)||!window.getSelection()?.isCollapsed)return;
  const r=deck.getBoundingClientRect(),part=(e.clientX-r.left)/r.width;
  if(part<=.25)back();else if(part>=.75)forward();
 });
 deck.addEventListener('pointerdown',e=>{
  gesture=null;
  if(!['touch','pen'].includes(e.pointerType)||!e.isPrimary||blocked(e.target)||!window.getSelection()?.isCollapsed)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now()};
 });
 deck.addEventListener('pointercancel',()=>{gesture=null;});
 deck.addEventListener('pointerup',e=>{
  const start=gesture;gesture=null;
  if(!start||e.pointerId!==start.id||!state)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.7||performance.now()-start.time>1000)return;
  ignoreClickUntil=performance.now()+500;
  if(e.cancelable)e.preventDefault();
  if(dx<0)forward();else back();
 });

 return {update(info){
  state=info;document.body.classList.toggle('in-lesson',!!info);
  if(info)opener.setAttribute('aria-label','頁面總覽，目前第'+(info.page+1)+'頁，共'+info.slides.length+'頁');
  measure();
 }};
}
