/* مغامرة استعادة نور كوكب الهندسة — المحطة الخامسة (المراجعة الشاملة).
   تُحمَّل عند فتح المسار #adventure/4 فقط (station5-adventure-route.js).
   الدفعة الأولى: الخريطة، وطريق البلدة القديمة بمراحله الثلاث. الأماكن الأخرى وبوابة التراث لم تُبنَ بعد.
   - التخطيط على الصور المرجعية: المشهد يسارًا، ولوحة المهمة يمينًا. الخريطة كوكب عليه طريق ذهبي.
   - المشهد والخريطة مرسومان بـ SVG بخلفية هادئة؛ الشخصيات من الصور المعتمدة (المعلمة والرفيق وشمس مرة واحدة).
   - التحقق بالخصائص الهندسية، لا باللون ولا بمطابقة صورة. لكل سحب بديل بالنقر ولوحة المفاتيح.
   - التقدّم في madarState.labs.stationFiveAdventureV1 فقط، ويُتحقَّق منه عند القراءة. لا تُمسّ نجوم المحطات ولا علامة المحطة الخامسة.
   - الصوت عبر مشغّل واحد (MadarCoreAudio)؛ لا تسجيلات بعد، فالنص والتفاعل يعملان دونها. */
(function(){
'use strict';
const KEY='stationFiveAdventureV1',VERSION=1;
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

/* ---------- الأماكن ---------- */
const PLACES=[
 {id:'oldTown',name:'طريق البلدة القديمة',concept:'القطعة والشعاع والمستقيم',effect:'إصلاح الممر وإنارة الفوانيس',ready:true},
 {id:'windows',name:'ساحة النوافذ',concept:'أنواع الزوايا',effect:'إضاءة البيوت',ready:false},
 {id:'tiles',name:'مشغل البلاط',concept:'المربع والمستطيل',effect:'اكتمال الزخرفة',ready:false},
 {id:'port',name:'ميناء الكوكب',concept:'المثلث',effect:'إبحار القارب',ready:false}];
const GATE={id:'gate',name:'بوابة التراث',concept:'دمج المفاهيم',effect:'فتح البوابة'};

/* ---------- النصوص (من مواصفات المحطة الخامسة؛ المعلَّمة «جديد» في التوثيق تحتاج مراجعة) ---------- */
const T={
 'map-teacher':'سنستخدم ما تعلّمناه لنُعيد النور إلى كوكبنا!',
 's1-task':'صِل بين النقطتين لتصلح الطريق.',
 's1-how':'اسحب من أ إلى ب لتكوّن قطعة مستقيمة.',
 's1-hint':'للقطعة المستقيمة طرفان محدّدان.',
 's1-done':'أحسنت! كوّنت قطعة مستقيمة لها طرفان محدّدان.',
 's1-empty':'ابدأ من النقطة أ أو ب، ثم صِل إلى النقطة الأخرى.',
 's1-short':'توقّف الخط قبل النقطة الأخرى. للقطعة طرفان: أ و ب.',
 's1-same':'هذه النقطة نفسها. صِل إلى النقطة الأخرى.',
 's2-task':'وجّه الضوء نحو الفانوس.',
 's2-how':'أدِر الضوء حول النقطة أ؛ فهي ثابتة لا تتحرك.',
 's2-hint':'يبدأ الضوء من النقطة أ. أدِره حتى يمرّ بالفانوس ويمتدّ بعده.',
 's2-done':'أحسنت! تغيّر اتجاه الشعاع وبقيت نقطة بدايته ثابتة.',
 's2-back':'الضوء يتّجه بعيدًا عن الفانوس. أدِره نحوه.',
 's2-miss':'مرّ الضوء بجانب الفانوس. أدِره قليلًا حتى يمرّ به.',
 's3-task':'أكمل الامتداد في الاتجاه الآخر.',
 's3-how':'اسحب طرف الخط عند ب حتى حافة المشهد.',
 's3-hint':'المستقيم يمتدّ في الاتجاهين، وليس له نقطتا طرف.',
 's3-done':'أحسنت! المستقيم يمتدّ في الاتجاهين، وليس له نقطتا طرف.',
 's3-empty':'ابدأ من النقطة ب، وامدد الخط في الاتجاه الآخر.',
 's3-short':'توقّف الامتداد قبل حافة المشهد. المستقيم لا ينتهي عند نقطة.',
 'place-done':'أحسنت! أصلحت الطريق وأضأت الفوانيس. أضاء طريق البلدة القديمة.',
 'saved-bad':'تعذّر قراءة تقدّم المغامرة المحفوظ، فبدأنا من جديد.',
 'save-off':'لا يمكن حفظ التقدّم على هذا الجهاز الآن، ويمكنك متابعة اللعب.'};
const STAGES=[{id:'segment',tab:'أصِل الطريق',title:'القطعة المستقيمة',alt:'أو انقر النقطتين بالتتابع:'},{id:'ray',tab:'أضيء المصباح',title:'الشعاع',alt:'أو أدِر الضوء بالزرّين:'},{id:'line',tab:'أكمل الامتداد',title:'المستقيم',alt:'أو امدد الخط بالزرّين:'}];

/* ---------- الهندسة: إحداثيات المشهد (viewBox 1000×560) ---------- */
const W=1000,H=560,PAD=18;
const SCENE={x0:PAD,x1:W-PAD,y0:PAD,y1:H-PAD};
const G={
 // the two banks of the water channel
 s1:{A:{x:660,y:420},B:{x:380,y:420},snap:46},
 // A is the lit lantern on the right wall (fixed); L is the dark lantern on the left wall
 s2:{A:{x:690,y:172},L:{x:310,y:212},r:40,start:2.3},
 // the line runs over the bridge; it stops short of the companions on the left
 s3:{B:{x:520,y:398},A:{x:740,y:398},snap:34,box:{x0:300,x1:W-PAD,y0:PAD,y1:H-PAD}}};
const sub=(p,q)=>({x:p.x-q.x,y:p.y-q.y}),dot=(p,q)=>p.x*q.x+p.y*q.y,len=v=>Math.hypot(v.x,v.y);
const dist=(p,q)=>len(sub(p,q));
// Where a ray from o in direction d leaves the drawing box.
function exit(o,d,b=SCENE){let t=Infinity;
 if(d.x>0)t=Math.min(t,(b.x1-o.x)/d.x);if(d.x<0)t=Math.min(t,(b.x0-o.x)/d.x);
 if(d.y>0)t=Math.min(t,(b.y1-o.y)/d.y);if(d.y<0)t=Math.min(t,(b.y0-o.y)/d.y);
 return {x:o.x+d.x*t,y:o.y+d.y*t}}
const dir=a=>({x:Math.cos(a),y:Math.sin(a)});
// المرحلة ١: قطعة مستقيمة طرفاها النقطتان المختلفتان أ و ب (أيّ اتجاه).
function checkSegment(d){if(!d||!d.from)return 'empty';if(d.to===d.from)return 'same';if(d.to&&['A','B'].includes(d.to))return 'done';return 'short'}
// المرحلة ٢: الشعاع يبدأ من أ الثابتة ويمرّ بالفانوس ويمتدّ بعده (الفانوس أمام المصدر، لا خلفه).
function checkRay(angle){const g=G.s2,v=dir(angle),w=sub(g.L,g.A),t=dot(w,v);if(t<=0)return 'back';
 const off=len(sub(w,{x:v.x*t,y:v.y*t}));if(off>g.r)return 'miss';
 return dist(g.A,exit(g.A,v))>t+g.r?'done':'miss'}
// المرحلة ٣: الخط المعطى يبدأ من ب ويمرّ بـ أ حتى الحافة؛ يمدّه الطفل من ب في الاتجاه المعاكس حتى الحافة الأخرى،
// فيصير مستقيمًا برأسي سهم، و أ و ب داخله لا طرفين له.
function lineEnds(){const g=G.s3,v=sub(g.A,g.B),u={x:v.x/len(v),y:v.y/len(v)};return {o:g.B,u,far:exit(g.B,u,g.box),near:exit(g.B,{x:-u.x,y:-u.y},g.box)}}
function checkLine(ext){const g=G.s3,{near}=lineEnds(),full=dist(g.B,near);if(!(ext>4))return 'empty';return ext>=full-g.snap?'done':'short'}
window.S5Geometry={W,H,G,SCENE,exit,checkSegment,checkRay,checkLine,lineEnds};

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
const AUDIO={'map-teacher':'s5-map-teacher',
 's1-task':'s5-old-s1-task-teacher','s1-how':'s5-old-s1-how-teacher','s1-hint':'s5-old-s1-hint-bird','s1-done':'s5-old-s1-done-teacher','s1-empty':'s5-old-s1-empty-teacher','s1-short':'s5-old-s1-short-teacher','s1-same':'s5-old-s1-same-teacher',
 's2-task':'s5-old-s2-task-teacher','s2-how':'s5-old-s2-how-teacher','s2-hint':'s5-old-s2-hint-bird','s2-done':'s5-old-s2-done-teacher','s2-back':'s5-old-s2-back-teacher','s2-miss':'s5-old-s2-miss-teacher',
 's3-task':'s5-old-s3-task-teacher','s3-how':'s5-old-s3-how-teacher','s3-hint':'s5-old-s3-hint-bird','s3-done':'s5-old-s3-done-teacher','s3-empty':'s5-old-s3-empty-teacher','s3-short':'s5-old-s3-short-teacher','place-done':'s5-old-place-done-teacher'};
window.S5Audio=AUDIO;window.S5Texts={T,STAGES,PLACES,GATE};
const core=()=>window.MadarCoreAudio;
const recorded=k=>!!(AUDIO[k]&&core()?.has?.(AUDIO[k]));
const soundOn=()=>preferences.sound!==false;
const listenMode=()=>preferences.reading==='listen'&&soundOn();
function stopVoice(){try{core()?.stop?.()}catch{}}
// The learner's own action (a check, a hint) speaks when sound is on; a task speaks by itself only in «أستمع وأتابع النص».
function voice(k,auto=false,then=''){stopVoice();if(!soundOn())return;if(auto&&!listenMode())return;
 if(!recorded(k)){if(then&&recorded(then))core().play(AUDIO[then]);return}
 core().play(AUDIO[k],then&&recorded(then)?AUDIO[then]:undefined)}
const prevStop=window.stopAudio;if(typeof prevStop==='function')window.stopAudio=function(){const r=prevStop.apply(this,arguments);if(mounted?.isConnected)stopVoice();return r};

/* ---------- الشخصيات (الصور المعتمدة) ---------- */
const companion=()=>preferences.companion==='girl'?'girl':'boy';
// explorers.webp: the teacher with the girl on the left half, with the boy on the right half.
const people=()=>'<div class="s5-people '+companion()+'" role="img" aria-label="المعلمة رنا و'+(companion()==='girl'?'المستكشفة':'المستكشف')+'"></div>';
const shams=(cls='')=>'<div class="s5-shams '+cls+'" role="img" aria-label="شمس"><span></span></div>';
const teacherFace=()=>typeof storySpeakerPortrait==='function'?storySpeakerPortrait('teacher'):'';

/* ---------- الواجهة ---------- */
let mounted=null,state=null,view='map',note='';
const $=s=>mounted.querySelector(s);
const saveLine=()=>'<p class="s5-note" data-s5-save role="status"'+(saveFailed?'>'+T['save-off']:' hidden>')+'</p>';
function persist(){write(state);const n=mounted?.querySelector('[data-s5-save]');if(n){n.hidden=!saveFailed;n.textContent=saveFailed?T['save-off']:''}}
const litCount=()=>state.pieces.length;
function placeState(i){if(i===0)return state.places.oldTown.complete?'lit':'open';return 'soon'}

function mount(root){
 mounted=root;const r=read(madarState.labs?.[KEY]);state=r.state;note=r.bad?T['saved-bad']:'';
 if(r.bad)persist();
 drawMap();
}
function refresh(){if(mounted?.isConnected)(view==='map'?drawMap:drawPlace)()}

/* ---------- الخريطة: كوكب عليه طريق ذهبي يمرّ بالأماكن الخمسة ---------- */
const SPOTS=[{x:470,y:452},{x:612,y:300},{x:318,y:318},{x:322,y:150},{x:480,y:104}];
const ICONS=[
 // ١ ممر بقوس وفانوس
 '<path d="M-24 24V-4a24 24 0 0 1 48 0v28z" fill="#f1dfbd" stroke="#a9834d" stroke-width="3"/><path d="M-10 24V4a10 10 0 0 1 20 0v20z" fill="#3e7cc0"/><circle cx="17" cy="-14" r="5" fill="#ffd54a" stroke="#8a5a00" stroke-width="2"/>',
 // ٢ بيت بنافذتين
 '<path d="M-26 -6L0 -26L26 -6z" fill="#c98b5a"/><rect x="-24" y="-6" width="48" height="32" fill="#f1dfbd" stroke="#a9834d" stroke-width="3"/><rect x="-16" y="0" width="12" height="14" fill="#3e7cc0"/><rect x="4" y="0" width="12" height="14" fill="#3e7cc0"/>',
 // ٣ أربع بلاطات
 '<g stroke="#a9834d" stroke-width="2.5"><rect x="-24" y="-24" width="23" height="23" fill="#f7efe0"/><rect x="1" y="-24" width="23" height="23" fill="#e9f1fb"/><rect x="-24" y="1" width="23" height="23" fill="#e9f1fb"/><rect x="1" y="1" width="23" height="23" fill="#f7efe0"/></g><g fill="#b5302a"><path d="M-12.5 -18l5 5.5-5 5.5-5-5.5z"/><path d="M12.5 7l5 5.5-5 5.5-5-5.5z"/></g><g fill="#2f6fb3"><path d="M12.5 -18l5 5.5-5 5.5-5-5.5z"/><path d="M-12.5 7l5 5.5-5 5.5-5-5.5z"/></g>',
 // ٤ قارب بشراع مثلث
 '<path d="M-26 10h52l-10 14h-32z" fill="#9a6338"/><path d="M0 8V-28L22 6z" fill="#fff7e6" stroke="#a9834d" stroke-width="2.5"/><path d="M-3 8V-18L-20 6z" fill="#f4c342" stroke="#a9834d" stroke-width="2.5"/>',
 // ٥ بوابة بقوس ومصراعين
 '<path d="M-28 26V-6a28 28 0 0 1 56 0v32z" fill="#e6d2ad" stroke="#a9834d" stroke-width="3"/><path d="M-16 26V-2a16 16 0 0 1 32 0v28z" fill="#8a5a33"/><path d="M0 -18V26" stroke="#5e3b1f" stroke-width="2.5"/>'];
function medal(i,st,label){const p=SPOTS[i],w=label.length*11+30,act=st==='open'||st==='lit';
 const status=st==='lit'?'مضيء':st==='open'?'متاح الآن':i===4?'مغلقة حتى تضيء الأماكن الأربعة':'يُفتح بالتتابع';
 return '<g class="s5-medal '+st+'" transform="translate('+p.x+' '+p.y+')"'+(act?' role="button" tabindex="0" data-s5-open="'+(i===0?'oldTown':'')+'"':' role="img"')+' aria-label="'+ar(i+1)+'، '+label+': '+status+'">'+
  (st==='lit'?'<circle r="66" class="s5-glow"/>':'')+'<circle r="50" class="s5-medal-ring"/><g class="s5-icon">'+ICONS[i]+'</g>'+
  '<circle cx="-36" cy="-38" r="16" class="s5-num"/><text x="-36" y="-37" class="s5-num-t">'+ar(i+1)+'</text>'+
  (st==='lit'?'<circle cx="36" cy="-38" r="15" class="s5-ok"/><path d="M29 -38l5 5 9-10" class="s5-ok-t"/>':'')+
  (st==='soon'||st==='closed'?'<g transform="translate(36 -38)"><circle r="15" class="s5-lock"/><rect x="-7" y="-3" width="14" height="11" rx="2" fill="#fff"/><path d="M-4 -3v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#fff" stroke-width="2.5"/></g>':'')+
  '<rect x="'+(-w/2)+'" y="58" width="'+w+'" height="32" rx="16" class="s5-tag"/><text y="75" class="s5-tag-t">'+label+'</text></g>'}
function mapSvg(){
 const st=[0,1,2,3].map(placeState).concat(litCount()===4?'open':'closed');
 let road='';for(let i=0;i<4;i++){const a=SPOTS[i],b=SPOTS[i+1],mx=(a.x+b.x)/2+(i%2?-60:60),my=(a.y+b.y)/2;road+='<path d="M'+a.x+' '+a.y+'Q'+mx+' '+my+' '+b.x+' '+b.y+'" class="s5-road'+(st[i]==='lit'?' done':'')+'"/>'}
 return '<svg viewBox="0 0 760 600" class="s5-map-svg" role="group" aria-label="خريطة كوكب الهندسة: خمسة أماكن على طريق واحد">'+
 '<defs><radialGradient id="s5-sea" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#8fd0f2"/><stop offset="1" stop-color="#3f8fd0"/></radialGradient></defs>'+
 '<circle cx="460" cy="305" r="250" fill="url(#s5-sea)"/>'+
 '<g fill="#a8d38f" opacity=".9"><path d="M300 210c40-40 120-30 140 10s-30 70-80 60-100-30-60-70z"/><path d="M520 380c50-30 130-10 140 40s-60 60-100 50-80-60-40-90z"/><path d="M360 470c30-20 90-15 100 15s-40 40-70 35-60-30-30-50z"/></g>'+
 '<path d="M245 430a250 250 0 0 0 430 0" fill="none" stroke="#fff7e6" stroke-width="24"/><path d="M245 430a250 250 0 0 0 430 0" fill="none" stroke="#b5302a" stroke-width="9" stroke-dasharray="7 9"/>'+
 road+PLACES.map((p,i)=>medal(i,st[i],p.name)).join('')+medal(4,st[4],GATE.name)+'</svg>'}

function drawMap(){
 stopVoice();view='map';const n=litCount(),o=state.places.oldTown;
 const cta=o.complete?'راجع: طريق البلدة القديمة':(o.stages.some(s=>s.done||s.attempts)?'تابع: طريق البلدة القديمة':'ابدأ: طريق البلدة القديمة');
 mounted.innerHTML='<article class="s5-adventure s5-map-view" aria-labelledby="s5-title"><div class="s5-layout">'+
 '<div class="s5-panel s5-top"><span class="s5-pill">المحطة الخامسة: المراجعة الشاملة</span><h2 id="s5-title" tabindex="-1">مغامرة استعادة نور كوكب الهندسة</h2>'+
 '<p class="s5-count"><span>'+ar(n)+' من ٤ أماكن مضيئة</span><span class="s5-dots" aria-hidden="true">'+[0,1,2,3].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></p>'+
 (note?'<p class="s5-note" role="status">'+esc(note)+'</p>':'')+saveLine()+
 '<div class="s5-bubble">'+teacherFace()+'<p>'+T['map-teacher']+'</p></div></div>'+
 '<div class="s5-stage s5-map-stage"><div class="s5-box">'+mapSvg()+people()+shams('on-map')+'</div>'+
 '<ol class="s5-legend" aria-hidden="true">'+PLACES.concat(GATE).map((p,i)=>{const st=i<4?placeState(i):litCount()===4?'open':'closed';return '<li class="'+st+'"><b>'+ar(i+1)+'</b> '+p.name+' <span>'+(st==='lit'?'✓ مضيء':st==='open'?'متاح الآن':i===4?'مغلقة':'يُفتح بالتتابع')+'</span></li>'}).join('')+'</ol></div>'+
 '<div class="s5-panel s5-bottom"><button type="button" class="button s5-big" data-s5-open="oldTown">'+cta+'</button><a class="s5-back" href="#world/geometry">العودة إلى الكوكب</a>'+
 '<p class="s5-sub">بوابة التراث ختام منفصل، تُفتح بعد إضاءة الأماكن الأربعة.</p></div></div></article>';
 mounted.querySelectorAll('[data-s5-open="oldTown"]').forEach(b=>{b.addEventListener('click',openPlace);if(b.tagName==='g')b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openPlace()}})});
 voice('map-teacher',true);
}

