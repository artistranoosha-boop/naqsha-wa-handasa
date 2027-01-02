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
 {id:'windows',name:'ساحة النوافذ',concept:'أنواع الزوايا',effect:'إضاءة البيوت',img:'assets/heritage/objectives-courtyard-v1.webp',pair:true,ready:true},
 {id:'tiles',name:'مشغل البلاط الفلسطيني',concept:'المربع والمستطيل',effect:'اكتمال الزخرفة',img:'assets/heritage/objectives-tile-workshop-v1.webp',pair:true,ready:false},
 {id:'port',name:'ميناء الكوكب',concept:'المثلث',effect:'إبحار القارب',img:'assets/game/ghaza-port.webp',ready:false}];
const GATE={id:'gate',name:'بوابة التراث',concept:'دمج المفاهيم',effect:'فتح البوابة',img:'assets/heritage/objectives-gate-v2.webp',pair:true};

/* ---------- النصوص (من مواصفات المحطة الخامسة؛ المعلَّمة «جديد» في التوثيق كُتبت هنا وتحتاج مراجعة) ---------- */
const T={
 'map-welcome':'خَفَتَ نُورُ كَوْكَبِنَا! هَلْ نُعِيدُهُ مَعًا بِمَا تَعَلَّمْنَاهُ مِنَ الْهَنْدَسَةِ؟',
 's1-task':'صِلْ بَيْنَ النُّقْطَتَيْنِ لِتُصْلِحَ الطَّرِيقَ.',
 's1-hint1':'اُنْظُرْ إِلَى النُّقْطَتَيْنِ عِنْدَ طَرَفَيِ الْمَمَرِّ.',
 's1-hint2':'اِبْدَأْ مِنْ إِحْدَى النُّقْطَتَيْنِ، ثُمَّ صِلْ إِلَى الْأُخْرَى.',
 's1-done':'أَحْسَنْتَ! كَوَّنْتَ قِطْعَةً مُسْتَقِيمَةً لَهَا طَرَفَانِ مُحَدَّدَانِ.',
 's1-retry':'لَمْ تَصِلِ الْقِطْعَةُ بَيْنَ الطَّرَفَيْنِ بَعْدُ. جَرِّبْ مَرَّةً أُخْرَى.',
 's1-name':'نُسَمِّيهَا الْقِطْعَةَ «أ ب» أَوِ «ب أ».',
 's2-task':'وَجِّهِ الضَّوْءَ نَحْوَ الْفَانُوسِ.',
 's2-hint1':'رَاقِبْ نُقْطَةَ الْبِدَايَةِ أَثْنَاءَ تَحْرِيكِ الضَّوْءِ.',
 's2-hint2':'غَيِّرِ اتِّجَاهَ الضَّوْءِ حَتَّى يَمُرَّ بِالْفَانُوسِ.',
 's2-done':'أَحْسَنْتَ! تَغَيَّرَ اتِّجَاهُ الشُّعَاعِ، وَبَقِيَتْ نُقْطَةُ بِدَايَتِهِ ثَابِتَةً.',
 's2-retry':'الضَّوْءُ لَا يَمُرُّ بِالْفَانُوسِ بَعْدُ. غَيِّرِ اتِّجَاهَهُ قَلِيلًا.',
 's2-name':'لِلشُّعَاعِ نُقْطَةُ بِدَايَةٍ وَاحِدَةٌ، وَيَمْتَدُّ فِي اتِّجَاهٍ وَاحِدٍ. الْفَانُوسُ لَيْسَ نِهَايَةَ الشُّعَاعِ.',
 's3-task':'أَكْمِلِ الِامْتِدَادَ فِي الِاتِّجَاهِ الْآخَرِ.',
 's3-hint1':'اُنْظُرْ إِلَى اتِّجَاهَيِ الِامْتِدَادِ.',
 's3-hint2':'هَلْ يَمْتَدُّ الشَّكْلُ فِي جِهَةٍ وَاحِدَةٍ أَمْ فِي جِهَتَيْنِ؟',
 's3-done':'أَحْسَنْتَ! الْمُسْتَقِيمُ يَمْتَدُّ فِي الِاتِّجَاهَيْنِ، وَلَيْسَ لَهُ نُقْطَتَا طَرَفٍ.',
 's3-retry':'مَا زَالَ الِامْتِدَادُ نَاقِصًا فِي إِحْدَى الْجِهَتَيْنِ.',
 's3-name':'النُّقْطَتَانِ أَلِف وَبَاء تَقَعَانِ عَلَى الْمُسْتَقِيمِ، وَلَيْسَتَا طَرَفَيْهِ.',
 'w1-task':'حَرِّكْ ضَلْفَةَ النَّافِذَةِ لِتُكَوِّنَ زَاوِيَةً حَادَّةً.',
 'w1-hint1':'قَارِنِ الْفَتْحَةَ بِرُكْنِ الزَّاوِيَةِ الْقَائِمَةِ.',
 'w1-hint2':'اِجْعَلِ الْفَتْحَةَ أَصْغَرَ مِنَ الزَّاوِيَةِ الْقَائِمَةِ.',
 'w1-done':'أَحْسَنْتَ! هَذِهِ زَاوِيَةٌ حَادَّةٌ؛ فَتْحَتُهَا أَصْغَرُ مِنْ فَتْحَةِ الزَّاوِيَةِ الْقَائِمَةِ.',
 'w1-retry':'قَارِنِ الْفَتْحَتَيْنِ، ثُمَّ عَدِّلْ مَوْضِعَ الضَّلْفَةِ.',
 'reward-intro':'أَحْسَنْتَ! أَعَدْتَ النُّورَ إِلَى طَرِيقِ الْبَلْدَةِ الْقَدِيمَةِ، وَحَصَلْتَ عَلَى الْقِطْعَةِ الْأُولَى مِنْ مِفْتَاحِ بَوَّابَةِ التُّرَاثِ!',
 'reward-progress':'كُلُّ مَكَانٍ تُكْمِلُهُ يُقَرِّبُكَ مِنْ فَتْحِ الْبَوَّابَةِ.',
 'reward-next':'هَلْ أَنْتَ مُسْتَعِدٌّ لِاكْتِشَافِ الزَّوَايَا فِي سَاحَةِ النَّوَافِذِ؟',
 'reward-review':'أَنْجَزْتَ مَهَامَّ طَرِيقِ الْبَلْدَةِ الْقَدِيمَةِ، وَقِطْعَةُ الْمِفْتَاحِ مَحْفُوظَةٌ فِي إِنْجَازَاتِكَ.',
 'saved-bad':'تعذّر قراءة تقدّم المغامرة المحفوظ، فبدأنا من جديد.',
 'save-off':'لا يمكن حفظ التقدّم على هذا الجهاز الآن، ويمكنك متابعة اللعب.'};
// Feminine address for the explorer girl (from Segment-Texts.json).
const TF={'s1-task':'صِلِي بَيْنَ النُّقْطَتَيْنِ لِتُصْلِحِي الطَّرِيقَ.',
 's1-hint1':'اُنْظُرِي إِلَى النُّقْطَتَيْنِ عِنْدَ طَرَفَيِ الْمَمَرِّ.',
 's1-hint2':'اِبْدَئِي مِنْ إِحْدَى النُّقْطَتَيْنِ، ثُمَّ صِلِي إِلَى الْأُخْرَى.',
 's1-done':'أَحْسَنْتِ! كَوَّنْتِ قِطْعَةً مُسْتَقِيمَةً لَهَا طَرَفَانِ مُحَدَّدَانِ.',
 's1-retry':'لَمْ تَصِلِ الْقِطْعَةُ بَيْنَ الطَّرَفَيْنِ بَعْدُ. جَرِّبِي مَرَّةً أُخْرَى.',
 's2-task':'وَجِّهِي الضَّوْءَ نَحْوَ الْفَانُوسِ.',
 's2-hint1':'رَاقِبِي نُقْطَةَ الْبِدَايَةِ أَثْنَاءَ تَحْرِيكِ الضَّوْءِ.',
 's2-hint2':'غَيِّرِي اتِّجَاهَ الضَّوْءِ حَتَّى يَمُرَّ بِالْفَانُوسِ.',
 's2-done':'أَحْسَنْتِ! تَغَيَّرَ اتِّجَاهُ الشُّعَاعِ، وَبَقِيَتْ نُقْطَةُ بِدَايَتِهِ ثَابِتَةً.',
 's2-retry':'الضَّوْءُ لَا يَمُرُّ بِالْفَانُوسِ بَعْدُ. غَيِّرِي اتِّجَاهَهُ قَلِيلًا.',
 's3-task':'أَكْمِلِي الِامْتِدَادَ فِي الِاتِّجَاهِ الْآخَرِ.',
 's3-hint1':'اُنْظُرِي إِلَى اتِّجَاهَيِ الِامْتِدَادِ.',
 's3-done':'أَحْسَنْتِ! الْمُسْتَقِيمُ يَمْتَدُّ فِي الِاتِّجَاهَيْنِ، وَلَيْسَ لَهُ نُقْطَتَا طَرَفٍ.',
 'w1-task':'حَرِّكِي ضَلْفَةَ النَّافِذَةِ لِتُكَوِّنِي زَاوِيَةً حَادَّةً.',
 'w1-hint1':'قَارِنِي الْفَتْحَةَ بِرُكْنِ الزَّاوِيَةِ الْقَائِمَةِ.',
 'w1-hint2':'اِجْعَلِي الْفَتْحَةَ أَصْغَرَ مِنَ الزَّاوِيَةِ الْقَائِمَةِ.',
 'w1-done':'أَحْسَنْتِ! هَذِهِ زَاوِيَةٌ حَادَّةٌ؛ فَتْحَتُهَا أَصْغَرُ مِنْ فَتْحَةِ الزَّاوِيَةِ الْقَائِمَةِ.',
 'w1-retry':'قَارِنِي الْفَتْحَتَيْنِ، ثُمَّ عَدِّلِي مَوْضِعَ الضَّلْفَةِ.',
 'reward-intro':'أَحْسَنْتِ! أَعَدْتِ النُّورَ إِلَى طَرِيقِ الْبَلْدَةِ الْقَدِيمَةِ، وَحَصَلْتِ عَلَى الْقِطْعَةِ الْأُولَى مِنْ مِفْتَاحِ بَوَّابَةِ التُّرَاثِ!',
 'reward-progress':'كُلُّ مَكَانٍ تُكْمِلِينَهُ يُقَرِّبُكِ مِنْ فَتْحِ الْبَوَّابَةِ.',
 'reward-next':'هَلْ أَنْتِ مُسْتَعِدَّةٌ لِاكْتِشَافِ الزَّوَايَا فِي سَاحَةِ النَّوَافِذِ؟',
 'reward-review':'أَنْجَزْتِ مَهَامَّ طَرِيقِ الْبَلْدَةِ الْقَدِيمَةِ، وَقِطْعَةُ الْمِفْتَاحِ مَحْفُوظَةٌ فِي إِنْجَازَاتِكِ.'};
const say=k=>(companion()==='girl'&&TF[k])||T[k];
const STAGES=[{id:'segment',tab:'أصِل الطريق',title:'أَصِلُ الطَّرِيقَ',ready:true},{id:'ray',tab:'أضيء المصباح',title:'أُضِيءُ الْمِصْبَاحَ',ready:true},{id:'line',tab:'أكمل الامتداد',title:'أُكْمِلُ الِامْتِدَادَ',ready:true}];
// The windows square: three angle tasks; only the acute angle is built so far.
const WSTAGES=[{id:'acute',tab:'زاوية حادة',title:'أُكَوِّنُ زَاوِيَةً حَادَّةً',ready:true},{id:'right',tab:'زاوية قائمة',title:'',ready:false},{id:'obtuse',tab:'زاوية منفرجة',title:'',ready:false}];
const STAGESOF={oldTown:STAGES,windows:WSTAGES};

