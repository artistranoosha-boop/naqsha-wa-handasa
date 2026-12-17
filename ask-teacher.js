/* «اسأل معلمتي»: floating helper that answers the learner's questions from a bank the teacher approves.
   Nothing leaves the device: no network requests, no storage of what the learner types.
   Phase 1 (trial): station 1 (ray and line) plus general help. Text only, no audio. */
(()=>{
'use strict';
// Inside the scroll shell the lesson runs in an auto-height frame, so the parent page shows the button.
let framed=false;try{framed=window.self!==window.top}catch{framed=true}
if(framed||document.querySelector('.ask-teacher-fab'))return;

const STATION1=[
 {q:'ما الشعاع؟',k:['شعاع','اشعه','ما','تعريف','معنى','يعني'],a:'الشعاع جزء من مستقيم، له نقطة بداية واحدة، ويمتد في اتجاه واحد دون نهاية. نرسم سهمًا عند الجهة الممتدة.',h:'فكّر: كم نقطة بداية للشعاع؟ وفي كم اتجاه يمتد؟'},
 {q:'ما المستقيم؟',k:['مستقيم','ما','تعريف','معنى','يعني'],a:'المستقيم يمتد في الاتجاهين دون نهاية، فليس له نقطة بداية ولا نقطة نهاية. نرسم سهمًا عند كل طرف.',h:'انظر إلى الأسهم: إلى أين يمتد المستقيم؟'},
 {q:'ما القطعة المستقيمة؟',k:['قطعه','مستقيمه','ما','تعريف','معنى','يعني'],a:'القطعة المستقيمة لها طرفان محدّدان، ولا تمتد. مثل حافة المسطرة أو حافة الكتاب.',h:'هل للقطعة أسهم؟ كم طرفًا لها؟'},
 {q:'ما الفرق بين القطعة والشعاع والمستقيم؟',k:['!فرق','!الفرق','بين','!اختلاف','قطعه','شعاع','مستقيم','!اميز','!افرق'],a:'عُدّ الأطراف وانظر إلى الأسهم: القطعة المستقيمة لها طرفان ولا أسهم. الشعاع له نقطة بداية وسهم واحد. المستقيم بلا أطراف وله سهمان.',h:'عُدّ نقاط الطرف ولاحظ الأسهم، ثم قرّر بنفسك.'},
 {q:'ماذا يعني السهم في الرسم؟',k:['سهم','اسهم','السهمان','يعني','معنى','راس'],a:'السهم يعني أن الخط يستمر دون نهاية في تلك الجهة.',h:'هل يتوقف الخط عند السهم أم يستمر؟'},
 {q:'كيف أسمّي الشعاع؟',k:['!اسمي','!سمي','!بسمي','!نسمي','!تسميه','!اسم','اكتب','حرف','شعاع','اول','بدايه'],a:'أكتب حرف نقطة البداية أولًا، ثم حرف نقطة أخرى يمرّ بها الشعاع. الشعاع أ ب يبدأ من أ.',h:'أي نقطة يبدأ منها الشعاع؟ حرفها يُكتب أولًا.'},
 {q:'هل الشعاع أ ب هو نفسه الشعاع ب أ؟',k:['!نفس','!نفسه','هو','!عكس','ترتيب','شعاع','!يختلف'],a:'لا. الشعاع أ ب يبدأ من أ، والشعاع ب أ يبدأ من ب ويمتد في الاتجاه المعاكس.',h:'من أين يبدأ كل شعاع منهما؟'},
 {q:'كيف أسمّي القطعة المستقيمة؟',k:['!اسمي','!سمي','!بسمي','!نسمي','!تسميه','!اسم','قطعه','طرف','طرفين'],a:'بحرفَي طرفيها وبأي ترتيب: القطعة أ ب هي نفسها القطعة ب أ.',h:'ابحث عن طرفَي القطعة كاملة.'},
 {q:'كيف أسمّي المستقيم؟',k:['!اسمي','!سمي','!بسمي','!نسمي','!تسميه','!اسم','مستقيم','نقطتين'],a:'بحرفَي أي نقطتين مختلفتين عليه وبأي ترتيب: المستقيم أ ب هو نفسه المستقيم ب أ.',h:'اختر نقطتين مختلفتين على المستقيم.'},
 {q:'كيف أرسم شعاعًا؟',k:['!ارسم','!رسم','!برسم','!نرسم','شعاع','مسطره','كيف'],a:'أضع نقطة البداية، ثم أرسم بالمسطرة خطًا يمرّ بنقطة أخرى، وأضع سهمًا في الجهة الممتدة فقط.',h:'ابدأ من نقطة البداية، وتذكّر: سهم واحد.'},
 {q:'كيف أرسم مستقيمًا؟',k:['!ارسم','!رسم','!برسم','!نرسم','مستقيم','مسطره','كيف'],a:'أرسم بالمسطرة خطًا يمرّ بنقطتين، ثم أضع سهمًا عند كل طرف.',h:'كم سهمًا يحتاج المستقيم؟'},
 {q:'كم شعاعًا يمكن أن يخرج من نقطة واحدة؟',k:['!كم','!عدد','اشعه','شعاع','نقطه','واحده','تخرج','يخرج','بطلع','يطلع'],a:'عدد لا نهاية له! أستطيع رسم شعاع من النقطة نفسها في أي اتجاه أريد.',h:'جرّب أن ترسم أكثر من شعاع من النقطة نفسها.'},
 {q:'أمثلة من حياتي على القطعة المستقيمة',k:['!مثال','!امثله','!حياتي','حولي','الصف','قطعه','حافه'],a:'حافة المسطرة، وحافة الكتاب، وحافة السبورة، وحافة الباب والنافذة والبلاطة.',h:'انظر حولك: أي حافة لها طرفان؟'},
 {q:'مثال من حياتي على الشعاع',k:['!مثال','!امثله','!حياتي','شعاع','ضوء','منار','مصباح'],a:'ضوء المنارة أو ضوء المصباح اليدوي: يخرج من نقطة ويمتد في اتجاه واحد.',h:'فكّر في شيء يخرج من نقطة ويمتد في اتجاه واحد.'}
];
const GENERAL=[
 {q:'كيف أشغّل الصوت؟',k:['صوت','اسمع','استمع','سماعه','اشغل'],a:'اضغط زر السمّاعة «استمع» بجانب النص. ويمكنك تغيير الصوت من «تعلّمي بطريقتي».'},
 {q:'لا أعرف ماذا أفعل',k:['ماذا','افعل','اعرف','مساعده','ساعد','ضايع','محتار','لا'],a:'اقرأ التعليمات أعلى الصفحة، واضغط «أعطني تلميحًا» إن وُجد. وإن بقيت محتارًا، اسأل معلمك في الصف.'},
 {q:'مرحبًا يا معلمتي',k:['!مرحبا','!اهلا','!السلام','!حالك','!صباح','!مساء'],a:'أهلًا بك يا بطل! أنا بخير، شكرًا لك. اسألني عن الشعاع والمستقيم، أو عن استخدام الموقع.'},
 {q:'كيف أجمع النجوم؟',k:['نجوم','نجمه','نجمة','اجمع','احصل','درجه','علامه'],a:'أكمل أنشطة المحطة واختبارها، وتظهر نجومك في «خريطة إنجازي».'}
];
const STATION_NAMES=['الشعاع والمستقيم','الزاوية وأنواعها','المستطيل والمربع','المثلث'];

function norm(s){return String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064Aa-z0-9\s]/gi,' ').trim()}
// Colloquial present tense («بسمّي»، «بنرسم») drops its ب so it meets the dictionary form.
function words(s){return norm(s).split(/\s+/).filter(Boolean).map(w=>w.replace(/^(وال|بال|فال|كال|لل|ال|و)(?=..)/,'')).flatMap(w=>/^ب(?=...)/.test(w)?[w,w.slice(1)]:[w])}
// '!' marks a word that tells what kind of question it is (name, draw, example…): it weighs more.
function score(entry,ws){const keys=entry.k.map(k=>[norm(k.replace('!','')),k.startsWith('!')]);let hit=0,strong=0;for(const w of ws){const m=keys.find(([k])=>k===w||(k.length>2&&w.length>2&&(w.startsWith(k)||k.startsWith(w))));if(m){hit+=m[1]?3:1;if(!['ما','كيف','كم','هل','يعني','معنى','تعريف','لا'].includes(m[0]))strong++}}return strong?hit+strong:0}