function openPlace(){const o=state.places.oldTown;if(!o.complete){const k=o.stages.findIndex(s=>!s.done);o.current=k<0?0:k}view='place';drawPlace(true)}

/* ---------- مشهد البلدة القديمة (خلفية هادئة: جداران على الأطراف، والممر وفجوة الماء في الوسط) ---------- */
function sceneArt(){const o=state.places.oldTown,s=o.stages,lit=o.complete;
 const dim=lit?0:s[1].done?.06:s[0].done?.11:.16;
 const lantern=(x,y,on,id)=>'<g class="s5-lantern'+(on?' on':'')+'"'+(id?' data-s5-lantern="'+id+'"':'')+'>'+(on?'<circle cx="'+x+'" cy="'+y+'" r="58" class="s5-halo"/>':'')+
  '<path d="M'+(x-18)+' '+(y-26)+'h36l-6-10h-24z" class="s5-lamp-cap"/><rect x="'+(x-16)+'" y="'+(y-26)+'" width="32" height="44" rx="6" class="s5-lamp-glass"/><path d="M'+(x-20)+' '+(y+18)+'h40l-6 8h-28z" class="s5-lamp-cap"/></g>';
 return '<defs><linearGradient id="s5-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f5"/><stop offset="1" stop-color="#eef7fc"/></linearGradient>'+
 '<linearGradient id="s5-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ea"/><stop offset="1" stop-color="#4fa9cf"/></linearGradient></defs>'+
 '<rect width="'+W+'" height="'+H+'" fill="url(#s5-sky)"/>'+
 '<path d="M0 300C200 250 380 270 520 255S820 240 1000 280V380H0z" fill="#d7e8cf"/>'+
 // distant arch at the end of the alley
 '<path d="M455 345V285a45 45 0 0 1 90 0v60z" fill="#ead8b3"/><path d="M475 345V292a25 25 0 0 1 50 0v53z" fill="#c9b48c"/>'+
 // ground and the road
 '<rect y="345" width="'+W+'" height="215" fill="#ecdcbc"/><path d="M330 345H670L1000 560H0z" fill="#e5d1aa"/>'+
 '<g stroke="#d6c096" stroke-width="2" opacity=".7"><path d="M120 470H880M60 520H940M230 400H770"/></g>'+
 // the water channel crosses the road between the two banks
 '<path d="M462 345H538L612 560H388z" fill="url(#s5-water)"/><path d="M462 345L388 560M538 345L612 560" stroke="#bfa274" stroke-width="7"/>'+
 '<path d="M470 420q30 -8 60 0M450 490q50 -10 100 0" stroke="#e9f7fc" stroke-width="4" fill="none" opacity=".8"/>'+
 // the bridge appears once the road is joined
 (s[0].done?'<g class="s5-bridge"><path d="M392 392H608V452H578A78 40 0 0 0 422 452H392z" fill="#dcc7a0" stroke="#a9834d" stroke-width="3"/><path d="M392 392h216" stroke="#c4a877" stroke-width="7"/><g stroke="#c4a877" stroke-width="2" opacity=".8"><path d="M430 412v14M470 410v12M530 410v12M570 412v14"/></g></g>':'')+
 // left wall with one window
 '<path d="M0 40H300L330 60V360H0z" fill="#ead8b3"/><path d="M300 40L330 60V360L300 345z" fill="#dcc59b"/>'+
 '<g stroke="#d5be92" stroke-width="2" opacity=".8"><path d="M0 120H300M0 200H300M0 280H300"/></g>'+
 '<rect x="120" y="92" width="70" height="86" rx="6" fill="#4c86c6"/><rect x="132" y="104" width="46" height="62" rx="4" fill="#dcecf8"/>'+
 '<path d="M330 172h-14v-8h14" fill="none" stroke="#5b4630" stroke-width="5"/><path d="M316 164v20" stroke="#5b4630" stroke-width="4"/>'+
 // right wall with one arched door
 '<path d="M700 70L670 90V360H1000V70z" fill="#ead8b3"/><path d="M700 70L670 90V360L700 345z" fill="#dcc59b"/>'+
 '<g stroke="#d5be92" stroke-width="2" opacity=".8"><path d="M700 150H1000M700 230H1000M700 300H1000"/></g>'+
 '<path d="M800 345V260a50 50 0 0 1 100 0v85z" fill="#3e78ba"/><path d="M850 210V345" stroke="#2c5a8f" stroke-width="3"/>'+
 '<path d="M670 132h20v-8h-20" fill="none" stroke="#5b4630" stroke-width="5"/>'+
 '<g><ellipse cx="955" cy="372" rx="26" ry="8" fill="#000" opacity=".08"/><path d="M935 336h40l-6 36h-28z" fill="#c9773f"/><circle cx="947" cy="326" r="12" fill="#7fb06a"/><circle cx="963" cy="322" r="13" fill="#8cbd75"/></g>'+
 lantern(G.s2.L.x,G.s2.L.y,s[1].done,'L')+lantern(G.s2.A.x,G.s2.A.y,true,'A')+
 '<rect class="s5-dusk" width="'+W+'" height="'+H+'" opacity="'+dim+'"/>'}

