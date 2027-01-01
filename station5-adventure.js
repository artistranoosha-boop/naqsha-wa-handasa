/* مغامرة استعادة نور كوكب الهندسة — المحطة الخامسة (المراجعة الشاملة).
   تُحمَّل عند فتح المسار #adventure/4 فقط (station5-adventure-route.js)، وتُعرض في إطار واحد:
   الخريطة، ثم طريق البلدة القديمة بمراحله الثلاث (الدفعة الأولى). الأماكن الثلاثة الأخرى وبوابة التراث لم تُبنَ بعد.
   - التحقق بالخصائص الهندسية (الطرفان، اتجاه الشعاع وثبات بدايته، الامتداد في الاتجاهين)، لا باللون ولا بمطابقة صورة.
   - لكل سحب بديل بالنقر ولوحة المفاتيح.
   - التقدّم في madarState.labs.stationFiveAdventureV1 فقط، ويُتحقَّق منه عند القراءة. لا تُمسّ نجوم المحطات ولا علامة المحطة الخامسة.
   - الصوت عبر مشغّل واحد (MadarCoreAudio)؛ لا تسجيلات بعد، فالنص والتفاعل يعملان دونها. */
(function(){
'use strict';
const KEY='stationFiveAdventureV1',VERSION=1;
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

/* ---------- الأماكن ---------- */
const PLACES=[
 {id:'oldTown',name:'طريق البلدة القديمة',concept:'القطعة والشعاع والمستقيم',effect:'إصلاح الممر وإنارة الفوانيس',img:'assets/game/old-city-alley.webp',ready:true},
 {id:'windows',name:'ساحة النوافذ',concept:'أنواع الزوايا',effect:'إضاءة البيوت',img:'assets/heritage/objectives-courtyard-v1.webp',pair:true,ready:false},
 {id:'tiles',name:'مشغل البلاط الفلسطيني',concept:'المربع والمستطيل',effect:'اكتمال الزخرفة',img:'assets/heritage/objectives-tile-workshop-v1.webp',pair:true,ready:false},
 {id:'port',name:'ميناء الكوكب',concept:'المثلث',effect:'إبحار القارب',img:'assets/game/ghaza-port.webp',ready:false}];
const GATE={id:'gate',name:'بوابة التراث',concept:'دمج المفاهيم',effect:'فتح البوابة',img:'assets/heritage/objectives-gate-v2.webp',pair:true};

/* ---------- النصوص (من مواصفات المحطة الخامسة؛ المعلَّمة «جديد» في التوثيق كُتبت هنا وتحتاج مراجعة) ---------- */
const T={
 'map-welcome':'خَفَتَ نُورُ كَوْكَبِنَا! هَلْ نُعِيدُهُ مَعًا بِمَا تَعَلَّمْنَاهُ مِنَ الْهَنْدَسَةِ؟',
 's1-task':'صِل بين النقطتين لتصلح الطريق.',
 's1-how':'اسحب من أ إلى ب، أو انقر النقطتين بالتتابع.',
 's1-hint':'للقطعة المستقيمة طرفان محدّدان.',
 's1-done':'أحسنت! كوّنت قطعة مستقيمة لها طرفان محدّدان.',
 's1-empty':'ابدأ من النقطة أ أو ب، ثم صِل إلى النقطة الأخرى.',
 's1-short':'توقّف الخط قبل النقطة الأخرى. للقطعة طرفان: أ و ب.',
 's1-same':'هذه النقطة نفسها. صِل إلى النقطة الأخرى.',
 's2-task':'وجّه الضوء نحو الفانوس.',
 's2-how':'اسحب في المشهد لتدير الضوء، أو استعمل زرّي التدوير. النقطة أ ثابتة.',
 's2-hint':'يبدأ الضوء من النقطة أ. أدِره حتى يمرّ بالفانوس ويمتدّ بعده.',
 's2-done':'أحسنت! تغيّر اتجاه الشعاع وبقيت نقطة بدايته ثابتة.',
 's2-back':'الضوء يتّجه بعيدًا عن الفانوس. أدِره نحوه.',
 's2-miss':'مرّ الضوء بجانب الفانوس. أدِره قليلًا حتى يمرّ به.',
 's3-task':'أكمل الامتداد في الاتجاه الآخر.',
 's3-how':'اسحب الطرف عند أ نحو حافة المشهد، أو استعمل زرّ المدّ.',
 's3-hint':'المستقيم يمتدّ في الاتجاهين، وليس له نقطتا طرف.',
 's3-done':'أحسنت! المستقيم يمتدّ في الاتجاهين، وليس له نقطتا طرف.',
 's3-empty':'ابدأ من النقطة أ، وامدد الخط في الاتجاه الآخر.',
 's3-short':'توقّف الامتداد قبل حافة المشهد. المستقيم لا ينتهي عند نقطة.',
 'place-done':'أحسنت! أصلحت الطريق وأضأت الفوانيس. أضاء طريق البلدة القديمة.',
 'saved-bad':'تعذّر قراءة تقدّم المغامرة المحفوظ، فبدأنا من جديد.',
 'save-off':'لا يمكن حفظ التقدّم على هذا الجهاز الآن، ويمكنك متابعة اللعب.'};
const STAGES=[{id:'segment',tab:'أصِل الطريق',title:'القطعة المستقيمة'},{id:'ray',tab:'أضيء المصباح',title:'الشعاع'},{id:'line',tab:'أكمل الامتداد',title:'المستقيم'}];

/* ---------- الهندسة: إحداثيات المشهد (viewBox 1000×560) ---------- */
const W=1000,H=560,PAD=18;
const G={
 s1:{A:{x:720,y:440},B:{x:280,y:440},snap:46},
 s2:{A:{x:760,y:470},L:{x:300,y:190},r:42,start:-0.35},
 s3:{A:{x:600,y:380},B:{x:400,y:330},snap:34}};
const sub=(p,q)=>({x:p.x-q.x,y:p.y-q.y}),dot=(p,q)=>p.x*q.x+p.y*q.y,len=v=>Math.hypot(v.x,v.y);
const dist=(p,q)=>len(sub(p,q));
// Where a ray from o in direction d leaves the scene.
function exit(o,d){let t=Infinity;
 if(d.x>0)t=Math.min(t,(W-PAD-o.x)/d.x);if(d.x<0)t=Math.min(t,(PAD-o.x)/d.x);
 if(d.y>0)t=Math.min(t,(H-PAD-o.y)/d.y);if(d.y<0)t=Math.min(t,(PAD-o.y)/d.y);
 return {x:o.x+d.x*t,y:o.y+d.y*t}}
const dir=a=>({x:Math.cos(a),y:Math.sin(a)});
// المرحلة ١: قطعة مستقيمة طرفاها النقطتان المختلفتان أ و ب (أيّ اتجاه).
function checkSegment(d){if(!d||!d.from)return 'empty';if(d.to===d.from)return 'same';if(d.to&&d.to!==d.from&&['A','B'].includes(d.to))return 'done';return 'short'}
// المرحلة ٢: الشعاع يبدأ من أ الثابتة ويمرّ بالفانوس ويمتدّ بعده (الفانوس أمام المصدر، لا خلفه).
function checkRay(angle){const g=G.s2,v=dir(angle),w=sub(g.L,g.A),t=dot(w,v);if(t<=0)return 'back';
 const off=len(sub(w,{x:v.x*t,y:v.y*t}));if(off>g.r)return 'miss';
 const end=exit(g.A,v);return dist(g.A,end)>t+g.r?'done':'miss'}
// المرحلة ٣: المستقيم عبر أ و ب يصل حافتَي المشهد من الجهتين، فتكون أ و ب داخله لا طرفين له.
function lineEnds(){const g=G.s3,v=sub(g.B,g.A),u={x:v.x/len(v),y:v.y/len(v)};return {u,far:exit(g.A,u),near:exit(g.A,{x:-u.x,y:-u.y})}}
function checkLine(ext){const g=G.s3,{near}=lineEnds(),full=dist(g.A,near);if(!(ext>4))return 'empty';return ext>=full-g.snap?'done':'short'}
window.S5Geometry={W,H,G,exit,checkSegment,checkRay,checkLine,lineEnds};

/* ---------- الحفظ: مساحة منفصلة، ويُتحقَّق منها عند القراءة ---------- */
const blankStage=()=>({done:false,attempts:0,hint:false,draft:null});
const blank=()=>({version:VERSION,places:{oldTown:{current:0,stages:STAGES.map(blankStage),complete:false,piece:false}},pieces:[]});
const isNum=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
function validDraft(i,d){if(d===null)return true;if(!d||typeof d!=='object')return false;
 if(i===0)return ['A','B'].includes(d.from)&&(d.to===null||['A','B'].includes(d.to))&&(d.end===null||(d.end&&isNum(d.end.x,0,W)&&isNum(d.end.y,0,H)));
 if(i===1)return isNum(d.angle,-7,7);
 return isNum(d.ext,0,W*2)}
function read(raw){
 if(raw===undefined)return {state:blank(),bad:false};
 try{
  if(!raw||typeof raw!=='object'||raw.version!==VERSION)throw 0;
  const p=raw.places?.oldTown;if(!p||typeof p!=='object'||!Array.isArray(p.stages)||p.stages.length!==3)throw 0;
  const stages=p.stages.map((s,i)=>{if(!s||typeof s!=='object'||typeof s.done!=='boolean'||typeof s.hint!=='boolean'||!isNum(s.attempts,0,9999)||!validDraft(i,s.draft??null))throw 0;
   return {done:s.done,attempts:Math.floor(s.attempts),hint:s.hint,draft:s.draft??null}});
  const complete=stages.every(s=>s.done);
  const pieces=Array.isArray(raw.pieces)?[...new Set(raw.pieces.filter(x=>x==='oldTown'))]:[];
  // A piece is only ever there for a place whose three stages are solved.
  return {state:{version:VERSION,places:{oldTown:{current:isNum(p.current,0,2)?Math.floor(p.current):0,stages,complete,piece:complete&&pieces.includes('oldTown')}},pieces:complete?pieces:[]},bad:false};
 }catch{return {state:blank(),bad:true}}}
let saveFailed=false;
// saveMadar() hides a refused write, so its result is read back from store.set.
function write(state){try{madarState.labs=madarState.labs||{};madarState.labs[KEY]=JSON.parse(JSON.stringify(state));saveMadar();saveFailed=store.set('madar-state',madarState)===false}catch{saveFailed=true}}
window.S5Store={read,blank,KEY};

/* ---------- الصوت: مشغّل واحد؛ يُلغى عند تغيير الشاشة ---------- */
// The recordings are not made yet: each key below is listed in STATION-5-ADVENTURE.md. Until a key is in core-audio.js nothing plays.
const AUDIO={'map-welcome':'s5-map-welcome-teacher','s1-task':'s5-old-s1-task-teacher','s1-hint':'s5-old-s1-hint-bird','s1-done':'s5-old-s1-done-teacher','s1-empty':'s5-old-s1-empty-teacher','s1-short':'s5-old-s1-short-teacher','s1-same':'s5-old-s1-same-teacher',
 's2-task':'s5-old-s2-task-teacher','s2-hint':'s5-old-s2-hint-bird','s2-done':'s5-old-s2-done-teacher','s2-back':'s5-old-s2-back-teacher','s2-miss':'s5-old-s2-miss-teacher',
 's3-task':'s5-old-s3-task-teacher','s3-hint':'s5-old-s3-hint-bird','s3-done':'s5-old-s3-done-teacher','s3-empty':'s5-old-s3-empty-teacher','s3-short':'s5-old-s3-short-teacher','place-done':'s5-old-place-done-teacher'};
window.S5Audio=AUDIO;window.S5Texts={T,STAGES,PLACES,GATE};
const core=()=>window.MadarCoreAudio;
const recorded=k=>!!(AUDIO[k]&&core()?.has?.(AUDIO[k]));
const soundOn=()=>preferences.sound!==false;
const listenMode=()=>preferences.reading==='listen'&&soundOn();
function stopVoice(){try{core()?.stop?.()}catch{}}
// The learner's own action (a check, a hint) speaks when sound is on; a task speaks by itself only in «أستمع وأتابع النص».
function voice(k,auto=false){stopVoice();if(!soundOn()||!recorded(k))return;if(auto&&!listenMode())return;core().play(AUDIO[k])}
const prevStop=window.stopAudio;if(typeof prevStop==='function')window.stopAudio=function(){const r=prevStop.apply(this,arguments);if(mounted?.isConnected)stopVoice();return r};

/* ---------- الواجهة ---------- */
let mounted=null,state=null,view='map',note='';
const $=s=>mounted.querySelector(s);
function persist(){write(state);const n=mounted?.querySelector('[data-s5-save]');if(n){n.hidden=!saveFailed;n.textContent=saveFailed?T['save-off']:''}}
function litCount(){return state.pieces.length}
// The places open in order: each one after the one before it is lit. A place not built yet says so once it is its turn.
function placeState(i){if(i===0)return state.places.oldTown.complete?'lit':'open';const before=placeState(i-1);if(before!=='lit')return 'locked';return PLACES[i].ready?'open':'soon'}
const saveLine=()=>'<p class="s5-note" data-s5-save role="status"'+(saveFailed?'>'+T['save-off']:' hidden>')+'</p>';
const speaker=p=>typeof storySpeakerPortrait==='function'?storySpeakerPortrait(p):'';

/* ---------- خريطة المغامرة (شاشة الدخول) ---------- */
// The two approved map pictures, one per companion. Place marks sit on each picture in its own percentages,
// so a later re-framed picture only needs its own row here.
const MAP={
 girl:{src:'assets/adventure/adventure-map-girl.webp',alt:'المعلّمة والطفلة المستكشفة وشمس أمام كوكب الهندسة، وعليه خمسة أماكن يصل بينها طريق ذهبي.'},
 boy:{src:'assets/adventure/adventure-map-boy.webp',alt:'المعلّمة والطفل المستكشف وشمس أمام كوكب الهندسة، وعليه خمسة أماكن يصل بينها طريق ذهبي.'}};
const MARKS={
 girl:{oldTown:[64.5,81.5],windows:[74,51],tiles:[42.5,60.5],port:[33.5,36.5],gate:[61.7,25.6],shams:[88,64,18.6]},
 boy:{oldTown:[64.5,81.5],windows:[74,51],tiles:[42.5,60.5],port:[33.5,36.5],gate:[61.7,25.6],shams:[88,64,18.6]}};
const companion=()=>['girl','boy'].includes(preferences?.companion)?preferences.companion:null;
// Address follows the chosen companion, as elsewhere on the site.
const FORMS={start:['ابدأ','ابدئي'],go:['تابع','تابعي'],review:['راجع','راجعي'],
 help:['اختر المكان المضيء، وجرّب المهام، واطلب تلميح شمس عند الحاجة. أَعِدِ النور إلى الأماكن الأربعة، ثم انتقل إلى تحدّي بوابة التراث.',
  'اختاري المكان المضيء، وجرّبي المهام، واطلبي تلميح شمس عند الحاجة. أَعِيدي النور إلى الأماكن الأربعة، ثم انتقلي إلى تحدّي بوابة التراث.']};
const form=k=>FORMS[k][companion()==='girl'?1:0];
const SHORT=['طريق البلدة القديمة','ساحة النوافذ','مشغل البلاط','ميناء الكوكب'];
function statusOf(i){const st=placeState(i);return st==='lit'?{cls:'lit',icon:'✓',text:'مضيء'}:st==='open'?{cls:'open',icon:'✦',text:'متاح الآن'}:st==='soon'?{cls:'soon',icon:'⏳',text:'قيد الإعداد'}:{cls:'locked',icon:'🔒',text:'مقفل',why:'يُفتح بعد إضاءة '+PLACES[i-1].name}}
function ctaText(){const o=state.places.oldTown;return (o.complete?form('review'):o.stages.some(s=>s.done||s.attempts)?form('go'):form('start'))+': طريق البلدة القديمة'}
function markHTML(){const c=companion()||'boy',m=MARKS[c];
 return PLACES.map((p,i)=>{const s=statusOf(i),[x,y]=m[p.id];return '<span class="s5-mark '+s.cls+'" data-s5-mark="'+p.id+'" style="--x:'+x+'%;--y:'+y+'%;--i:'+i+'"><b>'+ar(i+1)+'</b><span class="s5-mark-name">'+SHORT[i]+'</span><span class="s5-mark-state"><i aria-hidden="true">'+s.icon+'</i> '+s.text+'</span></span>'}).join('')+
 '<span class="s5-mark gate closed" data-s5-mark="gate" style="--x:'+m.gate[0]+'%;--y:'+m.gate[1]+'%;--i:4"><b>'+ar(5)+'</b><span class="s5-mark-name">'+GATE.name+'</span><span class="s5-mark-state"><i aria-hidden="true">🔒</i> مغلقة</span></span>'}
function legendHTML(){return PLACES.map((p,i)=>{const s=statusOf(i);return '<li class="'+s.cls+'"><b aria-hidden="true">'+ar(i+1)+'</b><span><strong>'+p.name+'</strong>'+(s.why?' <small>'+s.why+'</small>':'')+'</span><em><i aria-hidden="true">'+s.icon+'</i> '+s.text+'</em></li>'}).join('')+
 '<li class="closed gate"><b aria-hidden="true">'+ar(5)+'</b><span><strong>'+GATE.name+'</strong> <small>تُفتح بعد إضاءة الأماكن الأربعة</small></span><em><i aria-hidden="true">🔒</i> مغلقة</em></li>'}
function countHTML(n){return '<span>'+ar(n)+' من ٤ أماكن مضيئة</span><span class="s5-lamps" aria-hidden="true">'+[0,1,2,3].map(i=>'<i class="'+(i<n?'on':'')+'">'+(i<n?'✓':'')+'</i>').join('')+'</span>'}
// Both pictures are fetched once, so a companion switch shows the new one at once, without a blank frame.
const preload={};function warm(){for(const c of ['girl','boy'])if(!preload[c]){const im=new Image();im.decoding='async';im.src=MAP[c].src;preload[c]=im}}

function mount(root){
 mounted=root;hearSpeech();const r=read(madarState.labs?.[KEY]);state=r.state;note=r.bad?T['saved-bad']:'';
 if(r.bad)persist();
 view='map';intro.done=false;drawMap();
}
function refresh(){if(!mounted?.isConnected)return;if(view==='map')syncMap();else drawPlace()}

function drawMap(){
 stopVoice();stopMotion();view='map';warm();const n=litCount(),c=companion(),m=c?MARKS[c].shams:[88,64,18.6];
 mounted.innerHTML='<article class="s5-adventure s5-map-view" aria-labelledby="s5-title">'+
 '<section class="s5-panel">'+
  '<p class="s5-kicker-row"><span class="h-kicker s5-kicker">المحطة الخامسة<span class="s5-sep">·</span>المراجعة الشاملة</span></p>'+
  '<h2 id="s5-title" tabindex="-1">مغامرة استعادة نور كوكب الهندسة</h2>'+
  '<p class="s5-welcome">'+T['map-welcome']+'</p>'+
  '<p class="s5-count" data-s5-count aria-live="polite">'+countHTML(n)+'</p>'+
  (note?'<p class="s5-note" role="status">'+esc(note)+'</p>':'')+saveLine()+
  '<div class="h-actions s5-cta"><button type="button" class="button s5-start" data-s5-open>'+ctaText()+'</button>'+
  '<button type="button" class="button secondary s5-howbtn" data-s5-how aria-expanded="false" aria-controls="s5-how">كيف ألعب؟</button></div>'+
  '<div class="s5-howbox" id="s5-how" role="dialog" aria-modal="false" aria-labelledby="s5-how-title" hidden><h3 id="s5-how-title" tabindex="-1">كيف ألعب؟</h3><p data-s5-help>'+form('help')+'</p><button type="button" class="button secondary" data-s5-how-close>حسنًا</button></div>'+
  '<p class="s5-backrow"><a class="s5-back" href="#world/geometry">العودة إلى كوكب الهندسة</a></p>'+
 '</section>'+
 '<figure class="s5-mapfig">'+
  '<div class="s5-stage" data-s5-mapstage>'+
   (c?'<img class="s5-mapimg" data-s5-mapimg data-who="'+c+'" data-want="'+c+'" src="'+MAP[c].src+'" alt="'+MAP[c].alt+'" width="1402" height="1122" decoding="async">':'<div class="s5-pending">اختر رفيق مغامرتك من «تعلّمي بطريقتي» لتظهر الخريطة.</div>')+
   '<span class="s5-halo" aria-hidden="true"></span><span class="s5-sparks" aria-hidden="true">'+[[24,14],[90,30],[18,48],[96,78],[52,4]].map(([x,y],i)=>'<i style="--x:'+x+'%;--y:'+y+'%;--d:'+i+'"></i>').join('')+'</span>'+
   '<span class="s5-veil" data-s5-veil aria-hidden="true" style="--x:'+m[0]+'%;--y:'+m[1]+'%;--w:'+m[2]+'%"></span>'+
   '<span class="s5-flyer" data-s5-flyer aria-hidden="true"><span></span></span>'+
   '<div class="s5-marks" aria-hidden="true" data-s5-marks>'+markHTML()+'</div>'+
  '</div>'+
  '<figcaption><ol class="s5-legend" aria-label="أماكن المغامرة وحالتها" data-s5-legend>'+legendHTML()+'</ol></figcaption>'+
 '</figure></article>';
 $('[data-s5-open]').onclick=()=>openPlace();
 // The lit place on the picture opens it too, for a child who taps the picture; keyboard and readers use the button.
 $('[data-s5-mark="oldTown"]').onclick=()=>openPlace();
 setupHelp();watchCompanion();startMotion();
 voice('map-welcome',true);
}
// Companion switch while the map is open: swap picture, alt text, marks and address in place;
// no redraw, no replayed intro, no narration.
function syncMap(){
 const c=companion(),img=$('[data-s5-mapimg]');
 if(!c||!img){if(c&&!img)drawMap();return}
 if(img.dataset.want!==c){img.dataset.want=c;const src=MAP[c].src,swap=()=>{if(img.isConnected&&companion()===c){img.src=src;img.alt=MAP[c].alt;img.dataset.who=c}};
  const pre=preload[c];(pre?.decode?pre.decode().catch(()=>{}):Promise.resolve()).then(swap)}
 mounted.querySelectorAll('[data-s5-mark]').forEach(el=>{const q=MARKS[c][el.dataset.s5Mark];if(q){el.style.setProperty('--x',q[0]+'%');el.style.setProperty('--y',q[1]+'%')}});
 const sh=MARKS[c].shams,v=$('[data-s5-veil]');v.style.setProperty('--x',sh[0]+'%');v.style.setProperty('--y',sh[1]+'%');v.style.setProperty('--w',sh[2]+'%');
 $('[data-s5-open]').textContent=ctaText();$('[data-s5-help]').textContent=form('help');
}
// One watcher for the companion (set by the chooser or by «تعلّمي بطريقتي»); it is removed when the map is left.
let watcher=null,lastWho=null;
function watchCompanion(){unwatch();lastWho=companion();watcher=new MutationObserver(()=>{const c=companion();if(c!==lastWho){lastWho=c;if(view==='map'&&mounted?.isConnected)syncMap()}});watcher.observe(document.body,{attributes:true,attributeFilter:['data-companion']})}
function unwatch(){watcher?.disconnect();watcher=null}

// «كيف ألعب؟»: a small panel that closes by its button, by Escape or by a tap outside, and gives focus back to its button.
let helpOff=null;
function setupHelp(){helpOff?.();const btn=$('[data-s5-how]'),box=$('#s5-how');
 const close=(back=true)=>{if(box.hidden)return;box.hidden=true;btn.setAttribute('aria-expanded','false');if(back)btn.focus({preventScroll:true})};
 const open=()=>{box.hidden=false;btn.setAttribute('aria-expanded','true');box.querySelector('h3').focus({preventScroll:true});sfx('tap')};
 btn.onclick=()=>box.hidden?open():close();box.querySelector('[data-s5-how-close]').onclick=()=>close();
 const key=e=>{if(e.key==='Escape'&&!box.hidden){e.preventDefault();close()}};
 const out=e=>{if(!box.hidden&&!box.contains(e.target)&&!btn.contains(e.target))close(false)};
 document.addEventListener('keydown',key);document.addEventListener('pointerdown',out);
 helpOff=()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',out);helpOff=null}}

/* ---------- حركة الخريطة وأصواتها ---------- */
// The planet emerges once, the place marks pop in one by one, then Shams leaves his spot, circles the planet and lands back.
// After that only a slow breathing glow stays, and it stops when the map is off screen. «تقليل الحركة» shows the map still.
const intro={done:false};let io=null,anims=[],timers=[];
const reduced=()=>{const p=preferences||{};return !!p.reduce||['reduced','off'].includes(p.motion)||matchMedia('(prefers-reduced-motion: reduce)').matches};
function startMotion(){const stage=$('[data-s5-mapstage]');if(!stage)return;
 if(reduced()||!companion()){stage.classList.add('s5-still');intro.done=true;return}
 if(!intro.done)stage.classList.add('s5-waiting');
 io=new IntersectionObserver(es=>{const e=es[es.length-1],on=e.isIntersecting&&e.intersectionRatio>=.3;stage.classList.toggle('s5-off',!on);if(on&&!intro.done)playIntro(stage)},{threshold:[0,.3,.6]});io.observe(stage)}
function stopMotion(){io?.disconnect();io=null;anims.forEach(a=>{try{a.cancel()}catch{}});anims=[];timers.forEach(clearTimeout);timers=[]}
const later=(f,ms)=>timers.push(setTimeout(f,ms));
function playIntro(stage){intro.done=true;stage.classList.remove('s5-waiting');stage.classList.add('s5-emerge');sfx('emerge');
 stage.querySelectorAll('.s5-mark').forEach((m,i)=>later(()=>sfx('pop',i),620+i*170));
 later(()=>flyShams(stage),1700)}
// Shams' orbit: an ellipse round the planet; in the far half he is behind the planet and hidden.
function flyShams(stage){
 const f=stage.querySelector('[data-s5-flyer]'),v=stage.querySelector('[data-s5-veil]'),c=companion();if(!f||!c||reduced())return;
 const [hx,hy,hw]=MARKS[c].shams,cx=56,cy=44,rx=36,ry=40,a0=Math.atan2((hy-cy)/ry,(hx-cx)/rx),N=48,frames=[];
 for(let k=0;k<=N;k++){const t=k/N,a=a0+t*2*Math.PI,x=k===0||k===N?hx:cx+rx*Math.cos(a),y=k===0||k===N?hy:cy+ry*Math.sin(a);
  const deg=((a*180/Math.PI)%360+360)%360,hidden=deg>100&&deg<205,edge=(deg>88&&deg<=100)||(deg>=205&&deg<218);
  const dx=-Math.sin(a),face=dx<0?-1:1,size=hw*1.2*(hidden?.55:(.78+.22*Math.max(0,-Math.sin(a))));
  frames.push({left:x+'%',top:y+'%',width:size+'%',opacity:k===0||k===N?1:hidden?0:edge?.35:1,transform:'translate(-50%,-50%) scaleX('+face+')',offset:t})}
 v.classList.add('on');f.classList.add('on');sfx('wings');
 const a=f.animate(frames,{duration:5200,easing:'linear',fill:'forwards'});anims.push(a);
 a.onfinish=()=>{sfx('land');f.classList.remove('on');v.classList.remove('on');a.cancel()}}

// Short sounds made in the browser, no files and no credits. They follow «الصوت مفعّل» and stay quiet while a recording plays.
let ac=null,speaking=false,heard=false;
function hearSpeech(){if(heard)return;heard=true;document.addEventListener('core-speaking',e=>{speaking=!!e.detail})}
function sfx(kind,i=0){if(!soundOn()||speaking)return;
 try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{return}
 const c=ac,t0=c.currentTime+.02,out=c.createGain();out.gain.value=.5;out.connect(c.destination);
 const tone=(type,f,at,dur,vol,to)=>{const o=c.createOscillator(),g=c.createGain(),t=t0+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur*.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05)};
 const air=(at,dur,vol,from,to,flutter)=>{const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let j=0;j<n;j++){const env=Math.sin(Math.PI*j/n),fl=flutter?.55+.45*Math.sin(2*Math.PI*flutter*j/c.sampleRate):1;d[j]=(Math.random()*2-1)*env*fl}
  const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain(),t=t0+at;s.buffer=b;bp.type='bandpass';bp.Q.value=1;bp.frequency.setValueAtTime(from,t);bp.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.value=vol;s.connect(bp).connect(g).connect(out);s.start(t)};
 try{
  if(kind==='emerge'){air(0,1,.32,300,2200);tone('sine',196,0,.9,.16,588);[784,988,1175].forEach((f,j)=>tone('triangle',f,.5+j*.1,.5,.05))}
  else if(kind==='pop'){const f=520*Math.pow(1.122,i);tone('sine',f,0,.16,.14,f*1.9);tone('triangle',f*2,.03,.1,.03)}
  else if(kind==='wings')air(0,.7,.22,900,1800,16);
  else if(kind==='land'){tone('sine',1568,0,.22,.06);tone('sine',2093,.09,.32,.05)}
  else if(kind==='tap')tone('sine',660,0,.08,.05);
 }catch{}}

function openPlace(){stopMotion();unwatch();helpOff?.();sfx('tap');const o=state.places.oldTown;if(!o.complete){const k=o.stages.findIndex(s=>!s.done);o.current=k<0?0:k}view='place';drawPlace(true)}

let live=null;// the interaction of the stage on screen
function drawPlace(focus=false){
 stopVoice();const o=state.places.oldTown,i=o.current,s=o.stages[i],st=STAGES[i],k='s'+(i+1);
 mounted.innerHTML='<article class="s5-adventure s5-place-view" aria-labelledby="s5-stage-title">'+
 '<header class="s5-head"><span class="s5-kicker">المهمة الأولى: طريق البلدة القديمة</span><h2 id="s5-stage-title" tabindex="-1">'+ar(i+1)+' من ٣ · '+st.title+'</h2>'+
 '<button type="button" class="button secondary s5-mapbtn" data-s5-map>خريطة المغامرة</button></header>'+
 '<nav class="s5-tabs" aria-label="مراحل طريق البلدة القديمة">'+STAGES.map((x,j)=>{const ok=o.stages[j].done,open=j===0||o.stages[j-1].done;return '<button type="button" data-s5-stage="'+j+'"'+(j===i?' aria-current="step"':'')+(open?'':' disabled')+'>'+(ok?'✓ ':'')+x.tab+'</button>'}).join('')+'</nav>'+
 saveLine()+'<div class="s5-work"><p class="s5-task" id="s5-task">'+T[k+'-task']+'</p>'+
 '<div class="s5-scene" data-s5-scene></div>'+
 '<p class="s5-how">'+T[k+'-how']+'</p><div class="s5-alt" data-s5-alt></div>'+
 '<p class="s5-feedback" data-s5-feedback role="status" aria-live="polite"></p>'+
 '<div class="s5-hint" data-s5-hint'+(s.hint?'':' hidden')+'>'+speaker('bird')+'<p><strong>تلميح من شمس:</strong> '+T[k+'-hint']+'</p></div>'+
 '<div class="s5-actions"><button type="button" class="button" data-s5-check>تحقّق</button><button type="button" class="button secondary" data-s5-retry>أجرّب من جديد</button><button type="button" class="button secondary" data-s5-hint-btn>'+(s.hint?'أعد التلميح':'تلميح من شمس')+'</button></div></div></article>';
 $('[data-s5-map]').onclick=()=>drawMap();
 mounted.querySelectorAll('[data-s5-stage]').forEach(b=>b.onclick=()=>{o.current=Number(b.dataset.s5Stage);persist();drawPlace(true)});
 $('[data-s5-check]').onclick=check;$('[data-s5-retry]').onclick=retry;$('[data-s5-hint-btn]').onclick=hint;
 live=[stageSegment,stageRay,stageLine][i]($('[data-s5-scene]'),$('[data-s5-alt]'),s);
 if(s.done)solvedView();
 if(note){feedback(note,'info');note=''}
 if(focus){mounted.querySelector('h2')?.focus({preventScroll:true})}
 if(!s.done)voice(k+'-task',true);
}
function feedback(text,kind){const f=$('[data-s5-feedback]');f.textContent=text||'';f.className='s5-feedback '+(text?kind:'')}
function current(){const o=state.places.oldTown;return {o,i:o.current,s:o.stages[o.current],k:'s'+(o.current+1)}}
function hint(){const {s,k}=current();s.hint=true;persist();const h=$('[data-s5-hint]');h.hidden=false;$('[data-s5-hint-btn]').textContent='أعد التلميح';voice(k+'-hint')}
function retry(){const {s}=current();s.draft=null;if(!s.done){persist()}drawPlace();feedback('','')}
function solvedView(){const {s,k}=current();live?.solved?.();feedback(T[k+'-done'],'ok');$('[data-s5-check]').hidden=true;$('[data-s5-retry]').hidden=true;
 const o=state.places.oldTown,i=o.current,next=i<2?'<button type="button" class="button" data-s5-next>المرحلة التالية</button>':'<button type="button" class="button" data-s5-map2>العودة إلى الخريطة</button>';
 $('.s5-actions').insertAdjacentHTML('afterbegin',next);const moved=$('[data-s5-next],[data-s5-map2]');const a=document.activeElement;if(!a||a===document.body||a.matches('[data-s5-check],[data-s5-retry]'))moved?.focus({preventScroll:true});$('[data-s5-next]')&&($('[data-s5-next]').onclick=()=>{o.current=i+1;persist();drawPlace(true)});$('[data-s5-map2]')&&($('[data-s5-map2]').onclick=()=>drawMap())}
function check(){
 const {o,i,s,k}=current();if(s.done)return;const result=live.result();
 if(result!=='empty'&&result!=='same')s.attempts++;
 if(result==='done'){s.done=true;// success is recorded once; a review does not award again
  const placeDone=o.stages.every(x=>x.done);if(placeDone&&!o.complete){o.complete=true}
  if(o.complete&&!state.pieces.includes('oldTown')){state.pieces.push('oldTown');o.piece=true}
  persist();solvedView();
  if(placeDone&&i===2){celebrate();voice('place-done')}else voice(k+'-done');return}
 persist();feedback(T[k+'-'+result],'warn');voice(k+'-'+result);live.point?.(result)}
function celebrate(){const w=$('.s5-work');w.insertAdjacentHTML('beforeend','<div class="s5-place-done" role="status"><p>'+T['place-done']+'</p><p class="s5-count">'+ar(litCount())+' من ٤ أماكن مضيئة</p></div>');$('[data-s5-scene]').classList.add('lit')}

/* ---------- رسم المشهد ---------- */
const NS='http://www.w3.org/2000/svg';
function svgScene(host,label){host.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(label)+'" focusable="false"><image href="assets/game/old-city-alley.webp" x="0" y="0" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice"/><rect class="s5-veil" width="'+W+'" height="'+H+'"/><g data-layer></g></svg>';
 const svg=host.querySelector('svg'),g=svg.querySelector('[data-layer]');
 const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=svg.getScreenCTM();if(!m)return {x:0,y:0};const q=p.matrixTransform(m.inverse());return {x:Math.max(0,Math.min(W,q.x)),y:Math.max(0,Math.min(H,q.y))}};
 const zoom=()=>{const w=svg.getBoundingClientRect().width||W;return Math.max(1,Math.min(2.4,640/w))};host.style.setProperty('--s5-zoom',String(zoom()));
 return {svg,g,pt,zoom}}