/* ---------- الهندسة: إحداثيات المشهد (viewBox 1000×560) ---------- */
const W=1000,H=560,PAD=18;
const G={
 s1:{A:{x:720,y:440},B:{x:280,y:440},snap:46},
 // the ray, in the pixels of its scene pictures (1536×1024): the lens centre, the lantern glass centre, the lantern's reach
 s2:{A:{x:450,y:592},L:{x:1035,y:508},r:52,w:1536,h:1024},
 s3:{A:{x:600,y:380},B:{x:400,y:330},snap:34}};
const sub=(p,q)=>({x:p.x-q.x,y:p.y-q.y}),dot=(p,q)=>p.x*q.x+p.y*q.y,len=v=>Math.hypot(v.x,v.y);
const dist=(p,q)=>len(sub(p,q));
// Where a ray from o in direction d leaves the scene.
function exit(o,d,w=W,h=H){let t=Infinity;
 if(d.x>0)t=Math.min(t,(w-PAD-o.x)/d.x);if(d.x<0)t=Math.min(t,(PAD-o.x)/d.x);
 if(d.y>0)t=Math.min(t,(h-PAD-o.y)/d.y);if(d.y<0)t=Math.min(t,(PAD-o.y)/d.y);
 return {x:o.x+d.x*t,y:o.y+d.y*t}}
const dir=a=>({x:Math.cos(a),y:Math.sin(a)});
// المرحلة ١: قطعة مستقيمة طرفاها النقطتان المختلفتان أ و ب (أيّ اتجاه).
function checkSegment(d){if(!d||!d.from)return 'empty';if(d.to===d.from)return 'same';if(d.to&&d.to!==d.from&&['A','B'].includes(d.to))return 'done';return 'short'}
// المرحلة ٢: الشعاع يبدأ من أ الثابتة ويمرّ بالفانوس ويمتدّ بعده (الفانوس أمام المصدر، لا خلفه: إسقاط موجب).
function checkRay(angle,g=G.s2){const v=dir(angle),w=sub(g.L,g.A),t=dot(w,v);if(t<=0)return 'back';
 const off=len(sub(w,{x:v.x*t,y:v.y*t}));if(off>g.r)return 'miss';
 const end=exit(g.A,v,g.w,g.h);return dist(g.A,end)>t+g.r?'done':'miss'}
// المرحلة ٣: المستقيم عبر أ و ب يصل حافتَي المشهد من الجهتين، فتكون أ و ب داخله لا طرفين له.
function lineEnds(){const g=G.s3,v=sub(g.B,g.A),u={x:v.x/len(v),y:v.y/len(v)};return {u,far:exit(g.A,u),near:exit(g.A,{x:-u.x,y:-u.y})}}
function checkLine(ext){const g=G.s3,{near}=lineEnds(),full=dist(g.A,near);if(!(ext>4))return 'empty';return ext>=full-g.snap?'done':'short'}
// The acute angle: the smallest angle between the directions of the two arms, from their shared vertex.
// It is acute when it is more than zero and less than a right angle: 90 itself, or more, is not; two arms lying on each other are no angle.
function angleBetween(u,v){const d=Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y);if(!(d>0))return 0;const c=Math.max(-1,Math.min(1,(u.x*v.x+u.y*v.y)/d));return Math.round(Math.acos(c)*180/Math.PI*1e6)/1e6}
function checkAcute(deg){const t=deg*Math.PI/180,a=angleBetween({x:1,y:0},{x:Math.cos(t),y:-Math.sin(t)});return a>0&&a<90}
window.S5Geometry={W,H,G,exit,checkSegment,checkRay,checkLine,lineEnds,angleBetween,checkAcute};

/* ---------- الحفظ: مساحة منفصلة، ويُتحقَّق منها عند القراءة ---------- */
const blankStage=()=>({done:false,attempts:0,hint:false,hints:0,draft:null});
const blankWindows=()=>({current:0,stages:WSTAGES.map(blankStage),complete:false});
const blank=()=>({version:VERSION,places:{oldTown:{current:0,stages:STAGES.map(blankStage),complete:false,piece:false,seen:false},windows:blankWindows()},pieces:[]});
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
   if(s.hints!==undefined&&!isNum(s.hints,0,2))throw 0;
   return {done:s.done,attempts:Math.floor(s.attempts),hint:s.hint,hints:s.hints===undefined?(s.hint?1:0):Math.floor(s.hints),draft:s.draft??null}});
  const complete=stages.every(s=>s.done);
  // The pieces are worked out from the places really completed, one per place, never counted up:
  // a piece stored without its three tasks is dropped, and three tasks solved before the reward existed get their piece now.
  const had=Array.isArray(raw.pieces)&&raw.pieces.includes('oldTown'),pieces=complete?['oldTown']:[];
  const places={oldTown:{current:isNum(p.current,0,2)?Math.floor(p.current):0,stages,complete,piece:complete,seen:complete&&p.seen===true}};
  // The other places have no activity yet: anything saved under their names is kept as it is, and earns nothing.
  for(const id of ['tiles','harbor'])if(raw.places[id]!==undefined)places[id]=raw.places[id];
  places.windows=readWindows(raw.places.windows);
  // Something saved under the windows square that is not its tasks is kept aside, untouched, rather than erased.
  const rw=raw.places.windows;if(rw!==undefined&&!(rw&&typeof rw==='object'&&Array.isArray(rw.stages)&&rw.stages.length===3))places.windowsUnread=rw;
  else if(raw.places.windowsUnread!==undefined)places.windowsUnread=raw.places.windowsUnread;
  return {state:{version:VERSION,places,pieces},bad:false,settled:complete&&!had};
 }catch{return {state:blank(),bad:true}}}
// The windows square is read on its own: a broken part of it never costs the Old Town's progress.
// A draft that does not make sense (an opening of zero, say) is dropped; the solved tasks stay.
function readWindows(w){const b=blankWindows();if(!w||typeof w!=='object'||!Array.isArray(w.stages)||w.stages.length!==3)return b;
 const stages=w.stages.map(x=>{if(!x||typeof x!=='object')return blankStage();
  const d=x.draft&&typeof x.draft==='object'&&isNum(x.draft.deg,10,160)&&x.draft.deg%5===0?{deg:x.draft.deg,compare:x.draft.compare===true}:null;
  return {done:x.done===true,attempts:isNum(x.attempts,0,9999)?Math.floor(x.attempts):0,hint:x.hint===true,hints:isNum(x.hints,0,2)?Math.floor(x.hints):0,draft:d}});
 // The place is complete only when its three tasks exist and are solved.
 return {current:isNum(w.current,0,2)?Math.floor(w.current):0,stages,complete:WSTAGES.every((t,i)=>t.ready&&stages[i].done)}}
let saveFailed=false;
// saveMadar() hides a refused write, so its result is read back from store.set.
function write(state){state.pieces=earned();try{madarState.labs=madarState.labs||{};madarState.labs[KEY]=JSON.parse(JSON.stringify(state));saveMadar();saveFailed=store.set('madar-state',madarState)===false}catch{saveFailed=true}}
window.S5Store={read,blank,KEY};

/* ---------- الصوت: مشغّل واحد؛ يُلغى عند تغيير الشاشة ---------- */
// The recordings are not made yet: each key below is listed in STATION-5-ADVENTURE.md. Until a key is in core-audio.js nothing plays.
const AUDIO={'map-welcome':'s5-map-welcome-teacher','s1-task':'s5-road-segment-instruction','s1-hint1':'s5-road-segment-hint1','s1-hint2':'s5-road-segment-hint2','s1-done':'s5-road-segment-correct','s1-retry':'s5-road-segment-retry',
 's2-task':'s5-road-ray-instruction','s2-hint1':'s5-road-ray-hint1','s2-hint2':'s5-road-ray-hint2','s2-done':'s5-road-ray-correct','s2-retry':'s5-road-ray-retry','s2-name':'s5-road-ray-conclusion',
 's3-task':'s5-road-line-instruction','s3-hint1':'s5-road-line-hint1','s3-hint2':'s5-road-line-hint2','s3-done':'s5-road-line-correct','s3-retry':'s5-road-line-retry','s3-name':'s5-road-line-conclusion',
 'w1-task':'s5-windows-acute-instruction','w1-hint1':'s5-windows-acute-hint1','w1-hint2':'s5-windows-acute-hint2','w1-done':'s5-windows-acute-correct','w1-retry':'s5-windows-acute-retry',
 'reward-intro':'s5-oldtown-reward-intro','reward-progress':'s5-oldtown-reward-progress','reward-next':'s5-oldtown-reward-next','reward-review':'s5-oldtown-reward-review'};
window.S5Audio=AUDIO;window.S5Texts={T,STAGES,PLACES,GATE};
const core=()=>window.MadarCoreAudio;
// The task recordings come in the learner's form of address: <key>-boy / <key>-girl.
const GENDERED=new Set(['s1-task','s1-hint1','s1-hint2','s1-done','s1-retry','s2-task','s2-hint1','s2-hint2','s2-done','s2-retry','s3-task','s3-hint1','s3-done','reward-intro','reward-progress','reward-next','reward-review','w1-task','w1-hint1','w1-hint2','w1-done','w1-retry']);// s2-name, s3-hint2, s3-retry, s3-name are shared// s2-name is one shared recording
const clip=k=>AUDIO[k]&&(GENDERED.has(k)?AUDIO[k]+'-'+(companion()==='girl'?'girl':'boy'):AUDIO[k]);
const recorded=k=>!!(clip(k)&&core()?.has?.(clip(k)));
const soundOn=()=>preferences.sound!==false;
const listenMode=()=>preferences.reading==='listen'&&soundOn();
function stopVoice(){try{core()?.stop?.()}catch{}}
// The learner's own action (a check, a hint) speaks when sound is on; a task speaks by itself only in «أستمع وأتابع النص».
function voice(k,auto=false){stopVoice();if(!soundOn()||!recorded(k))return;if(auto&&!listenMode())return;core().play(clip(k))}
const prevStop=window.stopAudio;if(typeof prevStop==='function')window.stopAudio=function(){const r=prevStop.apply(this,arguments);if(mounted?.isConnected)stopVoice();return r};

/* ---------- الواجهة ---------- */
let mounted=null,state=null,view='map',note='';
const $=s=>mounted.querySelector(s);
function persist(){write(state);const n=mounted?.querySelector('[data-s5-save]');if(n){n.hidden=!saveFailed;n.textContent=saveFailed?T['save-off']:''}}
// The key of the heritage gate: one piece per place, in the places' order. Only the Old Town has its tasks yet.
const PIECES=[{id:'oldTown',g:'reward-road',place:0},{id:'windows',g:'reward-windows',place:1},{id:'tiles',g:'reward-tiles',place:2},{id:'harbor',g:'reward-harbor',place:3}];
function earned(){const P=state?.places;return [P?.oldTown?.complete&&'oldTown',P?.windows?.complete&&WSTAGES.every(t=>t.ready)&&'windows'].filter(Boolean)}
function litCount(){return earned().length}
// The places open in order: each one after the one before it is lit. A place not built yet says so once it is its turn.
function placeState(i){if(i===0)return state.places.oldTown.complete?'lit':'open';const before=placeState(i-1);if(before!=='lit')return 'locked';if(i===1&&state.places.windows.complete&&earned().includes('windows'))return 'lit';return PLACES[i].ready?'open':'soon'}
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
const FORMS={start:['ابدأ','ابدئي'],go:['تابع','تابعي'],review:['راجع','راجعي'],reward:['شَاهِدْ مُكَافَأَتَكَ','شَاهِدِي مُكَافَأَتَكِ'],
 title:['حَصَلْتَ عَلَى الْقِطْعَةِ الْأُولَى!','حَصَلْتِ عَلَى الْقِطْعَةِ الْأُولَى!'],
 help:['اختر المكان المضيء، وجرّب المهام، واطلب تلميح شمس عند الحاجة. أَعِدِ النور إلى الأماكن الأربعة، ثم انتقل إلى تحدّي بوابة التراث.',
  'اختاري المكان المضيء، وجرّبي المهام، واطلبي تلميح شمس عند الحاجة. أَعِيدي النور إلى الأماكن الأربعة، ثم انتقلي إلى تحدّي بوابة التراث.']};