let live=null;// the interaction of the stage on screen
function drawPlace(focus=false){
 stopVoice();const o=state.places.oldTown,i=o.current,s=o.stages[i],st=STAGES[i],k='s'+(i+1);
 mounted.innerHTML='<article class="s5-adventure s5-place-view" aria-labelledby="s5-stage-title"><div class="s5-layout">'+
 '<div class="s5-panel s5-top"><div class="s5-row"><span class="s5-pill">المهمة الأولى: طريق البلدة القديمة</span><button type="button" class="button secondary s5-mapbtn" data-s5-map>خريطة المغامرة</button></div>'+
 '<h2 id="s5-stage-title" class="s5-step" tabindex="-1">'+ar(i+1)+' من ٣: '+st.title+'</h2>'+saveLine()+
 '<div class="s5-bubble">'+teacherFace()+'<p>'+T[k+'-how']+'</p></div></div>'+
 '<div class="s5-stage"><div class="s5-frame"><p class="s5-label" aria-hidden="true">'+T[k+'-task']+'</p><div class="s5-box"><div class="s5-scene" data-s5-scene></div>'+people()+shams(i===1?'aside':'')+'</div></div>'+
 '<div class="s5-under"><span>'+st.alt+'</span><span class="s5-alt" data-s5-alt></span></div></div>'+
 '<div class="s5-panel s5-bottom"><p class="s5-task-sr" id="s5-task">'+T[k+'-task']+'</p>'+
 '<p class="s5-feedback" data-s5-feedback role="status" aria-live="polite"></p>'+
 '<section class="s5-hint" aria-label="تلميح من شمس"><button type="button" class="s5-hint-title" data-s5-hint-btn aria-expanded="'+s.hint+'">تلميح من شمس</button><p data-s5-hint'+(s.hint?'':' hidden')+'>'+T[k+'-hint']+'</p></section>'+
 '<div class="s5-actions"><button type="button" class="button s5-big" data-s5-check>تحقّق</button><button type="button" class="button secondary" data-s5-retry>أجرّب من جديد</button></div>'+
 '<nav class="s5-tabs" aria-label="مراحل طريق البلدة القديمة">'+STAGES.map((x,j)=>{const ok=o.stages[j].done,open=j===0||o.stages[j-1].done;return '<button type="button" data-s5-stage="'+j+'"'+(j===i?' aria-current="step"':'')+(open?'':' disabled')+'><span>'+x.tab+'</span>'+(ok?'<i class="s5-tick" aria-label="مكتملة">✓</i>':'')+'</button>'}).join('')+'</nav></div>'+
 '</div></article>';
 $('[data-s5-map]').onclick=()=>drawMap();
 mounted.querySelectorAll('[data-s5-stage]').forEach(b=>b.onclick=()=>{o.current=Number(b.dataset.s5Stage);persist();drawPlace(true)});
 $('[data-s5-check]').onclick=check;$('[data-s5-retry]').onclick=retry;$('[data-s5-hint-btn]').onclick=hint;
 live=[stageSegment,stageRay,stageLine][i]($('[data-s5-scene]'),$('[data-s5-alt]'),s);
 if(s.done)solvedView(false);
 if(note){feedback(note,'info');note=''}
 if(focus)mounted.querySelector('h2')?.focus({preventScroll:true});
 if(!s.done)voice(k+'-task',true,k+'-how');
}
function feedback(text,kind){const f=$('[data-s5-feedback]');f.textContent=text||'';f.className='s5-feedback '+(text?kind:'')}
function current(){const o=state.places.oldTown;return {o,i:o.current,s:o.stages[o.current],k:'s'+(o.current+1)}}
function hint(){const {s,k}=current();s.hint=true;persist();$('[data-s5-hint]').hidden=false;$('[data-s5-hint-btn]').setAttribute('aria-expanded','true');voice(k+'-hint')}
function retry(){const {s}=current();s.draft=null;persist();drawPlace();feedback('','')}
function solvedView(fresh=true){const {k}=current();live?.solved?.();feedback(T[k+'-done'],'ok');$('[data-s5-check]').hidden=true;$('[data-s5-retry]').hidden=true;
 const o=state.places.oldTown,i=o.current,next=i<2?'<button type="button" class="button s5-big" data-s5-next>المرحلة التالية</button>':'<button type="button" class="button s5-big" data-s5-map2>العودة إلى الخريطة</button>';
 $('.s5-actions').insertAdjacentHTML('afterbegin',next);
 const moved=$('[data-s5-next],[data-s5-map2]');$('[data-s5-next]')&&($('[data-s5-next]').onclick=()=>{o.current=i+1;persist();drawPlace(true)});$('[data-s5-map2]')&&($('[data-s5-map2]').onclick=()=>drawMap());
 const a=document.activeElement;if(fresh&&(!a||a===document.body||a.matches('[data-s5-check],[data-s5-retry]')))moved?.focus({preventScroll:true});
 if(o.complete&&i===2)celebrate()}
