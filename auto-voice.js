'use strict';
/* Voice that follows the learner, using only the reviewed recordings already in core-audio.js:
   1. After moving to a new screen (the planet, a station, the next activity), its first recording plays.
   2. After pressing a hint or check button, the message that appears is read at once.
   3. Resting the mouse on a sentence that has a recording, or tapping the sentence, reads it.
   All three follow «الصوت مفعّل» (or the reading choice «أستمع وأتابع النص»). */
(()=>{
const KEY='math-adventure.v1.madar-preferences';
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}};
// The learner's own choice in «تعلّمي بطريقتي» (saved by the main page) decides.
const on=()=>{const p=read();return !window.ReadingPointer?.enabled()&&(p.sound!==false||p.reading==='listen')};
const core=()=>window.MadarCoreAudio;
const framed=window.parent!==window;
let speakingKey='',lastAuto=0;
document.addEventListener('core-speaking',e=>{speakingKey=e.detail||''});
const visible=el=>{if(!el||!el.isConnected||el.disabled)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'};
const playable=b=>visible(b)&&b.dataset.coreClip&&core()?.has(b.dataset.coreClip);
function playButton(b){if(!b)return false;lastAuto=Date.now();b.click();return true}

// 1. The first recording of the screen in view (and the one after it in the same block).
const topWin=(()=>{try{return window.top.document&&window.top}catch{return window}})();
const headBottom=()=>{try{const h=topWin.document.querySelector('header,.site-header,.topbar');return h?h.getBoundingClientRect().bottom:0}catch{return 0}};
const offset=()=>{try{return framed&&window.frameElement?window.frameElement.getBoundingClientRect().top:0}catch{return 0}};
function inView(){const o=offset(),h=headBottom(),H=topWin.innerHeight;return [...document.querySelectorAll('[data-core-clip]')].filter(playable).filter(b=>{const t=b.getBoundingClientRect().top+o;return t>=h-30&&t<=H*.85}).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)}
const recent=()=>{try{const r=JSON.parse(sessionStorage.getItem('av-recent')||'{}');return Date.now()-r.t<90000?r.k:''}catch{return ''}};const remember=k=>{try{sessionStorage.setItem('av-recent',JSON.stringify({k,t:Date.now()}))}catch{}};
function narrate(){if(!on()||speakingKey||core()?.busy?.())return false;const r=recent(),list=inView().filter(b=>b.dataset.coreClip!==r);if(!list.length)return !!(window.MadarStation2?.narrate?.()||window.MadarStation3?.narrate?.()||window.MadarStation4?.narrate?.());let first=list[0];const block=first.closest('article,section,dialog');const head=block?.querySelector(':scope :is(h1,.h-section-heading > p) > [data-core-clip]');if(head&&head!==first&&playable(head)&&head.dataset.coreClip!==r&&(head.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING))first=head;
 const order=[...document.querySelectorAll('[data-core-clip]')],after=list.filter(b=>b!==first&&b.closest('article,section,dialog')===block&&b.dataset.coreClip!==first.dataset.coreClip&&order.indexOf(b)>order.indexOf(first)).sort((a,b)=>order.indexOf(a)-order.indexOf(b)),second=after[0];
 lastAuto=Date.now();remember(first.dataset.coreClip);if(second){core().play(first.dataset.coreClip,second.dataset.coreClip)}else first.click();return true}
window.madarNarrate=narrate;
if(framed){addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.madar!==true||e.data.type!=='auto-narrate')return;const ok=narrate();try{e.source.postMessage({madar:true,type:'auto-narrated',id:e.data.id,ok},location.origin)}catch{}})}
else{
 // In the full page: speak the top-level screen in view, or ask the activity frame in view to speak.
 const answered=new Set();addEventListener('message',e=>{if(e.data?.madar===true&&e.data.type==='auto-narrated'&&e.data.ok)answered.add(e.data.id)});
 function frameInView(){const h=headBottom();let best=null,d=1e9;for(const f of document.querySelectorAll('iframe')){const r=f.getBoundingClientRect();if(r.bottom<h+80||r.top>innerHeight*.6)continue;const dist=Math.abs(r.top-h);if(dist<d){d=dist;best=f}}return best}
 let seq=0;function afterMove(){if(!on())return;const id=++seq;[800,1600,2700].forEach(t=>setTimeout(()=>{if(id!==seq||answered.has(id)||speakingKey)return;if(narrate()){answered.add(id);return}const f=frameInView();if(f?.contentWindow)try{f.contentWindow.postMessage({madar:true,type:'auto-narrate',id},location.origin)}catch{}},t))}
 document.addEventListener('click',e=>{const el=e.target.closest?.('a[href^="#"],[data-station],.sh-start,.sh-back,.h-hero-planet');if(el&&!el.closest('[data-core-clip]'))afterMove()},true);
 addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.madar===true&&e.data.type==='navigate')afterMove()});
}
// A screen change inside a stand-alone activity page.
let clickedAt=0;document.addEventListener('pointerdown',()=>{clickedAt=Date.now()},true);
addEventListener('hashchange',()=>{if(!framed&&document.querySelector('#planet'))return;if(Date.now()-clickedAt<2500)setTimeout(narrate,700)});

