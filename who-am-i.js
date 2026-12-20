'use strict';
/* «من أنا؟» — a face-down card hides a four-sided shape; its properties appear one at a time.
   Replaces the window-and-tile comparison at the end of the rectangle-and-square story.
   The comparison files stay in the project; only its place in the story is taken. */
(()=>{
// Only what the lesson teaches: the rectangle (opposite sides equal, four right angles)
// and the square (four equal sides, four right angles).
const SQUARE_OK='أحسنت! زواياه الأربع قائمة، وأضلاعه الأربعة متساوية.';
const RECT_OK='أحسنت! زواياه الأربع قائمة، وكل ضلعين متقابلين متساويان.';
// possible[n] lists the shapes that still fit after n+1 clues; one shape left means the evidence is enough.
// 'other' stands for any four-sided shape that is neither a square nor a rectangle.
const PUZZLES=[
 {id:'square',answer:'square',clues:['لي أربعة أضلاع.','زواياي الأربع قائمة.','أضلاعي الأربعة متساوية.'],possible:[['square','rect','other'],['square','rect'],['square']]},
 {id:'rect',answer:'rect',clues:['لي أربعة أضلاع.','زواياي الأربع قائمة.','كل ضلعين متقابلين متساويان، ولي ضلعان أطول من الضلعين الآخرين.'],possible:[['square','rect','other'],['square','rect'],['rect']]},
 {id:'lengths',answer:'rect',clues:['زواياي الأربع قائمة.','لي ضلعان طول كلٍّ منهما ٦ وحدات، وضلعان طول كلٍّ منهما ٣ وحدات.'],possible:[['square','rect'],['rect']]},
 {id:'square-lengths',answer:'square',clues:['زواياي الأربع قائمة.','طول كل ضلع من أضلاعي ٤ وحدات.'],possible:[['square','rect'],['square']]}
];
const NEEDED=2; // the square and the rectangle puzzles complete the activity
const CHOICES=[['square','مربع'],['rect','مستطيل'],['unknown','لا تكفي المعلومات بعد']];
const STARS=['gold','green','turquoise'];
const STAR_TEXT={gold:'نجمة ذهبية: توصّلت إلى الإجابة دون مساعدة إضافية.',green:'نجمة خضراء: توصّلت إلى الإجابة بعد تلميح مساعد.',turquoise:'نجمة تركوازية: توصّلت إلى الإجابة بعد شرح موجّه وإعادة المحاولة.'};
const STAR_NAME={gold:'ذهبية',green:'خضراء',turquoise:'تركوازية'};
const COLORS=['#1676dd','#a340d3','#e0a41c','#1a9e6a','#d9475c','#0f8fa6'];
const TURNS=[0,90,20,-30,45,-15];
const digits=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);

function normalize(raw){
 const solved={};for(const p of PUZZLES){const s=raw?.solved?.[p.id];if(STARS.includes(s))solved[p.id]=s}
 const index=Number.isInteger(raw?.index)&&raw.index>=0&&raw.index<PUZZLES.length?raw.index:0,p=PUZZLES[index];
 const revealed=Number.isInteger(raw?.revealed)?Math.min(Math.max(raw.revealed,1),p.clues.length):1;
 return {open:raw?.open===true,index,revealed,level:[0,1,2].includes(raw?.level)?raw.level:0,flipped:raw?.flipped===true,seed:Number.isInteger(raw?.seed)&&raw.seed>=0?raw.seed%997:0,round:Number.isInteger(raw?.round)&&raw.round>=0?raw.round:0,solved}
}
const enough=s=>PUZZLES[s.index].possible[s.revealed-1].length===1;
const solvedCount=s=>Object.keys(s.solved).length;
const done=s=>['square','rect'].every(id=>s.solved[id]);
// Pure step for one answer. Help before the evidence is enough never changes the star.
function answer(raw,choice){
 const s=normalize(raw),p=PUZZLES[s.index];if(s.flipped)return {state:s,kind:'solved'};
 const fits=p.possible[s.revealed-1],full=enough(s);
 if(choice==='unknown'){if(!full)return {state:s,kind:'wait'};s.level=Math.min(2,s.level+1);return {state:s,kind:'enough-now'}}
 if(!fits.includes(choice)){if(full)s.level=Math.min(2,s.level+1);return {state:s,kind:'impossible'}}
 if(!full)return {state:s,kind:'maybe'};
 // The only shape that fits once the evidence is enough is the answer.
 const star=STARS[s.level],before=s.solved[p.id];
 if(!before||STARS.indexOf(star)<STARS.indexOf(before))s.solved[p.id]=star; // keep the best star ever earned
 s.flipped=true;return {state:s,kind:'correct',star};
}
function reveal(raw){const s=normalize(raw);if(!s.flipped&&s.revealed<PUZZLES[s.index].clues.length)s.revealed++;return s}
function helpMe(raw){const s=normalize(raw);if(!s.flipped&&enough(s))s.level=Math.min(2,s.level+1);return s}
function next(raw){const s=normalize(raw);if(!s.flipped)return s;const i=(s.index+1)%PUZZLES.length;return normalize({...s,index:i,revealed:1,level:0,flipped:false,seed:(s.seed*31+7)%997,round:s.round+(i===0?1:0)})}
function variant(s){const p=PUZZLES[s.index],k=s.seed+s.index*5;const color=COLORS[k%COLORS.length],turn=TURNS[(k+s.round)%TURNS.length];
 if(p.answer==='square'){const side=96+(k%4)*10;return {w:side,h:side,color,turn}}
 if(p.id==='lengths')return {w:150,h:75,color,turn:turn===45?0:turn};
 const ratios=[[2,1],[3,2],[5,3],[3,1.4]],[a,b]=ratios[k%ratios.length],w=150;return {w,h:Math.round(w*b/a),color,turn}}
window.WhoAmI={PUZZLES,NEEDED,normalize,answer,reveal,helpMe,next,enough,done,variant,STAR_TEXT};
if(typeof document==='undefined'||typeof madarState==='undefined')return;

function shapeSVG(v,marks,box=[200,280]){
 const [W,H]=box,cx=W/2,cy=H/2,x=cx-v.w/2,y=cy-v.h/2,sq=v.w===v.h,m=9;
 let extra='';
 if(marks){
  const corners=[[x,y,1,1],[x+v.w,y,-1,1],[x,y+v.h,1,-1],[x+v.w,y+v.h,-1,-1]];
  extra+=corners.map(([px,py,dx,dy])=>`<path d="M${px+dx*m} ${py}V${py+dy*m}H${px}" fill="none" stroke="#142b52" stroke-width="2.4"/>`).join('');
  const tick=(x1,y1,x2,y2,n,vert)=>{const mx=(x1+x2)/2,my=(y1+y2)/2;let t='';for(let i=0;i<n;i++){const o=(i-(n-1)/2)*7;t+=vert?`<path d="M${mx-6} ${my+o}H${mx+6}" stroke="#142b52" stroke-width="2.6"/>`:`<path d="M${mx+o} ${my-6}V${my+6}" stroke="#142b52" stroke-width="2.6"/>`}return t};
  const a=1,b=sq?1:2;extra+=tick(x,y,x+v.w,y,a,false)+tick(x,y+v.h,x+v.w,y+v.h,a,false)+tick(x,y,x,y+v.h,b,true)+tick(x+v.w,y,x+v.w,y+v.h,b,true);
 }
 return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><g transform="rotate(${v.turn} ${cx} ${cy})"><rect x="${x}" y="${y}" width="${v.w}" height="${v.h}" rx="2" fill="${v.color}2e" stroke="${v.color}" stroke-width="6"/>${extra}</g></svg>`;
}
// The helper example is never the hidden shape: it shows the property to check.
function helperSVG(){
 const t=(x,y,n,vert)=>{let s='';for(let i=0;i<n;i++){const o=(i-(n-1)/2)*7;s+=vert?`<path d="M${x-6} ${y+o}H${x+6}" stroke="#142b52" stroke-width="2.6"/>`:`<path d="M${x+o} ${y-6}V${y+6}" stroke="#142b52" stroke-width="2.6"/>`}return s};
 return `<svg viewBox="0 0 320 140" aria-hidden="true"><rect x="30" y="30" width="80" height="80" fill="#1676dd22" stroke="#1676dd" stroke-width="4"/>${t(70,30,1)+t(70,110,1)+t(30,70,1,true)+t(110,70,1,true)}<text x="70" y="134" text-anchor="middle" font-size="15" fill="#142b52">الأضلاع الأربعة متساوية</text><rect x="160" y="40" width="130" height="60" fill="#a340d322" stroke="#a340d3" stroke-width="4"/>${t(225,40,1)+t(225,100,1)+t(160,70,2,true)+t(290,70,2,true)}<text x="225" y="134" text-anchor="middle" font-size="15" fill="#142b52">كل ضلعين متقابلين متساويان</text></svg>`;
}
const HELP=['للمربع وللمستطيل أربع زوايا قائمة. افحص الأضلاع: هل هي كلها متساوية، أم كل ضلعين متقابلين فقط؟','انظر إلى المثال: إذا تساوت الأضلاع الأربعة فالشكل مربع، وإذا تساوى كل ضلعين متقابلين وكان ضلعان أطول من الآخرين فهو مستطيل. اقرأ التلميح الأخير مرة أخرى، ثم اختر.'];
const EARLY='لم تكتمل الأدلة بعد. أظهر تلميحًا آخر، وانظر إلى الأضلاع: هل هي كلها متساوية؟';
function impossibleText(p,s,choice){const shown=p.clues.slice(0,s.revealed).join(' ');
 if(choice==='rect'&&/الأربعة متساوية|كل ضلع من أضلاعي/.test(shown))return 'اقرأ التلميحات: أضلاعي الأربعة لها الطول نفسه. أيّ شكل تتساوى أضلاعه الأربعة؟';
 if(choice==='square'&&/أطول|٦ وحدات/.test(shown))return 'في المربع تتساوى الأضلاع الأربعة. هل أضلاعي كلها متساوية؟';
 return 'هل تنطبق كل التلميحات الظاهرة على هذا الشكل؟ أعد قراءتها.'}

// Recorded lines (assets/audio/l03-whoami-*.mp3); each written text has its own clip.
const V='l03-whoami-';
const CLUE_KEY={'لي أربعة أضلاع.':'clue-sides','زواياي الأربع قائمة.':'clue-angles','أضلاعي الأربعة متساوية.':'clue-equal','كل ضلعين متقابلين متساويان، ولي ضلعان أطول من الضلعين الآخرين.':'clue-opposite','لي ضلعان طول كلٍّ منهما ٦ وحدات، وضلعان طول كلٍّ منهما ٣ وحدات.':'clue-6-3','طول كل ضلع من أضلاعي ٤ وحدات.':'clue-4'};
const clueKey=c=>CLUE_KEY[c]?V+CLUE_KEY[c]:'';
function impossibleKey(p,s,choice){const shown=p.clues.slice(0,s.revealed).join(' ');
 if(choice==='rect'&&/الأربعة متساوية|كل ضلع من أضلاعي/.test(shown))return V+'not-rect';
 if(choice==='square'&&/أطول|٦ وحدات/.test(shown))return V+'not-square';
 return V+'recheck'}

function mount(outer,eligible){
 const pending=[...outer.querySelectorAll('.story-conversation>p')].find(p=>p.textContent.includes('مقارنة الإطارين في المشهد التالي'));pending?.remove();
 outer.querySelectorAll('[data-cmp-open],[data-cmp-root]').forEach(el=>el.remove());
 let open=outer.querySelector('[data-wai-open]'),root=outer.querySelector('[data-wai-root]');
 if(!eligible){open?.remove();root?.remove();return}
 if(!root){root=document.createElement('section');root.className='rectangle-compare wai';root.dataset.waiRoot='true';outer.append(root);bind(root)}
 if(!open){open=document.createElement('button');open.className='button';open.dataset.waiOpen='true';open.textContent='نلعب: من أنا؟';outer.querySelector('.story-conversation')?.append(open);
  open.addEventListener('click',()=>{root.waiOpen();root.waiNarrate?.();root.hidden=false;root.querySelector('h2').focus({preventScroll:true});if(typeof tellHost==='function')tellHost('feedback',{dialogTop:root.getBoundingClientRect().top});else root.scrollIntoView({behavior:preferences.reduce?'instant':'smooth'})})}
 root.hidden=!normalize(madarState.drafts.whoAmI).open;
}

function bind(root){
 let state=normalize(madarState.drafts.whoAmI),message='',tone='',helper=false,starNote='',voice=[];
 const companion=()=>preferences?.companion==='girl'?'girl':'boy';
 root.innerHTML=`<div class="wai-head"><div><h2 tabindex="-1">من أنا؟ اكتشف الشكل من صفاته</h2><p class="wai-instruction">اقرأ التلميح، وفكّر: هل تستطيع تحديد الشكل؟</p></div><span class="wai-count" data-wai-count></span></div>
 <div class="wai-stage">
  <div class="wai-main">
   <ol class="wai-clues" tabindex="-1" aria-label="التلميحات" data-wai-clues></ol>
   <div class="wai-options" role="group" aria-label="اختر إجابتك">${CHOICES.map(([k,t])=>`<button type="button" class="wai-option" data-wai-choice="${k}">${t}</button>`).join('')}</div>
   <div class="wai-said"><p class="wai-message" role="status" aria-live="polite" data-wai-message></p><button type="button" class="speaker-button wai-listen" data-wai-listen data-core-managed="1" aria-label="استمع" title="استمع" hidden>${typeof speakerIcon==='string'?speakerIcon:''}</button></div>
  </div>
  <div class="wai-cardzone"><div class="wai-card" data-wai-card role="img"><div class="wai-face wai-back wai-sprite wai-s-back"></div><div class="wai-face wai-front wai-sprite wai-s-front" data-wai-front></div></div><span class="wai-stand" aria-hidden="true"></span></div>
  <div class="wai-people" aria-hidden="true"><span class="bird-sprite h-shams wai-shams"></span><span class="wai-companions" data-wai-people></span></div>
  <div class="wai-stars" data-wai-stars></div>
 </div>
 <div class="wai-helper" data-wai-helper hidden></div>
 <div class="wai-explain" tabindex="-1" data-wai-explain hidden></div>
 <div class="story-controls wai-controls">
  <button type="button" class="button" data-wai-reveal>أظهر تلميحًا</button>
  <button type="button" class="button secondary" data-wai-help>ساعدني أفكّر</button>
  <button type="button" class="button secondary" data-wai-next>لغز آخر</button>
  <button type="button" class="button" data-wai-continue>انتقل إلى التجريب</button>
  <button type="button" class="button secondary" data-wai-back>المشهد السابق</button>
 </div>`;
 root.waiOpen=()=>{state.open=true;persist()};
 function persist(){madarState.drafts.whoAmI=normalize(state);if(done(state))madarState.labs['rectangle-story-compare']=true;saveMadar()}
 function paint(){
  const p=PUZZLES[state.index],v=variant(state);
  root.dataset.companion=companion();
  root.querySelector('[data-wai-people]').className='wai-companions wai-c-'+companion();
  root.querySelector('[data-wai-count]').textContent='اللغز '+digits(state.index+1)+' من '+digits(PUZZLES.length);
  root.querySelector('[data-wai-clues]').innerHTML=p.clues.map((c,i)=>i<state.revealed?`<li class="wai-clue">${c}</li>`:`<li class="wai-clue wai-clue-hidden" aria-hidden="true">؟</li>`).join('')+(p.clues.length<3?'<li class="wai-clue wai-clue-spare" aria-hidden="true"></li>':'');
  const card=root.querySelector('[data-wai-card]');card.classList.toggle('flipped',state.flipped);
  card.setAttribute('aria-label',state.flipped?'انقلبت البطاقة: الشكل '+(p.answer==='square'?'مربع':'مستطيل'):'بطاقة مقلوبة تخفي شكلًا');
  root.querySelector('[data-wai-front]').innerHTML=state.flipped?shapeSVG(v,true):'';
  root.querySelectorAll('[data-wai-choice]').forEach(b=>{b.disabled=state.flipped});
  const msg=root.querySelector('[data-wai-message]');msg.textContent=message;msg.dataset.tone=tone;
  const lb=root.querySelector('[data-wai-listen]'),k=voice.filter(x=>window.MadarCoreAudio?.has(x));lb.hidden=!k.length||!preferences.sound;if(k.length){lb.dataset.coreClip=k[0];if(k[1])lb.dataset.coreFollow=k[1];else delete lb.dataset.coreFollow}else delete lb.dataset.coreClip;
  const h=root.querySelector('[data-wai-helper]');h.hidden=!helper||state.flipped;if(!h.hidden)h.innerHTML='<p>مثال مساعد (ليس الشكل المخفي):</p>'+helperSVG();
  const ex=root.querySelector('[data-wai-explain]');ex.hidden=!state.flipped;
  if(state.flipped){const star=state.solved[p.id],ok=p.answer==='square'?SQUARE_OK:RECT_OK;ex.innerHTML=`<p class="wai-ex-title">${p.answer==='square'?'أنا مربع!':'أنا مستطيل!'}</p><p>${ok}</p>${starNote?`<p class="wai-star-line"><span class="wai-sprite wai-s-${starNote}" aria-hidden="true"></span>${STAR_TEXT[starNote]}</p>`:''}`}
  const counts={gold:0,green:0,turquoise:0};Object.values(state.solved).forEach(s=>counts[s]++);
  root.querySelector('[data-wai-stars]').innerHTML=STARS.map(s=>`<span class="wai-star-count"><span class="wai-sprite wai-s-${s}" aria-hidden="true"></span><span>${STAR_NAME[s]}: ${digits(counts[s])}</span></span>`).join('');
  root.querySelector('[data-wai-reveal]').disabled=state.flipped||state.revealed>=p.clues.length;
  root.querySelector('[data-wai-help]').disabled=state.flipped;
  root.querySelector('[data-wai-next]').disabled=!state.flipped;
  const cont=root.querySelector('[data-wai-continue]');cont.disabled=!done(state);cont.title=done(state)?'':'حلّ لغزَي المربع والمستطيل لتنتقل';
 }
 const say=(t,k='',keys=[])=>{message=t;tone=k;voice=keys};
 // Answers to the learner's own choices are heard whenever sound is on; the opening instruction only in «أستمع وأتابع النص».
 const speak=(narration)=>{if(voice.length)window.uiVoice?.(voice[0],{next:voice[1],narration})};
 root.waiNarrate=()=>{const p=PUZZLES[state.index];voice=[V+'intro',clueKey(p.clues[0])];paint();speak(true)};
 root.addEventListener('click',e=>{
  const c=e.target.closest('[data-wai-choice]');
  if(c){const p=PUZZLES[state.index],r=answer(state,c.dataset.waiChoice);state=r.state;
   if(r.kind==='wait')say('تفكير دقيق! لا تكفي المعلومات بعد. أظهر تلميحًا آخر.','good',[V+'wait']);
   else if(r.kind==='maybe')say('هذا احتمال ممكن، لكن هل لدينا ما يكفي للتأكد؟ أظهر تلميحًا آخر.','think',[V+'maybe']);
   else if(r.kind==='enough-now'){say('اقرأ التلميحات من جديد: لدينا الآن ما يكفي لنعرف الشكل. '+HELP[state.level-1],'think',[V+'enough',V+'help-'+state.level]);helper=state.level>=2}
   else if(r.kind==='impossible'){say(impossibleText(p,state,c.dataset.waiChoice)+(enough(state)&&state.level>=2?' '+HELP[1]:''),'think',[impossibleKey(p,state,c.dataset.waiChoice),enough(state)&&state.level>=2?V+'help-2':'']);helper=enough(state)&&state.level>=2}
   else if(r.kind==='correct'){starNote=r.star;helper=false;say('','',[V+(p.answer==='square'?'square':'rect'),V+'star-'+r.star])}
   const all=r.kind==='correct'&&done(state);window.uiSound?.(r.kind==='correct'?'flip':r.kind==='wait'?'match':'think');if(r.kind==='correct')setTimeout(()=>window.uiSound?.(all?'step':'match'),260);
   persist();paint();if(r.kind==='correct'){root.querySelector('[data-wai-explain]').focus?.();setTimeout(()=>speak(false),700)}else speak(false);return}
  if(e.target.closest('[data-wai-reveal]')){const was=state.revealed;state=reveal(state);window.uiSound?.('reveal');say(enough(state)?'ظهر تلميح جديد. هل تستطيع الآن تحديد الشكل؟':'ظهر تلميح جديد. فكّر: هل يكفي لتحديد الشكل؟','',state.revealed>was?[clueKey(PUZZLES[state.index].clues[state.revealed-1])]:[]);persist();paint();setTimeout(()=>speak(false),250);return}
  if(e.target.closest('[data-wai-help]')){const p=PUZZLES[state.index];if(!enough(state)){say(EARLY,'think',[V+'early']);helper=true}else{state=helpMe(state);say(HELP[state.level-1],'think',[V+'help-'+state.level]);helper=true}persist();paint();speak(false);return}
  if(e.target.closest('[data-wai-next]')){state=next(state);say('','',[clueKey(PUZZLES[state.index].clues[0])]);helper=false;starNote='';persist();paint();root.querySelector('[data-wai-clues]').focus?.();speak(true);return}
  if(e.target.closest('[data-wai-continue]')){if(done(state)){if(typeof acNavigate==='function')acNavigate('#lesson/geometry/2/experiment');else location.hash='#lesson/geometry/2/experiment'}return}
  if(e.target.closest('[data-wai-back]')){state.open=false;persist();root.hidden=true;const o=root.parentElement;o.querySelector('[data-wai-open]')?.focus({preventScroll:true});if(typeof tellHost==='function')tellHost('feedback',{dialogTop:o.getBoundingClientRect().top})}
 });
 root.waiRefresh=paint;paint();
}

window.rectangleCompareMount=mount;
const before=applyPreferences;applyPreferences=function(){before.apply(this,arguments);document.querySelectorAll('[data-wai-root]').forEach(r=>r.waiRefresh?.())};
const first=content.querySelector('[data-sq-root]');if(first)mount(first,(s=>s.sides.length===4&&s.angles.checked.length===4)(sqNormalize(madarState.drafts.rectangleSquareStory)));
})();
