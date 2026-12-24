/* أزرار «استمع» الهادئة ووضع «أستمع وأتابع النص» (انظري quiet-speakers.css).
   يعتمد فقط على التسجيلات المعتمدة في core-audio.js؛ لا يفتح القفل العام MADAR_AUDIO_READY، فلا صوت متصفح آليًا ولا ملفات محذوفة.
   - كل زر «استمع» بلا نص يصير رمزًا صغيرًا هادئًا، وحاويته (الفقاعة أو الجملة) تقرأ جملتها عند لمسها.
   - وضع الاستماع: «أستمع وأتابع النص»، أو أن الطفل طلب الاستماع بنفسه مرة في هذه الصفحة.
     فيه يندمج الرمز في الجملة، وتُقرأ كل تعليمة مسجَّلة تلقائيًا مرة واحدة حين تصل إلى وسط الشاشة.
   - ردود الفعل المسجَّلة (speakFeedback في دروس المحطة الأولى) تُسمع في الوضعين ما دام الصوت مفعّلًا.
   - الأنشطة التي تدير صوتها بنفسها (data-core-managed) تسأل QuietSpeakers.listening() و QuietSpeakers.whenInView(). */
(()=>{
'use strict';
const html=document.documentElement;
const SPEAKER='.speaker-button[data-core-clip]';
const core=()=>window.MadarCoreAudio;
// داخل الدروس: preferences من madar.js؛ في الصفحة الرئيسية (scroll-shell.js) تُقرأ الاختيارات المحفوظة نفسها.
const prefs=()=>{try{if(typeof preferences==='object'&&preferences)return preferences}catch{}try{return JSON.parse(localStorage.getItem('math-adventure.v1.madar-preferences'))||{}}catch{return {}}};
const soundOn=()=>!!prefs().sound;
let tapped=false;
const listenMode=()=>soundOn()&&!window.ReadingPointer?.enabled()&&(tapped||prefs().reading==='listen');
const usable=b=>b.isConnected&&!b.hidden&&!b.disabled&&!!b.dataset.coreClip&&core()?.has(b.dataset.coreClip)&&b.getClientRects().length>0;
const isFeedback=b=>!!b.closest('#feedback')||b.dataset.action==='replay-feedback';
const iconOnly=b=>!b.textContent.trim();

/* ---------- الشكل: رمز هادئ، والحاوية تصير «فقاعة» قابلة للمس ---------- */
let current='';
function tag(){
 queued=false;html.toggleAttribute('data-qs-listen',listenMode());
 document.querySelectorAll(SPEAKER).forEach(b=>{
  // الأزرار التي تحمل نصًا («استمع إلى التلميح») تبقى بحجمها؛ يُفحص كل مرة لأن بعضها يضيف نصه بعد الظهور
  if(!iconOnly(b)||b.classList.contains('h-hint-audio')){if(b.classList.contains('qs-speaker')){b.classList.remove('qs-speaker');b.parentElement?.classList.remove('qs-bubble','qs-rel');b.parentElement?.querySelector(':scope > .qs-wave')?.remove()}return}
  b.classList.add('qs-speaker');
  const box=b.parentElement;if(!box||box===document.body)return;
  const others=[...box.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button]')].some(x=>x!==b);
  if(others){box.classList.remove('qs-bubble');return}
  if(!box.classList.contains('qs-bubble')){box.classList.add('qs-bubble');if(getComputedStyle(box).position==='static')box.classList.add('qs-rel')}
  if(!box.querySelector(':scope > .qs-wave'))box.insertAdjacentHTML('afterbegin','<span class="qs-wave" aria-hidden="true"><i></i><i></i><i></i></span>');
 });
 light();watch();
}
function light(){
 document.querySelectorAll('.qs-speaking').forEach(e=>e.classList.remove('qs-speaking'));
 if(!current)return;
 document.querySelectorAll(SPEAKER).forEach(b=>{if(b.dataset.coreClip===current&&!b.hidden){b.classList.add('qs-speaking');if(b.parentElement?.classList.contains('qs-bubble'))b.parentElement.classList.add('qs-speaking')}});
}
let queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(tag)}}