const form=k=>FORMS[k][companion()==='girl'?1:0];
const SHORT=['طريق البلدة القديمة','ساحة النوافذ','مشغل البلاط','ميناء الكوكب'];
// The sign of a lit place: the eight-point tatreez star of the map's embroidered band (red petals, a gold heart).
const STAR='<svg class="s5-star" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">'+[0,45,90,135,180,225,270,315].map(a=>'<path d="M0 -1.6 L2.3 -6.6 L0 -11.4 L-2.3 -6.6 Z" transform="rotate('+a+')"/>').join('')+'<rect x="-1.5" y="-1.5" width="3" height="3" transform="rotate(45)" class="s5-star-heart"/></svg>';
function statusOf(i){const st=placeState(i),P=i===0?state.places.oldTown:i===1?state.places.windows:null,n=P?P.stages.filter(x=>x.done).length:0;return st==='lit'?{cls:'lit',icon:'✓',text:'مضيء',star:true}:st==='open'?{cls:'open',icon:'✦',text:n?ar(n)+' من ٣ مهام':'متاح الآن'}:st==='soon'?{cls:'soon',icon:'⏳',text:'قيد الإعداد'}:{cls:'locked',icon:'🔒',text:'مقفل',why:'يُفتح بعد إضاءة '+PLACES[i-1].name}}
// The main button leads to the place to do next: the Old Town until it is lit, then the windows square.
const nextPlace=()=>state.places.oldTown.complete&&placeState(1)==='open'?'windows':'oldTown';
function ctaText(){const id=nextPlace(),o=state.places[id],nm=id==='windows'?'ساحة النوافذ':'طريق البلدة القديمة';return (o.complete?form('review'):o.stages.some(s=>s.done||s.attempts)?form('go'):form('start'))+': '+nm}
function markHTML(){const c=companion()||'boy',m=MARKS[c];
 return PLACES.map((p,i)=>{const s=statusOf(i),[x,y]=m[p.id];return '<span class="s5-mark '+s.cls+'" data-s5-mark="'+p.id+'" style="--x:'+x+'%;--y:'+y+'%;--i:'+i+'"><b>'+ar(i+1)+'</b><span class="s5-mark-name">'+(s.star?STAR:'')+SHORT[i]+'</span><span class="s5-mark-state"><i aria-hidden="true">'+s.icon+'</i> '+s.text+'</span></span>'}).join('')+
 '<span class="s5-mark gate closed" data-s5-mark="gate" style="--x:'+m.gate[0]+'%;--y:'+m.gate[1]+'%;--i:4"><b>'+ar(5)+'</b><span class="s5-mark-name">'+GATE.name+'</span><span class="s5-mark-state"><i aria-hidden="true">🔒</i> مغلقة</span></span>'}
function legendHTML(){return PLACES.map((p,i)=>{const s=statusOf(i);return '<li class="'+s.cls+'"><b aria-hidden="true">'+ar(i+1)+'</b><span><strong>'+(s.star?STAR:'')+p.name+'</strong>'+(s.why?' <small>'+s.why+'</small>':'')+'</span><em><i aria-hidden="true">'+s.icon+'</i> '+s.text+'</em></li>'}).join('')+
 '<li class="closed gate"><b aria-hidden="true">'+ar(5)+'</b><span><strong>'+GATE.name+'</strong> <small>تُفتح بعد إضاءة الأماكن الأربعة</small></span><em><i aria-hidden="true">🔒</i> مغلقة</em></li>'}
function countHTML(n){return '<span>'+ar(n)+' من ٤ أماكن مضيئة</span><span class="s5-lamps" aria-hidden="true">'+[0,1,2,3].map(i=>'<i class="'+(i<n?'on':'')+'">'+(i<n?'✓':'')+'</i>').join('')+'</span>'}
// Both pictures are fetched once, so a companion switch shows the new one at once, without a blank frame.
const preload={};function warm(){for(const c of ['girl','boy'])if(!preload[c]){const im=new Image();im.decoding='async';im.src=MAP[c].src;preload[c]=im}}

function mount(root){
 mounted=root;hearSpeech();const r=read(madarState.labs?.[KEY]);state=r.state;note=r.bad?T['saved-bad']:'';
 if(r.bad||r.settled)persist();
 view='map';intro.done=false;drawMap();
}
function refresh(){if(!mounted?.isConnected)return;if(view==='map')syncMap();else if(view==='reward')syncReward();else syncPlace()}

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
  (nextPlace()==='windows'?'<button type="button" class="button secondary" data-s5-review-old>'+form('review')+': طريق البلدة القديمة</button>':'')+(n?'<button type="button" class="button secondary s5-keybtn" data-s5-key>'+KEYICON+' مِفْتَاحُ بَوَّابَةِ التُّرَاثِ: '+ar(n)+' مِنْ ٤</button>':'')+'<button type="button" class="button secondary s5-howbtn" data-s5-how aria-expanded="false" aria-controls="s5-how">كيف ألعب؟</button></div>'+
  '<div class="s5-howbox" id="s5-how" role="dialog" aria-modal="false" aria-labelledby="s5-how-title" hidden><h3 id="s5-how-title" tabindex="-1">كيف ألعب؟</h3><p data-s5-help>'+form('help')+'</p><button type="button" class="button secondary" data-s5-how-close>حسنًا</button></div>'+
  '<p class="s5-backrow"><a class="s5-back" href="#world/geometry">العودة إلى كوكب الهندسة</a></p>'+
 '</section>'+
 '<figure class="s5-mapfig">'+
  '<div class="s5-stage" data-s5-mapstage style="--lit:'+n+'">'+
   (c?'<img class="s5-mapimg" data-s5-mapimg data-who="'+c+'" data-want="'+c+'" src="'+MAP[c].src+'" alt="'+MAP[c].alt+'" width="1402" height="1122" decoding="async">':'<div class="s5-pending">اختر رفيق مغامرتك من «تعلّمي بطريقتي» لتظهر الخريطة.</div>')+
   '<span class="s5-halo" aria-hidden="true"></span><span class="s5-sparks" aria-hidden="true">'+[[24,14],[90,30],[18,48],[96,78],[52,4]].map(([x,y],i)=>'<i style="--x:'+x+'%;--y:'+y+'%;--d:'+i+'"></i>').join('')+'</span>'+
   '<span class="s5-veil" data-s5-veil aria-hidden="true" style="--x:'+m[0]+'%;--y:'+m[1]+'%;--w:'+m[2]+'%"></span>'+
   '<span class="s5-flyer" data-s5-flyer aria-hidden="true"><span></span></span>'+
   '<div class="s5-marks" aria-hidden="true" data-s5-marks>'+markHTML()+'</div>'+
  '</div>'+
  '<figcaption><ol class="s5-legend" aria-label="أماكن المغامرة وحالتها" data-s5-legend>'+legendHTML()+'</ol></figcaption>'+
 '</figure></article>';
 $('[data-s5-open]').onclick=()=>openPlace(nextPlace());
 const ro=$('[data-s5-review-old]');if(ro)ro.onclick=()=>openPlace('oldTown');
 const wm=$('[data-s5-mark="windows"]');if(wm&&placeState(1)==='open')wm.onclick=()=>openPlace('windows');
 const kb=$('[data-s5-key]');if(kb)kb.onclick=()=>drawReward('map');
 // The lit place on the picture opens it too, for a child who taps the picture; keyboard and readers use the button.
 $('[data-s5-mark="oldTown"]').onclick=()=>openPlace('oldTown');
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
function watchCompanion(){unwatch();lastWho=companion();watcher=new MutationObserver(()=>{const c=companion();if(c!==lastWho){lastWho=c;if(mounted?.isConnected)(view==='map'?syncMap:view==='reward'?syncReward:syncPlace)()}});watcher.observe(document.body,{attributes:true,attributeFilter:['data-companion']})}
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

// Only the tasks that are built open; the first unsolved ready task is shown.
let curPlace='oldTown';// the place whose tasks are on screen
const stagesNow=()=>STAGESOF[curPlace];
const readyStage=i=>!!stagesNow()[i]?.ready;
function openPlace(id='oldTown'){if(id==='windows'&&placeState(1)!=='open'&&placeState(1)!=='lit'){drawMap();return}
 stopMotion();unwatch();helpOff?.();sfx('tap');curPlace=id;const o=state.places[id];const k=o.stages.findIndex((s,i)=>!s.done&&readyStage(i));o.current=k<0?0:k;view='place';drawPlace(true)}

const SCENE={girl:{src:'assets/adventure/segment-focused-girl.webp',alt:'طريق حجري فوق مجرى ماء، وجسره مكسور في الوسط. على طرفَي الجزء الناقص نقطتان: أ على الطرف الأيمن، و ب على الطرف الأيسر. المعلّمة والطفلة المستكشفة تقفان عند الطرف الأيسر تحت شجرة زيتون، وشمس على غصنها.'},
 boy:{src:'assets/adventure/segment-focused-boy.webp',alt:'طريق حجري فوق مجرى ماء، وجسره مكسور في الوسط. على طرفَي الجزء الناقص نقطتان: أ على الطرف الأيمن، و ب على الطرف الأيسر. المعلّمة والطفل المستكشف يقفان عند الطرف الأيسر تحت شجرة زيتون، وشمس على غصنها.'}};
// Each picture has its own row (1536×1024 pixels), checked on the picture: the two ends of the missing piece on one line,
// and the outline of the gap between the two broken ends (left end, top to bottom, then right end, bottom to top).
// The two pictures differ only in the companion, so the rows hold the same numbers today.
const GAP=[[650,545],[654,560],[640,575],[606,586],[601,600],[604,616],[624,622],[626,660],[634,668],[628,700],[620,731],[918,731],[917,690],[921,672],[944,668],[958,656],[990,645],[996,610],[979,600],[956,584],[948,570],[927,558],[909,545]];
const ROAD={girl:{A:{x:972,y:626},B:{x:626,y:626},gap:GAP,shift:421},boy:{A:{x:972,y:626},B:{x:626,y:626},gap:GAP,shift:421}};
const RAYSCENE={girl:{src:'assets/adventure/ray-scene-girl.webp',alt:'ساحة ترابية واسعة: على اليسار مصباح نحاسي ثابت فوق قاعدة حجرية، وعند عدسته النقطة أ، وعلى اليمين فانوس معلّق على عمود. المعلّمة والطفلة المستكشفة وشمس صغار في الخلفية تحت شجرة زيتون.'},
 boy:{src:'assets/adventure/ray-scene-boy.webp',alt:'ساحة ترابية واسعة: على اليسار مصباح نحاسي ثابت فوق قاعدة حجرية، وعند عدسته النقطة أ، وعلى اليمين فانوس معلّق على عمود. المعلّمة والطفل المستكشف وشمس صغار في الخلفية تحت شجرة زيتون.'}};
