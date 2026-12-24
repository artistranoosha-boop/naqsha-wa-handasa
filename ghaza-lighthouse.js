/* منارة ميناء غزة: محاكاة تطبيقية في الدرس الأول (الشعاع والمستقيم).
   تُحمَّل عند الوصول إلى المسار #lighthouse/0 فقط، وتستعمل نوافذ الموقع وإعداداته.
   لا تغيّر النجوم ولا الإتقان؛ تحفظ تقدّمها في madarState.labs['ghaza-lighthouse']. */
(function(){
'use strict';
const KEY='ghaza-lighthouse',AUDIO='ghaza-lighthouse-audio.json';
const T={
 'r1-aim':'اسحب ضوء المنارة أ حتى يمرّ بالقارب ب.',
 'r1-name':'سمِّ الشعاع: اختر الحرف الأول، ثم الحرف الثاني.',
 'r1-hint-aim':'يبدأ الضوء من أعلى المنارة أ. اسحبه نحو القارب ب في البحر.',
 'r1-hint-name':'من أين انطلق الضوء أولًا؟ نبدأ اسم الشعاع بنقطة بدايته.',
 'r1-wrong':'من أين بدأ الضوء؟ انظر إلى النقطة المضيئة عند المنارة، وحاول مرة أخرى.',
 'r1-correct':'أحسنت! بدأت باسم نقطة البداية. الشعاع أ ب يبدأ من المنارة أ، ويمرّ بالقارب ب، ويمتدّ في اتجاه واحد.',
 'r2-aim':'وجّه ضوء المنارة أ ليمرّ بالقاربين ب و ج معًا.',
 'r2-name':'لهذا الشعاع اسمان. سمِّه بالاسمين.',
 'r2-hint-aim':'القاربان ب و ج على خط واحد مع المنارة. وجّه الضوء ليمرّ بهما معًا.',
 'r2-hint-name':'نقطة البداية أ لا تتغيّر. اختر بعدها أي نقطة أخرى يمرّ بها الشعاع.',
 'r2-wrong':'من أين بدأ الضوء؟ نقطة البداية أ تبقى أولًا في الاسم.',
 'r2-again':'وجدت هذا الاسم من قبل. ابحث عن الاسم الآخر.',
 'r2-first':'اسم صحيح! ابحث الآن عن الاسم الآخر، وابدأ أيضًا بالنقطة أ.',
 'r2-correct':'أحسنت! نقطة البداية أ ثابتة، والنقطة الثانية تتغيّر؛ لذلك للشعاع اسمان: أ ب، و أ ج.',
 'r3-explore':'جرّب الزرّين، ولاحظ امتداد الضوء في كل مرة.',
 'r3-quiz':'أيّ رسم يمثّل المستقيم؟',
 'r3-hint':'انظر إلى رؤوس الأسهم فوق المشهد: كم جهة يمتدّ فيها الضوء؟',
 'r3-wrong':'انظر إلى رؤوس الأسهم: هل يمتدّ المستقيم من جهة واحدة أم من الجهتين؟',
 'r3-correct':'أحسنت! المستقيم يمتدّ في اتجاهين متعاكسين، أمّا الشعاع فله نقطة بداية ويمتدّ في اتجاه واحد. ضوء المنارة نموذج يساعدنا على التخيّل، وليس شعاعًا لا نهائيًا في الواقع.',
 'end':'أحسنت! أضأت ميناء غزة. الشعاع يبدأ بنقطة بدايته ويمتدّ في اتجاه واحد، ويمكن تسميته بأكثر من اسم، والمستقيم يمتدّ في اتجاهين متعاكسين.'
};
const TITLES=['أوجّه الضوء وأسمّي الشعاع','شعاع واحد واسمان','في اتجاه واحد أم اتجاهين؟'];
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

/* ---------- الهندسة: نقاط المشهد بنسب ثابتة من حجم اللوحة ---------- */
function geometry(round,w,h){
 const lhH=Math.min(h*.44,210),lhW=lhH*(225/480),boatW=Math.min(w*.16,145),boatH=boatW*(157/320);
 if(round===1){const x=w*.81,base=h*.72,o={x,y:base-lhH*.8};
  return {lighthouses:[{x,base,w:lhW,h:lhH,label:'أ',o}],origin:o,targets:[{x:w*.30,y:h*.69,label:'ب'}],boat:{w:boatW,h:boatH}}}
 if(round===2){const x=w*.85,base=h*.70,o={x,y:base-lhH*.8},end={x:w*.22,y:h*.70},t=.52;
  // ب على القطعة من أ إلى ج تمامًا، فيمرّ الشعاع بالقاربين معًا.
  const mid={x:o.x+(end.x-o.x)*t,y:o.y+(end.y-o.y)*t};
  return {lighthouses:[{x,base,w:lhW,h:lhH,label:'أ',o}],origin:o,targets:[{...mid,label:'ب'},{...end,label:'ج'}],boat:{w:boatW*.9,h:boatH*.9}}}
 const base=h*.72,o1={x:w*.75,y:base-lhH*.8},o2={x:w*.25,y:base-lhH*.8};
 return {lighthouses:[{x:w*.75,base,w:lhW,h:lhH,label:'أ',o:o1},{x:w*.25,base,w:lhW,h:lhH,label:'ب',o:o2}],origin:o1,targets:[],boat:{w:boatW,h:boatH}};
}
const norm=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const angleTo=(o,p)=>Math.atan2(p.y-o.y,p.x-o.x);
window.GhazaLighthouseGeometry=geometry;

/* ---------- المشهد ---------- */
class Scene{
 constructor(canvas,onAim){
  this.c=canvas;this.ctx=canvas.getContext('2d');this.onAim=onAim;this.img={};this.round=1;this.angle=Math.PI;
  this.locked=false;this.drag=false;this.mode='ray';this.glowUntil=0;this.visible=true;this.raf=0;this.w=800;this.h=450;
  const load=(k,src)=>new Promise(r=>{const i=new Image();i.onload=()=>{this.img[k]=i;r()};i.onerror=r;i.src=src});
  this.ready=Promise.all([load('bg','assets/game/ghaza-port.webp'),load('lh','assets/game/ghaza-lighthouse.webp'),load('boat','assets/game/ghaza-boat.webp')]).then(()=>{this.resize();this.draw()});
  const pos=e=>{const r=this.c.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
  this.c.addEventListener('pointerdown',e=>{if(this.round===3||this.locked)return;this.drag=true;try{this.c.setPointerCapture(e.pointerId)}catch{}this.aim(pos(e))});
  this.c.addEventListener('pointermove',e=>{if(this.drag)this.aim(pos(e))});
  const stop=()=>{this.drag=false};this.c.addEventListener('pointerup',stop);this.c.addEventListener('pointercancel',stop);
  this.c.addEventListener('keydown',e=>{if(this.round===3||this.locked)return;const d=e.key==='ArrowUp'||e.key==='ArrowRight'?-1:e.key==='ArrowDown'||e.key==='ArrowLeft'?1:0;if(!d)return;e.preventDefault();this.turn(this.angle+d*.04)});
  new ResizeObserver(()=>{this.resize();this.draw()}).observe(this.c.parentElement);
 }
 get reduced(){return document.body.classList.contains('reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches}
 setRound(r){this.round=r;this.locked=false;this.drag=false;this.glowUntil=0;this.mode='ray';const g=this.geo();this.angle=r===3?Math.PI:angleTo(g.origin,g.targets[0])-.45;this.draw()}
 setMode(m){this.mode=m==='line'?'line':'ray';this.draw()}
 glow(){this.glowUntil=performance.now()+1800;this.loop()}
 geo(){return geometry(this.round,this.w,this.h)}
 aim(p){const g=this.geo();if(Math.hypot(p.x-g.origin.x,p.y-g.origin.y)<12)return;this.turn(Math.atan2(p.y-g.origin.y,p.x-g.origin.x))}
 turn(a){const g=this.geo(),t=angleTo(g.origin,g.targets[0]);this.angle=norm(a);
  if(Math.abs(norm(this.angle-t))<.085){this.angle=t;this.locked=true;this.drag=false;this.draw();this.onAim(this.round);return}this.draw()}
 resize(){const r=this.c.parentElement.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);this.w=Math.max(280,r.width);this.h=Math.max(200,r.height);
  this.c.width=Math.floor(this.w*dpr);this.c.height=Math.floor(this.h*dpr);this.ctx.setTransform(dpr,0,0,dpr,0,0)}
 setVisible(v){this.visible=v;if(v)this.loop()}
 loop(){if(this.raf)return;let last=0;const tick=now=>{this.raf=0;const animate=this.visible&&!document.hidden&&(!this.reduced||now<this.glowUntil);
   if(!animate){this.draw();return}if(now-last>=33){last=now;this.draw(now)}this.raf=requestAnimationFrame(tick)};this.raf=requestAnimationFrame(tick)}
 colors(){const s=getComputedStyle(document.body);const v=n=>s.getPropertyValue(n).trim();return {brand:v('--v-brand')||'#143a52',accent:v('--v-accent')||'#f4c342',ink:v('--v-ink')||'#1b2a36',font:s.fontFamily||'sans-serif',scale:document.body.classList.contains('large-type')?1.18:document.body.classList.contains('small-type')?.9:1}}
 draw(now=performance.now()){
  const ctx=this.ctx,w=this.w,h=this.h,g=this.geo(),k=this.colors(),still=this.reduced,time=now/1000;
  ctx.clearRect(0,0,w,h);
  if(this.img.bg){const i=this.img.bg,s=Math.max(w/i.width,h/i.height);ctx.drawImage(i,(w-i.width*s)/2,(h-i.height*s)/2,i.width*s,i.height*s)}else{ctx.fillStyle='#8ecae6';ctx.fillRect(0,0,w,h)}
  if(this.round<3)this.cone(g.origin,this.angle,Math.max(w,h)*1.15);
  else{const [a,b]=g.lighthouses;if(this.mode==='ray')this.cone(a.o,Math.PI,w*.9);else{this.cone(a.o,0,w*.45);this.cone(b.o,Math.PI,w*.45);this.cone(a.o,Math.PI,Math.abs(a.o.x-b.o.x))}}
  const lit=this.locked||(g.targets.length&&Math.abs(norm(this.angle-angleTo(g.origin,g.targets[0])))<.095);
  g.targets.forEach((t,i)=>{const bob=still?0:Math.sin(time*1.6+i*1.4)*2.5;ctx.save();if(lit){ctx.shadowColor='rgba(255,214,70,.95)';ctx.shadowBlur=24}
   if(this.img.boat)ctx.drawImage(this.img.boat,t.x-g.boat.w/2,t.y+bob-g.boat.h/2,g.boat.w,g.boat.h);ctx.restore();this.badge(t.x,t.y+bob-g.boat.h*.62,t.label,lit?'#b5302a':k.brand,k)});
  g.lighthouses.forEach(l=>{if(this.img.lh)ctx.drawImage(this.img.lh,l.x-l.w/2,l.base-l.h,l.w,l.h);if(this.round!==3)this.badge(l.o.x,l.o.y-l.h*.22,l.label,k.brand,k)});
  if(this.round<3&&this.locked)this.ray(g,k);else if(this.round===3)this.round3(g,k);
  if(now<this.glowUntil){const p=still?1:.5+.5*Math.sin(now*.015);ctx.save();ctx.beginPath();ctx.arc(g.origin.x,g.origin.y,20+p*14,0,7);ctx.fillStyle='rgba(255,196,46,'+(.45+p*.3)+')';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#d93829';ctx.stroke();ctx.restore()}
 }
 cone(o,a,len){const ctx=this.ctx;ctx.save();ctx.translate(o.x,o.y);ctx.rotate(a);const gr=ctx.createLinearGradient(0,0,len,0);gr.addColorStop(0,'rgba(255,244,179,.72)');gr.addColorStop(.5,'rgba(255,232,133,.34)');gr.addColorStop(1,'rgba(255,232,133,.02)');
  ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(len,-70);ctx.lineTo(len,70);ctx.lineTo(0,10);ctx.closePath();ctx.fillStyle=gr;ctx.fill();ctx.restore()}
 badge(x,y,label,bg,k){const ctx=this.ctx,r=17*k.scale;ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=bg;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='700 '+Math.round(18*k.scale)+'px '+k.font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y+1);ctx.restore()}
 dot(x,y,fill,stroke){const ctx=this.ctx;ctx.save();ctx.beginPath();ctx.arc(x,y,7.5,0,7);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.stroke();ctx.restore()}
 arrow(x1,y1,x2,y2,start,end,color,outline){const ctx=this.ctx;ctx.save();ctx.lineCap='round';[[7,outline],[4,color]].forEach(([lw,c])=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.stroke()});
  const head=(x,y,a)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-16,-9);ctx.lineTo(-16,9);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=outline;ctx.stroke();ctx.restore()};
  const a=Math.atan2(y2-y1,x2-x1);if(end)head(x2,y2,a);if(start)head(x1,y1,a+Math.PI);ctx.restore()}
 ray(g,k){const o=g.origin,last=g.targets[g.targets.length-1],a=angleTo(o,last),len=Math.hypot(last.x-o.x,last.y-o.y)+Math.min(this.w*.14,110);
  this.arrow(o.x,o.y,o.x+Math.cos(a)*len,o.y+Math.sin(a)*len,false,true,k.accent,k.brand);this.dot(o.x,o.y,k.accent,k.brand);g.targets.forEach(t=>this.dot(t.x,t.y,'#fff',k.brand))}
 round3(g,k){const ctx=this.ctx,o1=g.lighthouses[0].o,o2=g.lighthouses[1].o,y=Math.max(46,o1.y-46),pad=Math.min(this.w*.14,95);
  ctx.save();ctx.fillStyle='rgba(255,253,248,.9)';const bx=o2.x-pad-24,bw=(o1.x-o2.x)+(pad+24)*2;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx,y-28,bw,56,16);else ctx.rect(bx,y-28,bw,56);ctx.fill();ctx.strokeStyle='#e4d8c5';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  if(this.mode==='ray'){this.arrow(o1.x,y,o2.x-pad,y,false,true,k.brand,k.brand);this.dot(o1.x,y,k.accent,k.brand);this.dot(o2.x,y,'#fff',k.brand)}
  else{this.arrow(o1.x+pad,y,o2.x-pad,y,true,true,'#b5302a','#b5302a');this.dot(o1.x,y,'#fff','#b5302a');this.dot(o2.x,y,'#fff','#b5302a')}
  g.lighthouses.forEach(l=>this.badge(l.o.x,y+28+19*k.scale,l.label,k.brand,k))}
}