function check(){
 const {o,i,s,k}=current();if(s.done)return;const result=live.result();
 if(result!=='empty'&&result!=='same')s.attempts++;
 if(result==='done'){s.done=true;// success is recorded once; a review does not award again
  if(o.stages.every(x=>x.done))o.complete=true;
  if(o.complete&&!state.pieces.includes('oldTown')){state.pieces.push('oldTown');o.piece=true}
  persist();live.refreshArt?.();solvedView();voice(o.complete&&i===2?'place-done':k+'-done');return}
 persist();feedback(T[k+'-'+result],'warn');voice(k+'-'+result);live.point?.(result)}
function celebrate(){if($('.s5-place-done'))return;feedback('','');$('.s5-bottom').insertAdjacentHTML('afterbegin','<div class="s5-place-done" role="status"><p>'+T['place-done']+'</p><p class="s5-count"><span>'+ar(litCount())+' من ٤ أماكن مضيئة</span></p></div>')}

/* ---------- رسم المشهد والتفاعل ---------- */
const NS='http://www.w3.org/2000/svg';
function svgScene(host,label){
 host.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(label)+'" focusable="false"><g data-art>'+sceneArt()+'</g><g data-layer></g></svg>';
 const svg=host.querySelector('svg'),g=svg.querySelector('[data-layer]');
 const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=svg.getScreenCTM();if(!m)return {x:0,y:0};const q=p.matrixTransform(m.inverse());return {x:Math.max(0,Math.min(W,q.x)),y:Math.max(0,Math.min(H,q.y))}};
 const zoom=()=>{const w=svg.getBoundingClientRect().width||W;return Math.max(1,Math.min(2.4,640/w))};host.style.setProperty('--s5-zoom',String(zoom()));
 const refreshArt=()=>{svg.querySelector('[data-art]').innerHTML=sceneArt()};
 return {svg,g,pt,zoom,refreshArt}}