// The lens centre and the lantern glass, checked on each picture (they differ only in the companion).
const RAY={girl:{...G.s2},boy:{...G.s2}};
const LINESCENE={girl:{src:'assets/adventure/line-scene-girl.webp',alt:'طريق مستقيم في سهل عشبي: نصفه الأيمن مرصوف بالحجارة ويخرج من يمين المشهد، ونصفه الأيسر ممر ترابي على الاستقامة نفسها. على الطريق خط فيه النقطتان أ و ب وسهم نحو اليمين. المعلّمة والطفلة المستكشفة وشمس صغار في الخلفية تحت شجرة زيتون.'},
 boy:{src:'assets/adventure/line-scene-boy.webp',alt:'طريق مستقيم في سهل عشبي: نصفه الأيمن مرصوف بالحجارة ويخرج من يمين المشهد، ونصفه الأيسر ممر ترابي على الاستقامة نفسها. على الطريق خط فيه النقطتان أ و ب وسهم نحو اليمين. المعلّمة والطفل المستكشف وشمس صغار في الخلفية تحت شجرة زيتون.'}};
// The road in each picture (1536×1024): its axis, top and bottom edges, where the paving stops, and the drawing's ends.
// from: the left end of the drawn part (the handle); goal: where the extension mark is; right: the right arrow tip.
const LINEROW={y:695,top:628,bot:763,paveX:768,from:780,goal:70,right:1490,A:1280,B:960};
const LINE={girl:{...LINEROW},boy:{...LINEROW}};
const ACUTESCENE={girl:{src:'assets/adventure/acute-scene-girl.webp',alt:'جدار حجري في ساحة، وفيه إطار نافذة أزرق بلوح فاتح، ومفصلان ذهبيان على جانبه. على اللوح نموذج ضلفة من أعلى: ضلع ثابت نحو اليمين وضلع متحرك يلتقيان في رأس واحد. المعلّمة والطفلة المستكشفة وشمس صغار عند شجرة زيتون على اليسار.'},
 boy:{src:'assets/adventure/acute-scene-boy.webp',alt:'جدار حجري في ساحة، وفيه إطار نافذة أزرق بلوح فاتح، ومفصلان ذهبيان على جانبه. على اللوح نموذج ضلفة من أعلى: ضلع ثابت نحو اليمين وضلع متحرك يلتقيان في رأس واحد. المعلّمة والطفل المستكشف وشمس صغار عند شجرة زيتون على اليسار.'}};
// The light panel inside the frame (1536×1024, the same in both pictures: x 471–1364, y 255–803).
// Its right part holds the plan seen from above: the hinge (the vertex) low in it, the stone wall to the right,
// the wooden sash turning about the hinge and staying inside the panel for 10°–160°. Its left corner holds the small
// window seen from the front, which follows the same opening and is never measured.
const SASH={v:{x:1030,y:640},len:260,wall:250,cmp:150,start:125,front:{x:485,y:292,w:275}};
const sceneOf=i=>curPlace==='windows'?ACUTESCENE:i===1?RAYSCENE:i===2?LINESCENE:SCENE;
const SW=1536,SH=1024;
let live=null,fbKey='';// the interaction of the task on screen, and the feedback shown
function drawPlace(focus=false){
 stopVoice();const W1=curPlace==='windows',o=state.places[curPlace],i=o.current,s=o.stages[i],st=stagesNow()[i],k=(W1?'w':'s')+(i+1),c=companion()||'boy';
 // One instruction beside the scene and a short row of buttons; on a phone the scene comes first, whole.
 mounted.innerHTML='<article class="s5-adventure s5-task-view" aria-labelledby="s5-stage-title">'+
 '<section class="s5-panel">'+
  '<p class="s5-kicker-row"><span class="h-kicker s5-kicker">'+(W1?'ساحة النوافذ':'طريق البلدة القديمة')+'<span class="s5-sep">·</span>المهمة '+ar(i+1)+' من ٣</span></p>'+
  '<h2 id="s5-stage-title" tabindex="-1">'+st.title+'</h2>'+
  '<p class="s5-welcome" data-s5-task>'+say(k+'-task')+'</p>'+
  saveLine()+
  '<div class="s5-feedback" data-s5-feedback role="status" aria-live="polite"><p data-s5-fb></p><p class="s5-name" data-s5-name hidden></p></div>'+
  '<div class="s5-hint" data-s5-hint hidden>'+speaker('bird')+'<div><strong>تلميح من شمس</strong><p data-s5-h1 hidden></p><p data-s5-h2 hidden></p></div></div>'+
  '<div class="h-actions s5-cta"><button type="button" class="button secondary" data-s5-hint-btn></button><button type="button" class="button secondary" data-s5-retry hidden>أجرّب من جديد</button>'+(i>0?'<button type="button" class="button secondary" data-s5-prev>المهمة السابقة</button>':'')+'<button type="button" class="button secondary" data-s5-map>خريطة المغامرة</button></div>'+
  '<p class="s5-next" data-s5-next hidden></p>'+
  '<p class="s5-sr" data-s5-picked aria-live="polite"></p>'+
 '</section>'+
 '<figure class="s5-scenefig'+(W1?' s5-winfig':'')+'"><div class="s5-road'+(W1?' s5-win':'')+'" data-s5-road><img class="s5-roadimg" data-s5-roadimg data-want="'+c+'" src="'+sceneOf(i)[c].src+'" alt="'+sceneOf(i)[c].alt+'" width="1536" height="1024" decoding="async"></div>'+(W1?'<div class="s5-aim s5-winaim" data-s5-aim><button type="button" class="button secondary" data-s5-sash="-1">أغلق قليلًا</button><input type="range" dir="rtl" min="10" max="160" step="5" data-s5-range aria-label="فتحة النافذة"><button type="button" class="button secondary" data-s5-sash="1">أفتح أكثر</button><button type="button" class="button secondary s5-cmp" data-s5-compare aria-pressed="false">أقارن بزاوية قائمة</button></div>':'')+(!W1&&i===2?'<div class="s5-aim" data-s5-aim><button type="button" class="button secondary" data-s5-extend>أَمُدُّ إلى اليسار ◀</button></div>':'')+(!W1&&i===1?'<div class="s5-aim" data-s5-aim><button type="button" class="button secondary" data-s5-turn="-1" aria-label="حرّك الضوء إلى الأسفل">أسفل ▼</button><input type="range" dir="rtl" min="0" max="64" step="1" data-s5-range aria-label="اتجاه الضوء"><button type="button" class="button secondary" data-s5-turn="1" aria-label="حرّك الضوء إلى الأعلى">أعلى ▲</button></div>':'')+'</figure>'+
 '</article>';
 $('[data-s5-map]').onclick=()=>{live?.stop?.();drawMap()};
 $('[data-s5-retry]').onclick=retry;$('[data-s5-hint-btn]').onclick=hint;
 const pv=$('[data-s5-prev]');if(pv)pv.onclick=()=>goStage(i-1);
 fbKey='';showHints(s);warmScene();
 live=W1?stageAcute($('[data-s5-road]'),s,$('[data-s5-aim]')):i===2?stageExtend($('[data-s5-road]'),s,$('[data-s5-aim]')):i===1?stageLamp($('[data-s5-road]'),s,$('[data-s5-aim]')):stageRoad($('[data-s5-road]'),s);
 if(s.done)solvedView(false);
 if(note){feedbackText(note);note=''}
 watchCompanion();
 if(focus)mounted.querySelector('h2')?.focus({preventScroll:true});
 if(!s.done)voice(k+'-task',true);
}
function goStage(j){live?.stop?.();stopVoice();const o=state.places[curPlace];o.current=j;persist();drawPlace(true)}
// Both scene pictures are fetched once, so a companion switch shows the other one without a blank frame.
const preScene={};function warmScene(){for(const S of [SCENE,RAYSCENE,LINESCENE,ACUTESCENE])for(const c of ['girl','boy'])if(!preScene[S[c].src]){const im=new Image();im.decoding='async';im.src=S[c].src;preScene[S[c].src]=im}}
// Companion switch during the task: picture, points and address change in place; the drawing, hints and success stay, and nothing is spoken again.
function syncPlace(){const c=companion(),img=$('[data-s5-roadimg]');if(!c||!img)return;const {s,k,i}=current(),SC=sceneOf(i);
 if(img.dataset.want!==c){img.dataset.want=c;const pre=new Image();pre.src=SC[c].src;(pre.decode?pre.decode().catch(()=>{}):Promise.resolve()).then(()=>{if(img.isConnected&&companion()===c){img.src=SC[c].src;img.alt=SC[c].alt}})}
 $('[data-s5-task]').textContent=say(k+'-task');
 if(fbKey)$('[data-s5-fb]').textContent=say(fbKey);showHints(s);live?.place?.()}
function feedback(key,kind){fbKey=key||'';const f=$('[data-s5-feedback]');$('[data-s5-fb]').textContent=key?say(key):'';f.className='s5-feedback '+(key?kind:'');$('[data-s5-name]').hidden=true}
function feedbackText(t){fbKey='';$('[data-s5-fb]').textContent=t;$('[data-s5-feedback]').className='s5-feedback';$('[data-s5-name]').hidden=true}
function current(){const o=state.places[curPlace];return {o,i:o.current,s:o.stages[o.current],k:(curPlace==='windows'?'w':'s')+(o.current+1)}}
// Hints come one at a time (first a look, then how to start); both stay on screen and can be heard again.
function showHints(s){const {k}=current(),n=s.hints||0,box=$('[data-s5-hint]'),b=$('[data-s5-hint-btn]');
 box.hidden=!n;const h1=$('[data-s5-h1]'),h2=$('[data-s5-h2]');h1.hidden=n<1;h2.hidden=n<2;h1.textContent=say(k+'-hint1');h2.textContent=say(k+'-hint2');
 b.textContent=n===0?'تلميح من شمس':n===1?'تلميح آخر':'أعد التلميح'}
function hint(){const {s,k}=current(),n=s.hints||0;if(n<2){s.hints=n+1;s.hint=true;persist()}showHints(s);live?.onHint?.(s.hints);voice(k+'-hint'+Math.max(1,s.hints))}
// Trying again clears the drawing only; a task already solved stays solved.
function retry(){const {s}=current();s.draft=null;s.hints=0;persist();feedback('','');showHints(s);$('[data-s5-next]').hidden=true;live?.reset()}
// The conclusion shows once the bridge is built (at once when the task was solved before).
function solvedView(fresh){const {i,k}=current();feedback(k+'-done','ok');const nm=$('[data-s5-name]'),nt=say(k+'-name');nm.textContent=nt||'';nm.hidden=!nt;
 const n=$('[data-s5-next]'),next=stagesNow()[i+1];if(next){n.hidden=false;
  if(readyStage(i+1)){n.innerHTML='<button type="button" class="button" data-s5-go>المهمة التالية: '+next.tab+'</button>';n.querySelector('[data-s5-go]').onclick=()=>goStage(i+1)}
  else n.textContent='المهمة التالية «'+next.tab+'» — قيد الإعداد.'}
 else{const o=state.places.oldTown,d=o.stages.filter(x=>x.done).length;n.hidden=false;
  n.innerHTML=o.complete?'<strong class="s5-litline">'+STAR+' أَضَاءَ طَرِيقُ الْبَلْدَةِ الْقَدِيمَةِ.</strong> <span class="s5-rewardrow"><button type="button" class="button s5-rewardbtn" data-s5-reward>'+KEYICON+' '+form('reward')+'</button><button type="button" class="button secondary" data-s5-back>العودة إلى الخريطة</button></span>'
   :'الْمَهَامُّ الْمُنْجَزَةُ: '+ar(d)+' مِنْ ٣. <button type="button" class="button" data-s5-back>العودة إلى الخريطة</button>';
  n.querySelector('[data-s5-back]').onclick=()=>{live?.stop?.();drawMap()};const rb=n.querySelector('[data-s5-reward]');if(rb)rb.onclick=()=>{live?.stop?.();drawReward('place')}}
 retryBtn();if(fresh&&curPlace==='oldTown'&&i===2&&state.places.oldTown.complete)n.querySelector('[data-s5-reward]')?.focus({preventScroll:true});
 if(fresh&&i===0)(n.querySelector('[data-s5-go]')||$('[data-s5-map]'))?.focus({preventScroll:true})}
