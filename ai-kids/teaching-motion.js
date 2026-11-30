/** © 2026 Tso KY - All Rights Reserved
 * Protected against reverse engineering and unauthorized modification · v1.4
 * 只在遊戲真的過關時呈現門開啟；不替文字、卡片或數值加入裝飾動作。
 */
export function animateGameFeedback(root,{stars,previousStars,won,wasWon,reduce,onAnimations}){
 if(reduce)return;const a=[];const counter=root.querySelector('.star-display');
 if(won&&!wasWon){const door=root.querySelector('.game-world img');if(door)a.push(door.animate([{transform:'perspective(500px) rotateY(0deg)',filter:'brightness(1)'},{transform:'perspective(500px) rotateY(-38deg)',filter:'brightness(1.5)'}],{duration:1000,fill:'forwards',easing:'ease-in-out'}));}
 if(a.length)onAnimations(a);
}
