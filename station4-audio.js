'use strict';
/* Station 4 (the triangle): the reviewed recordings play through the station's own player.
   station2-audio.js lets storySafeClip accept the l04-/mastery-l4- files listed in core-audio.js.
   Here: the station's listen buttons leave the «قيد الإعداد» lock, each message of the message window gets the
   recording of its sentence, and in «أستمع وأتابع النص» each screen's first lines and each new task are read.
   No button is added and no text on screen changes. */
(()=>{
const here=()=>/^#(lesson\/geometry\/3(\/|$)|test\/3|results\/3)/.test(location.hash);
const has=k=>!!window.MadarCoreAudio?.has?.(k);
const listening=()=>!!window.MadarCoreAudio?.auto?.();
const playing=()=>{try{return typeof recording!=='undefined'&&!!recording&&!recording.paused&&!recording.ended}catch{return false}};
const busy=()=>playing()||!!window.MadarCoreAudio?.busy?.();
const shown=b=>!!b&&b.isConnected&&!b.disabled&&b.offsetWidth>0&&!b.closest('dialog:not([open])');
const strip=s=>String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/[^\u0621-\u064A0-9\u0660-\u0669]+/g,'');
const NAMES=(()=>{try{if(typeof TRI_NAMES==='object')return TRI_NAMES}catch{}return {acute:'حادّ الزوايا',right:'قائم الزاوية',obtuse:'منفرج الزاوية'}})();
const TYPES=['acute','right','obtuse'];

// 1. The messages of the station's message window, by the sentence they show.
const MESSAGES={
 'l04-story-name-correct-side':'صحيح! نسمّي الضلع بحرفَي طرفيه: أ ج أو ج أ.',
 'l04-story-name-correct-vertex':'صحيح! نستخدم حرف الرأس لتسميته أو تسمية الزاوية عنده.',
 'l04-story-name-retry':'راجع الجزء المضيء وحرفه. للضلع نحتاج حرفَي طرفيه، وللرأس أو الزاوية حرف واحد.',
 'l04-story-match-correct':'أحسنت المطابقة! نعرف نوع المثلث من زواياه.',
 'l04-story-match-retry':'راجع المقارنة: الحادّ زواياه الثلاث حادّة، والقائم له زاوية قائمة، والمنفرج له زاوية منفرجة.',
 'l04-lab-move-first':'حرّك الرأس الثالث بنفسك أولًا، ثم تحقق.',
 'l04-lab-flat':'النقاط على مستقيم واحد؛ لا يتكوّن مثلث. حرّك الرأس بعيدًا عن الخط.',
 'l04-app-1-correct':'صحيح! زواياه الثلاث حادّة، مهما تغيّر اتجاهه.',
 'l04-app-2-correct':'صحيح! رأس الزاوية المضيئة ج، لذلك نسمّيها الزاوية ج.',
 'l04-app-3-correct':'أحسنت! اكتشفت ٦ مثلثات مختلفة: ثلاثة صغيرة، واثنين أكبر، والمثلث الكامل.',
 'l04-app-1-retry':'راجع الفكرة. قارن الزوايا الثلاث بالقائمة، ولا تعتمد على اتجاه المثلث.',
 'l04-app-2-retry':'راجع الفكرة. ابحث عن الرأس الذي تبدأ عنده الفتحة البنفسجية.',
 'l04-app-3-retry':'راجع الفكرة. ابحث عن مثلثات تضم جزأين، ثم عن الشكل الكامل.',
 'l04-app-1-hint':'قارن الزوايا الثلاث بالقائمة.',
 'l04-app-2-hint':'ابدأ من الرأس الذي عنده الفتحة المضيئة.',
 'l04-app-3-hint':'ابحث عن مثلثات أكبر من الأجزاء الصغيرة، ثم عن المثلث الكامل.',
 'l04-app-count-invalid':'اختر ثلاثة رؤوس تكوّن مثلثًا مغلقًا. النقاط الواقعة على القاعدة وحدها لا تكوّن مثلثًا.',
 'l04-app-count-repeat':'اكتشفت هذا المثلث من قبل؛ ابحث عن مثلث مختلف.',
 'l04-draw-empty':'اختر الرأس الثالث وارسم الأضلاع بنفسك.',
 'l04-draw-incomplete':'أكمل الأضلاع الناقصة لإغلاق المثلث.',
 'l04-draw-lines':'راجع الأضلاع: صِل بين الرؤوس بخطوط مستقيمة دون خطوط إضافية.',
 'l04-draw-busy':'أنهِ الخط الذي ترسمه أولًا.',
 'l04-draw-hint':'اختر رأسًا ثالثًا خارج الخط الواصل بين ب و ج، ثم ارسم الأضلاع المطلوبة. جرّب فوق أحد طرفَي القاعدة للمثلث القائم.',
 'l04-quiz-empty':'أكمل إجابتك أولًا؛ لم تُحتسب محاولة.',
 'l04-quiz-incomplete':'أكمل الضلعين الناقصين؛ لم تُحتسب محاولة.',
 'l04-quiz-busy':'أنهِ الخط أولًا.'};
TYPES.forEach(k=>{MESSAGES['l04-lab-correct-'+k]='أحسنت! كوّنت مثلثًا '+NAMES[k]+'.';MESSAGES['l04-draw-correct-'+k]='أحسنت! رسمت مثلثًا مغلقًا '+NAMES[k]+'.'});
const BY_TEXT=new Map(Object.entries(MESSAGES).map(([k,t])=>[strip(t),k]));
// The window plays the clip named by its id; a message sent without its own id gets the recording of its sentence.
const own=window.triFeedback;
if(typeof own==='function')window.triFeedback=function(text,kind='teacher',id='feedback'){
 if(id==='feedback'){const k=BY_TEXT.get(strip(text));if(k&&has(k)){id='s4:'+k;try{triClips[id]={speaker:kind,text,file:'assets/audio/'+k+'.mp3'}}catch{}}}
 return own.call(this,text,kind,id)};

// 2. The station's own listen buttons.
const OWN='[data-h-goal-lesson="3"] [data-h-goal-audio],[data-tri-audio],[data-tri-feedback-audio]';
function manage(){let fresh=false;document.querySelectorAll(OWN).forEach(b=>{if(!b.dataset.coreManaged){b.dataset.coreManaged='1';fresh=true}});
 if(fresh&&here()){try{if(typeof triRefreshAudio==='function'&&content.querySelector('.tri-lesson'))triRefreshAudio()}catch{}try{if(typeof hRefreshGoalAudio==='function')hRefreshGoalAudio()}catch{}}}

// 3. Each task written on the screen (it has no listen button), read when it appears in «أستمع وأتابع النص».
const TASKS={
 'l04-story-name-prompt-vertex':'سمّ الرأس أ: اختر حرفَه.',
 'l04-story-name-prompt-side':'سمّ الضلع المضيء.',
 'l04-story-name-prompt-angle':'سمّ الزاوية المضيئة بحرف رأسها.',
 'l04-story-match-intro':'اختر اسمًا لكل مثلث، ثم تحقق من المطابقة.',
 'l04-app-1-question':'هذه نقشة تطريز مثلّثة. ما نوع مثلثها؟',
 'l04-app-2-question':'اختر حرف رأس الزاوية المضيئة في النقشة.',
 'l04-app-3-question':'اختر رؤوس مثلث، ثم أضفه إلى اكتشافاتك.'};
TYPES.forEach(k=>{TASKS['l04-lab-task-'+k]='كوّن مثلثًا '+NAMES[k]+' بتحريك النقطة أ.';TASKS['l04-draw-task-'+k]='ارسم مثلثًا '+NAMES[k]+'.'});
const TASK_BY_TEXT=new Map(Object.entries(TASKS).map(([k,t])=>[strip(t),k]));
function task(){const root=document.querySelector('.tri-lesson');if(!root)return null;
 for(const el of root.querySelectorAll('h3,p')){if(el.closest('dialog'))continue;const k=TASK_BY_TEXT.get(strip(el.textContent));if(k&&has(k)&&el.offsetWidth>0)return k}return null}
function say(k){const C=window.MadarCoreAudio;if(!C||!has(k))return false;try{if(typeof stopAudio==='function')stopAudio()}catch{}C.play(k);return true}

// 4. The lines of a screen in order (the scene's listen buttons, then its task), one after the other.
const lines=()=>{const root=document.querySelector('.tri-lesson');if(!root)return [];return [...root.querySelectorAll('[data-tri-audio]')].filter(b=>shown(b)&&!b.closest('dialog')).slice(0,/^#lesson\/geometry\/3\/(explain|summary)/.test(location.hash)?(/summary/.test(location.hash)?1:9):1)};
let chain=0;
function after(id,next){// waits for the line now heard to end, then goes on
 let n=0;const wait=()=>{if(id!==chain||!here())return;if(busy()){if(++n<240)setTimeout(wait,250);return}setTimeout(()=>{if(id===chain&&!busy())next()},450)};setTimeout(wait,400)}
function readScreen(skip){const id=++chain,list=lines().filter(b=>!skip?.has(b.dataset.triAudio)),k=task();let i=0;
 const next=()=>{if(id!==chain||!here()||!listening())return;const b=list[i++];if(b){if(shown(b))b.click();after(id,next);return}
  if(k&&!skip?.has(k)&&task()===k)say(k)};
 if(!list.length&&!(k&&!skip?.has(k)))return false;next();return true}
const goals=()=>[...document.querySelectorAll('[data-h-goal-lesson="3"] [data-h-goal-audio]')].filter(shown);
function playGoals(){const list=goals();if(!list.length)return false;const id=++chain;let i=0;
 const next=()=>{if(id!==chain||!here())return;const b=goals()[i++];if(!b)return;b.click();after(id,next)};
 next();return true}
document.addEventListener('pointerdown',e=>{if(e.isTrusted&&!e.target.closest?.('[data-h-goal-audio],[data-tri-audio]'))chain++},true);
function narrate(){if(!here()||!listening()||busy()||document.querySelector('.tri-feedback[open]'))return false;
 if(goals().length)return playGoals();return readScreen()}
// After the station's own introduction on the goals screen, its five goals follow.
let intro=false;
document.addEventListener('core-speaking',e=>{if(e.detail==='station-geometry-04-triangle'){intro=true;return}
 if(e.detail||!intro||!listening())return;intro=false;setTimeout(()=>{if(!busy()&&/^#lesson\/geometry\/3$/.test(location.hash)&&goals().length)playGoals()},700)});

// 5. A new scene, question or task brought by the learner is read once it shows.
let acted=0;document.addEventListener('pointerdown',()=>{acted=Date.now()},true);document.addEventListener('keydown',()=>{acted=Date.now()},true);
let last=null;const born=Date.now();
// What the screen says now: its headings, its lines and its task.
function state(){const root=document.querySelector('.tri-lesson');if(!root)return null;
 const head=location.hash+'|'+[...root.querySelectorAll('h2,h3,[aria-current="step"]')].filter(e=>!e.closest('dialog')).map(e=>e.textContent).join('|');
 const items=lines().map(b=>b.dataset.triAudio),k=task();if(k)items.push(k);return {head,items,sig:head+'#'+items.join(',')}}
function changes(){if(!here()){last=null;return}const now=state();if(!now)return;const before=last;last=now;
 if(!before||before.sig===now.sig||Date.now()-born<4000||Date.now()-acted>3000||!listening())return;
 if(before.head.split('|')[0]!==now.head.split('|')[0])return;// a new screen is read by the site's own arrival narration
 // The same scene: only what has just appeared (a line the message window has already read is not read again).
 const skip=before.head===now.head?new Set(before.items):null;if(skip)now.items.filter(x=>/-correct$/.test(x)).forEach(x=>skip.add(x));
 let n=0;const go=()=>{if(document.querySelector('.tri-feedback[open]')||busy()){if(++n<40)setTimeout(go,250);return}readScreen(skip)};setTimeout(go,350)}

window.MadarStation4={narrate};
manage();
let q=false;new MutationObserver(()=>{manage();if(q)return;q=true;requestAnimationFrame(()=>{q=false;changes()})}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});
})();