const el=(tag,attrs,text)=>{const e=document.createElementNS(NS,tag);for(const [a,v] of Object.entries(attrs))e.setAttribute(a,v);if(text!=null)e.textContent=text;return e};
let Z=1;// drawing scale of the scene on screen (1 on wide screens, larger on phones)
function point(g,p,label,cls='',up=true){g.append(el('circle',{cx:p.x,cy:p.y,r:15*Z,class:'s5-pt '+cls,'stroke-width':5*Z}));const off=(up?-44:44)*Z,b=19*Z;g.append(el('rect',{x:p.x-b,y:p.y+off-b,width:2*b,height:2*b,rx:11*Z,class:'s5-badge'}));g.append(el('text',{x:p.x,y:p.y+off+2,class:'s5-label-t','font-size':24*Z},label))}
function arrowHead(g,tip,u,cls){const a=Math.atan2(u.y,u.x),s=24*Math.min(Z,1.8),p=[[0,0],[-s,-s*.55],[-s,s*.55]].map(([x,y])=>[tip.x+x*Math.cos(a)-y*Math.sin(a),tip.y+x*Math.sin(a)+y*Math.cos(a)]);g.append(el('polygon',{points:p.map(q=>q.join(',')).join(' '),class:cls}))}
const NAME={A:'أ',B:'ب'};