const el=(tag,attrs,text)=>{const e=document.createElementNS(NS,tag);for(const [a,v] of Object.entries(attrs))e.setAttribute(a,v);if(text!=null)e.textContent=text;return e};
let Z=1;// drawing scale of the scene on screen (1 on wide screens, larger on phones)
function point(g,p,label,cls=''){g.append(el('circle',{cx:p.x,cy:p.y,r:17*Z,class:'s5-pt '+cls,'stroke-width':6*Z}));const off=(p.y>H-90?-46:46)*Z,b=20*Z;g.append(el('rect',{x:p.x-b,y:p.y-off-b,width:2*b,height:2*b,rx:12*Z,class:'s5-badge'}));g.append(el('text',{x:p.x,y:p.y-off+2,class:'s5-label','font-size':26*Z},label))}
function arrowHead(g,tip,u,cls){const a=Math.atan2(u.y,u.x),s=24*Math.min(Z,1.8),p=[[0,0],[-s,-s*.55],[-s,s*.55]].map(([x,y])=>[tip.x+x*Math.cos(a)-y*Math.sin(a),tip.y+x*Math.sin(a)+y*Math.cos(a)]);g.append(el('polygon',{points:p.map(q=>q.join(',')).join(' '),class:cls}))}
const NAME={A:'أ',B:'ب'};

