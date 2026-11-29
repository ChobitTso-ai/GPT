/** © 2026 Tso KY - All Rights Reserved
 * Protected against reverse engineering and unauthorized modification · v1.2
 * 以原課程概念製作可暫停、重播的教學圖解，不呼叫外部AI。
 */
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chain=items=>`<div class="teaching-chain">${items.map((x,i)=>`<div class="teaching-node" data-enter="${i*800}"><span class="node-order">${i+1}</span><strong>${safe(x)}</strong></div>`).join('')}</div>`;
export function teachingScene({lesson,kind}){
 let title='',body='',caption='';
 if(kind==='opening'){title='一起試，也一起查';body=chain(['你提出想法','一起動手試','找依據，再決定']);caption='你自己的決定，是這次冒險的開始。';}
 else if(kind==='history'){title='工具改變做事的方法';body=chain(['水力、蒸汽','電力與大量製造','電腦自動化','智慧連網與AI']);caption='新的工具出現，原有技術也會繼續使用。';}
 else if(lesson===0){title='AI的不同工作';body=`<div class="chase-track"><span class="chase-player">玩家</span><span class="chase-actor">角色</span></div>${chain(['照規則靠近，就追人','看例子，學分類','依要求，產生新技能'])}`;caption='三種工作可以重疊，要看實際怎麼完成。';}
 else if(lesson===1){title='每局一次，持續三秒';body=`<div class="skill-demo"><div class="skill-person">玩家</div><div class="skill-count"><span data-count="3">3</span><span data-count="2">2</span><span data-count="1">1</span></div><p class="skill-done">技能結束，本局不能再用</p></div>${chain(['先說目標與條件','觀察啟動與結束','逐條核對有沒有做到'])}`;caption='這是規則示意；AI的結果仍需要你檢查。';}
 else if(lesson===2){title='讓結論跟著證據走';body=chain(['先看這句話說什麼','找規則與可靠依據','判斷支持、不符或資料不足']);caption='有自信的口氣，不能代替依據。';}
 else if(lesson===3){title='人與AI一起完成作品';body=chain(['我決定規則','AI協助產生內容','我們實際操作、核對']);caption='能說出你的決定，也能指出AI協助的部分。';}
 else if(lesson===4){title='重做原步驟，才能驗證';body=chain(['說清楚操作步驟','比較預期與實際','修正後重測原問題','再測原本正常的功能']);caption='「說修好了」與「測試通過」是兩件事。';}
 else if(lesson===5){title='帳號鑰匙，先停下';body=`<div class="teaching-message" data-enter="0"><span>教學模擬訊息</span><p>免費造型！<mark data-alert>把驗證碼傳來。</mark></p></div><div class="key-stop"><img class="account-key" src="assets/key-blue.webp" alt="代表帳號憑證的鑰匙"><strong class="stop-sign">停</strong></div>${chain(['停下，不交出憑證','找可信任的大人','從已知官方管道確認'])}`;caption='已經操作錯，也可以立刻開口求助。';}
 else if(lesson===6){title='確認管道要獨立';body=`<div class="identity-pair"><div class="identity-message"><strong>同一張頭像</strong><div class="voice-bars">${'<i></i>'.repeat(5)}</div><span>熟悉的聲音</span></div><div class="identity-message"><strong>同一張頭像</strong><div class="voice-bars">${'<i></i>'.repeat(5)}</div><span>熟悉的聲音</span></div></div><p class="voice-note">畫面示意，沒有播放或複製人聲</p>${chain(['先保留不確定','當面找本人，或用已知電話','找大人一起確認'])}`;caption='像本人，不足以證明就是本人。';}
 else {title='帶著作品與證據發表';body=chain(['介紹自己的規則','說明人與AI的分工','展示實際測試證據','說出還沒確認的地方']);caption='每個人都有完整的說明時間，不用排名。';}
 return `<section class="teaching-scene" data-scene="${lesson+1}" aria-label="${safe(title)}的動態教學圖解"><h2>${safe(title)}</h2>${body}<p class="teaching-caption">${safe(caption)}</p></section>`;
}
export function animateTeachingUI(root,{reduce,onAnimations}){
 if(reduce){root.querySelectorAll('.teaching-scene').forEach(el=>el.classList.add('motion-reduced'));return;}
 const animations=[];
 const add=(el,frames,options)=>{if(el)animations.push(el.animate(frames,{fill:'both',...options}));};
 root.querySelectorAll('[data-enter]').forEach(el=>add(el,[{transform:'translateY(12px)',outline:'2px solid #087f8000'},{transform:'translateY(0)',outline:'2px solid #087f80aa',offset:.6},{transform:'translateY(0)',outline:'2px solid #087f8000'}],{duration:650,delay:Number(el.dataset.enter),easing:'ease-out'}));
 const player=root.querySelector('.chase-player'),actor=root.querySelector('.chase-actor'),chaseDistance=player&&actor?Math.max(0,player.offsetLeft+20-actor.offsetLeft-actor.offsetWidth-8):0;
 add(player,[{transform:'translateX(0)'},{transform:'translateX(20px)',offset:.5},{transform:'translateX(20px)'}],{duration:2500});
 add(actor,[{transform:'translateX(0)'},{transform:'translateX(0)',offset:.35},{transform:`translateX(${chaseDistance}px)`}],{duration:2500,easing:'ease-in-out'});
 add(root.querySelector('.skill-person'),[{opacity:1},{opacity:.15,offset:.08},{opacity:.15,offset:.9},{opacity:1}],{duration:3200});
 add(root.querySelector('.skill-done'),[{visibility:'hidden'},{visibility:'visible'}],{duration:1,delay:3200});
 root.querySelectorAll('[data-count]').forEach(el=>{const number=Number(el.dataset.count);add(el,[{opacity:0},{opacity:1,offset:.01},{opacity:1,offset:.95},{opacity:0}],{duration:1000,delay:(3-number)*1000});});
 add(root.querySelector('.account-key'),[{transform:'translateX(0) rotate(-10deg)'},{transform:'translateX(115px) rotate(8deg)',offset:.65},{transform:'translateX(100px) rotate(0deg)'}],{duration:2400,easing:'ease-in-out'});
 add(root.querySelector('.stop-sign'),[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)'}],{duration:450,delay:1100});
 add(root.querySelector('[data-alert]'),[{backgroundColor:'#fff4cf'},{backgroundColor:'#ffc98b',offset:.5},{backgroundColor:'#ffe8bd'}],{duration:1600,delay:500});
 root.querySelectorAll('.voice-bars i').forEach((el,i)=>add(el,[{transform:'scaleY(.4)'},{transform:'scaleY(1)'},{transform:'scaleY(.55)'}],{duration:550,delay:i*65,iterations:3}));
 root.querySelectorAll('.activity .choices button').forEach((el,i)=>add(el,[{transform:'translateY(5px)'},{transform:'translateY(0)'}],{duration:240,delay:i*65}));
 root.querySelectorAll('.answer,.transfer-panel').forEach(el=>add(el,[{transform:'translateY(8px)'},{transform:'translateY(0)'}],{duration:380}));
 add(root.querySelector('.quadrant.active'),[{boxShadow:'inset 0 0 0 0 #087f8000'},{boxShadow:'inset 0 0 0 5px #087f80aa',offset:.45},{boxShadow:'inset 0 0 0 2px #087f80'}],{duration:900});
 if(animations.length)onAnimations(animations);
}
export function animateGameFeedback(root,{stars,previousStars,won,wasWon,reduce,onAnimations}){
 if(reduce)return;const a=[];const counter=root.querySelector('.star-display');
 if(counter&&stars>previousStars){const spark=document.createElement('span');spark.className='flying-star';spark.textContent='★';spark.setAttribute('aria-hidden','true');root.querySelector('.game-world').append(spark);const anim=spark.animate([{opacity:0,transform:'translate(-45px,45px) scale(.4)'},{opacity:1,transform:'translate(0,-20px) scale(1.3)',offset:.5},{opacity:0,transform:'translate(35px,-70px) scale(.7)'}],{duration:900,fill:'forwards'});anim.finished.then(()=>spark.remove()).catch(()=>spark.remove());a.push(anim,counter.animate([{transform:'scale(1)'},{transform:'scale(1.1)',offset:.5},{transform:'scale(1)'}],{duration:500}));}
 if(won&&!wasWon){const door=root.querySelector('.game-world img');if(door)a.push(door.animate([{transform:'perspective(500px) rotateY(0deg)',filter:'brightness(1)'},{transform:'perspective(500px) rotateY(-38deg)',filter:'brightness(1.5)'}],{duration:1000,fill:'forwards',easing:'ease-in-out'}));}
 if(a.length)onAnimations(a);
}
