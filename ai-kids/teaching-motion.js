/** © 2026 Tso KY - All Rights Reserved
 * Protected against reverse engineering and unauthorized modification · v1.4
 * 只在遊戲真的過關時呈現門開啟；不替文字、卡片或數值加入裝飾動作。
 */
export function animateGameFeedback(root,{stars,previousStars,won,wasWon,reduce,onAnimations}){
 if(reduce)return;const a=[];const counter=root.querySelector('.star-display');
 if(won&&!wasWon){const door=root.querySelector('.game-world img');if(door)a.push(door.animate([{transform:'perspective(500px) rotateY(0deg)',filter:'brightness(1)'},{transform:'perspective(500px) rotateY(-38deg)',filter:'brightness(1.5)'}],{duration:1000,fill:'forwards',easing:'ease-in-out'}));}
 if(a.length)onAnimations(a);
}

// 舊快取仍可能使用這兩個匯出名稱；只顯示原圖，不再觸發裝飾動作。
export function teachingScene(){return '<div class="art-panel"><img class="course-art" style="object-position:right center" src="assets/cover.webp" alt="原PPT的機器人與校園插畫"></div>';}
export function animateTeachingUI(){}