// المرحلة ١: أصِل الطريق — سحب من نقطة إلى الأخرى، أو نقر النقطتين بالتتابع.
function stageSegment(host,alt,s){
 const g0=G.s1,{svg,g,pt,zoom,refreshArt}=svgScene(host,'ممر في البلدة القديمة تقطعه قناة ماء، وعلى ضفّتيها النقطتان أ و ب');Z=zoom();
 let d=s.draft?{...s.draft}:null,drag=false,cursor=null;
 const near=p=>['A','B'].find(k=>dist(p,g0[k])<=g0.snap*Z)||null;
 const save=()=>{s.draft=d;persist()};
 function draw(){g.replaceChildren();const from=d?.from&&g0[d.from],to=d?.to&&d.to!==d.from?g0[d.to]:null,end=to||(drag&&cursor)||d?.end;
  if(!s.done&&!from)g.append(el('circle',{cx:g0.A.x,cy:g0.A.y,r:28*Z,class:'s5-start'}));
  if(from&&end)g.append(el('line',{x1:from.x,y1:from.y,x2:end.x,y2:end.y,class:to||s.done?'s5-seg':'s5-draft'}));
  else if(!s.done)g.append(el('line',{x1:g0.A.x,y1:g0.A.y,x2:g0.B.x,y2:g0.B.y,class:'s5-guide'}));
  ['A','B'].forEach(k=>point(g,g0[k],NAME[k],d?.from===k&&!to?'picked':''));
  alt.querySelectorAll('[data-s5-pt]').forEach(b=>b.setAttribute('aria-pressed',String(d?.from===b.dataset.s5Pt&&!to)))}
 function pick(k){if(s.done)return;feedback('','');if(!d||d.to)d={from:k,to:null,end:null};else if(d.from===k){feedback(T['s1-same'],'warn');return}else d={from:d.from,to:k,end:null};save();draw()}
 svg.addEventListener('pointerdown',e=>{if(s.done)return;const k=near(pt(e));if(!k)return;e.preventDefault();drag=true;d={from:k,to:null,end:null};cursor=pt(e);try{svg.setPointerCapture(e.pointerId)}catch{}feedback('','');draw()});
 svg.addEventListener('pointermove',e=>{if(!drag)return;cursor=pt(e);draw()});
 svg.addEventListener('pointerup',e=>{if(!drag)return;drag=false;const p=pt(e),k=near(p);
  if(k&&k!==d.from)d.to=k;else if(k===d.from)d={from:k,to:null,end:null};// a tap on the start point keeps it picked
  else d.end={x:Math.round(p.x),y:Math.round(p.y)};save();draw()});
 svg.addEventListener('pointercancel',()=>{drag=false;draw()});
 alt.innerHTML=['A','B'].map(k=>'<button type="button" class="s5-ptbtn" data-s5-pt="'+k+'" aria-pressed="false">النقطة '+NAME[k]+'</button>').join('');
 alt.querySelectorAll('[data-s5-pt]').forEach(b=>b.onclick=()=>pick(b.dataset.s5Pt));
 draw();
 return {result:()=>checkSegment(d),refreshArt,solved(){alt.querySelectorAll('button').forEach(b=>b.disabled=true);if(!d||!d.to)d={from:'A',to:'B',end:null};draw()},
  point(r){if(r==='short'&&d?.from){const other=d.from==='A'?'B':'A';g.append(el('circle',{cx:g0[other].x,cy:g0[other].y,r:30*Z,class:'s5-cue'}))}else if(r==='empty')g.append(el('circle',{cx:g0.A.x,cy:g0.A.y,r:30*Z,class:'s5-cue'}))}}}