/* ---------- الحالة المحفوظة ---------- */
function saved(){const s=madarState.labs?.[KEY];return {round:Math.max(0,Math.min(3,Number(s?.round)||0)),names:Array.isArray(s?.names)?s.names.filter(n=>n==='أ ب'||n==='أ ج').slice(0,2):[],done:s?.done===true}}
function save(state){madarState.labs=madarState.labs||{};madarState.labs[KEY]={round:state.round,names:state.names,done:state.done};saveMadar()}

let clips={};fetch(AUDIO).then(r=>r.ok?r.json():{}).then(d=>{clips=d.clips||{}}).catch(()=>{});
const coreKey=k=>'l01-lighthouse-'+k+(/hint/.test(k)?'-bird':'-teacher');
let listening=false;
function corePlay(key){const c=window.MadarCoreAudio,f=coreKey(key);if(!c?.has(f))return false;c.play(f);return true}
// Feedback speaks at once when the learner chose to listen; nothing plays while the game is off screen.
let shown=false
function say(key){if(!key)return
if(listening){corePlay(key)
return}if(shown&&window.MadarCoreAudio?.auto?.())corePlay(key)}
function listen(key){if(corePlay(key)){listening=true;return}const c=clips[key];if(!(c?.available===true&&/^assets\/audio\/[\w-]+\.mp3$/.test(c.file)&&preferences.sound))return;stopAudio();const a=new Audio(c.file);a.play().catch(()=>{})}