// The success is saved the moment the two ends are joined, once, before any motion; the conclusion waits for the bridge.
function solve(){const {o,s}=current();if(s.done)return false;
 s.done=true;s.attempts++;// the place lights only when its three tasks are solved
 if(curPlace==='oldTown'&&o.stages.every(x=>x.done)&&!o.complete){o.complete=true;o.piece=true}
 // the windows square lights only once its three tasks exist and are solved
 if(curPlace==='windows'&&!o.complete&&WSTAGES.every((t,j)=>t.ready&&o.stages[j].done))o.complete=true;
 persist();return true}
/* ---------- مكافأة المكان: قطعة من مفتاح بوابة التراث ---------- */
const KEYICON='<svg class="s5-keyicon" viewBox="0 0 40 20" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M9 1a9 9 0 1 1 0 18A9 9 0 0 1 9 1zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M17 8h22v4h-3v5h-4v-5h-3v3h-4v-3h-8z"/></svg>';
// The four pieces of one key: the bow (Old Town) and three parts of the shaft. A piece earned is gold with a check mark;
// one not earned is pale with a dashed edge and its number, so the difference never rests on colour alone.
const KEYPATH={'reward-road':'M110 22a88 88 0 1 1 0 176a88 88 0 1 1 0-176zM110 68a42 42 0 1 0 0 84a42 42 0 1 0 0-84zM194 90h46v40h-46z',
 'reward-windows':'M244 90h96v40h-96z','reward-tiles':'M344 90h96v40h-28v44h-34v-44h-34z','reward-harbor':'M444 90h88v40h-14v52h-34v-24h-14v-28h-26z'};
const KEYMARK={'reward-road':[110,110],'reward-windows':[292,110],'reward-tiles':[392,110],'reward-harbor':[488,110]};
function keySVG(have,fresh){const got=new Set(have);
 const parts=PIECES.map((p,i)=>{const on=got.has(p.id),[x,y]=KEYMARK[p.g],name=i===0?'طريق البلدة القديمة':SHORT[i];
  return '<g id="'+p.g+'" class="s5-kp '+(on?'on':'off')+(on&&fresh===p.id?' s5-kp-new':'')+'" role="img" aria-label="قطعة '+name+': '+(on?'مكتسبة':'لم تُكتسب بعد')+'">'+
   '<path class="s5-kp-body" fill-rule="evenodd" d="'+KEYPATH[p.g]+'"/>'+(on?'<path class="s5-kp-shine" fill-rule="evenodd" d="'+KEYPATH[p.g]+'"/>':'')+
   (i===0?(on?'<g class="s5-kp-star" transform="translate(110 44) scale(.92)">'+STAR.replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</g>':''):'')+
   (i===0?'':'<g class="s5-kp-tag" transform="translate('+x+' '+y+')"><circle r="15"/><text dy="1">'+(on?'✓':ar(i+1))+'</text></g>')+'</g>'}).join('');
 return '<svg class="s5-key" viewBox="0 0 560 220" role="group" aria-label="مفتاح بوابة التراث: '+ar(got.size)+' من ٤ قطع" focusable="false">'+
  '<defs><linearGradient id="s5-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".45" stop-color="#f6bf45"/><stop offset="1" stop-color="#c98418"/></linearGradient>'+
  '<linearGradient id="s5-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
  '<filter id="s5-kshadow" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#7a4b0a" flood-opacity=".28"/></filter></defs>'+
  '<ellipse class="s5-key-floor" cx="300" cy="206" rx="230" ry="10"/>'+parts+'</svg>'}
function pieceTrack(have){const got=new Set(have);return PIECES.map((p,i)=>{const on=got.has(p.id),name=i===0?'البلدة القديمة':SHORT[i];
 return '<li class="'+(on?'on':'off')+'"><b aria-hidden="true">'+(on?'✓':ar(i+1))+'</b><span>'+name+'</span><small>'+(on?'مكتسبة':'لم تُكتسب بعد')+'</small></li>'}).join('')}
const KID={girl:{src:'assets/girl-welcome-sm.webp',alt:'الطفلة المستكشفة بالثوب المطرّز والكوفية تحمل كتابها'},boy:{src:'assets/boy-welcome-sm.webp',alt:'الطفل المستكشف بالكوفية يحمل كتابه'}};
let rewardFrom='map';
// «from» is where the card was opened: the Old Town's last task, or the map. The piece is saved before the card opens;
// the card only shows it, so closing it, a reload or reduced motion never loses or repeats it.
function drawReward(from){const o=state.places.oldTown;if(!o.complete){drawMap();return}
 stopVoice();stopMotion();unwatch();helpOff?.();view='reward';rewardFrom=from;
 const first=!o.seen,have=earned(),n=have.length,c=companion()||'boy',next=PLACES[1];
 if(first){o.seen=true;persist()}// the celebration plays the first time only; after that the card is the record of the piece
 mounted.innerHTML='<article class="s5-adventure s5-reward-view" aria-labelledby="s5-rw-title">'+
 '<section class="s5-rcard">'+
  '<p class="s5-rbadge"><span aria-hidden="true">✓</span> اكْتَمَلَ طَرِيقُ الْبَلْدَةِ الْقَدِيمَةِ</p>'+
  '<h2 id="s5-rw-title" tabindex="-1" data-s5-rtitle>'+form('title')+'</h2>'+
  '<div class="s5-rmsg">'+speaker('teacher')+'<p data-s5-rmsg data-k="'+(first?'reward-intro':'reward-review')+'">'+say(first?'reward-intro':'reward-review')+'</p></div>'+
  '<div class="s5-rstage">'+
   '<img class="s5-rkid" data-s5-rkid src="'+KID[c].src+'" alt="'+KID[c].alt+'" width="660" height="990" decoding="async">'+
   '<div class="s5-rkey" data-s5-rkey>'+keySVG(have,first&&!reduced()?'oldTown':'')+'</div>'+
  '</div>'+
  '<p class="s5-rcount" role="status"><span aria-hidden="true">'+KEYICON+'</span> '+ar(n)+' مِنْ ٤ قِطَعٍ لِمِفْتَاحِ بَوَّابَةِ التُّرَاثِ</p>'+
  '<ol class="s5-rtrack" aria-label="قطع المفتاح وأماكنها">'+pieceTrack(have)+'</ol>'+
  '<p class="s5-rprog" data-s5-rprog>'+say('reward-progress')+'</p>'+(next.ready?'<p class="s5-rnextq" data-s5-rnextq>'+say('reward-next')+'</p>':'')+saveLine()+
  '<div class="s5-ractions">'+(next.ready?'<button type="button" class="button" data-s5-rnext>إلى ساحة النوافذ</button>':'<button type="button" class="button s5-rsoon" disabled aria-disabled="true">ساحة النوافذ — قيد الإعداد</button>')+
  '<button type="button" class="button secondary" data-s5-rmap>العودة إلى الخريطة</button></div>'+
 '</section></article>';
 $('[data-s5-rmap]').onclick=()=>{drawMap();$('[data-s5-key]')?.focus({preventScroll:true})};
 const nx=$('[data-s5-rnext]');if(nx)nx.onclick=()=>{stopVoice();openPlace('windows')};
 mounted.querySelector('.s5-reward-view').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();$('[data-s5-rmap]').click()}});
 watchCompanion();
 $('[data-s5-rtitle]').focus({preventScroll:false});
 // One message, the one chosen by opening the card; a companion switch or the motion never plays it again.
 voice(first?'reward-intro':'reward-review');
 const g=first&&!reduced()?mounted.querySelector('#reward-road'):null;
 if(g&&g.animate){const a=g.animate([{transform:'translate(0,-46px) scale(.86)',opacity:.35},{transform:'none',opacity:1}],{duration:700,easing:'cubic-bezier(.2,.8,.3,1)'});anims.push(a);a.onfinish=()=>g.classList.remove('s5-kp-new')}}
function syncReward(){const c=companion();if(!c)return;const o=state.places.oldTown,t=$('[data-s5-rtitle]'),m=$('[data-s5-rmsg]'),p=$('[data-s5-rprog]'),k=$('[data-s5-rkid]');
 if(t)t.textContent=form('title');if(m)m.textContent=say(m.dataset.k);
 if(p)p.textContent=say('reward-progress');const nq=$('[data-s5-rnextq]');if(nq)nq.textContent=say('reward-next');if(k&&k.dataset.who!==c){k.src=KID[c].src;k.alt=KID[c].alt;k.dataset.who=c}}
window.S5Reward={keySVG,pieceTrack,PIECES};
window.S5OpenPlace=id=>{if(mounted?.isConnected)openPlace(id)};
function solvedNow(){const {k}=current();solvedView(true);voice(k+'-done')}
// «أجرّب من جديد» shows when there is something to clear: a picked point, a try that did not join, or a built bridge.
function retryBtn(){const b=mounted?.querySelector('[data-s5-retry]');if(!b)return;const {s}=current();b.hidden=!(live?.shown?.()||s.draft||fbKey)}
function miss(){const {s,k}=current();if(!s.done){s.attempts++;persist()}feedback(k+'-retry','warn');retryBtn();voice(k+'-retry')}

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