// Where is the learner? Inside the shell: the lesson frame nearest the middle of the screen.
function currentRoute(){
 const frames=[...document.querySelectorAll('iframe')];
 if(!frames.length)return location.hash||'';
 let best=null,dist=Infinity;const mid=innerHeight/2;
 for(const f of frames){const r=f.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const d=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(d<dist){dist=d;best=f}}
 if(!best)return location.hash||'';
 try{return best.contentWindow.location.hash||''}catch{const m=/#.*$/.exec(best.getAttribute('src')||'');return m?m[0]:''}
}
function context(){
 const r=currentRoute();
 const m=/^#lesson\/geometry\/(\d)/.exec(r)||/^#(?:test|results|answers)\/(\d)/.exec(r);
 const station=/^#(?:naming|lighthouse)\//.test(r)?0:m?Number(m[1]):null;
 let test=/^#test\//.test(r);
 try{test=test||!!document.querySelector('dialog.h-mastery-dialog[open]')||[...document.querySelectorAll('iframe')].some(f=>{try{return !!f.contentDocument?.querySelector('dialog.h-mastery-dialog[open]')}catch{return false}})}catch{}
 return {station,test};
}

const fab=document.createElement('button');fab.type='button';fab.className='ask-teacher-fab';fab.setAttribute('aria-haspopup','dialog');fab.setAttribute('aria-label','اسأل معلمتي');
fab.innerHTML='<span class="ask-teacher-avatar" aria-hidden="true"><img src="assets/rana-unified-v2-sm.webp" alt=""></span><span>اسأل معلمتي</span>';
const panel=document.createElement('dialog');panel.className='ask-teacher-panel';panel.setAttribute('aria-labelledby','ask-teacher-title');
panel.innerHTML='<div class="ask-teacher-head"><span class="ask-teacher-avatar"><img src="assets/rana-unified-v2-sm.webp" alt="المعلمة رنا"></span><div><h2 id="ask-teacher-title">اسأل معلمتي</h2><p class="ask-teacher-sub"></p></div><button type="button" class="ask-teacher-close" aria-label="إغلاق">×</button></div>'+
 '<div class="ask-teacher-log" aria-live="polite"></div>'+
 '<div class="ask-teacher-chips" role="group" aria-label="أسئلة جاهزة"></div>'+
 '<form class="ask-teacher-form"><label for="ask-teacher-input" class="ask-teacher-label">اكتب سؤالك</label><div class="ask-teacher-row"><input id="ask-teacher-input" type="text" autocomplete="off" maxlength="120" placeholder="مثلًا: ما الفرق بين الشعاع والمستقيم؟"><button type="submit" class="ask-teacher-send">اسأل</button></div></form>';
document.body.append(fab,panel);
const log=panel.querySelector('.ask-teacher-log'),chips=panel.querySelector('.ask-teacher-chips'),input=panel.querySelector('input'),sub=panel.querySelector('.ask-teacher-sub');
let ctx={station:null,test:false};

function bank(){return ctx.station===0?STATION1.concat(GENERAL):GENERAL.concat(STATION1)}
function bubble(text,who){const p=document.createElement('p');p.className='ask-teacher-msg '+(who==='me'?'is-me':'is-teacher');p.textContent=text;log.append(p);log.scrollTop=log.scrollHeight;return p}
function answer(entry){if(ctx.test&&entry.h)return 'أنت الآن في اختبار، فسأعطيك تلميحًا فقط: '+entry.h;return entry.a}
function renderChips(list){chips.replaceChildren(...list.map(e=>{const b=document.createElement('button');b.type='button';b.className='ask-teacher-chip';b.textContent=e.q;b.onclick=()=>ask(e);return b}))}
function ask(entry){bubble(entry.q,'me');bubble(answer(entry),'teacher')}
function askText(text){
 const t=text.trim();if(!t)return;bubble(t,'me');
 const ws=words(t),ranked=bank().map(e=>[score(e,ws),e]).filter(([s])=>s>0).sort((a,b)=>b[0]-a[0]);
 if(ranked.length&&ranked[0][0]>=2){bubble(answer(ranked[0][1]),'teacher');const more=ranked.slice(1,3).map(x=>x[1]);if(more.length){bubble('أسئلة قريبة قد تفيدك:','teacher');renderChips(more)}return}
 bubble('سؤالٌ جميل! لا أملك إجابته هنا بعد، فاسأل معلمك في الصف. وهذه أسئلة قد تفيدك:','teacher');
 renderChips((ranked.length?ranked.map(x=>x[1]):bank()).slice(0,3));
}
function open(){
 ctx=context();
 const name=ctx.station!==null&&STATION_NAMES[ctx.station];
 sub.textContent=ctx.station===0?'محطة '+name:'أسئلة عامة والشعاع والمستقيم';
 if(!log.childElementCount)bubble('مرحبًا! أنا معلمتك رنا. اختر سؤالًا أو اكتب سؤالك، وسأساعدك.','teacher');
 if(ctx.test)bubble('تذكير: أنت في اختبار، لذلك أعطيك تلميحات لا إجابات.','teacher');
 renderChips(ctx.station===0?STATION1.slice(0,6):ctx.station===null?GENERAL.concat(STATION1.slice(0,3)):GENERAL);
 if(ctx.station!==null&&ctx.station>0)bubble('أسئلة محطة «'+name+'» قيد الإعداد. يمكنك أن تسألني عن الشعاع والمستقيم أو عن استخدام الموقع.','teacher');
 panel.showModal();input.focus({preventScroll:true});
}
fab.addEventListener('click',open);
panel.querySelector('.ask-teacher-close').addEventListener('click',()=>panel.close());
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
panel.addEventListener('close',()=>fab.focus({preventScroll:true}));
panel.querySelector('form').addEventListener('submit',e=>{e.preventDefault();askText(input.value);input.value=''});
window.MadarAskTeacher={open,askText,bank:()=>bank().slice()};
})();