// المرحلة ١: أصِل الطريق — سحب من نقطة إلى الأخرى، أو نقر النقطتين بالتتابع.
function stageSegment(host,alt,s){
 const g0=G.s1,{svg,g,pt,zoom}=svgScene(host,'ممر في البلدة القديمة فيه نقطتان: أ و ب');Z=zoom();let d=s.draft?{...s.draft}:null,drag=false,cursor=null;
 const near=p=>['A','B'].find(k=>dist(p,g0[k])<=g0.snap*Z)||null;
 function save(){s.draft=d;persist()}
 function draw(){g.replaceChildren();const from=d?.from&&g0[d.from],to=d?.to&&d.to!==d.from?g0[d.to]:null,end=to||(drag&&cursor)||d?.end;
  if(from&&end)g.append(el('line',{x1:from.x,y1:from.y,x2:end.x,y2:end.y,class:to?'s5-seg':'s5-draft'}));
  ['A','B'].forEach(k=>point(g,g0[k],NAME[k],d?.from===k&&!to?'picked':''));
  alt.querySelectorAll('[data-s5-pt]').forEach(b=>b.setAttribute('aria-pressed',String(d?.from===b.dataset.s5Pt&&!to)))}
 function pick(k){if(s.done)return;feedback('','');if(!d||d.to){d={from:k,to:null,end:null}}else if(d.from===k){d={from:k,to:k,end:null}}else d={from:d.from,to:k,end:null};save();draw();if(d.to===d.from){d={from:k,to:null,end:null};feedback(T['s1-same'],'warn');save();draw()}}
 svg.addEventListener('pointerdown',e=>{if(s.done)return;const k=near(pt(e));if(!k)return;e.preventDefault();drag=true;d={from:k,to:null,end:null};cursor=pt(e);try{svg.setPointerCapture(e.pointerId)}catch{}feedback('','');draw()});
 svg.addEventListener('pointermove',e=>{if(!drag)return;cursor=pt(e);draw()});
 const up=e=>{if(!drag)return;drag=false;const p=pt(e),k=near(p);if(k&&k===d.from&&dist(p,g0[k])<6){draw();return}// a tap on the start point keeps it picked
  if(k&&k!==d.from)d.to=k;else if(k===d.from)d={from:k,to:null,end:null};else d.end={x:Math.round(p.x),y:Math.round(p.y)};save();draw()};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',()=>{drag=false;draw()});
 alt.innerHTML='<span>أو انقر:</span>'+['A','B'].map(k=>'<button type="button" class="s5-ptbtn" data-s5-pt="'+k+'" aria-pressed="false">النقطة '+NAME[k]+'</button>').join('');
 alt.querySelectorAll('[data-s5-pt]').forEach(b=>b.onclick=()=>pick(b.dataset.s5Pt));
 draw();
 return {result:()=>checkSegment(d),solved(){alt.querySelectorAll('button').forEach(b=>b.disabled=true);host.classList.add('solved')},
  point(r){if(r==='short'&&d?.from){const other=d.from==='A'?'B':'A';g.append(el('circle',{cx:g0[other].x,cy:g0[other].y,r:30,class:'s5-cue'}))}}}}