// المرحلة ١: أصِل الطريق — نقطتان أ و ب عند طرفَي الجزء الناقص من الممر.
// سحب من أي نقطة إلى الأخرى، أو نقر النقطتين بأي ترتيب، أو Enter/المسافة عليهما. عند الوصل الصحيح تُثبَّت القطعة ويُبنى الجسر.
function stageRoad(host,s){
 host.insertAdjacentHTML('beforeend','<svg class="s5-roadsvg" viewBox="0 0 '+SW+' '+SH+'" aria-hidden="true" focusable="false"><g data-bridge></g><g data-lines></g></svg>'+
  ['A','B'].map(k=>'<button type="button" class="s5-pt2" data-s5-pt="'+k+'" aria-pressed="false" aria-label="النقطة '+NAME[k]+'، '+(k==='A'?'على الطرف الأيمن':'على الطرف الأيسر')+' من الجسر المكسور"><span aria-hidden="true">'+NAME[k]+'</span></button>').join(''));
 const svg=host.querySelector('svg'),lines=svg.querySelector('[data-lines]'),bridge=svg.querySelector('[data-bridge]');
 const btn={A:host.querySelector('[data-s5-pt="A"]'),B:host.querySelector('[data-s5-pt="B"]')};
 const P=()=>ROAD[companion()||'boy'];
 // shown: the bridge is built on screen. It starts as the saved success; «أجرّب من جديد» takes it back for another try, the success stays saved.
 let picked=s.draft?.from&&!s.draft.to?s.draft.from:null,drag=null,skipClick=false,build=null,shown=!!s.done;
 const toScene=e=>{const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*SW,y:(e.clientY-r.top)/r.height*SH}};
 const hitR=()=>{const r=svg.getBoundingClientRect();return Math.max(44,30*SW/Math.max(1,r.width))};// about 30 screen pixels around a point
 const over=p=>['A','B'].find(k=>dist(p,P()[k])<=hitR())||null;
 let uid=0;
 // The new piece of the bridge is the picture's own paving (the same stones, light and perspective, taken from the
 // right bank at the same height), cut to the outline of the gap, with a shaded underside and its shadow on the water.
 // It is laid in neighbouring groups of stones, from the first point the learner chose to the other one.
 const COLS=7;
 function buildBridge(){bridge.replaceChildren();const q=P(),id='s5g'+(++uid),xs=q.gap.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs),bot=Math.max(...q.gap.map(p=>p[1]));
  const defs=el('defs',{}),cp=el('clipPath',{id});cp.append(el('polygon',{points:q.gap.map(p=>p.join(',')).join(' ')}));defs.append(cp);
  const grad=el('linearGradient',{id:id+'u',x1:0,y1:0,x2:0,y2:1});[[0,'#5b4124',.75],[1,'#5b4124',0]].forEach(([o,c,a])=>grad.append(el('stop',{offset:o,'stop-color':c,'stop-opacity':a})));defs.append(grad);
  bridge.append(defs);
  const w=(x1-x0)/COLS,src=SCENE[companion()||'boy'].src;
  for(let j=0;j<COLS;j++){const g=el('g',{class:'s5-stone','data-col':j}),cj=id+'c'+j,cc=el('clipPath',{id:cj});
   cc.append(el('rect',{x:x0+j*w-.5,y:500,width:w+1,height:bot-500+30}));defs.append(cc);
   const inner=el('g',{'clip-path':'url(#'+cj+')'});
   inner.append(el('ellipse',{cx:x0+(j+.5)*w,cy:bot+16,rx:w*.75,ry:12,class:'s5-wshadow'}));
   const deck=el('g',{'clip-path':'url(#'+id+')'});deck.append(el('image',{href:src,x:-q.shift,y:0,width:SW,height:SH,preserveAspectRatio:'none'}));
   inner.append(deck,el('rect',{x:x0+j*w-1,y:bot-2,width:w+2,height:14,fill:'url(#'+id+'u)'}));
   g.append(inner);bridge.append(g)}}
 function order(from){const q=P(),fromRight=q[from].x>q[from==='A'?'B':'A'].x;return j=>fromRight?COLS-1-j:j}
 function draw(){const q=P();lines.replaceChildren();if(!bridge.firstChild)buildBridge();host.classList.toggle('s5-built',shown);
  if(shown)lines.append(el('line',{x1:q.A.x,y1:q.A.y,x2:q.B.x,y2:q.B.y,class:'s5-seg2'}));
  else if(drag?.moved){const a=q[drag.from];lines.append(el('line',{x1:a.x,y1:a.y,x2:drag.at.x,y2:drag.at.y,class:'s5-draft2'}))}
  for(const k of ['A','B']){const on=picked===k&&!shown;btn[k].setAttribute('aria-pressed',String(on));btn[k].classList.toggle('picked',on)}}
 function place(){const q=P();for(const k of ['A','B']){btn[k].style.left=q[k].x/SW*100+'%';btn[k].style.top=q[k].y/SH*100+'%'}
  const mid=build;if(mid)finish(false);bridge.replaceChildren();draw()}// a switch while building completes the bridge at once, safely
 function keep(){s.draft=picked?{from:picked,to:null,end:null}:null;persist();retryBtn();
  const n=mounted.querySelector('[data-s5-picked]');if(n)n.textContent=picked?'اخترت النقطة '+NAME[picked]+'.':''}
 // The success is saved first; the segment shows at once, then the stones are laid (about 0.95 s) and the conclusion follows.
 function connect(from){if(shown||build)return;picked=null;drag=null;s.draft=null;keep();solve();shown=true;draw();
  if(reduced()){solvedNow();return}
  const at=order(from),cols=[...bridge.querySelectorAll('.s5-stone')];host.classList.add('s5-building');
  build={anims:cols.map((g,j)=>g.animate([{opacity:0},{opacity:1}],{duration:200,delay:at(j)*120,easing:'ease-out',fill:'backwards'})),t:setTimeout(()=>finish(true),(COLS-1)*120+260)}}
 function finish(speak){const b=build;if(!b)return;build=null;clearTimeout(b.t);b.anims.forEach(a=>{try{a.finish()}catch{}});host.classList.remove('s5-building');if(speak)solvedNow();else solvedView(false)}
 // Tap or keyboard: the first point is picked, the other one joins them. The same point again lets it go and does not count.
 function choose(k){if(shown||build)return;
  if(!picked){picked=k;feedback('','');keep();draw();return}
  if(picked===k){picked=null;keep();draw();miss();return}
  connect(picked)}
 for(const k of ['A','B']){const b=btn[k];
  b.addEventListener('click',()=>{if(skipClick){skipClick=false;return}choose(k)});
  b.addEventListener('keydown',e=>{if(e.key==='Escape'&&picked){e.preventDefault();picked=null;keep();draw()}});
  b.addEventListener('pointerdown',e=>{if(shown||build||e.button>0)return;drag={from:k,id:e.pointerId,start:{x:e.clientX,y:e.clientY},at:P()[k],moved:false};try{b.setPointerCapture(e.pointerId)}catch{}});
  b.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.moved&&Math.hypot(e.clientX-drag.start.x,e.clientY-drag.start.y)<10)return;if(!drag.moved){drag.moved=true;picked=null;feedback('','')}e.preventDefault();drag.at=toScene(e);draw()});
  // Only the centres are joined: the path of the pointer is never kept. A short drag records nothing.
  const end=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(!d.moved){draw();return}skipClick=true;setTimeout(()=>{skipClick=false},0);
   const t=over(toScene(e));if(t&&t!==d.from)connect(d.from);else{draw();miss()}};
  const cancel=e=>{if(drag?.id===e.pointerId){drag=null;draw()}};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',cancel);b.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)setTimeout(()=>cancel(e),0)});}
 place();
 return {place,shown:()=>shown,reset(){if(build)finish(false);shown=false;picked=null;drag=null;const n=mounted.querySelector('[data-s5-picked]');if(n)n.textContent='';draw();retryBtn()},stop(){drag=null;if(build){const b=build;build=null;clearTimeout(b.t);b.anims.forEach(a=>{try{a.cancel()}catch{}})}}};
}

// المرحلة ٣: أُكْمِلُ الِامْتِدَادَ — الخط مرسوم من وسط الطريق إلى سهم اليمين، والامتداد إلى اليسار ناقص.
// يُسحب مقبض الإكمال (مَعيَن) على محور الطريق فقط حتى علامة الامتداد، أو يُضغط «أَمُدُّ إلى اليسار».
// أ و ب على الخط وليستا طرفين، ولا تتحرّكان. الامتداد لا يُحفظ مسودةً؛ النجاح يُحفظ فور الإكمال.
function stageExtend(host,s,ctrl){
 const id='s5l'+Math.random().toString(36).slice(2,7),COLS=6;
 host.insertAdjacentHTML('beforeend','<svg class="s5-roadsvg" viewBox="0 0 '+SW+' '+SH+'" aria-hidden="true" focusable="false"><defs><clipPath id="'+id+'"><rect data-s5-paveclip/></clipPath></defs>'+
  '<g data-s5-pave></g><path data-s5-goal class="s5-goal"/><g data-s5-lines></g></svg>'+
  ['A','B'].map(k=>'<span class="s5-lpt" data-s5-lpt="'+k+'" role="img" aria-label="النقطة '+NAME[k]+' على الخط"><span aria-hidden="true">'+NAME[k]+'</span></span>').join('')+
  '<button type="button" class="s5-grip" data-s5-grip aria-label="مقبض إكمال الامتداد: اسحبه إلى اليسار، أو اضغط السهم الأيسر"></button>');
 const q=k=>host.querySelector(k),svg=q('svg'),lines=q('[data-s5-lines]'),pave=q('[data-s5-pave]'),grip=q('[data-s5-grip]'),btn=ctrl.querySelector('[data-s5-extend]');
 const L=()=>LINE[companion()||'boy'];
 // ext: how far the drawing reaches past its left end, as a share of the way to the extension mark (0…1)
 let shown=!!s.done,ext=shown?1:0,drag=null,build=null,tEnd=0;
 const xAt=e=>{const l=L();return l.from-(l.from-l.goal)*e};
 const pct=(x,y)=>({left:x/SW*100+'%',top:y/SH*100+'%'});
 function arrow(tipX,dirX,y){const b=tipX-dirX*34;return el('polygon',{points:[[tipX,y],[b,y-20],[b,y+20]].map(p=>p.join(',')).join(' '),class:'s5-head2'})}
 function buildPave(){pave.replaceChildren();svg.querySelectorAll('defs clipPath:not(#'+id+')').forEach(c=>c.remove());const l=L(),src=LINESCENE[companion()||'boy'].src,w=l.paveX/COLS;
  const cr=q('[data-s5-paveclip]');cr.setAttribute('x',0);cr.setAttribute('y',l.top);cr.setAttribute('width',l.paveX+2);cr.setAttribute('height',l.bot-l.top);
  for(let j=0;j<COLS;j++){const g=el('g',{class:'s5-stone'}),cc=el('clipPath',{id:id+'c'+j});cc.append(el('rect',{x:l.paveX-(j+1)*w-1,y:l.top-2,width:w+2,height:l.bot-l.top+4}));svg.querySelector('defs').append(cc);
   // the picture's own paving, moved left by the width of the paved half, in neighbouring groups from the middle outwards
   const inner=el('g',{'clip-path':'url(#'+id+'c'+j+')'}),img=el('g',{'clip-path':'url(#'+id+')'});img.append(el('image',{href:src,x:-l.paveX+2,y:0,width:SW,height:SH,preserveAspectRatio:'none'}));inner.append(img);g.append(inner);pave.append(g)}}
 function draw(){const l=L(),y=l.y;lines.replaceChildren();if(!pave.firstChild)buildPave();host.classList.toggle('s5-built',shown);
  const left=shown?l.goal:xAt(ext);
  lines.append(el('line',{x1:left+(shown?34:0),y1:y,x2:l.right-34,y2:y,class:'s5-ray2'}),arrow(l.right,1,y));
  // beyond each arrow tip a short dotted run says the line goes on past the picture
  lines.append(el('line',{x1:l.right+14,y1:y,x2:SW,y2:y,class:'s5-beyond'}));
  if(shown){lines.append(arrow(l.goal,-1,y),el('line',{x1:0,y1:y,x2:l.goal-14,y2:y,class:'s5-beyond'}))}
  else if(ext>0)lines.append(el('line',{x1:l.from,y1:y,x2:left,y2:y,class:'s5-draft2'}));
  const g=q('[data-s5-goal]'),gx=l.goal+20;g.setAttribute('d','M'+(gx-26)+' '+y+' L'+gx+' '+(y-26)+' L'+(gx+26)+' '+y+' L'+gx+' '+(y+26)+' Z');g.style.display=shown?'none':'';
  for(const k of ['A','B'])Object.assign(q('[data-s5-lpt="'+k+'"]').style,pct(l[k],y));
  Object.assign(grip.style,pct(left,y));grip.hidden=shown;btn.disabled=shown;btn.hidden=shown}
 function complete(){if(shown||build)return;drag=null;ext=1;feedback('','');solve();shown=true;draw();
  if(reduced()){solvedNow();return}
  const cols=[...pave.querySelectorAll('.s5-stone')];host.classList.add('s5-building');
  build={anims:cols.map((g,j)=>g.animate([{opacity:0},{opacity:1}],{duration:220,delay:j*130,easing:'ease-out',fill:'backwards'})),t:setTimeout(()=>finish(true),(COLS-1)*130+260)}}
 function finish(speak){const b=build;if(!b)return;build=null;clearTimeout(b.t);b.anims.forEach(a=>{try{a.finish()}catch{}});host.classList.remove('s5-building');if(speak)solvedNow();else solvedView(false)}
 // A short pull, or letting go far from the road, clears the draft; only a real short pull says «ما زال ناقصًا», once.
 function letGo(off){const e=ext;ext=0;draw();if(off||e<.08)return;if(fbKey!=='s3-retry')miss()}
 const toScene=e=>{const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*SW,y:(e.clientY-r.top)/r.height*SH}};
 grip.addEventListener('pointerdown',e=>{if(shown||build||e.button>0)return;e.preventDefault();drag={id:e.pointerId};try{grip.setPointerCapture(e.pointerId)}catch{}});
 grip.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();const p=toScene(e),l=L();
  ext=Math.max(0,Math.min(1,(l.from-p.x)/(l.from-l.goal)));drag.off=Math.abs(p.y-l.y)>200;draw()});// the draft stays on the axis
 grip.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const off=drag.off;drag=null;const l=L();
  if(!off&&xAt(ext)<=l.goal+70)complete();else letGo(off)});
 const cancel=e=>{if(drag?.id!==e.pointerId)return;drag=null;ext=0;draw()};
 grip.addEventListener('pointercancel',cancel);grip.addEventListener('lostpointercapture',e=>setTimeout(()=>cancel(e),0));
 grip.addEventListener('keydown',e=>{if(shown)return;if(e.key==='ArrowLeft'){e.preventDefault();ext=Math.min(1,ext+.25);draw();if(ext>=1)complete()}
  else if(e.key==='ArrowRight'){e.preventDefault();ext=Math.max(0,ext-.25);draw()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();complete()}});
 btn.onclick=complete;
 draw();
 return {place(){if(build)finish(false);pave.replaceChildren();draw()},shown:()=>shown,
  reset(){if(build)finish(false);shown=false;ext=0;drag=null;draw();retryBtn()},
  stop(){drag=null;if(build){const b=build;build=null;clearTimeout(b.t);b.anims.forEach(a=>{try{a.cancel()}catch{}})}}};
}

