/* مفاتيح البلدة القديمة: لعبة التسمية في الدرس الأول (الشعاع والمستقيم).
   تحلّ محل شاشات التسمية الثلاث (#naming/0..2)؛ تبقى شاشات التسمية السابقة في madar.js دون حذف.
   تستعمل إعدادات «تعلّمي بطريقتي» (الرفيق، الصوت، تقليل الحركة) وتسجيلات التسمية المعتمدة.
   لا تغيّر النجوم ولا الإتقان؛ تحفظ تقدّمها في madarState.labs['old-city-keys']،
   وتسجّل محاولات التسمية في سجل التقويم كما كانت شاشات التسمية تفعل. */
(function(){
'use strict';
const KEY='old-city-keys',IMG='assets/game/old-city-';
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const LETTER={'أ':'alef','ب':'ba','ج':'jim','د':'dal'};
/* أبعاد طبقات كل باب بالنسبة إلى إطاره (مستخرجة من صور الأبواب). */
const ART={
 1:{ratio:'389/533',leaf:[26.22,22.89,57.84,72.98],plaque:[17.33,25.71,67.56,19.79],ring:[50.67,67.99,20.44]},
 2:{ratio:'350/522',leaf:[19.14,21.07,63.43,74.71],plaque:[16.22,25.9,67.57,19.74],ring:[51.13,65.26,22.07]},
 3:{ratio:'344/528',leaf:[18.02,21.97,62.21,73.86],plaque:[14.49,25.9,71.03,19.74],ring:[50,64.87,21.5]}
};
/* النصوص المعروضة تطابق التسجيلات المعتمدة حرفيًا حيث وُجد تسجيل. */
const RAY_HINT='ابدأ بحرف نقطة البداية، ثم اختر أي نقطة يمر بها الشعاع.';
const SEG_HINT='ابحث عن طرفَي القطعة كاملة. ج نقطة داخلية.';
const LINE_HINT='السهمان يدلان على الامتداد. اختر أي نقطتين مختلفتين على المستقيم.';
const DOORS=[
 {shape:'ray',name:'الشعاع',tiles:['ب','د','أ'],
  task:{text:'سمِّ الشعاع بحرفين، ثم جرّب المفتاح.',clip:'l01-old-city-ray-task'},
  hint:{text:RAY_HINT,clip:'l01-naming-ray-hint-bird'},wrong:{text:RAY_HINT,clip:'l01-naming-ray-wrong'},signal:'start',
  correct:s=>s[0]==='أ'&&s[1]==='ب',
  ok:s=>({text:'أحسنت! '+s.join(' ')+' تسمية صحيحة. بدأت بحرف نقطة البداية.',clip:'l01-naming-ray-ok-alef-ba'})},
 {shape:'segment',name:'القطعة المستقيمة',tiles:['ج','أ','ب'],
  task:{text:'اختر طرفَي القطعة كاملة بأي ترتيب.',clip:'l01-naming-segment-instruction'},
  hint:{text:SEG_HINT,clip:'l01-naming-segment-hint-bird'},wrong:{text:SEG_HINT,clip:'l01-naming-segment-wrong'},signal:'inner',
  correct:s=>s.includes('أ')&&s.includes('ب'),
  ok:s=>({text:'أحسنت! '+s.join(' ')+' تسمية صحيحة. استخدمت حرفَي طرفَي القطعة كاملة.',clip:'l01-naming-segment-ok-'+s.map(l=>LETTER[l]).join('-')})},
 {shape:'line',name:'المستقيم',tiles:['د','ب','أ','ج'],
  task:{text:'اختر أي نقطتين مختلفتين على المستقيم وبأي ترتيب.',clip:'l01-naming-line-instruction'},
  hint:{text:LINE_HINT,clip:'l01-naming-line-hint-bird'},wrong:{text:LINE_HINT,clip:'l01-naming-line-hint-bird'},signal:'arrows',
  correct:s=>s.every(l=>'أبج'.includes(l)),
  ok:s=>({text:'أحسنت! '+s.join(' ')+' تسمية صحيحة. استخدمت حرفَي نقطتين مختلفتين على المستقيم.',clip:'l01-naming-line-ok-'+s.map(l=>LETTER[l]).join('-')})}
];
const END={title:'أحسنت! فتحت أبواب البلدة القديمة الثلاثة',
 text:'الشعاع نبدأ اسمه بنقطة بدايته، والقطعة المستقيمة نسمّيها بطرفَيها، والمستقيم نسمّيه بأي نقطتين عليه.',clip:'l01-old-city-end'};

/* ---------- الرسوم: نقاط وأسهم دقيقة؛ البداية خضراء، والطرفان برتقاليان ---------- */
function figure(shape,big,recap){
 const ink='#174cc4',txt='#22160e',head=(x,dir)=>'<path class="ock-arrow" d="M'+x+' 56L'+(x-dir*18)+' 45L'+(x-dir*18)+' 67Z" fill="'+ink+'"/>';
 const pt=(x,y,label,cls,fill,r=7.5)=>'<g class="ock-pt '+cls+'" data-pt="'+label+'"><circle class="ock-halo" cx="'+x+'" cy="'+y+'" r="15"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="#fff" stroke-width="2.5"/>'+(y===56?'<text x="'+x+'" y="32"':'<text x="'+(x+21)+'" y="'+(y+8)+'"')+' text-anchor="middle" fill="'+txt+'">'+label+'</text></g>';
 let body='';
 if(shape==='ray')body='<line x1="40" y1="56" x2="206" y2="56" stroke="'+ink+'" stroke-width="6" stroke-linecap="round"/>'+head(224,1)+
  pt(40,56,'أ','ock-start','#19864d',9)+pt(140,56,'ب','','#193e82')+(recap?'':pt(96,92,'د','ock-off','#7a5a3a',6));
 else if(shape==='segment')body='<line x1="40" y1="56" x2="200" y2="56" stroke="'+ink+'" stroke-width="6" stroke-linecap="round"/>'+
  pt(200,56,'أ','ock-end','#e68c24',9)+pt(120,56,'ج','ock-inner','#193e82',6)+pt(40,56,'ب','ock-end','#e68c24',9);
 else body='<line x1="34" y1="56" x2="206" y2="56" stroke="'+ink+'" stroke-width="6" stroke-linecap="round"/>'+head(224,1)+head(16,-1)+
  pt(190,56,'أ','','#193e82')+pt(120,56,'ج','','#193e82')+pt(50,56,'ب','','#193e82')+(recap?'':pt(84,92,'د','ock-off','#7a5a3a',6));
 const label={ray:'شعاع يبدأ من النقطة الخضراء أ ويمرّ بالنقطة ب'+(recap?'':'، والنقطة د ليست عليه'),segment:'قطعة مستقيمة طرفاها أ و ب، والنقطة ج بينهما',line:'مستقيم بسهمين تمرّ عليه النقاط أ و ج و ب'+(recap?'':'، والنقطة د ليست عليه')}[shape];
 return '<svg class="ock-figure'+(big?' ock-figure-big':'')+'" viewBox="0 0 240 112" role="img" aria-label="'+label+'">'+body+'</svg>';
}

/* ---------- الحالة ---------- */
function saved(){const s=madarState.labs?.[KEY];const door=Math.max(0,Math.min(3,Number(s?.door)||0));return {door,done:s?.done===true||door===3}}
function save(state){madarState.labs=madarState.labs||{};madarState.labs[KEY]={door:state.door,done:state.done};saveMadar()}
const reduced=()=>Boolean(preferences.reduce)||matchMedia('(prefers-reduced-motion: reduce)').matches;
const has=k=>!!(k&&window.MadarCoreAudio?.has(k));

/* ---------- أصوات الأزرار والمؤثرات: تُولَّد في المتصفح دون ملفات أو رصيد ---------- */
const SOUNDS={
 tap:[['triangle',660,0,.06,.08],['triangle',990,.03,.05,.04]],
 back:[['triangle',520,0,.06,.07],['triangle',390,.05,.07,.05]],
 clear:[['sine',700,0,.08,.06],['sine',520,.06,.08,.05],['sine',380,.12,.1,.04]],
 hint:[['sine',1760,0,.06,.05],['sine',2093,.08,.06,.05],['sine',1976,.17,.08,.04]],
 try:[['triangle',880,0,.05,.06],['triangle',1175,.05,.05,.06],['triangle',988,.1,.07,.05]],
 turn:[['square',330,0,.08,.04],['square',250,.1,.1,.04]],
 open:[['triangle',523,0,.22,.08],['triangle',659,.12,.22,.08],['triangle',784,.24,.3,.08],['triangle',1046,.38,.45,.07]],
 retry:[['triangle',392,0,.14,.07],['triangle',330,.13,.2,.06]],
 next:[['triangle',587,0,.08,.07],['triangle',784,.08,.12,.07]],
 listen:[['sine',880,0,.05,.04]],
 end:[['triangle',523,0,.15,.08],['triangle',659,.13,.15,.08],['triangle',784,.26,.15,.08],['triangle',1046,.39,.5,.08],['triangle',1318,.55,.6,.06]]
};
// ما دام مفتاح الصوت العام مقفلًا في audio-status.js تعمل هذه النغمات القصيرة؛ وبعد فتحه تتبع إعداد «الصوت مفعّل».
const soundOn=()=>Boolean(preferences.sound);
let ac=null;
function tone(kind){
 const notes=SOUNDS[kind];if(!notes||!soundOn())return;
 try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{return}
 const t=ac.currentTime;
 for(const [type,f,at,len,vol] of notes){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(vol,t+at+.012);g.gain.exponentialRampToValueAtTime(.0001,t+at+len);
  o.connect(g).connect(ac.destination);o.start(t+at);o.stop(t+at+len+.05)}
}

/* ---------- الواجهة ---------- */
let refresh=()=>{};
function mount(root){
 let state=saved(),picked=[],busy=false,listening=false,fbClip='',taskClip='',solved=false;
 const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
 function say(clip,reply){if((listening||(soundOn()&&window.QuietSpeakers?.listening())||(reply&&soundOn()))&&has(clip))window.MadarCoreAudio.play(clip)}
 function speaker(clip,label,attr){return '<button type="button" class="speaker-button ock-speaker" '+attr+' data-core-clip="'+clip+'" data-core-managed="1" aria-label="'+label+'" title="'+label+'"'+(has(clip)?'':' hidden')+'>'+(typeof speakerIcon==='string'?speakerIcon:'')+'</button>'}
 function doorHTML(i){
  const a=ART[i+1],[ll,lt,lw,lh]=a.leaf,[pl,pt,pw,ph]=a.plaque,[rx,ry,rw]=a.ring;
  return '<div class="ock-door" data-door="'+i+'"><div class="ock-door-art" style="aspect-ratio:'+a.ratio+'">'+
   '<div class="ock-inside" style="left:'+ll+'%;top:'+lt+'%;width:'+lw+'%;height:'+lh+'%"><img src="'+IMG+'door-inside-'+(i+1)+'.webp" alt=""><span class="ock-light"></span></div>'+
   '<div class="ock-leaf" style="left:'+ll+'%;top:'+lt+'%;width:'+lw+'%;height:'+lh+'%"><img class="ock-leaf-img" src="'+IMG+'door-leaf-'+(i+1)+'.webp" alt="">'+
    '<div class="ock-plaque" style="left:'+pl+'%;top:'+pt+'%;width:'+pw+'%;height:'+ph+'%">'+figure(DOORS[i].shape,false)+'</div>'+
    '<img class="ock-lock" src="'+IMG+'lock.webp" alt="" style="left:'+rx+'%;top:'+ry+'%;width:'+(rw*1.55)+'%">'+
   '</div><img class="ock-frame" src="'+IMG+'door-frame-'+(i+1)+'.webp" alt=""><span class="ock-sparkles" aria-hidden="true">'+'<i></i>'.repeat(12)+'</span></div>'+
   '<span class="ock-door-tag">الباب '+ar(i+1)+'</span></div>';
 }
 function shell(){
  root.innerHTML='<article class="ock-game" data-own-sound aria-labelledby="ock-title">'+
   '<div class="ock-head"><div><span class="story-kicker">التطبيق · مغامرة في البلدة القديمة</span><h2 id="ock-title" tabindex="-1">مفاتيح البلدة القديمة</h2></div>'+
   '<ol class="ock-steps" aria-label="الأبواب الثلاثة">'+DOORS.map((d,i)=>'<li data-step="'+i+'"><span>'+ar(i+1)+'</span>'+d.name+'</li>').join('')+'</ol></div>'+
   '<div class="ock-stage" role="img" aria-label="ساحة في البلدة القديمة في القدس، فيها ثلاثة أبواب مقفلة">'+
    '<div class="ock-doors">'+DOORS.map((d,i)=>doorHTML(i)).join('')+'</div>'+
    '<span class="ock-shams" aria-hidden="true"><span></span></span><span class="ock-companion" aria-hidden="true"></span><img class="ock-jar" src="'+IMG+'jar.webp" alt="">'+
   '</div>'+
   '<section class="ock-work" aria-label="صنع المفتاح">'+
    '<div class="ock-board" data-ock-board></div><img class="ock-olive" src="'+IMG+'olive.webp" alt="">'+
    '<div class="ock-builder"><div class="ock-task"><p data-ock-task></p>'+speaker('','استمع إلى المهمة','data-ock-task-listen')+'</div>'+
     '<div class="ock-assembly"><div class="ock-slots" data-ock-slots></div><img class="ock-key" data-ock-key src="'+IMG+'key.webp" alt=""></div>'+
     '<div class="ock-tiles" data-ock-tiles role="group" aria-label="بطاقات الحروف"></div>'+
     '<div class="ock-actions"><button type="button" class="button ock-try" data-ock-try disabled><img src="'+IMG+'key.webp" alt="">جرّب المفتاح</button>'+
     '<button type="button" class="button secondary" data-ock-clear>غيّر اختياري</button>'+
     '<button type="button" class="button secondary" data-ock-hint>تلميح شمس</button></div></div>'+
   '</section>'+
   '<div class="ock-feedback" data-ock-feedback hidden><span class="ock-avatar"></span><div class="ock-fb-body"><div class="ock-fb-line"><p data-ock-fb-text aria-live="polite"></p>'+speaker('','استمع إلى الرسالة','data-ock-fb-listen')+'</div><button type="button" class="button" data-ock-next hidden>الباب التالي</button></div></div>'+
  '</article>';
  root.addEventListener('core-play',()=>{listening=true;tone('listen')});
  $('[data-ock-try]').onclick=tryKey;
  $('[data-ock-clear]').onclick=()=>{if(busy||solved)return;tone('clear');picked=[];feedback(null);paint()};
  $('[data-ock-hint]').onclick=()=>{if(busy||solved)return;tone('hint');const d=DOORS[state.door];signal(d.signal);feedback(d.hint,'bird')};
  $('[data-ock-next]').onclick=next;
 }
 function setSpeaker(b,clip){if(!b)return;b.dataset.coreClip=clip||'';b.hidden=!has(clip);b.disabled=false}
 function feedback(msg,kind='teacher',showNext=false){
  const box=$('[data-ock-feedback]');
  if(!msg){box.hidden=true;fbClip='';return}
  box.hidden=false;box.dataset.kind=kind;$('[data-ock-fb-text]').textContent=msg.text;fbClip=msg.clip;setSpeaker($('[data-ock-fb-listen]'),msg.clip);
  const n=$('[data-ock-next]');n.hidden=!showNext;n.textContent=state.door>=2?'أكمل إلى الإنجاز':'الباب التالي';
  if(kind==='bird'){const s=$('.ock-shams');s.classList.remove('ock-flap');void s.offsetWidth;s.classList.add('ock-flap')}
  say(msg.clip,true);
 }
 function signal(kind){
  $$('.ock-glow').forEach(e=>e.classList.remove('ock-glow'));
  const sel={start:'.ock-start',inner:'.ock-inner',arrows:'.ock-arrow'}[kind];
  const d=root.querySelector('.ock-door[data-door="'+state.door+'"]');
  [d,$('[data-ock-board]')].forEach(scope=>scope?.querySelectorAll(sel).forEach(e=>{e.classList.remove('ock-glow');void e.getBBox?.();e.classList.add('ock-glow')}));
 }
 function paint(){
  const d=DOORS[state.door];
  $$('.ock-door').forEach((el,i)=>{el.dataset.state=i<state.door?'open':i===state.door?'current':'locked';el.classList.toggle('ock-focus',i===state.door)});
  $$('.ock-steps li').forEach((li,i)=>{li.dataset.state=i<state.door?'done':i===state.door?'current':'next';if(i===state.door)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
  $('[data-ock-board]').innerHTML='<span class="ock-board-tag">الباب '+ar(state.door+1)+' · '+d.name+'</span>'+figure(d.shape,true);
  $('[data-ock-task]').textContent=d.task.text;taskClip=d.task.clip;setSpeaker($('[data-ock-task-listen]'),taskClip);
  $('[data-ock-slots]').innerHTML=[0,1].map(i=>'<button type="button" class="ock-slot'+(picked[i]?' filled':'')+'" data-ock-slot="'+i+'" aria-label="'+(i?'الحرف الثاني':'الحرف الأول')+(picked[i]?': '+picked[i]+'. اضغط لإرجاعه':': فارغ')+'"'+(picked[i]&&!busy&&!solved?'':' disabled')+'>'+(picked[i]||'<small>'+ar(i+1)+'</small>')+'</button>').join('');
  $('[data-ock-tiles]').innerHTML=d.tiles.map(l=>'<button type="button" class="ock-tile" data-ock-tile="'+l+'" aria-label="الحرف '+l+'"'+(picked.includes(l)||picked.length===2||busy||solved?' disabled':'')+'>'+l+'</button>').join('');
  $('[data-ock-key]').classList.toggle('ready',picked.length===2&&!solved);
  $('[data-ock-try]').disabled=picked.length<2||busy||solved;
  $('[data-ock-clear]').disabled=!picked.length||busy||solved;
  $('[data-ock-hint]').disabled=busy||solved;
  $$('[data-ock-tile]').forEach(b=>b.onclick=()=>{if(busy||solved||picked.length>=2||picked.includes(b.dataset.ockTile))return;picked.push(b.dataset.ockTile);tone('tap');feedback(null);paint();(picked.length<2?root.querySelector('[data-ock-tile]:not([disabled])'):$('[data-ock-try]'))?.focus()});
  $$('[data-ock-slot]').forEach(b=>b.onclick=()=>{if(busy||solved)return;tone('back');picked.splice(Number(b.dataset.ockSlot),1);feedback(null);paint()});
 }
 function startDoor(focus){picked=[];solved=false;busy=false;feedback(null);paint();(window.QuietSpeakers?.whenInView||((e,f)=>f()))($('[data-ock-board]')||document.body,()=>say(taskClip));if(focus)$('[data-ock-board]')?.scrollIntoView?.({block:'nearest',behavior:reduced()?'auto':'smooth'})}
 function tryKey(){
  if(busy||solved||picked.length!==2)return;
  const d=DOORS[state.door],name=picked.slice(),ok=d.correct(name);
  const msg=ok?d.ok(name):d.wrong;
  recordAssessment('name','new-'+d.shape,'تسمية '+d.name,ok,name.join(' '),msg.text);
  if(!ok){
   tone('retry');const key=$('[data-ock-key]');key.classList.remove('ock-shake');void key.offsetWidth;key.classList.add('ock-shake');
   const lock=root.querySelector('.ock-door[data-door="'+state.door+'"] .ock-lock');lock?.classList.remove('ock-shake');void lock?.offsetWidth;lock?.classList.add('ock-shake');
   signal(d.signal);picked=[];paint();feedback(msg,'bird');return;
  }
  busy=true;solved=true;tone('try');paint();
  openDoor(state.door).then(()=>{
   busy=false;state.door++;if(state.door>=3){state.door=3;state.done=true}save(state);
   paint2Done();feedback(msg,'teacher',true);$('[data-ock-next]')?.focus({preventScroll:true});
  });
 }
 function paint2Done(){
  const i=Math.min(state.door,3)-1;$$('.ock-door').forEach((el,k)=>el.classList.toggle('ock-focus',k===i));const el=root.querySelector('.ock-door[data-door="'+i+'"]');if(el)el.dataset.state='open';
  $$('.ock-steps li').forEach((li,k)=>{if(k<=i)li.dataset.state='done'});
  $$('[data-ock-tile],[data-ock-slot],[data-ock-try],[data-ock-clear],[data-ock-hint]').forEach(b=>b.disabled=true);
  $('[data-ock-key]').classList.remove('ready');
 }
 function openDoor(i){
  const door=root.querySelector('.ock-door[data-door="'+i+'"]'),lock=door.querySelector('.ock-lock'),key=$('[data-ock-key]');
  $$('.ock-glow').forEach(e=>e.classList.remove('ock-glow'));
  if(reduced()||!key.animate){door.dataset.state='open';tone('open');return new Promise(r=>setTimeout(r,250))}
  const stage=$('.ock-stage'),sr=stage.getBoundingClientRect();
  if(sr.top<0||sr.bottom>innerHeight)stage.scrollIntoView({block:'center',behavior:'smooth'});
  return new Promise(resolve=>setTimeout(()=>{
   const kr=key.getBoundingClientRect(),lr=lock.getBoundingClientRect();
   const fly=key.cloneNode();fly.className='ock-flying-key';Object.assign(fly.style,{left:kr.left+'px',top:kr.top+'px',width:kr.width+'px',height:kr.height+'px'});
   document.body.append(fly);key.style.visibility='hidden';
   const s=Math.max(.35,Math.min(1,lr.width*1.5/kr.width)),dx=lr.left+lr.width/2-(kr.left+kr.width/2),dy=lr.top+lr.height*.62-(kr.top+kr.height/2);
   const flight=fly.animate([{transform:'translate(0,0) scale(1) rotate(0)'},{transform:'translate('+dx*.55+'px,'+(dy*.55-60)+'px) scale('+((1+s)/2)+') rotate(-12deg)',offset:.55},{transform:'translate('+dx+'px,'+dy+'px) scale('+s+') rotate(0)'}],{duration:950,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
   flight.onfinish=()=>{
    tone('turn');
    const turn=fly.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+s+') rotate(0)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+s+') rotate(90deg)'}],{duration:520,easing:'ease-in-out',fill:'forwards'});
    lock.classList.add('ock-unlocking');
    turn.onfinish=()=>{
     fly.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).onfinish=()=>fly.remove();
     key.style.visibility='';
     door.dataset.state='opening';tone('open');
     setTimeout(()=>{door.dataset.state='open';resolve()},1500);
    };
   };
  },sr.top<0||sr.bottom>innerHeight?450:0));
 }
 function next(){
  if(busy)return;tone(state.door>=3?'end':'next');
  if(state.door>=3){end();return}
  startDoor(true);
  $('[data-ock-task]')?.focus?.();
 }
 function end(){
  const done=true;state={door:3,done};save(state);
  root.innerHTML='<article class="ock-game ock-end" data-own-sound aria-labelledby="ock-end-title"><div class="ock-end-art" role="img" aria-label="الرفيق يحمل كأس الإنجاز أمام الأبواب المفتوحة"><span class="ock-end-cup"></span><span class="ock-sparkles ock-end-sparkles" aria-hidden="true">'+'<i></i>'.repeat(12)+'</span></div>'+
   '<div class="ock-end-text"><h2 id="ock-end-title" tabindex="-1">'+END.title+'</h2><p>'+END.text+'</p>'+
   '<ul class="ock-end-list">'+DOORS.map(d=>'<li>'+figure(d.shape,false,true)+'<strong>'+d.name+'</strong></li>').join('')+'</ul>'+
   '<div class="actions"><button type="button" class="button" data-ock-go>انتقل إلى منارة الميناء</button><button type="button" class="button secondary" data-ock-replay>ألعب مرة أخرى</button>'+speaker(END.clip,'استمع إلى رسالة الإنجاز','')+'</div></div></article>';
  root.addEventListener('core-play',()=>{listening=true;tone('listen')});
  $('[data-ock-go]').onclick=()=>{tone('next');location.hash='#lighthouse/0'};
  $('[data-ock-replay]').onclick=()=>{tone('next');state={door:0,done:true};save(state);shell();startDoor(false);$('#ock-title')?.focus()};
  $('#ock-end-title')?.focus({preventScroll:true});say(END.clip);
 }
 refresh=()=>{root.querySelectorAll('.ock-speaker').forEach(b=>{b.hidden=!has(b.dataset.coreClip);b.disabled=false})};
 if(!window.MadarCoreAudio)addEventListener('load',()=>refresh(),{once:true});
 watchVoice(root);
 if(state.door>=3){end();return}
 shell();startDoor(false);
}

/* ---------- مخاطبة المتعلّمة: النص المعروض يتبع رفيق المغامرة (التسجيلات كما هي) ---------- */
const FEM=[['سمِّ الشعاع','سمّي الشعاع'],['جرّب المفتاح','جرّبي المفتاح'],['ابحث عن','ابحثي عن'],['ابدأ بحرف','ابدئي بحرف'],['ثم اختر','ثم اختاري'],['اختر أي','اختاري أي'],['اختر طرفَي','اختاري طرفَي'],['اضغط لإرجاعه','اضغطي لإرجاعه'],['انتقل إلى','انتقلي إلى'],['أكمل إلى','أكملي إلى'],['الرفيق يحمل','الرفيقة تحمل']];
const girl=()=>document.body.dataset.companion==='girl';
const femify=t=>FEM.reduce((a,[m,f])=>a.split(m).join(f),t);
const masc=t=>FEM.reduce((a,[m,f])=>a.split(f).join(m),t);
const ATTRS=['aria-label','title','alt'];
function voice(host){
 const scope=host.querySelector?.('.ock-game,.ock-end')?host:null;if(!scope)return;
 const fix=t=>{const m=masc(t),v=girl()?femify(m):m;return v};
 const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){const v=fix(n.data);if(v!==n.data)n.data=v}
 scope.querySelectorAll('[aria-label],[title],[alt]').forEach(el=>ATTRS.forEach(a=>{const o=el.getAttribute(a);if(o){const v=fix(o);if(v!==o)el.setAttribute(a,v)}}));
}
const voiced=new WeakSet();
function watchVoice(host){
 voice(host);if(voiced.has(host))return;voiced.add(host);
 let q=false;new MutationObserver(()=>{if(q)return;q=true;queueMicrotask(()=>{q=false;voice(host)})}).observe(host,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
 new MutationObserver(()=>voice(host)).observe(document.body,{attributes:true,attributeFilter:['data-companion']});
}
window.OldCityKeys={mount,doors:DOORS,end:END,figure,refresh:()=>refresh(),femify};

/* ---------- المسار ---------- */
const isGame=()=>/^#naming\/[0-2]?$/.test(location.hash);
const before=render;
render=function(moveFocus=false){
 if(!isGame())return before(moveFocus);
 window.madarBeforeRender?.();stopAudio();notice.textContent='';
 mount(content);window.madarAfterRender?.();
 if(moveFocus){window.scrollTo(0,0);content.querySelector('h2')?.focus({preventScroll:true})}
};
// شاشات التسمية السابقة تُربط بعد العرض؛ لا تُربط فوق اللعبة.
const setupBefore=setupNaming;
setupNaming=function(mode){if(isGame()&&!content.querySelector('#name-check'))return;return setupBefore(mode)};
const applyBefore=applyPreferences;
applyPreferences=function(...args){const r=applyBefore.apply(this,args);if(isGame())refresh();return r};
if(isGame()&&content.childElementCount)render();
})();