// المرحلة ٢: أضِئ المصباح — يدير الطفل اتجاه الضوء حول النقطة أ الثابتة.
function stageRay(host,alt,s){
 const g0=G.s2,{svg,g,pt,zoom}=svgScene(host,'النقطة أ يخرج منها ضوء، وفانوس على الجدار');let angle=isNum(s.draft?.angle,-7,7)?s.draft.angle:Math.PI+g0.start,drag=false;Z=zoom();
 function save(){s.draft={angle:Math.round(angle*1000)/1000};persist()}
 function draw(lit=false){g.replaceChildren();const v=dir(angle),end=exit(g0.A,v);
  g.append(el('circle',{cx:g0.L.x,cy:g0.L.y,r:g0.r,class:'s5-lantern'+(lit?' lit':'')}));g.append(el('text',{x:g0.L.x,y:g0.L.y+12,class:'s5-lantern-mark'},'🏮'));
  g.append(el('line',{x1:g0.A.x,y1:g0.A.y,x2:end.x,y2:end.y,class:'s5-ray'}));arrowHead(g,end,v,'s5-head-ray');point(g,g0.A,'أ','fixed');
  alt.querySelector('output')&&(alt.querySelector('output').textContent='')}
 const turn=a=>{if(s.done)return;angle=a;feedback('','');draw()};
 svg.addEventListener('pointerdown',e=>{if(s.done)return;e.preventDefault();drag=true;try{svg.setPointerCapture(e.pointerId)}catch{}const p=pt(e);if(dist(p,g0.A)>20)turn(Math.atan2(p.y-g0.A.y,p.x-g0.A.x))});
 svg.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e);if(dist(p,g0.A)>20)turn(Math.atan2(p.y-g0.A.y,p.x-g0.A.x))});
 const up=()=>{if(drag){drag=false;save()}};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 alt.innerHTML='<span>أو أدِر:</span><button type="button" class="s5-ptbtn" data-s5-turn="1">↻ مع عقارب الساعة</button><button type="button" class="s5-ptbtn" data-s5-turn="-1">↺ عكس عقارب الساعة</button>';
 alt.querySelectorAll('[data-s5-turn]').forEach(b=>b.onclick=()=>{turn(angle+Number(b.dataset.s5Turn)*0.08);save()});
 draw();
 return {result:()=>checkRay(angle),solved(){alt.querySelectorAll('button').forEach(b=>b.disabled=true);draw(true);host.classList.add('solved')},
  point(r){g.append(el('circle',{cx:g0.L.x,cy:g0.L.y,r:g0.r+12,class:'s5-cue'}))}}}