// المرحلة ٢: أضِئ المصباح — يدير الطفل اتجاه الضوء حول النقطة أ الثابتة (الفانوس المضيء).
function stageRay(host,alt,s){
 const g0=G.s2,{svg,g,pt,zoom,refreshArt}=svgScene(host,'فانوس مضيء عند النقطة أ يخرج منه ضوء، وفانوس مطفأ على الجدار الآخر');Z=zoom();
 let angle=isNum(s.draft?.angle,-7,7)?s.draft.angle:g0.start,drag=false;
 const save=()=>{s.draft={angle:Math.round(angle*1000)/1000};persist()};
 function draw(){g.replaceChildren();const v=dir(angle),end=exit(g0.A,v);
  g.append(el('line',{x1:g0.A.x,y1:g0.A.y,x2:end.x,y2:end.y,class:'s5-ray'}));arrowHead(g,end,v,'s5-head-ray');point(g,g0.A,'أ','fixed',true)}
 const turn=a=>{if(s.done)return;angle=a;feedback('','');draw()};
 const aim=e=>{const p=pt(e);if(dist(p,g0.A)>20)turn(Math.atan2(p.y-g0.A.y,p.x-g0.A.x))};
 svg.addEventListener('pointerdown',e=>{if(s.done)return;e.preventDefault();drag=true;try{svg.setPointerCapture(e.pointerId)}catch{}aim(e)});
 svg.addEventListener('pointermove',e=>{if(drag)aim(e)});
 const up=()=>{if(drag){drag=false;save()}};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 alt.innerHTML='<button type="button" class="s5-ptbtn" data-s5-turn="1">↻ مع عقارب الساعة</button><button type="button" class="s5-ptbtn" data-s5-turn="-1">↺ عكس عقارب الساعة</button>';
 alt.querySelectorAll('[data-s5-turn]').forEach(b=>b.onclick=()=>{turn(angle+Number(b.dataset.s5Turn)*0.08);save()});
 draw();
 return {result:()=>checkRay(angle),refreshArt,solved(){alt.querySelectorAll('button').forEach(b=>b.disabled=true);if(checkRay(angle)!=='done')angle=Math.atan2(g0.L.y-g0.A.y,g0.L.x-g0.A.x);draw()},
  point(){g.append(el('circle',{cx:g0.L.x,cy:g0.L.y,r:g0.r+14,class:'s5-cue'}))}}}