/* ---------- الواجهة ---------- */
const trophyLabel=c=>c==='girl'?'المستكشفة تحمل كأس الإنجاز':'المستكشف يحمل كأس الإنجاز';
let refresh=()=>{},activeScene=null;
const prevMotion=window.madarSceneMotion;window.madarSceneMotion=v=>{prevMotion?.(v);activeScene?.setVisible(v)};
function mount(root){
 // Arriving at the port: a short spoken welcome, then the current task.
 shown=false
if('IntersectionObserver' in window){const seen=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return
seen.disconnect()
shown=true
const c=window.MadarCoreAudio
setTimeout(()=>{if(!root.isConnected||!c?.auto?.())return
const next=taskKey&&c.has(coreKey(taskKey))?coreKey(taskKey):''
if(c.has('l01-lighthouse-intro-teacher'))c.play('l01-lighthouse-intro-teacher',next)
else if(next)c.play(next)},700)},{threshold:.4})
seen.observe(root)}else shown=true

 let state=saved();if(state.done)state.round=3;
 let phase='aim',letters=[],scene=null,taskKey='',fbKey='';listening=false;
 const companion=()=>preferences.companion==='girl'?'girl':'boy';
 function shell(){
  root.innerHTML='<article class="angle-picture-story gl-game"><div class="story-heading"><div><span class="story-kicker">التطبيق · محاكاة الميناء</span><h2 tabindex="-1">منارة ميناء غزة</h2></div><span class="story-counter" data-gl-round></span></div>'+
  '<div class="gl-task"><p class="gl-instruction" data-gl-instruction></p><button type="button" class="button secondary gl-listen" data-gl-listen data-core-managed="1">استمع</button></div>'+
  '<div class="gl-stage"><canvas tabindex="0" aria-label="مشهد ميناء غزة: منارة يخرج منها ضوء، وقوارب في البحر"></canvas></div>'+
  '<div class="gl-controls" data-gl-controls></div><div class="gl-feedback-row"><p class="gl-feedback" data-gl-feedback aria-live="polite"></p><button type="button" class="speaker-button" data-gl-fb-listen data-core-managed="1" aria-label="استمع إلى الرسالة" title="استمع إلى الرسالة" hidden>'+(typeof speakerIcon==='string'?speakerIcon:'')+'</button></div>'+
  '<div class="actions gl-actions"><button type="button" class="button secondary" data-gl-hint>أعطني تلميحًا</button></div></article>';
  scene=new Scene(root.querySelector('canvas'),onAim);
  root.querySelector('[data-gl-hint]').onclick=hint;
  root.querySelector('[data-gl-listen]').onclick=()=>listen(taskKey);
  root.querySelector('[data-gl-fb-listen]').onclick=()=>listen(fbKey);
  activeScene=scene;
  scene.loop();
 }
 const $=s=>root.querySelector(s);
 function task(key){taskKey=key;$('[data-gl-instruction]').textContent=T[key];say(key)}
 function feedback(key,kind='warn'){const f=$('[data-gl-feedback]'),b=$('[data-gl-fb-listen]');fbKey=key;f.textContent=key?T[key]:'';f.className='gl-feedback '+(key?kind:'');if(b)b.hidden=!(key&&window.MadarCoreAudio?.has(coreKey(key)));say(key)}
 function startRound(i){
  if(!$('.gl-stage'))shell();
  state.round=i;phase=i===2?'explore':'aim';letters=[];if(i!==1)state.names=[];feedback('');
  $('[data-gl-round]').textContent='الجولة '+ar(i+1)+' من '+ar(3)+' · '+TITLES[i];
  scene.setRound(i+1);
  if(i<2){task('r'+(i+1)+'-aim');$('[data-gl-controls]').innerHTML=''}else round3();
 }
 function onAim(r){phase='name';letters=[];feedback('');task('r'+r+'-name');naming()}
 function naming(){
  const r=state.round+1,pool=r===1?['أ','ب']:['أ','ب','ج'];
  const found=r===2?'<div class="gl-found" aria-label="الأسماء التي وجدتها">'+[0,1].map(i=>'<span class="gl-name'+(state.names[i]?' got':'')+'">الاسم '+ar(i+1)+': '+(state.names[i]||'…')+'</span>').join('')+'</div>':'';
  $('[data-gl-controls]').innerHTML=found+'<div class="gl-builder"><div class="gl-slots" aria-label="اسم الشعاع">'+[0,1].map(i=>'<span class="gl-slot'+(letters[i]?' filled':'')+'">'+(letters[i]||ar(i+1))+'</span>').join('')+'</div>'+
   '<div class="gl-letters">'+pool.map(l=>'<button type="button" class="button secondary gl-letter" data-gl-letter="'+l+'"'+(letters.includes(l)?' disabled':'')+' aria-label="الحرف '+l+'">'+l+'</button>').join('')+'</div>'+
   '<div class="gl-name-actions"><button type="button" class="button" data-gl-check'+(letters.length<2?' disabled':'')+'>تحقّق</button><button type="button" class="button secondary" data-gl-clear'+(letters.length?'':' disabled')+'>غيّر اختياري</button></div></div>';
  root.querySelectorAll('[data-gl-letter]').forEach(b=>b.onclick=()=>{if(letters.length<2&&!letters.includes(b.dataset.glLetter)){letters.push(b.dataset.glLetter);naming();(letters.length<2?root.querySelector('[data-gl-letter]:not([disabled])'):$('[data-gl-check]'))?.focus()}});
  $('[data-gl-clear]').onclick=()=>{letters=[];feedback('');naming();root.querySelector('[data-gl-letter]')?.focus()};
  $('[data-gl-check]').onclick=check;
 }
 function check(){
  const r=state.round+1,name=letters.join(' ');letters=[];
  if(r===1){if(name==='أ ب'){feedback('');success('r1-correct')}else{scene.glow();feedback('r1-wrong');naming()}return}
  if(name==='أ ب'||name==='أ ج'){
   if(state.names.includes(name)){feedback('r2-again','info');naming();return}
   state.names.push(name);save(state);
   if(state.names.length===2){feedback('');naming();success('r2-correct')}else{feedback('r2-first','info');naming()}
  }else{scene.glow();feedback('r2-wrong');naming()}
 }
 function round3(){
  task(phase==='quiz'?'r3-quiz':'r3-explore');
  const m=scene.mode;
  $('[data-gl-controls]').innerHTML='<div class="gl-modes" role="group" aria-label="امتداد الضوء"><button type="button" class="button secondary gl-mode" data-gl-mode="ray" aria-pressed="'+(m==='ray')+'">أضئ في اتجاه واحد</button><button type="button" class="button secondary gl-mode" data-gl-mode="line" aria-pressed="'+(m==='line')+'">أضئ في اتجاهين</button></div>'+
   (phase==='quiz'?'<div class="gl-quiz" role="group" aria-label="'+T['r3-quiz']+'"><button type="button" class="button secondary gl-choice" data-gl-choice="one"><span class="gl-glyph" aria-hidden="true">●⟵</span> نقطة بداية وسهم واحد</button><button type="button" class="button secondary gl-choice" data-gl-choice="two"><span class="gl-glyph" aria-hidden="true">⟵⟶</span> سهمان متعاكسان</button></div>':'');
  root.querySelectorAll('[data-gl-mode]').forEach(b=>b.onclick=()=>{scene.setMode(b.dataset.glMode);if(b.dataset.glMode==='line')phase='quiz';feedback('');round3()});
  root.querySelectorAll('[data-gl-choice]').forEach(b=>b.onclick=()=>{if(b.dataset.glChoice==='two'){feedback('');success('r3-correct',true)}else feedback('r3-wrong')});
 }
 function success(key,last=false){
  showFeedback('إجابتك صحيحة',T[key],'teacher',[{label:last?'أكمل المهمة':'الجولة التالية',primary:true,run:()=>{if(last){state.round=3;state.done=true;state.names=[];save(state);end()}else{state.round++;save(state);startRound(state.round)}}}]);
  dialogAudio(key);
 }
 function dialogAudio(key){const b=document.querySelector('#feedback-actions .speaker-button');if(b&&window.MadarCoreAudio?.has(coreKey(key))){b.dataset.coreClip=coreKey(key);b.disabled=false;b.title='استمع إلى الرسالة';b.addEventListener('core-play',()=>{listening=true},{once:true})}say(key)}
 function hint(){const r=state.round+1;const key=r===3?'r3-hint':'r'+r+(phase==='name'?'-hint-name':'-hint-aim');showFeedback('تلميح يساعدك',T[key],'bird');dialogAudio(key)}
 function end(){
  scene=null;activeScene=null;taskKey='end';const c=companion();
  root.innerHTML='<article class="angle-picture-story gl-game gl-end"><div class="gl-end-art gl-trophy-'+c+'" role="img" aria-label="'+trophyLabel(c)+'"></div>'+
   '<div class="gl-end-text"><h2 tabindex="-1">أحسنت! أضأت ميناء غزة</h2><p>'+esc(T.end.replace(/^أحسنت! أضأت ميناء غزة\. /,''))+'</p><div class="actions"><button type="button" class="button" data-gl-test>انتقل إلى أختبر فهمي</button><button type="button" class="button secondary" data-gl-replay>ألعب مرة أخرى</button><button type="button" class="button secondary gl-listen" data-gl-listen data-core-managed="1">استمع</button></div></div></article>';
  $('[data-gl-test]').onclick=()=>{location.hash='#test/0'};
  $('[data-gl-replay]').onclick=()=>{state={round:0,names:[],done:true};startRound(0)};
  $('[data-gl-listen]').onclick=()=>listen('end');say('end');
 }
 refresh=()=>{const art=root.querySelector('.gl-end-art');if(art){const c=companion();art.className='gl-end-art gl-trophy-'+c;art.setAttribute('aria-label',trophyLabel(c))}scene?.draw()};
 if(state.done&&state.round===3)end();else startRound(state.round);
}
window.GhazaLighthouse={mount,texts:T,refresh:()=>refresh()};
})();
