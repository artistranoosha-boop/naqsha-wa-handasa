/* أزرار «استمع» الهادئة في الأنشطة التفاعلية الأربعة (انظري quiet-speakers.css).
   لا يغيّر التسجيلات ولا أسماءها: يرتّب شكل الأزرار فقط، ويجعل فقاعة الكلام تعيد جملتها في «أستمع وأتابع النص»،
   ويُبرز الفقاعة التي يُقرأ نصّها الآن (من حدث core-speaking في core-audio.js). */
(()=>{
'use strict';
const ROOTS='.sl,.rg,.sse,.ock-game';
const SPEAKER='.speaker-button[data-core-managed]';
const html=document.documentElement;
/* وضع الاستماع: «أستمع وأتابع النص» من «تعلّمي بطريقتي»، أو أن الطفل طلب الاستماع بنفسه مرة في هذا النشاط.
   (الخيار الأول معطّل حاليًا في الموقع ما دام MADAR_AUDIO_READY=false، فيبقى الثاني هو المدخل.) */
let tapped=false;
const listenMode=()=>{try{if(!preferences.sound)return false;return tapped||preferences.reading==='listen'}catch{return tapped}};
function syncMode(){html.toggleAttribute('data-qs-listen',listenMode())}
let current='';
/* الفقاعة = الحاوية المباشرة للزر إن لم يكن فيها زر أو رابط آخر؛ وإلا يبقى الرمز الصغير ظاهرًا */
function tag(){
 queued=false;syncMode();
 document.querySelectorAll(ROOTS).forEach(root=>root.querySelectorAll(SPEAKER).forEach(b=>{
  const box=b.parentElement;if(!box)return;
  const others=[...box.querySelectorAll('button,a[href],input,select,textarea')].some(x=>x!==b);
  if(others){box.classList.remove('qs-bubble');return}
  if(!box.classList.contains('qs-bubble')){box.classList.add('qs-bubble');if(getComputedStyle(box).position==='static')box.classList.add('qs-rel')}
  if(!box.querySelector(':scope > .qs-wave'))box.insertAdjacentHTML('afterbegin','<span class="qs-wave" aria-hidden="true"><i></i><i></i><i></i></span>');
 }));
 light();
}
function light(){
 document.querySelectorAll('.qs-speaking').forEach(e=>e.classList.remove('qs-speaking'));
 if(!current)return;
 document.querySelectorAll(ROOTS).forEach(root=>root.querySelectorAll(SPEAKER).forEach(b=>{if(b.dataset.coreClip===current&&!b.hidden){b.classList.add('qs-speaking');b.parentElement?.classList.contains('qs-bubble')&&b.parentElement.classList.add('qs-speaking')}}));
}
let queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(tag)}}
document.addEventListener('core-play',e=>{if(e.target.closest?.(ROOTS)&&!tapped){tapped=true;schedule()}});
addEventListener('hashchange',()=>{tapped=false});
document.addEventListener('core-speaking',e=>{current=e.detail||'';light()});
/* لمسة فقاعة الكلام تقرأ جملتها (في الوضعين)، وأول لمسة تجعل الجمل التالية تُقرأ تلقائيًا */
document.addEventListener('click',e=>{
 const t=e.target;if(!t?.closest)return;
 const box=t.closest('.qs-bubble');if(!box||!box.closest(ROOTS)||t.closest('button,a[href],input,select,textarea,label'))return;
 const b=box.querySelector(':scope > '+SPEAKER);if(b&&!b.hidden&&!b.disabled)b.click();
});
document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});schedule()});
addEventListener('hashchange',schedule);
/* تغيير «تعلّمي بطريقتي» يحدّث الوضع فورًا */
if(typeof applyPreferences==='function'){const before=applyPreferences;applyPreferences=function(...args){const r=before.apply(this,args);schedule();return r}}
document.addEventListener('submit',()=>setTimeout(schedule,0),true);
addEventListener('storage',schedule);
window.QuietSpeakers={listening:listenMode};
})();
