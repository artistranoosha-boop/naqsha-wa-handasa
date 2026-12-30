'use strict';
/* Station 3 (the rectangle and the square): the reviewed recordings play through each scene's own player.
   station2-audio.js lets storySafeClip accept the l03-/mastery-l3- files listed in core-audio.js.
   Here: the scenes' listen buttons leave the «قيد الإعداد» lock, the explore messages are voiced,
   and in «أستمع وأتابع النص» the screen's first line and each next question are read. */
(()=>{
const KEY='math-adventure.v1.madar-preferences';
const prefs=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}};
const sound=()=>prefs().sound!==false;
const listening=()=>!!window.MadarCoreAudio?.auto?.();
const here=()=>/^#(lesson\/geometry\/2(\/|$)|test\/2|results\/2)/.test(location.hash);
const has=k=>!!window.MadarCoreAudio?.has?.(k);
const busy=()=>{try{if(typeof recording!=='undefined'&&recording&&!recording.paused&&!recording.ended)return true}catch{}return !!window.MadarCoreAudio?.busy?.()};
const shown=b=>!!b&&b.isConnected&&!b.disabled&&b.offsetWidth>0&&!b.closest('dialog:not([open])');

// 1. The scenes' own listen buttons.
const OWN='[data-h-goal-lesson="2"] [data-h-goal-audio],[data-rw-listen],[data-re-listen],[data-rl-listen],[data-cmp-listen],[data-rap-listen],[data-rd-listen],[data-rf-listen],[data-rsm-listen],.re-feedback [data-re-close]';
function manage(){document.querySelectorAll(OWN).forEach(b=>{if(!b.dataset.coreManaged)b.dataset.coreManaged='1'})}

// 2. The explore messages (the dialog has no listen button): read as the dialog opens.
const EXPLORE={'تلميح من العصفور':'l03-explore-hint-bird','لنلاحظ مرة أخرى':'l03-explore-retry'};
function exploreFeedback(){const d=document.querySelector('.re-feedback[open]');if(!d)return;
 const sig=d.querySelector('h2')?.textContent+'|'+d.querySelector('.re-feedback-text')?.textContent;if(d.dataset.voiced===sig)return;d.dataset.voiced=sig;
 if(!d.dataset.voicedBound){d.dataset.voicedBound='1';d.addEventListener('close',()=>{d.dataset.voiced=''})}if(!sound())return;
 const title=d.querySelector('h2')?.textContent.trim()||'';let key=EXPLORE[title];
 if(!key)key=/متساويان/.test(d.querySelector('.re-feedback-text')?.textContent||'')?'l03-explore-correct-equal':'l03-explore-correct-unequal';
 if(!has(key))return;try{if(typeof stopAudio==='function')stopAudio()}catch{}
 try{const a=recording=new Audio('assets/audio/'+key+'.mp3');a.play().catch(()=>{})}catch{}}

// 3. In listen mode: the first line of the screen, then each next step or question.
const FIRST=['[data-rw-listen]','[data-re-listen]','[data-rl-listen]','[data-rap-listen="question"]','[data-rd-listen="question"]','[data-rf-listen="question"]','[data-rsm-listen="intro"]'];
const goals=()=>[...document.querySelectorAll('[data-h-goal-lesson="2"] [data-h-goal-audio]')].filter(shown);
let chain=0;
function playGoals(){const list=goals();if(!list.length)return false;const id=++chain;let i=0;
 const next=()=>{if(id!==chain||!here())return;const b=goals()[i++];if(!b)return;b.click();
  const player=(()=>{try{return recording}catch{return null}})();if(!player)return;player.addEventListener('ended',()=>setTimeout(next,500),{once:true})};
 next();return true}
document.addEventListener('pointerdown',e=>{if(e.isTrusted&&!e.target.closest?.('[data-h-goal-audio]'))chain++},true);
function narrate(){if(!here()||!listening()||busy())return false;
 if(goals().length)return playGoals();
 for(const s of FIRST){const b=[...document.querySelectorAll(s)].find(shown);if(b){b.click();return true}}return false}
// After the station's own introduction on the goals screen, its four goals follow.
document.addEventListener('core-speaking',e=>{if(e.detail||!here()||!listening())return;setTimeout(()=>{if(!busy()&&goals().length&&/^#lesson\/geometry\/2$/.test(location.hash)&&window.__s3Intro){window.__s3Intro=false;playGoals()}},700)});
document.addEventListener('core-speaking',e=>{if(e.detail==='station-geometry-03-quadrilaterals')window.__s3Intro=true});
// A new step or question (the counter changes) is read once the learner moved on.
let acted=0;document.addEventListener('pointerdown',()=>{acted=Date.now()},true);document.addEventListener('keydown',()=>{acted=Date.now()},true);
const STEPS=[['[data-re-root]','[data-re-listen]'],['[data-rap-root]','[data-rap-listen="question"]'],['[data-rd-root]','[data-rd-listen="question"]'],['[data-rf-root]','[data-rf-listen="question"]']];
const seen=new Map(),born=Date.now();
const outside=(root,sel)=>[...root.querySelectorAll(sel)].find(e=>!e.closest('dialog'));
function steps(){if(!here())return;for(const [r,s] of STEPS){const root=document.querySelector(r);if(!root){seen.delete(r);continue}
 const sig=(outside(root,'[aria-current="step"]')?.textContent||'')+'|'+(outside(root,'h2')?.textContent||'')+'|'+(outside(root,'p')?.textContent||'');const before=seen.get(r);seen.set(r,sig);
 if(before===sig||(before===undefined&&Date.now()-born<4000)||Date.now()-acted>3000||!listening())continue;
 let n=0;const tryPlay=()=>{const b=[...root.querySelectorAll(s)].find(shown);if(b&&!busy()){b.click();return}if(++n<15)setTimeout(tryPlay,200)};setTimeout(tryPlay,350)}}

window.MadarStation3={narrate};
manage();
let q=false;new MutationObserver(()=>{manage();if(q)return;q=true;requestAnimationFrame(()=>{q=false;exploreFeedback();steps()})}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});
})();
