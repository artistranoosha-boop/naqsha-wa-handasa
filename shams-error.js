/* «اكتشف خطأ شمس»: مرحلة التجريب في الدرس الثاني (الزاوية وأنواعها).
   تحلّ محل «مختبر الزوايا: غيّر وراقب» في المسار نفسه #lesson/geometry/1/experiment، ويبقى angle-lab.js دون حذف.
   خمس جولات لتحليل الخطأ: يحكم المتعلّم على كلام شمس بعد التحقّق بركن الدفتر، ثم يصحّح الخطأ إن وُجد.
   تحفظ تقدّمها في madarState.labs['shams-error'] فقط؛ لا تمنح نقاطًا، ولا تُحسب إتمامًا للمحطة، ولا تمسّ سجل التقويم.
   كل الرسم في SVG واحد بإحداثيات التصميم 1672×941، فتبقى الصورة والزاوية والأداة متطابقة عند أي مقاس. */
(function(){
'use strict';
const KEY='shams-error',ROUTE='#lesson/geometry/1/experiment',NEXT='#lesson/geometry/1/application';
const IMG='assets/game/shams-error/',VW=1672,VH=941,PHONE_BOX=[360,90,880,600];
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const girl=()=>document.body.dataset.companion==='girl';
const G=(m,f)=>({m,f});
const T=x=>typeof x==='string'?x:(girl()?x.f:x.m);

/* ---------- النصوص ومعرّفات التسجيلات (لم تُسجّل بعد؛ تظهر أزرار الاستماع حين تتوفّر) ---------- */
const TX={
 task:{who:'companion',t:G('حرّك ركن الدفتر وتحقّق','حرّكي ركن الدفتر وتحقّقي')},
 'claim-right':{who:'shams',t:'هذه الزاوية قائمة!'},
 'claim-obtuse':{who:'shams',t:'هذه الزاوية منفرجة!'},
 'claim-long':{who:'shams',t:'الزاوية ذات الضلعين الأطول منفرجة!'},
 'claim-differ':{who:'shams',t:'هاتان الزاويتان مختلفتان في النوع!'},
 caught:{who:'shams',t:G('انتبهتَ لخطئي! ساعدني أصحّحه.','انتبهتِ لخطئي! ساعديني أصحّحه.')},
 'ask-type':{who:'companion',t:'ما نوع هذه الزاوية؟'},
 'ask-why':{who:'companion',t:'لماذا أخطأ شمس؟'},
 'ask-same':{who:'companion',t:G('ماذا تلاحظ في الزاويتين؟','ماذا تلاحظين في الزاويتين؟')},
 'hint-edges':{who:'shams',t:G('ضع رأس الركن على رأس الزاوية، ثم انظر إلى الضلعين.','ضعي رأس الركن على رأس الزاوية، ثم انظري إلى الضلعين.')},
 'hint-compare':{who:'shams',t:G('قارن الفتحة بركن الدفتر: أهي أوسع منه أم أضيق؟','قارني الفتحة بركن الدفتر: أهي أوسع منه أم أضيق؟')},
 'hint-side':{who:'shams',t:G('طابق ضلعًا مع حافة الركن، وانظر أين يقع الضلع الآخر.','طابقي ضلعًا مع حافة الركن، وانظري أين يقع الضلع الآخر.')},
 'hint-each':{who:'shams',t:G('قارن كل زاوية بركن الدفتر، وانظر إلى الفتحة لا إلى الطول.','قارني كل زاوية بركن الدفتر، وانظري إلى الفتحة لا إلى الطول.')},
 'hint-gap':{who:'shams',t:G('لاحظ الفتحة بين الضلعين في كل زاوية.','لاحظي الفتحة بين الضلعين في كل زاوية.')},
 'hint-two':{who:'shams',t:G('طابق ركن الدفتر مع كل زاوية، وقارن الفتحتين.','طابقي ركن الدفتر مع كل زاوية، وقارني الفتحتين.')},
 'hint-open':{who:'shams',t:G('انظر إلى الفتحة بين الضلعين، لا إلى طولهما.','انظري إلى الفتحة بين الضلعين، لا إلى طولهما.')},
 'ok-1':{who:'shams',t:'أحسنت! الضلعان يطابقان حافتي ركن الدفتر، فالزاوية قائمة.'},
 'ok-2':{who:'shams',t:'أحسنت! فتحتها أضيق من ركن الدفتر، فهي زاوية حادة.'},
 'ok-3':{who:'shams',t:'أحسنت! فتحة المقص أوسع من ركن الدفتر، فهي زاوية منفرجة.'},
 'ok-4':{who:'shams',t:'أحسنت! (أ) حادة رغم طول ضلعيها، و(ب) منفرجة رغم قصرهما. النوع تحدده الفتحة.'},
 'ok-5':{who:'shams',t:'أحسنت! الفتحة نفسها، فالزاويتان حادتان مهما طال الضلعان.'},
 'end-say':{who:'shams',t:G('رائع! صرتَ تعرف نوع الزاوية من فتحتها.','رائع! صرتِ تعرفين نوع الزاوية من فتحتها.')},
 'end-done':{who:'companion',t:'أكملت الجولات الخمس بنجاح'}
};
const gendered=k=>typeof TX[k].t!=='string';
// Only the boy-form recordings exist for now: a girl learner hears the -m clip until the -f clip is added.
const clipOf=k=>{const b='l02-shams-'+k;if(!gendered(k))return b;return girl()&&window.MadarCoreAudio?.has?.(b+'-f')?b+'-f':b+'-m'};

/* ---------- الجولات: الرؤوس والأضلاع مقيسة من الصور الأصلية (1448×1086) ثم محوّلة إلى إحداثيات المشهد ---------- */
const place=(x,y,w,ox,oy)=>{const s=w/1448;return (px,py)=>[ox+px*s,oy+py*s]};
const W1=place(0,0,660,560,96),W2=place(0,0,602,585,150),W3=place(0,0,622,575,140);
const polar=(v,len,deg)=>[v[0]+len*Math.cos(deg*Math.PI/180),v[1]-len*Math.sin(deg*Math.PI/180)];
const cmp=(v,len,deg,label)=>({v,a:polar(v,len,0),b:polar(v,len,deg),label});
const ROUNDS=[
 {kind:'window',img:'window.webp',claim:'claim-right',shams:true,hint:'hint-edges',ok:'ok-1',
  angles:[{v:W1(1128,737),a:W1(1128,420),b:W1(840,737)}]},
 {kind:'embroidery',img:'embroidery.webp',claim:'claim-obtuse',shams:false,hint:'hint-compare',ok:'ok-2',
  ask:'ask-type',fixHint:'hint-side',options:['زاوية حادة','زاوية قائمة','زاوية منفرجة'],answer:0,
  angles:[{v:W2(720,103),a:W2(593,330),b:W2(846,330)}]},
 {kind:'scissors',img:'scissors.webp',claim:'claim-obtuse',shams:true,hint:'hint-compare',ok:'ok-3',
  angles:[{v:W3(720,568),a:W3(323,288),b:W3(1100,322)}]},
 {kind:'compare',claim:'claim-long',shams:false,hint:'hint-each',ok:'ok-4',
  ask:'ask-why',fixHint:'hint-gap',options:['لأن الزاوية (أ) قائمة','لأن نوع الزاوية يتحدد باتساع فتحتها، لا بطول ضلعيها'],answer:1,
  angles:[cmp([915,465],255,45,'أ'),cmp([655,465],112,125,'ب')]},
 {kind:'compare',claim:'claim-differ',shams:false,hint:'hint-two',ok:'ok-5',match:true,
  ask:'ask-same',fixHint:'hint-open',options:['لهما الفتحة نفسها، وكلتاهما حادة','الزاوية (أ) أكبر لأن ضلعيها أطول'],answer:0,
  angles:[cmp([895,465],260,60,'أ'),cmp([640,465],118,60,'ب')]}
];
const dirOf=(v,p)=>Math.atan2(v[1]-p[1],p[0]-v[0])*180/Math.PI;
const norm=d=>((d%360)+360)%360;
/* الضلع الذي يُوضع عليه الركن: الضلع الذي نصل منه إلى الآخر بعكس عقارب الساعة على الشاشة */
function startDir(an){const da=dirOf(an.v,an.a),db=dirOf(an.v,an.b);return norm(db-da)<=180?da:db}

/* ---------- الحفظ ---------- */
function saved(){
 madarState.labs=madarState.labs||{};const s=madarState.labs[KEY]||{};
 const arr=(x,n)=>Array.from({length:n},(_,i)=>Math.max(0,Math.min(n===5&&x===s.stars?1:99,Number(x?.[i])||0)));
 return {index:Math.max(0,Math.min(5,Number(s.index)||0)),stars:arr(s.stars,5),attempts:Array.from({length:5},(_,i)=>Math.max(0,Number(s.attempts?.[i])||0)),done:!!s.done,plays:Math.max(0,Number(s.plays)||0)};
}
function store(st){
 madarState.labs=madarState.labs||{};madarState.labs[KEY]={index:st.index,stars:st.stars.slice(),attempts:st.attempts.slice(),done:st.done,plays:st.plays};
 if(st.done){madarState.labs['angle-experiment-three']=true;madarState.labs['tried-1']=true}
 saveMadar();
}

/* ---------- نغمات قصيرة تتبع «الصوت مفعّل» ---------- */
const SOUNDS={
 ok:[['triangle',659,0,.14,.07],['triangle',988,.11,.22,.07]],
 no:[['sine',330,0,.16,.05],['sine',262,.12,.2,.045]],
 snap:[['sine',880,0,.07,.04]],
 star:[['triangle',784,0,.12,.06],['triangle',1046,.1,.14,.06],['triangle',1318,.2,.3,.05]],
 end:[['triangle',523,0,.15,.07],['triangle',659,.13,.15,.07],['triangle',784,.26,.15,.07],['triangle',1046,.39,.5,.07]]
};
let ac=null;
function tone(kind){
 const notes=SOUNDS[kind];if(!notes||!preferences.sound)return;
 try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{return}
 const t=ac.currentTime;
 for(const [type,f,at,len,vol] of notes){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(vol,t+at+.012);g.gain.exponentialRampToValueAtTime(.0001,t+at+len);
  o.connect(g).connect(ac.destination);o.start(t+at);o.stop(t+at+len+.05)}
}
const motionOff=()=>document.body.dataset.motion==='off'||document.body.classList.contains('h-motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const has=k=>!!window.MadarCoreAudio?.has?.(k);
// The first round can be drawn before the recordings are ready: show its listen buttons once they are.
window.addEventListener?.('load',()=>document.querySelectorAll('.speaker-button[data-core-managed][hidden]').forEach(x=>{if(has(x.dataset.coreClip))x.hidden=false}));

/* ---------- الرسوم ---------- */
const STAR='<svg class="sse-star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3.5l4.9 10 11 1.6-8 7.8 1.9 10.9L20 28.6l-9.8 5.2 1.9-10.9-8-7.8 11-1.6z"/></svg>';
const ICON_ROT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.1-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M17.5 2.8v4.6h-4.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V9.5L12 4l8 5.5V20h-5.5v-6h-5v6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const f1=n=>Math.round(n*10)/10;
const pts=(...p)=>p.map(q=>f1(q[0])+' '+f1(q[1])).join(' ');
function angleSvg(an,cls,i){
 const d='M'+pts(an.a)+' L'+pts(an.v)+' L'+pts(an.b);
 return '<g class="sse-angle '+(cls||'')+'" data-angle="'+i+'"><path class="sse-ray-glow" d="'+d+'"/><path class="sse-ray" d="'+d+'"'+(an.label==='ب'?' style="stroke:var(--v-accent,#d9731c)"':'')+'/><circle class="sse-vertex" cx="'+f1(an.v[0])+'" cy="'+f1(an.v[1])+'" r="9"'+(an.label==='ب'?' style="fill:var(--v-accent,#d9731c)"':'')+'/>'+
  (an.label?'<text class="sse-label" x="'+f1((an.v[0]+an.a[0])/2)+'" y="'+f1(an.v[1]+62)+'" text-anchor="middle">('+an.label+')</text>':'')+'</g>';
}
function board(strip){
 let nails='';for(const [x,y] of [[578,140],[1194,140],[578,601],[1194,601]])nails+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="url(#sse-nail)"/>';
 return '<rect x="553" y="115" width="666" height="511" rx="26" fill="url(#sse-wood)" stroke="#7a4a22" stroke-width="5"/><rect x="566" y="128" width="640" height="485" rx="18" fill="none" stroke="#f4cf98" stroke-opacity=".45" stroke-width="2"/>'+
  (strip?'<rect x="592" y="150" width="588" height="38" rx="8" fill="#f6ead0"/><rect x="592" y="150" width="588" height="38" rx="8" fill="url(#sse-stitch)"/>':'')+nails;
}
function itemSvg(r){
 const R=ROUNDS[r];let art='';
 if(R.kind==='window')art='<image href="'+IMG+R.img+'" x="560" y="96" width="660" height="495" mask="url(#sse-soft)" preserveAspectRatio="none"/>';
 if(R.kind==='embroidery')art='<g filter="url(#sse-shadow)"><image href="'+IMG+R.img+'" x="585" y="150" width="602" height="451.5" preserveAspectRatio="none"/></g>'+
  '<rect x="566" y="128" width="640" height="18" rx="9" fill="url(#sse-rod)"/>'+[630,760,886,1012,1140].map(x=>'<path d="M'+x+' 152 v-14" stroke="#6b3d18" stroke-width="5" stroke-linecap="round"/>').join('')+
  '<path d="M590 602'+Array.from({length:30},(_,i)=>' l10 0 l0 '+(i%2?14:18)+' m0 -'+(i%2?14:18)).join('')+'" stroke="#c9b38c" stroke-width="3" fill="none"/>';
 if(R.kind==='scissors')art=board(false)+'<image href="'+IMG+R.img+'" x="575" y="140" width="622" height="466.5" mask="url(#sse-soft3)" preserveAspectRatio="none"/>';
 if(R.kind==='compare')art=board(true);
 return '<g class="sse-item in" data-round="'+r+'" aria-hidden="true">'+art+R.angles.map((a,i)=>angleSvg(a,'',i)).join('')+'</g>';
}
function badgeSvg(){
 const name=girl()?'مستكشفة الزوايا':'مستكشف الزوايا';
 let ring='';for(let i=0;i<24;i++){const a=i*15*Math.PI/180,x=886+150*Math.cos(a),y=320+150*Math.sin(a);ring+='<rect x="'+f1(x-7)+'" y="'+f1(y-7)+'" width="14" height="14" transform="rotate('+(i*15+45)+' '+f1(x)+' '+f1(y)+')" fill="'+(i%2?'#b3261e':'#1d1d1b')+'"/>'}
 return '<g class="sse-badge in" aria-hidden="true">'+
  '<path d="M800 430 L760 600 L812 572 L846 616 L870 452Z M972 430 L1012 600 L960 572 L926 616 L902 452Z" fill="#b3261e" stroke="#7d1712" stroke-width="3"/>'+
  '<circle cx="886" cy="320" r="178" fill="url(#sse-gold)" stroke="#9a6a07" stroke-width="6"/><circle cx="886" cy="320" r="164" fill="none" stroke="#fff3c4" stroke-width="3" stroke-dasharray="3 9" class="sse-shine"/>'+
  '<circle cx="886" cy="320" r="132" fill="#fff6dc" stroke="#c28a12" stroke-width="4"/>'+ring+
  '<g transform="translate(0 6)"><path d="M968 368 L826 368 L922 252" fill="none" stroke="#1d4fae" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M866 368 A40 40 0 0 0 851 338" fill="none" stroke="#c28a12" stroke-width="7" stroke-linecap="round"/><circle cx="826" cy="368" r="13" fill="#b3261e" stroke="#fff" stroke-width="4"/></g>'+
  '<path d="M700 470 Q886 520 1072 470 L1092 540 Q886 592 680 540Z" fill="#b3261e" stroke="#7d1712" stroke-width="4"/>'+
  '<path d="M714 486 Q886 532 1058 486" fill="none" stroke="#f6c64a" stroke-width="3" stroke-dasharray="7 7"/>'+
  '<text x="886" y="548" text-anchor="middle" fill="#fff8e6" font-size="44" font-weight="900">'+name+'</text>'+
  '<image href="assets/palestine-completion.svg" x="1048" y="132" width="122" height="93"/>'+
  [[690,200,1],[1090,330,.8],[730,420,.7],[1040,95,.6]].map(([x,y,s],i)=>'<path class="sse-twinkle" style="animation-delay:'+(i*.3)+'s" d="M'+x+' '+(y-24*s)+' l'+(6*s)+' '+(18*s)+' l'+(18*s)+' '+(6*s)+' l-'+(18*s)+' '+(6*s)+' l-'+(6*s)+' '+(18*s)+' l-'+(6*s)+' -'+(18*s)+' l-'+(18*s)+' -'+(6*s)+' l'+(18*s)+' -'+(6*s)+'z" fill="#ffe17a"/>').join('')+
  '</g>';
}
/* حواف ناعمة للصورة دون مرشّح: تدرّج أفقي داخل قناع بتدرّج رأسي */
const feather=(id,x,y,w,h)=>'<mask id="'+id+'-v" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#sse-fv)"/></mask><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#sse-fh)" mask="url(#'+id+'-v)"/></mask>';
const DEFS='<defs>'+
 '<linearGradient id="sse-fh"><stop offset="0" stop-color="#000"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'+
 '<linearGradient id="sse-fv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'+
 feather('sse-soft',566,102,648,483)+feather('sse-soft3',580,146,612,447)+
 '<filter id="sse-shadow" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#4a2c10" flood-opacity=".35"/></filter>'+
 '<linearGradient id="sse-wood" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#c98a4b"/><stop offset=".5" stop-color="#b8743a"/><stop offset="1" stop-color="#a5652f"/></linearGradient>'+
 '<linearGradient id="sse-rod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86a33"/><stop offset="1" stop-color="#6b3d18"/></linearGradient>'+
 '<radialGradient id="sse-nail"><stop offset="0" stop-color="#f3e6c8"/><stop offset=".6" stop-color="#9c8a6a"/><stop offset="1" stop-color="#5e4c33"/></radialGradient>'+
 '<radialGradient id="sse-gold" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#f2b51e"/><stop offset="1" stop-color="#c68a0c"/></radialGradient>'+
 '<pattern id="sse-stitch" width="38" height="38" patternUnits="userSpaceOnUse" x="592" y="150"><path d="M19 7l12 12-12 12L7 19z" fill="none" stroke="#b3261e" stroke-width="4"/><path d="M19 15l4 4-4 4-4-4z" fill="#1d1d1b"/></pattern>'+
 '</defs>';
function toolSvg(){
 let rules='';for(let y=-28;y>-150;y-=28)rules+='<line class="sse-rule" x1="0" y1="'+y+'" x2="'+(170+y-4)+'" y2="'+y+'"/>';
 return '<g class="sse-tool" tabindex="0" role="img" aria-roledescription="أداة" data-tool>'+
  '<path class="sse-paper" d="M0 0 H170 L0 -170 Z"/>'+rules+'<line class="sse-margin" x1="26" y1="-2" x2="26" y2="-140"/><path class="sse-square" d="M0 -24 H24 V0"/>'+
  '<g class="sse-grip" data-grip transform="translate(104 -104)"><circle r="24"/><path d="M-9 6a10 10 0 1 1 14 2"/><path d="M5 8l1 -8 6 5"/></g>'+
  '<circle class="sse-pin" r="9"/></g>';
}

/* ---------- الواجهة ---------- */
const mounted=new WeakMap();
function compImg(kind){return girl()?IMG+'girl-'+kind+'.webp':IMG+'boy-'+kind+'.webp'}
function castHtml(){
 return '<div class="sse-cast">'+
  '<div class="sse-shams-wrap"><div class="sse-bubble" aria-live="polite"><p data-bubble></p></div><div class="sse-shams" data-mood="say" role="img" aria-label="شمس، العصفور الفلسطيني"></div><span class="sse-thought" aria-hidden="true"><i></i><i></i><i></i></span></div>'+
  '<div class="sse-comp" data-comp></div>'+
 '</div>';
}
function view(){
 return '<article class="sse" data-own-sound aria-labelledby="sse-title"><div class="sse-head"><div><span class="sse-kicker" data-kicker></span><h2 id="sse-title" tabindex="-1">اكتشف خطأ شمس</h2></div><div class="sse-stars" role="img" data-stars>'+STAR.repeat(5)+'</div></div>'+
  '<div class="sse-stage"><div class="sse-scene"><svg class="sse-svg" viewBox="0 0 '+VW+' '+VH+'" role="group" aria-labelledby="sse-scene-label">'+DEFS+'<title id="sse-scene-label">مشهد داخل البيت الفلسطيني</title><image href="'+IMG+'house.webp" x="0" y="0" width="'+VW+'" height="'+VH+'" preserveAspectRatio="xMidYMid slice"/><g data-item></g>'+toolSvg()+'</svg>'+castHtml()+'<div class="sse-end-title" data-end-title hidden><p></p></div></div>'+
  '<div class="sse-panel" data-panel></div></div></article>';
}
function mount(){
 const root=content.querySelector('.sse');if(!root)return;
 if(mounted.has(root)){mounted.get(root).paint();return}
 const $=s=>root.querySelector(s);
 const svg=$('.sse-svg'),tool=$('[data-tool]'),stage=$('.sse-stage');
 let st=saved(),ui={},pose={x:385,y:650,r:0},drawnRound=-1,timers=[];
 const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
 const R=()=>ROUNDS[st.index];

 function startRound(){
  ui=st.index>=5?{phase:'end',bubble:'end-say'}:st.stars[st.index]?{phase:'won',bubble:ROUNDS[st.index].ok}:{phase:'verdict',bubble:R().claim,prompt:'task'};
  restTool(false);
 }
 function speaker(k){const c=clipOf(k);return '<button type="button" class="speaker-button" data-core-clip="'+c+'" data-core-managed="1" aria-label="استمع" title="استمع"'+(has(c)?'':' hidden')+'>'+(typeof speakerIcon==='string'?speakerIcon:'')+'</button>'}
 function say(k){if(k&&preferences.sound&&has(clipOf(k)))window.MadarCoreAudio.play(clipOf(k))}
 function setMood(m){$('.sse-shams').dataset.mood=m}
 function act(a){const c=$('[data-comp]');c.dataset.act='';void c.offsetWidth;c.dataset.act=a;later(()=>{if(c.dataset.act===a&&a!=='trophy')c.dataset.act=''},1900)}

 function paintComp(){
  const c=$('[data-comp]'),end=ui.phase==='end',g=girl()?'girl':'boy',sig=g+(end?'-end':'');
  if(c.dataset.sig===sig)return;c.dataset.sig=sig;
  c.style.cssText=g==='girl'?'--ax:29.3%;--ay:35.7%;--hx:50.8%;--hy:30.3%':'--ax:35.3%;--ay:36.5%;--hx:58.5%;--hy:32%';
  const alt=g==='girl'?'رفيقتك المستكشفة':'رفيقك المستكشف';
  c.innerHTML=end?'<img src="'+compImg('trophy')+'" alt="'+alt+' تحمل كأس الإنجاز'.replace(' تحمل',g==='girl'?' تحمل':' يحمل')+'" decoding="async">':
   '<img class="sse-l-body" src="'+compImg('point-body')+'" alt="'+alt+(g==='girl'?' تشير':' يشير')+' إلى الزاوية" decoding="async"><img class="sse-l-head" src="'+compImg('point-head')+'" alt="" decoding="async"><img class="sse-l-arm" src="'+compImg('point-arm')+'" alt="" decoding="async">';
 }
 function paintHead(glow){
  $('[data-kicker]').textContent=st.index>=5?'الزاوية وأنواعها':'الجولة '+ar(st.index+1)+' من '+ar(5);
  const lit=st.stars.filter(Boolean).length,box=$('[data-stars]');box.setAttribute('aria-label','النجوم: '+ar(lit)+' من '+ar(5));
  [...box.children].forEach((s,i)=>{s.classList.toggle('lit',!!st.stars[i]);if(glow===i&&!motionOff()){s.classList.remove('glow');void s.getBoundingClientRect();s.classList.add('glow')}});
 }
 function paintItem(){
  const item=$('[data-item]'),key=st.index>=5?'end':st.index;
  if(drawnRound===key&&item.childElementCount)return;drawnRound=key;
  item.innerHTML=st.index>=5?badgeSvg():itemSvg(st.index);
  tool.style.display=st.index>=5?'none':'';
  preload();
 }
 function paintBubble(){
  const p=$('[data-bubble]');const html=T(TX[ui.bubble].t);
  if(p.dataset.k!==ui.bubble+girl()){p.dataset.k=ui.bubble+girl();p.textContent=html;const b=$('.sse-bubble');b.querySelector('.speaker-button')?.remove();b.insertAdjacentHTML('beforeend',speaker(ui.bubble));if(!motionOff()){b.classList.remove('say');void b.offsetWidth;b.classList.add('say')}}
 }
 function btn(label,attrs,cls){return '<button type="button" class="button'+(cls?' '+cls:'')+'" '+attrs+'>'+label+'</button>'}
 function paintPanel(){
  const panel=$('[data-panel]');let h='';
  if(ui.phase==='end'){
   h='<div class="sse-row">'+btn(T(G('أكمل الدرس','أكملي الدرس')),'data-act="next-activity"')+btn('ألعب من جديد','data-act="replay"','secondary')+'</div>';
  }else{
   const r=R();
   if(ui.prompt)h+='<p class="sse-prompt'+(ui.hint?' hint':'')+'" role="status">'+speaker(ui.prompt)+'<span>'+T(TX[ui.prompt].t)+'</span></p>';
   if(ui.phase==='verdict'||ui.phase==='fix'){
    const two=r.angles.length>1;
    h+='<div class="sse-row sse-tools">'+r.angles.map((a,i)=>btn(two?T(G('طابق على ('+a.label+')','طابقي على ('+a.label+')')):T(G('طابق الركن','طابقي الركن')),'data-act="align" data-i="'+i+'"','secondary')).join('')+
     btn(ICON_ROT,'data-act="rotate" aria-label="'+T(G('أدر الركن','أديري الركن'))+'" title="'+T(G('أدر الركن','أديري الركن'))+'"','secondary sse-icon')+
     btn(ICON_BACK,'data-act="rest" aria-label="'+T(G('أعد الركن إلى مكانه','أعيدي الركن إلى مكانه'))+'" title="'+T(G('أعد الركن إلى مكانه','أعيدي الركن إلى مكانه'))+'"','secondary sse-icon')+'</div>';
   }
   if(ui.phase==='verdict')h+='<div class="sse-row sse-verdict">'+btn('شمس مصيب','data-act="verdict" data-v="1"','secondary')+btn('شمس مخطئ','data-act="verdict" data-v="0"','secondary')+'</div>';
   if(ui.phase==='fix')h+='<div class="sse-row sse-opts">'+r.options.map((o,i)=>btn(o,'data-act="fix" data-i="'+i+'"','secondary')).join('')+'</div>';
   if(ui.phase==='won')h+='<div class="sse-row">'+btn(st.index===4?T(G('شاهد إنجازك','شاهدي إنجازك')):'الجولة التالية','data-act="advance"')+'</div>';
  }
  panel.innerHTML=h;
 }
 function paintEnd(){
  const t=$('[data-end-title]');t.hidden=ui.phase!=='end';
  if(ui.phase==='end')t.querySelector('p').textContent=T(TX['end-done'].t);
 }
 function paint(){
  layout();paintHead();paintItem();paintComp();paintBubble();paintPanel();paintEnd();placeTool(false);
  if(ui.phase==='end')setMood('happy');
 }
 function focusFirst(sel){const b=$(sel);if(b)b.focus({preventScroll:true})}

 /* ---------- المنطق ---------- */
 function award(){
  const i=st.index,first=!st.stars[i];st.stars[i]=1;store(st);
  ui={phase:'won',bubble:R().ok};paint();paintHead(first?i:undefined);
  setMood('happy');act('cheer');tone(first?'star':'ok');say(R().ok);
  if(R().match)later(matchAngles,500);
  focusFirst('[data-act=advance]');
 }
 function miss(hintKey,el){
  st.attempts[st.index]++;store(st);
  ui.prompt=hintKey;ui.hint=true;paintPanel();
  setMood('think');act('ponder');tone('no');say(hintKey);
  if(el){const b=$('[data-act="'+el.dataset.act+'"][data-'+(el.dataset.v!==undefined?'v="'+el.dataset.v:'i="'+el.dataset.i)+'"]');if(b){b.classList.add('sse-wrong');b.focus({preventScroll:true});later(()=>b.classList.remove('sse-wrong'),500)}}
  later(()=>{if($('.sse-shams').dataset.mood==='think')setMood('idle')},2600);
 }
 function verdict(v,el){
  const r=R(),right=(v==='1')===r.shams;
  if(!right)return miss(r.hint,el);
  if(r.shams)return award();
  ui={phase:'fix',bubble:'caught',prompt:r.ask};paint();setMood('oops');act('cheer');tone('ok');say('caught');
  later(()=>{if(ui.phase==='fix')setMood('idle')},900);
  focusFirst('[data-act=fix]');
 }
 function fix(i,el){const r=R();if(Number(i)===r.answer)return award();miss(r.fixHint,el)}
 function advance(){
  stopAudio?.();st.index++;
  if(st.index>=5){st.done=true;st.plays++;store(st);ui={phase:'end',bubble:'end-say'};drawnRound=-1;paint();setMood('happy');act('trophy');tone('end');sparkle();say('end-say');focusFirst('[data-act=next-activity]');return}
  store(st);startRound();paint();roundIntro();$('#sse-title').focus({preventScroll:true});
 }
 function replay(){
  stopAudio?.();st.index=0;st.stars=[0,0,0,0,0];store(st);drawnRound=-1;startRound();paint();roundIntro();$('#sse-title').focus({preventScroll:true});
 }
 function roundIntro(){setMood('say');act('present');later(()=>{if($('.sse-shams').dataset.mood==='say')setMood('idle')},1600)}
 function goNext(){stopAudio?.();if(parent!==window&&typeof tellHost==='function')tellHost('navigate',{target:NEXT});else location.hash=NEXT}
 function sparkle(){
  if(motionOff())return;const box=$('.sse-scene');let s='<div class="sse-sparks">';
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2;s+='<i style="left:53%;top:33%;--dx:'+Math.round(Math.cos(a)*(120+i%3*40))+'px;--dy:'+Math.round(Math.sin(a)*(90+i%4*30))+'px;animation-delay:'+(i%5*.08)+'s"></i>'}
  box.insertAdjacentHTML('beforeend',s+'</div>');later(()=>box.querySelector('.sse-sparks')?.remove(),1800);
 }
 /* بعد نجاح الجولة الخامسة: تنتقل الزاوية (ب) فوق (أ) لتظهر الفتحة نفسها */
 function matchAngles(){
  const g=$('[data-item] [data-angle="1"]');if(!g)return;const [A,B]=R().angles;
  const dx=A.v[0]-B.v[0],dy=A.v[1]-B.v[1];
  g.querySelector('.sse-label')?.remove();
  if(motionOff()){g.setAttribute('transform','translate('+f1(dx)+' '+f1(dy)+')');return}
  const t0=performance.now(),dur=1400;
  (function step(t){const k=Math.min(1,(t-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;g.setAttribute('transform','translate('+f1(dx*e)+' '+f1(dy*e)+')');if(k<1&&g.isConnected)requestAnimationFrame(step);else g.classList.add('sse-signal')})(t0);
 }

 /* ---------- ركن الدفتر: سحب وتدوير ومطابقة بإحداثيات المشهد ---------- */
 function placeTool(glide){
  tool.classList.toggle('glide',!!glide);
  tool.style.transition=glide&&!motionOff()?'transform .5s cubic-bezier(.3,1.2,.5,1)':'none';
  tool.style.transform='translate('+f1(pose.x)+'px,'+f1(pose.y)+'px) rotate('+f1(pose.r)+'deg)';
  tool.setAttribute('aria-label','ركن الدفتر');
 }
 function restTool(glide){const b=box();pose={x:Math.max(b[0]+30,385),y:Math.min(b[1]+b[3]-40,650),r:0};placeTool(glide)}
 const near=(a,b)=>{let d=norm(a-b);return d>180?d-360:d};
 function align(i){
  const an=R().angles[i];if(!an)return;
  const target=-startDir(an),r=pose.r+near(target,pose.r);
  pose={x:an.v[0],y:an.v[1],r};placeTool(true);tone('snap');
  tool.classList.remove('snap');void tool.getBoundingClientRect();tool.classList.add('snap');
 }
 function snap(){
  if(st.index>=5)return;let best=null;
  for(const an of R().angles){const d=Math.hypot(an.v[0]-pose.x,an.v[1]-pose.y);if(d<30&&(!best||d<best.d))best={d,an}}
  if(!best)return;pose.x=best.an.v[0];pose.y=best.an.v[1];
  const s=-startDir(best.an);if(Math.abs(near(s,pose.r))<6)pose.r=pose.r+near(s,pose.r);
  placeTool(false);tone('snap');
 }
 function toSvg(e){const m=svg.getScreenCTM();if(!m)return {x:0,y:0};const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return {x:p.x,y:p.y}}
 function box(){return (svg.getAttribute('viewBox')||'0 0 '+VW+' '+VH).split(/\s+/).map(Number)}
 function clamp(){const b=box();pose.x=Math.max(b[0]+10,Math.min(b[0]+b[2]-10,pose.x));pose.y=Math.max(b[1]+10,Math.min(b[1]+b[3]-10,pose.y))}
 let drag=null;
 tool.addEventListener('pointerdown',e=>{
  if(e.button>0)return;e.preventDefault();tool.focus({preventScroll:true});
  const p=toSvg(e),rot=!!e.target.closest('[data-grip]');
  drag={id:e.pointerId,rot,ox:p.x-pose.x,oy:p.y-pose.y,a0:Math.atan2(p.y-pose.y,p.x-pose.x)*180/Math.PI-pose.r};
  try{tool.setPointerCapture(e.pointerId)}catch{}tool.classList.add('dragging');placeTool(false);
 });
 tool.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;const p=toSvg(e);
  if(drag.rot)pose.r=Math.atan2(p.y-pose.y,p.x-pose.x)*180/Math.PI-drag.a0;else{pose.x=p.x-drag.ox;pose.y=p.y-drag.oy;clamp()}
  placeTool(false);
 });
 const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;tool.classList.remove('dragging');snap()};
 tool.addEventListener('pointerup',endDrag);tool.addEventListener('pointercancel',endDrag);
 tool.addEventListener('keydown',e=>{
  const k=e.key,step=e.shiftKey?40:12;let used=true;
  if(k==='ArrowLeft')pose.x-=step;else if(k==='ArrowRight')pose.x+=step;else if(k==='ArrowUp')pose.y-=step;else if(k==='ArrowDown')pose.y+=step;
  else if(k==='PageUp'||k==='['||k==='q')pose.r-=5;else if(k==='PageDown'||k===']'||k==='e')pose.r+=5;else if(k==='Enter'||k===' ')align(0);else used=false;
  if(used){e.preventDefault();clamp();if(k!=='Enter'&&k!==' '){placeTool(false);snap()}}
 });

 /* ---------- الأزرار ---------- */
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||!root.contains(b)||b.disabled)return;const a=b.dataset.act;
  if(a==='verdict')verdict(b.dataset.v,b);
  else if(a==='fix')fix(b.dataset.i,b);
  else if(a==='align')align(Number(b.dataset.i)||0);
  else if(a==='rotate'){pose.r-=15;placeTool(true);later(snap,520)}
  else if(a==='rest')restTool(true);
  else if(a==='advance')advance();
  else if(a==='replay')replay();
  else if(a==='next-activity')goNext();
 });

 /* ---------- المقاس: صف للشخصيات فوق المشهد على الهاتف ---------- */
 function layout(){
  const phone=root.clientWidth<640||document.body.dataset.device==='phone';
  if(phone===stage.hasAttribute('data-phone'))return;
  stage.toggleAttribute('data-phone',phone);
  svg.setAttribute('viewBox',phone?PHONE_BOX.join(' '):'0 0 '+VW+' '+VH);
  if(pose.x<box()[0]+20||pose.y>box()[1]+box()[3]-20)restTool(false);
 }
 if(window.ResizeObserver)new ResizeObserver(()=>layout()).observe(root);
 /* تحميل مسبق للجولة الحالية والتالية فقط */
 function preload(){for(const i of [st.index,st.index+1]){const r=ROUNDS[i];if(r?.img){const im=new Image();im.src=IMG+r.img}}if(st.index>=3){const im=new Image();im.src=compImg('trophy')}}

 const api={paint,root};
 mounted.set(root,api);
 startRound();paint();roundIntro();
}

/* ---------- المسار والربط بالموقع ---------- */
const onRoute=()=>location.hash===ROUTE;
const beforeGeneric=genericLesson;
genericLesson=function(index,stage){return index===1&&stage==='experiment'?view():beforeGeneric(index,stage)};
// angle-lab.js يستدعي syncAngleExperiment بعد كل عرض؛ نوجّهها إلى اللعبة بدل المختبر السابق.
syncAngleExperiment=function(){
 if(!onRoute())return;
 if(!content.querySelector('.sse')){content.innerHTML=view();syncCompanionAssets?.()}
 mount();
};
const applyBefore=applyPreferences;
applyPreferences=function(...args){const r=applyBefore.apply(this,args);if(onRoute())mounted.get(content.querySelector('.sse'))?.paint();return r};
new MutationObserver(list=>{if(!onRoute()||!list.some(m=>m.oldValue!==document.body.getAttribute(m.attributeName)))return;mounted.get(content.querySelector('.sse'))?.paint()}).observe(document.body,{attributes:true,attributeOldValue:true,attributeFilter:['data-companion','data-device']});
window.ShamsError={rounds:ROUNDS,texts:TX,clipOf,startDir};
if(onRoute())syncAngleExperiment();
})();