// المرحلة ٢: أُضِيءُ الْمِصْبَاحَ — الضوء يبدأ من عدسة المصباح (أ) الثابتة، ويدور حولها فقط.
// الاتجاه يُحفظ إزاحةً عن اتجاه الفانوس (draft.angle، بالراديان)، فيبقى معناه عند تبديل الصورة.
const DEG=Math.PI/180,RSPAN=32,RSTART=20;// the learner can turn 32° each side of the lantern; it starts 20° below it
/* ---------- ساحة النوافذ · أُكَوِّنُ زَاوِيَةً حَادَّةً ---------- */
// A flat plan of a window sash seen from above, drawn on the light panel: a fixed arm to the right and a moving arm,
// both from one fixed vertex (the hinge). The learner turns the moving arm only; the vertex and the fixed arm never move.
// The opening is checked only when a try ends (letting go, or a pause after the slider, the buttons or the keys),
// never while passing through it; every acute opening is right, a right angle or more is not.
function stageAcute(host,s,ctrl){
 const V=SASH.v,lab=(x,y,t,d)=>'<g class="s5-plabel" '+d+' transform="translate('+x+' '+y+')"><rect x="-66" y="-25" width="132" height="44" rx="14"/><text y="6">'+t+'</text></g>';
 host.insertAdjacentHTML('beforeend','<svg class="s5-roadsvg s5-sashsvg" viewBox="0 0 '+SW+' '+SH+'" aria-hidden="true" focusable="false"><defs>'+
  '<pattern id="s5-stone" width="76" height="36" patternUnits="userSpaceOnUse"><rect width="76" height="36" fill="#e7c697"/><path d="M0 35H76M38 0V35" stroke="#b9905f" stroke-width="2"/><path d="M3 3H34M42 3H72" stroke="#f9e6c4" stroke-width="2"/></pattern>'+
  '<linearGradient id="s5-plank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#69b0cf"/><stop offset="1" stop-color="#246b95"/></linearGradient></defs>'+
  '<text class="s5-ptitle" data-s5-ptitle x="'+(V.x+30)+'" y="318">فتحة النافذة من أعلى</text>'+
  '<path data-s5-sector class="s5-sector"/>'+
  // the wall: stone, fixed; its thin dashed axis is the fixed side of the angle
  '<rect class="s5-wall" x="'+V.x+'" y="'+(V.y-25)+'" width="'+SASH.wall+'" height="50" rx="4" fill="url(#s5-stone)"/><line class="s5-axis" x1="'+V.x+'" y1="'+V.y+'" x2="'+(V.x+SASH.wall)+'" y2="'+V.y+'"/>'+
  // the sash: a blue wooden leaf with a glass strip and a small gold handle, turning about the hinge only
  '<g data-s5-leaf><rect class="s5-leaf" x="0" y="-22" width="'+SASH.len+'" height="44" rx="4" fill="url(#s5-plank)"/><path class="s5-leafline" d="M10 -16H'+(SASH.len-10)+'M10 16H'+(SASH.len-10)+'"/>'+
   '<rect class="s5-glassp" x="38" y="-11" width="152" height="22" rx="3"/><path class="s5-glassl" d="M88 -10V10M138 -10V10"/><rect class="s5-lhandle" x="212" y="-12" width="16" height="24" rx="4"/><line class="s5-axis" x1="0" y1="0" x2="'+SASH.len+'" y2="0"/></g>'+
  '<g data-s5-cmp class="s5-cmpl" hidden><path data-s5-cmpl/><path data-s5-cmpq class="s5-cmpq"/></g>'+
  '<circle data-s5-hinge r="14" class="s5-hinge"/>'+
  lab(0,0,'الْجِدَارُ','data-s5-walllabel')+lab(0,0,'الضَّلْفَةُ','data-s5-leaflabel')+'</svg>'+
  '<span class="s5-litmark s5-acutemark" data-s5-litmark hidden>✓ زاوية حادة</span>'+
  '<button type="button" class="s5-knob s5-sashknob" data-s5-knob aria-label="مقبض الضلفة: اسحبه، أو استعمل الأسهم لتفتح النافذة أو تغلقها"></button>');
 // The window seen from the front: one shared window for both companions, drawn in code, following the same opening.
 // It sits in the panel's corner on a wide screen and just under the scene on a phone.
 host.insertAdjacentHTML('afterend','<div class="s5-front" data-s5-front role="img" aria-label="نافذة من الأمام: إطار أزرق بمفصلين ذهبيين وضلفة خشبية بمقبض، تنفتح وتنغلق مع الضلفة في الرسم من أعلى. للتوضيح فقط."><svg viewBox="0 0 275 280" aria-hidden="true" focusable="false"><defs>'+
  '<linearGradient id="s5-fwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#69afcf"/><stop offset=".4" stop-color="#2776a4"/><stop offset="1" stop-color="#15517d"/></linearGradient>'+
  '<linearGradient id="s5-fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7effb"/><stop offset="1" stop-color="#f4eed7"/></linearGradient></defs>'+
  '<rect class="s5-fcard" x="2" y="2" width="271" height="276" rx="18"/><text class="s5-ftitle" x="137" y="38">نافذة من الأمام</text>'+
  '<rect x="87" y="80" width="130" height="140" fill="url(#s5-fsky)"/><path d="M87 180Q125 152 150 178T217 168V220H87Z" fill="#b6c59a"/><path d="M87 202Q125 170 155 198T217 186V220H87Z" fill="#8fa776"/>'+
  '<rect class="s5-fframe" x="81" y="74" width="142" height="152" rx="3"/>'+
  '<g data-s5-fsash><rect x="0" y="0" width="130" height="140" fill="url(#s5-fwood)" stroke="#15466e" stroke-width="3"/><path d="M26 3V137M52 3V137M78 3V137M104 3V137" stroke="#1d5f8c" stroke-width="2" opacity=".7"/><path d="M4 4H126" stroke="#9fd0e6" stroke-width="2" opacity=".7"/><rect x="114" y="58" width="7" height="24" rx="3" fill="#f0c458" stroke="#9d6c22" stroke-width="1.5"/></g>'+
  '<rect class="s5-fhinge" x="77" y="92" width="9" height="22" rx="2"/><rect class="s5-fhinge" x="77" y="186" width="9" height="22" rx="2"/></svg></div>');
 const front=host.nextElementSibling;
 const q=k=>host.querySelector(k),svg=q('svg'),knob=q('[data-s5-knob]'),range=ctrl.querySelector('[data-s5-range]'),cmpBtn=ctrl.querySelector('[data-s5-compare]');
 const snap=v=>Math.max(10,Math.min(160,Math.round(v/5)*5));
 let deg=s.draft?.deg??SASH.start,compare=!!s.draft?.compare,moved=false,drag=null,tEnd=0,tSave=0;
 const acute=()=>checkAcute(deg);
 const pct=p=>({left:p.x/SW*100+'%',top:p.y/SH*100+'%'});
 const at=(a,r)=>({x:V.x+r*Math.cos(a*DEG),y:V.y-r*Math.sin(a*DEG)});
 const line=(sel,a,b)=>{const l=q(sel);l.setAttribute('x1',a.x);l.setAttribute('y1',a.y);l.setAttribute('x2',b.x);l.setAttribute('y2',b.y)};
 function draw(){const end=at(deg,SASH.len),t=deg*DEG;
  // one opening drives both drawings: the plan turns the sash about the hinge, the front view opens the same sash
  q('[data-s5-leaf]').setAttribute('transform','translate('+V.x+' '+V.y+') rotate('+(-deg)+')');
  const k=Math.cos(t)+.32*Math.sin(t),b=-.18*Math.sin(t);front.querySelector('[data-s5-fsash]').setAttribute('transform','matrix('+k.toFixed(4)+' '+b.toFixed(4)+' 0 1 87 80)');
  front.dataset.deg=String(deg);
  // On a small screen the words grow with the drawing's scale, so they stay readable; they never cover the hinge or the handle.
  const z=Math.max(1,Math.min(2.2,640/(svg.getBoundingClientRect().width||SW))),L=at(deg,130+(z-1)*20);
  q('[data-s5-leaflabel]').setAttribute('transform','translate('+(L.x-(54*z)*Math.sin(t))+' '+(L.y-(54*z)*Math.cos(t))+') scale('+z+')');
  q('[data-s5-walllabel]').setAttribute('transform','translate('+(V.x+SASH.wall/2)+' '+(V.y+38+24*z)+') scale('+z+')');
  const ti=q('[data-s5-ptitle]');ti.style.fontSize=(30*z)+'px';ti.setAttribute('y',String(300+18*z));
  const r=72,e=at(deg,r);q('[data-s5-sector]').setAttribute('d','M'+V.x+' '+V.y+'L'+(V.x+r)+' '+V.y+'A'+r+' '+r+' 0 0 0 '+e.x+' '+e.y+'Z');
  const c=SASH.cmp;q('[data-s5-cmpl]').setAttribute('d','M'+(V.x+c)+' '+V.y+'H'+V.x+'V'+(V.y-c));
  q('[data-s5-cmpq]').setAttribute('d','M'+(V.x+30)+' '+V.y+'V'+(V.y-30)+'H'+V.x);
  q('[data-s5-cmp]').toggleAttribute('hidden',!compare);cmpBtn.setAttribute('aria-pressed',String(compare));
  const h=q('[data-s5-hinge]');h.setAttribute('cx',V.x);h.setAttribute('cy',V.y);
  Object.assign(knob.style,pct(end));Object.assign(q('[data-s5-litmark]').style,pct({x:V.x+SASH.wall/2,y:V.y+88+34*z}));
  range.value=String(deg);range.setAttribute('aria-valuetext','الموضع '+ar((deg-10)/5+1)+' من ٣١');
  const shown=!!s.done&&acute();q('[data-s5-litmark]').hidden=!shown;host.classList.toggle('s5-lit',shown)}
 function keep(){clearTimeout(tSave);tSave=setTimeout(()=>{s.draft={deg,compare};persist();retryBtn()},250)}
 function setDeg(v){const n=snap(v);if(n===deg&&moved)return;deg=n;moved=true;if(fbKey==='w1-retry'||fbKey==='w1-done')feedback('','');draw();keep()}
 // A try ends when the learner lets go, or stops pressing for a moment.
 function endSoon(){clearTimeout(tEnd);tEnd=setTimeout(settle,700)}
 function settle(){clearTimeout(tEnd);tEnd=0;if(drag||!moved)return;
  if(acute()){if(!s.done){solve();draw();solvedNow()}else{draw();solvedView(false)}}
  else if(!s.done){if(fbKey!=='w1-retry')miss()}
  else draw()}// after the task is solved, other openings can be tried freely; the success stays
 const toScene=e=>{const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*SW,y:(e.clientY-r.top)/r.height*SH}};
 function fromPointer(e){const p=toScene(e);if(Math.hypot(p.x-V.x,p.y-V.y)<28)return;let a=Math.atan2(V.y-p.y,p.x-V.x)/DEG;if(a<0)a=p.x>=V.x?10:160;setDeg(a)}
 knob.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();clearTimeout(tEnd);drag={id:e.pointerId,from:deg,wasMoved:moved};try{knob.setPointerCapture(e.pointerId)}catch{}});
 knob.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();fromPointer(e)});
 knob.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;drag=null;settle()});
 // A cancelled drag (the system took the pointer) puts the sash back where the drag began and checks nothing.
 const cancel=e=>{if(drag?.id!==e.pointerId)return;const d=drag;drag=null;deg=d.from;moved=d.wasMoved;draw();keep()};
 knob.addEventListener('pointercancel',cancel);knob.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId){drag=null;settle()}});
 knob.addEventListener('keydown',e=>{const d={ArrowUp:1,ArrowLeft:1,ArrowDown:-1,ArrowRight:-1}[e.key];if(!d)return;e.preventDefault();setDeg(deg+d*5);endSoon()});
 range.addEventListener('input',()=>{setDeg(Number(range.value));endSoon()});
 ctrl.querySelectorAll('[data-s5-sash]').forEach(b=>b.onclick=()=>{setDeg(deg+Number(b.dataset.s5Sash)*5);endSoon()});
 // The right-angle corner for comparing: a fixed L with no numbers, its corner on the vertex and one side on the fixed arm.
 cmpBtn.onclick=()=>{compare=!compare;draw();keep()};
 draw();const onResize=()=>{if(host.isConnected)draw();else window.removeEventListener('resize',onResize)};window.addEventListener('resize',onResize);
 function stopAll(){clearTimeout(tEnd);clearTimeout(tSave);tEnd=0;drag=null}
 return {place:draw,
  shown:()=>moved||deg!==SASH.start||compare,
  onHint(n){if(n===1&&!compare){compare=true;draw();keep()}},// the first hint brings the right-angle corner, and moves nothing
  reset(){stopAll();deg=SASH.start;compare=false;moved=false;draw()},
  stop(){stopAll();window.removeEventListener('resize',onResize)}};
}
function stageLamp(host,s,ctrl){
 host.insertAdjacentHTML('beforeend','<svg class="s5-roadsvg s5-raysvg" viewBox="0 0 '+SW+' '+SH+'" aria-hidden="true" focusable="false"><defs>'+
  '<linearGradient id="s5-beam" gradientUnits="userSpaceOnUse" data-s5-beamgrad><stop offset="0" stop-color="#fff6c8" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9a0" stop-opacity=".05"/></linearGradient>'+
  '<radialGradient id="s5-glow"><stop offset="0" stop-color="#fff2b0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd45a" stop-opacity=".55"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0"/></radialGradient></defs>'+
  '<g class="s5-glowg"><circle data-s5-glow r="130" fill="url(#s5-glow)"/><ellipse data-s5-glass rx="34" ry="62" class="s5-glass"/></g>'+
  '<polygon data-s5-beam fill="url(#s5-beam)" class="s5-beam"/><line data-s5-ray class="s5-ray2"/><polygon data-s5-head class="s5-head2"/>'+
  '<circle data-s5-a r="15" class="s5-origin"/></svg>'+
  '<span class="s5-alabel" data-s5-alabel role="img" aria-label="نقطة بداية الشعاع ألف"><span aria-hidden="true">أ</span></span>'+
  '<span class="s5-litmark" data-s5-litmark hidden>✓ أضاء الفانوس</span>'+
  '<button type="button" class="s5-knob" data-s5-knob aria-label="مقبض توجيه الضوء: حرّكه أو استعمل الأسهم للأعلى والأسفل"></button>');
 const svg=host.querySelector('svg'),q=k=>host.querySelector(k),knob=q('[data-s5-knob]'),range=ctrl.querySelector('[data-s5-range]');
 const R=()=>RAY[companion()||'boy'],target=()=>{const r=R();return Math.atan2(r.L.y-r.A.y,r.L.x-r.A.x)};
 const clampOff=v=>Math.max(-RSPAN*DEG,Math.min(RSPAN*DEG,v));
 let off=isNum(s.draft?.angle,-7,7)?clampOff(s.draft.angle):RSTART*DEG,moved=false,lit=false,drag=null,tLight=0,tEnd=0,tSave=0;
 const aligned=()=>checkRay(target()+off,R())==='done';
 const pct=p=>({left:p.x/SW*100+'%',top:p.y/SH*100+'%'});
 function draw(){const r=R(),a=target()+off,v=dir(a),end=exit(r.A,v,SW,SH),nx=-v.y,ny=v.x,L=Math.hypot(end.x-r.A.x,end.y-r.A.y);
  const tip={x:end.x,y:end.y},base={x:end.x-v.x*34,y:end.y-v.y*34};
  q('[data-s5-ray]').setAttribute('x1',r.A.x);q('[data-s5-ray]').setAttribute('y1',r.A.y);q('[data-s5-ray]').setAttribute('x2',base.x);q('[data-s5-ray]').setAttribute('y2',base.y);
  q('[data-s5-head]').setAttribute('points',[[tip.x,tip.y],[base.x+nx*20,base.y+ny*20],[base.x-nx*20,base.y-ny*20]].map(p=>p.join(',')).join(' '));
  const sp=Math.min(70,L*.09);q('[data-s5-beam]').setAttribute('points',[[r.A.x+nx*10,r.A.y+ny*10],[end.x+nx*sp,end.y+ny*sp],[end.x-nx*sp,end.y-ny*sp],[r.A.x-nx*10,r.A.y-ny*10]].map(p=>p.join(',')).join(' '));
  const gr=q('[data-s5-beamgrad]');gr.setAttribute('x1',r.A.x);gr.setAttribute('y1',r.A.y);gr.setAttribute('x2',end.x);gr.setAttribute('y2',end.y);
  const A=q('[data-s5-a]');A.setAttribute('cx',r.A.x);A.setAttribute('cy',r.A.y);
  for(const k of ['[data-s5-glow]','[data-s5-glass]']){q(k).setAttribute('cx',r.L.x);q(k).setAttribute('cy',r.L.y)}
  Object.assign(q('[data-s5-alabel]').style,pct({x:r.A.x-58,y:r.A.y-58}));Object.assign(q('[data-s5-litmark]').style,pct({x:r.L.x,y:r.L.y+150}));
  Object.assign(knob.style,pct({x:r.A.x+v.x*250,y:r.A.y+v.y*250}));
  range.value=String(Math.round(RSPAN-off/DEG));range.setAttribute('aria-valuetext','الاتجاه '+ar(range.value)+' من '+ar(64));
  host.classList.toggle('s5-lit',lit);q('[data-s5-litmark]').hidden=!lit}
 function setLit(on){lit=on;draw()}
 // The lantern lights after the direction has stayed on it for a moment (250 ms). The first time, after a real move,
 // the success is saved once; later passes light it again without a new reward.
 function light(){tLight=0;if(!aligned()||(!s.done&&!moved))return;setLit(true);
  if(!s.done){solve();solvedNow()}else if(!fbKey)solvedView(false)}
 function turnTo(v,user=true){off=clampOff(v);if(user){moved=true;if(fbKey==='s2-retry')feedback('','')}
  clearTimeout(tLight);tLight=0;if(aligned()){if(!lit)tLight=setTimeout(light,250)}else if(lit)setLit(false);
  draw();clearTimeout(tSave);tSave=setTimeout(()=>{s.draft={angle:Math.round(off*1000)/1000};persist();retryBtn()},300);
  if(user)endSoon()}
 // A try ends when the learner lets go (or stops pressing for a moment); a try that misses says so once, never while moving.
 function endSoon(){clearTimeout(tEnd);tEnd=setTimeout(tryEnd,700)}
 function tryEnd(){tEnd=0;if(drag)return;if(!s.done&&!aligned()&&fbKey!=='s2-retry')miss()}
 const toScene=e=>{const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*SW,y:(e.clientY-r.top)/r.height*SH}};
 knob.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();drag={id:e.pointerId};try{knob.setPointerCapture(e.pointerId)}catch{}});
 knob.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();const p=toScene(e),r=R();if(Math.hypot(p.x-r.A.x,p.y-r.A.y)<30)return;turnTo(Math.atan2(p.y-r.A.y,p.x-r.A.x)-target())});
 const release=e=>{if(drag?.id!==e.pointerId)return;drag=null;endSoon()};
 knob.addEventListener('pointerup',release);knob.addEventListener('pointercancel',release);knob.addEventListener('lostpointercapture',release);
 knob.addEventListener('keydown',e=>{const d={ArrowUp:-1,ArrowRight:-1,ArrowDown:1,ArrowLeft:1}[e.key];if(!d)return;e.preventDefault();turnTo(off+d*2*DEG)});
 range.addEventListener('input',()=>turnTo((RSPAN-Number(range.value))*DEG));
 ctrl.querySelectorAll('[data-s5-turn]').forEach(b=>b.onclick=()=>turnTo(off-Number(b.dataset.s5Turn)*2*DEG));
 lit=!!s.done&&aligned();// a solved task comes back as a review: lit only if it still points at the lantern, no reward
 draw();
 function stopAll(){clearTimeout(tLight);clearTimeout(tEnd);clearTimeout(tSave);tLight=tEnd=0;drag=null}
 return {place(){// a companion switch keeps the direction relative to the lantern, and never lights it by itself
   if(lit&&!aligned())lit=false;draw()},
  shown:()=>moved||Math.abs(off-RSTART*DEG)>1e-6||lit,
  reset(){stopAll();off=RSTART*DEG;moved=false;lit=false;draw()},
  stop:stopAll};
}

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