// 2. Hint and check: read the message that the press brought up.
const ASK=/تلميح|تحقّق|تحقق|أجب|إجابتي|ساعدني/;
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b||b.closest('[data-core-clip]')||!ASK.test(b.textContent))return;const before=new Set([...document.querySelectorAll('[data-core-clip]')].map(x=>x.dataset.coreClip+'|'+(x.closest('dialog,[role=status],section')?.textContent.length||0)));
 setTimeout(()=>{if(!on()||speakingKey||core()?.busy?.())return;if(document.querySelector('dialog[open] [data-core-managed]'))return; // the scene reads its own message
  const open=[...document.querySelectorAll('dialog[open] [data-core-clip]')].filter(b=>!b.disabled&&core()?.has(b.dataset.coreClip));if(open.length){const own=open.find(b=>!b.closest('.h-hint-guide'));if(own)return playButton(own);return playButton(open[0])}
  const fresh=[...document.querySelectorAll('[data-core-clip]')].filter(x=>playable(x)&&!before.has(x.dataset.coreClip+'|'+(x.closest('dialog,[role=status],section')?.textContent.length||0)));if(fresh.length&&!speakingKey)playButton(fresh[0])},350)},true);

// 3. Rest on a sentence (or tap it) to hear it.
const TEXT_SKIP='button,a,input,select,textarea,label,[role=button],[role=slider],svg';
function owner(t){if(!t?.closest||t.closest(TEXT_SKIP))return null;let el=t.closest('h1,h2,h3,p,li,legend,.story-line,.h-goals-word,.h-goals-list li');while(el){const b=el.querySelector(':scope > [data-core-clip], :scope > * > [data-core-clip]');if(b&&playable(b))return {el,b};el=el.parentElement?.closest('h1,h2,h3,p,li,legend')||null}return null}
let timer=0,hot=null,lastKey='',lastAt=0;
function cool(){clearTimeout(timer);hot?.classList.remove('av-hot');hot=null}
function say(o){if(!on()||speakingKey)return;const k=o.b.dataset.coreClip;if(k===lastKey&&Date.now()-lastAt<8000)return;lastKey=k;lastAt=Date.now();playButton(o.b)}
// Content scrolling under a still cursor is not hovering: only a moving mouse counts.
let moved=0;document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))moved=Date.now()},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||Date.now()-moved>400)return;const o=owner(e.target);if(!o){cool();return}if(hot===o.el)return;cool();hot=o.el;if(on())hot.classList.add('av-hot');timer=setTimeout(()=>say(o),800)});
document.addEventListener('pointerleave',cool,true);
let downAt=null;document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')downAt={x:e.clientX,y:e.clientY,t:Date.now()}},true);
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||!downAt)return;const d=downAt;downAt=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||Date.now()-d.t>600)return;if(e.target.closest?.('.qs-bubble'))return;const o=owner(e.target);if(o)say(o)},true);
// Opening «مَن هو شمس؟» lets Shams introduce himself, then explain his hints.
document.addEventListener('click',e=>{if(!e.target.closest?.('.h-shams-profile-open'))return;setTimeout(()=>{if(!on()||!core()?.has('heritage-shams-intro'))return;remember('heritage-shams-intro');core().play('heritage-shams-intro','heritage-help-hint')},450)});
// A learner who stays on a task with a hint button for 25 seconds without touching it hears Shams
// explain the hint button, once a session. Time spent listening does not count as idle.
let still=Date.now(),shared=0;const wake=()=>{still=Date.now();if(still-shared>1000){shared=still;try{sessionStorage.setItem('av-act',String(still))}catch{}}};['pointerdown','keydown','input','change','wheel','touchstart'].forEach(t=>document.addEventListener(t,wake,{passive:true,capture:true}));
document.addEventListener('core-speaking',wake);
// A scene's own recording (the picture story, its questions) is listening time too.
setInterval(()=>{try{if(typeof recording!=='undefined'&&recording&&!recording.paused&&!recording.ended)wake()}catch{}},1000);
const hintButton=()=>[...document.querySelectorAll('button')].find(b=>/تلميح/.test(b.textContent)&&!b.closest('dialog')&&visible(b)&&!b.disabled&&(()=>{const t=b.getBoundingClientRect().top+offset();return t>=headBottom()-30&&t<=topWin.innerHeight})());
setInterval(()=>{if(document.hidden||!on()||speakingKey||Date.now()-still<25000)return;try{if(sessionStorage.getItem('av-idle-hint'))return}catch{return}
 if(document.querySelector('dialog[open]'))return;try{if(topWin!==window&&topWin.document.querySelector('dialog[open]'))return}catch{}
 if(!hintButton()||!core()?.has('heritage-help-hint'))return;try{sessionStorage.setItem('av-idle-hint',String(Date.now()))}catch{}core().play('heritage-help-hint')},5000);
// Later, still without activity anywhere on the page (frames included), the teacher introduces «اسأل معلمتي»,
// once a session, after Shams has explained the hint button (or after a longer pause where there is none).
const askButton=()=>{const b=document.querySelector('.ask-teacher-fab');return visible(b)?b:null};
setInterval(()=>{if(document.hidden||!on()||speakingKey||!askButton()||!core()?.has('heritage-ask-teacher-intro'))return;let act=still,hinted=0;try{if(sessionStorage.getItem('av-idle-ask'))return;act=Math.max(still,Number(sessionStorage.getItem('av-act'))||0);hinted=Number(sessionStorage.getItem('av-idle-hint'))||0}catch{return}
 const idle=Date.now()-act;if(idle<25000||(hinted?Date.now()-hinted<50000:idle<50000))return;if(document.querySelector('dialog[open]'))return;
 try{sessionStorage.setItem('av-idle-ask','1')}catch{}core().play('heritage-ask-teacher-intro')},5000);
const st=document.createElement('style');st.textContent='.av-hot{border-radius:.5em;box-shadow:0 0 0 .25em #fff3c4;background:#fff8dc;transition:background .3s}';document.head.append(st);
})();