// المرحلة ٣: أكمل الامتداد — الخط من ب عبر أ إلى الحافة معطى؛ يمدّه الطفل من ب في الاتجاه المعاكس.
function stageLine(host,alt,s){
 const g0=G.s3,{svg,g,pt,zoom,refreshArt}=svgScene(host,'خط فوق الجسر يبدأ من النقطة ب ويمرّ بالنقطة أ ويمتدّ نحو حافة المشهد');const {u,far,near}=lineEnds(),full=dist(g0.B,near);Z=zoom();
 let ext=isNum(s.draft?.ext,0,W*2)?Math.min(s.draft.ext,full):0,drag=false;
 const back={x:-u.x,y:-u.y},at=e=>({x:g0.B.x+back.x*e,y:g0.B.y+back.y*e});
 const save=()=>{s.draft={ext:Math.round(ext)};persist()};
 function draw(){g.replaceChildren();const done=s.done||ext>=full-g0.snap,e=done?near:at(ext);
  g.append(el('line',{x1:g0.B.x,y1:g0.B.y,x2:far.x,y2:far.y,class:'s5-seg'}));arrowHead(g,far,u,'s5-head-ray');
  if(ext>0||done)g.append(el('line',{x1:g0.B.x,y1:g0.B.y,x2:e.x,y2:e.y,class:done?'s5-seg':'s5-draft'}));if(done)arrowHead(g,near,back,'s5-head-ray');
  if(!done){g.append(el('line',{x1:at(ext).x,y1:at(ext).y,x2:near.x,y2:near.y,class:'s5-guide'}));const h=at(ext);g.append(el('circle',{cx:h.x,cy:h.y,r:22*Z,class:'s5-handle'}))}
  point(g,g0.B,'ب');point(g,g0.A,'أ')}
 const setExt=x=>{if(s.done)return;ext=Math.max(0,Math.min(full,x));if(ext>=full-g0.snap)ext=full;feedback('','');draw()};
 const proj=p=>dot(sub(p,g0.B),back);
 svg.addEventListener('pointerdown',e=>{if(s.done)return;const p=pt(e);if(dist(p,at(ext))>60*Z&&proj(p)<=ext)return;e.preventDefault();drag=true;try{svg.setPointerCapture(e.pointerId)}catch{}setExt(proj(p))});
 svg.addEventListener('pointermove',e=>{if(drag)setExt(proj(pt(e)))});
 const up=()=>{if(drag){drag=false;save()}};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 alt.innerHTML='<button type="button" class="s5-ptbtn" data-s5-ext="1">مدّ الخط ←</button><button type="button" class="s5-ptbtn" data-s5-ext="-1">قصّر الخط →</button>';
 alt.querySelectorAll('[data-s5-ext]').forEach(b=>b.onclick=()=>{setExt(ext+Number(b.dataset.s5Ext)*45);save()});
 draw();
 return {result:()=>checkLine(ext),refreshArt,solved(){alt.querySelectorAll('button').forEach(b=>b.disabled=true);ext=full;draw()},
  point(){g.append(el('circle',{cx:near.x,cy:near.y,r:30*Z,class:'s5-cue'}))}}}

window.Station5Adventure={mount,refresh,stop:stopVoice,narrate(){if(!mounted?.isConnected||!listenMode())return false;const k=view==='map'?'map-teacher':current().k+'-task';if(!recorded(k))return false;voice(k,true,view==='map'?'':current().k+'-how');return true}};
})();