// المرحلة ٣: أكمل الامتداد — الشعاع من أ عبر ب معطى؛ يمدّ الطفل الخط من أ في الاتجاه المعاكس حتى حافة المشهد.
function stageLine(host,alt,s){
 const g0=G.s3,{svg,g,pt,zoom}=svgScene(host,'خط يبدأ من النقطة أ ويمرّ بالنقطة ب ويمتدّ نحو حافة المشهد');const {u,far,near}=lineEnds(),full=dist(g0.A,near);Z=zoom();
 let ext=isNum(s.draft?.ext,0,W*2)?Math.min(s.draft.ext,full):0,drag=false;
 const back={x:-u.x,y:-u.y},at=e=>({x:g0.A.x+back.x*e,y:g0.A.y+back.y*e});
 function save(){s.draft={ext:Math.round(ext)};persist()}
 function draw(){g.replaceChildren();const done=ext>=full-g0.snap,e=done?near:at(ext);
  g.append(el('line',{x1:g0.A.x,y1:g0.A.y,x2:far.x,y2:far.y,class:'s5-seg'}));arrowHead(g,far,u,'s5-head-ray');
  if(ext>0)g.append(el('line',{x1:g0.A.x,y1:g0.A.y,x2:e.x,y2:e.y,class:done?'s5-seg':'s5-draft'}));if(done)arrowHead(g,near,back,'s5-head-ray');
  if(!s.done&&!done){const h=at(ext);g.append(el('circle',{cx:h.x,cy:h.y,r:22*Z,class:'s5-handle'}))}
  point(g,g0.A,'أ');point(g,g0.B,'ب')}
 const setExt=x=>{if(s.done)return;ext=Math.max(0,Math.min(full,x));if(ext>=full-g0.snap)ext=full;feedback('','');draw()};
 const proj=p=>dot(sub(p,g0.A),back);
 svg.addEventListener('pointerdown',e=>{if(s.done)return;const p=pt(e),h=at(ext);if(dist(p,h)>60*Z&&proj(p)<=ext)return;e.preventDefault();drag=true;try{svg.setPointerCapture(e.pointerId)}catch{}setExt(proj(p))});
 svg.addEventListener('pointermove',e=>{if(drag)setExt(proj(pt(e)))});
 const up=()=>{if(drag){drag=false;save()}};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 alt.innerHTML='<span>أو استعمل:</span><button type="button" class="s5-ptbtn" data-s5-ext="1">مدّ الخط ←</button><button type="button" class="s5-ptbtn" data-s5-ext="-1">قصّر الخط →</button>';
 alt.querySelectorAll('[data-s5-ext]').forEach(b=>b.onclick=()=>{setExt(ext+Number(b.dataset.s5Ext)*80);save()});
 draw();
 return {result:()=>checkLine(ext),solved(){alt.querySelectorAll('button').forEach(b=>b.disabled=true);ext=full;draw();host.classList.add('solved')},
  point(){const n=near;g.append(el('circle',{cx:n.x,cy:n.y,r:30,class:'s5-cue'}))}}}

window.Station5Adventure={mount,refresh,stop(){stopVoice();stopMotion();unwatch();helpOff?.()},narrate(){if(!mounted?.isConnected||!listenMode())return false;const k=view==='map'?'map-welcome':current().k+'-task';if(!recorded(k))return false;voice(k,true);return true}};
})();