/* ---------- القراءة التلقائية للتعليمات في وضع الاستماع ---------- */
// وسط الشاشة فقط، حتى لا تتكلم الأقسام المحمّلة مسبقًا أثناء التمرير (في الصفحة الرئيسية كل قسم إطار مستقل).
const BAND={rootMargin:window.parent!==window?'-22% 0px -32% 0px':'0px'};
const visible=new Set(),read=new Set(),observed=new WeakSet();
let chain=false,timer=0;
const io='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}soon()},BAND):null;
function watch(){if(!io)return;document.querySelectorAll(SPEAKER).forEach(b=>{if(!b.dataset.coreManaged&&!isFeedback(b)&&!observed.has(b)){observed.add(b);io.observe(b)}})}
function soon(){clearTimeout(timer);timer=setTimeout(next,700)}
// A frame of the main page reads only what the learner can see there, and waits while a window is open.
function topDialog(){try{return window.top!==window&&!!window.top.document.querySelector('dialog[open]')}catch{return false}}
function onScreen(x){try{if(window.top===window)return true;const o=frameElement.getBoundingClientRect().top,t=x.getBoundingClientRect().top+o;return t>=60&&t<=window.top.innerHeight*.9}catch{return true}}
function next(){
 if(chain||current||!listenMode()||document.querySelector('dialog[open]')||topDialog())return;
 const b=[...visible].filter(x=>usable(x)&&onScreen(x)&&!read.has(x.dataset.coreClip)).sort((x,y)=>x.compareDocumentPosition(y)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1)[0];
 if(!b)return;
 read.add(b.dataset.coreClip);chain=true;
 core().play(b.dataset.coreClip,b.dataset.coreFollow||'',()=>{chain=false;setTimeout(next,450)});
}
// أي فعل من الطفل يوقف السلسلة (core-audio.js يوقف التسجيل نفسه)
function interrupt(e){if(e.target?.closest?.('[data-core-clip]'))return;chain=false;clearTimeout(timer)}
document.addEventListener('pointerdown',interrupt,true);document.addEventListener('keydown',interrupt,true);

/* ---------- ردود الفعل المسجَّلة: تُسمع في الوضعين ما دام الصوت مفعّلًا ----------
   دروس المحطة الأولى تعلن الرد بـ speakFeedback (app.js)، وقفلها العام يُسكت playClip القديم؛
   هنا يُشغَّل الرد نفسه من التسجيلات المعتمدة فقط، في كل مرة يُعطى فيها. */
if(typeof speakFeedback==='function'){const before=speakFeedback;speakFeedback=function(feedback,key,fallback='',followUp=''){const r=before.apply(this,arguments);if(soundOn()&&core()?.has(key)){chain=false;clearTimeout(timer);core().play(key,followUp&&core().has(followUp)?followUp:'')}return r}}
/* ---------- لمس الجملة يقرأها، وأول طلب استماع يفعّل وضع الاستماع لهذه الصفحة ---------- */
document.addEventListener('core-play',e=>{const k=e.target?.dataset?.coreClip;if(k)read.add(k);if(!tapped){tapped=true;schedule()}});
document.addEventListener('core-speaking',e=>{current=e.detail||'';light();if(!current)soon()});
document.addEventListener('click',e=>{
 const t=e.target;if(!t?.closest)return;
 const box=t.closest('.qs-bubble');if(!box||t.closest('button,a[href],input,select,textarea,label,summary,[role=button]'))return;
 const b=box.querySelector(':scope > .qs-speaker');if(b&&!b.hidden&&!b.disabled)b.click();
});
addEventListener('hashchange',()=>{tapped=false;read.clear();chain=false;schedule()});
document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','disabled','data-core-clip','open']});schedule()});
if(typeof applyPreferences==='function'){const before=applyPreferences;applyPreferences=function(...args){const r=before.apply(this,args);schedule();soon();return r}}
addEventListener('storage',schedule);
document.addEventListener('change',()=>setTimeout(()=>{schedule();soon()},0),true);

/* للأنشطة التي تدير صوتها: نفّذ fn مرة واحدة حين يصل العنصر إلى وسط الشاشة */
function whenInView(el,fn){if(!io||!el){fn();return}const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();fn()}},BAND);o.observe(el)}
window.QuietSpeakers={listening:listenMode,whenInView};
})();
