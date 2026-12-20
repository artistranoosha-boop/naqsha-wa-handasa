/* «أبحر بمثلثك» (محاكاة شراع قارب الصيد في ميناء غزة): مرحلة الاستكشاف في الدرس الرابع (المثلث).
   تحلّ محل «صِل واكتشف / وصل المدن» في المسار نفسه #lesson/geometry/3/explore، ويبقى triExplore في triangle-lesson.js دون حذف.
   رأسان ثابتان على الصارية (أ، ب) ورأس ثالث يتبع طرف الحبل (ج). يُحكم على تكوّن المثلث بالمحدِّد الهندسي لإحداثيات SVG،
   لا بشكل الصورة: إذا اقترب الرأس من امتداد الصارية التقطه الخط فعلًا فصار المحدِّد صفرًا.
   الصور (الميناء والقارب والرفيق وشمس والعلم) طبقات مستقلة، والشراع والأضلاع والرؤوس والحبل مرسومة حيّة بـ SVG.
   تحفظ تقدّمها في madarState.labs['sail-triangle']، وعند الإتمام تعلّم مرحلة الاستكشاف في مسودة الدرس كما كانت تفعل «وصل المدن». */
(function(){
'use strict';
const KEY='sail-triangle',ROUTE='#lesson/geometry/3/explore',NEXT='#lesson/geometry/3/explain';
const IMG='assets/game/sail/',CAST='assets/game/shams-error/',VW=1672,VH=941,PHONE_BOX=[300,70,1020,760];
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const girl=()=>document.body.dataset.companion==='girl';
const G=(m,f)=>({m,f});
const T=x=>typeof x==='string'?x:(girl()?x.f:x.m);

/* ---------- الحوار ومعرّفات التسجيلات (assets/audio/l04-sail-*.mp3) ---------- */
const TX={
 intro:{who:'shams',t:'هذا قارب صيد في ميناء غزة. يريد الصياد أن يُبحر، لكنّ شراعه يحتاج إلى مساعدتنا!'},
 start:{who:'comp',t:'بالتأكيد! هيّا نجرّب تحريك الحبل.'},
 guide:{who:'shams',t:G('أمسكْ طرف الحبل الذهبي، وحرّكه بعيدًا عن الصارية.','أمسكي طرف الحبل الذهبي، وحرّكيه بعيدًا عن الصارية.')},
 line:{who:'shams',t:G('تأمّلِ النقاط الثلاث؛ إنها على خطّ واحد. هل تكوّن مثلثًا؟','تأمّلي النقاط الثلاث؛ إنها على خطّ واحد. هل تكوّن مثلثًا؟')},
 triangle:{who:'comp',t:'رائع! تكوّن مثلث، وأصبح للشراع ثلاثة أضلاع وثلاثة رؤوس!'},
 again:{who:'shams',t:G('هل نستطيع تكوين مثلث آخر؟ غيّرْ موضع الرأس الثالث.','هل نستطيع تكوين مثلث آخر؟ غيّري موضع الرأس الثالث.')},
 far:{who:'shams',t:G('جرّبْ موضعًا أبعد، ليتغيّر شكل الشراع.','جرّبي موضعًا أبعد، ليتغيّر شكل الشراع.')},
 discover:{who:'comp',t:'تغيّر شكل المثلث، لكن بقي له ثلاثة أضلاع وثلاثة رؤوس!'},
 tryline:{who:'shams',t:G('والآن، هل تستطيع أن تضع النقاط الثلاث على خطّ واحد؟ ماذا يحدث للشراع؟','والآن، هل تستطيعين أن تضعي النقاط الثلاث على خطّ واحد؟ ماذا يحدث للشراع؟')},
 ask:{who:'shams',t:G('متى يتكوّن المثلث؟ اخترْ ما يُكمل الجملة.','متى يتكوّن المثلث؟ اختاري ما يُكمل الجملة.')},
 no:{who:'shams',t:G('تذكّرْ: حين وقعت النقاط على خطّ واحد، بقي الشراع بلا مثلث.','تذكّري: حين وقعت النقاط على خطّ واحد، بقي الشراع بلا مثلث.')},
 summary:{who:'shams',t:G('أحسنتَ! نكوّن مثلثًا عندما نصل ثلاث نقاط لا تقع على استقامة واحدة.','أحسنتِ! نكوّن مثلثًا عندما نصل ثلاث نقاط لا تقع على استقامة واحدة.')},
 end:{who:'comp',t:'هيّا نُبحر نحو اكتشاف جديد!'}
};
/* سطور الرفيق بصوت الطفل أو الطفلة (أزواج في core-audio.js)، وسطور شمس الموجّهة للمتعلّم بصيغتين */
const NARRATION=new Set(['intro','guide','again','tryline','ask']);
const clipOf=k=>'l04-sail-'+k+(typeof TX[k].t==='string'?'':(girl()?'-f':'-m'));

/* ---------- الهندسة: إحداثيات داخل طبقة القارب (نفس وحدات المشهد 1672×941 قبل الإبحار) ---------- */
const MAST_X=797,A={x:MAST_X,y:178},B={x:MAST_X,y:566},CLEAT={x:1132,y:601};
const REST={x:MAST_X,y:372};               // طرف الحبل مربوط على الصارية في البداية: النقاط على خط واحد
const BOUNDS={x0:440,x1:1120,y0:150,y1:600};
const SNAP=24,GAP=46,DIFF=95;               // التقاط الخط، وأقل مسافة من الرأسين الثابتين، والفرق بين مثلثين
const det=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const area=c=>Math.abs(det(A,B,c))/2;
/* يضبط موضع الرأس الثالث: داخل منطقة الشراع، ويلتقطه خط الصارية عند الاقتراب، ولا ينطبق على رأس ثابت */
function normalize(p){
 let x=Math.max(BOUNDS.x0,Math.min(BOUNDS.x1,p.x)),y=Math.max(BOUNDS.y0,Math.min(BOUNDS.y1,p.y));
 if(Math.abs(x-MAST_X)<SNAP)x=MAST_X;
 for(const V of [A,B]){const dx=x-V.x,dy=y-V.y,d=Math.hypot(dx,dy);
  if(d<GAP){if(x===MAST_X){y=V.y+(dy>=0?GAP:-GAP);if(y<BOUNDS.y0||y>BOUNDS.y1)y=V.y+(dy>=0?-GAP:GAP)}else{const k=GAP/(d||1);x=V.x+dx*k;y=V.y+dy*k;if(Math.abs(x-MAST_X)<SNAP)x=MAST_X+(dx>=0?SNAP:-SNAP);
   if(y<BOUNDS.y0||y>BOUNDS.y1){y=Math.max(BOUNDS.y0,Math.min(BOUNDS.y1,y));x=V.x+(dx>=0?1:-1)*Math.sqrt(GAP*GAP-(y-V.y)*(y-V.y))}}}}
 return {x:Math.round(x*10)/10,y:Math.round(y*10)/10};
}
const isTriangle=c=>det(A,B,c)!==0;
/* مثلث مختلف: ابتعد الرأس الثالث عن موضعه في المثلث الأول، أو انتقل إلى الجهة الأخرى من الصارية */
const different=(c,first)=>!!first&&(Math.hypot(c.x-first.x,c.y-first.y)>=DIFF||Math.sign(c.x-MAST_X)!==Math.sign(first.x-MAST_X));
function sides(c){const L=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);return [L(A,B),L(B,c),L(c,A)]}

/* ---------- الحفظ ---------- */
function saved(){
 madarState.labs=madarState.labs||{};const s=madarState.labs[KEY]||{};
 const pt=p=>p&&Number.isFinite(+p.x)&&Number.isFinite(+p.y)?normalize({x:+p.x,y:+p.y}):null;
 const first=pt(s.first),last=pt(s.last);
 const st={seenTriangle:!!s.seenTriangle&&!!first,seenDifferent:!!s.seenDifferent,seenLine:!!s.seenLine,concluded:!!s.concluded,done:!!s.done,first,last,plays:Math.max(0,Number(s.plays)||0)};
 if(!st.seenTriangle){st.seenDifferent=false}
 if(!(st.seenTriangle&&st.seenDifferent&&st.seenLine)){st.concluded=false}
 if(!st.concluded)st.done=false;
 return st;
}
function store(st){
 madarState.labs=madarState.labs||{};
 madarState.labs[KEY]={seenTriangle:st.seenTriangle,seenDifferent:st.seenDifferent,seenLine:st.seenLine,concluded:st.concluded,done:st.done,first:st.first,last:st.last,plays:st.plays};
 if(st.done){const d=madarState.drafts=madarState.drafts||{};const t=d.triangleV1;if(t&&t.version===1&&t.explore){t.explore.sets=[true,true];t.explore.mode=1}}
 saveMadar();
}

/* ---------- المؤثرات الصوتية والبيئة البحرية: WebAudio تتبع «الصوت مفعّل»، وتنخفض أثناء الحوار، وتتوقف مع أي انتقال ---------- */
let ac=null,noiseBuf=null,master=null,sea=null,ropeVoice=null,duck=1;const live=new Set();
function ctx(){if(!preferences.sound)return null;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=1;master.connect(ac.destination)}if(ac.state==='suspended')ac.resume()}catch{return null}return ac}
function noise(c){if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=noiseBuf.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.6+b*2.2}}const s=c.createBufferSource();s.buffer=noiseBuf;s.loop=true;return s}
function keep(n,t0,t1){live.add(n);n.onended=()=>live.delete(n);n.start(t0);if(t1)n.stop(t1)}
function note(type,f,at,dur,vol,glide){const c=ctx();if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);keep(o,t,t+dur+.05)}
/* ضجيج مُرشَّح بغلاف زمني: نسيم، وقماش، وماء */
function swish(at,dur,vol,type,freq,q,shape){
 const c=ctx();if(!c)return;const t=c.currentTime+at,s=noise(c),f=c.createBiquadFilter(),g=c.createGain();f.type=type;f.frequency.setValueAtTime(freq[0],t);if(freq[1])f.frequency.exponentialRampToValueAtTime(freq[1],t+dur);f.Q.value=q;
 g.gain.setValueAtTime(.0001,t);
 if(shape==='flap'){for(let k=0;k<dur*11;k++){const u=t+k/11;g.gain.setValueAtTime(.0001,u);g.gain.linearRampToValueAtTime(vol*(1-k/(dur*11))+vol*.2,u+.025);g.gain.exponentialRampToValueAtTime(.0001,u+.08)}}
 else{g.gain.exponentialRampToValueAtTime(vol,t+dur*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
 s.connect(f).connect(g).connect(master);keep(s,t,t+dur+.05);
}
/* أمواج هادئة متواصلة: ضجيج منخفض الترددات يتنفّس ببطء */
function seaStart(){
 const c=ctx();if(!c||sea)return;const s=noise(c),f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(),out=c.createGain();
 f.type='lowpass';f.frequency.value=520;f.Q.value=.4;g.gain.value=.028;lfo.frequency.value=.11;lg.gain.value=.02;lfo.connect(lg).connect(g.gain);
 out.gain.setValueAtTime(0,c.currentTime);out.gain.linearRampToValueAtTime(duck,c.currentTime+2.5);
 s.connect(f).connect(g).connect(out).connect(master);keep(s,c.currentTime);keep(lfo,c.currentTime);sea={s,lfo,out};
}
function seaDuck(v){duck=v;if(sea&&ac)sea.out.gain.setTargetAtTime(v,ac.currentTime,.25)}
/* احتكاك الحبل أثناء السحب: شدّته تتبع سرعة اليد */
function ropeRub(speed){
 const c=ctx();if(!c)return;
 if(!ropeVoice){const s=noise(c),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=1300;f.Q.value=2.2;g.gain.value=0;s.connect(f).connect(g).connect(master);keep(s,c.currentTime);ropeVoice={s,f,g}}
 const v=Math.min(.05,speed*.0012);ropeVoice.g.gain.setTargetAtTime(v,c.currentTime,.03);ropeVoice.f.frequency.setTargetAtTime(1000+Math.min(900,speed*14),c.currentTime,.05);
}
function ropeStop(){if(ropeVoice&&ac)ropeVoice.g.gain.setTargetAtTime(0,ac.currentTime,.06)}
const FX={
 click:()=>note('sine',1250,0,.05,.025),
 cloth:()=>swish(0,.45,.05,'bandpass',[2200,900],1.1,'flap'),
 breeze:()=>swish(0,1.6,.06,'bandpass',[380,1400],.8),
 ok:()=>{note('triangle',784,.05,.25,.055);note('triangle',1175,.16,.35,.05);note('sine',1568,.3,.6,.03)},
 flutter:()=>swish(0,.55,.035,'bandpass',[2600],1.2,'flap'),
 sail:()=>{swish(0,2.6,.05,'lowpass',[900,500],.6);swish(.3,2,.025,'bandpass',[1800,1100],1.4)},
 cheer:()=>{[523,659,784,1046].forEach((f,i)=>note('triangle',f,i*.13,.42,.055));note('sine',1568,.55,.8,.035)},
 star:()=>{note('triangle',1568,0,.5,.03);note('sine',2093,.08,.7,.025)}
};
function fx(k){if(onRoute())try{FX[k]?.()}catch{}}
function stopAll(){for(const n of live){try{n.stop()}catch{}}live.clear();sea=null;ropeVoice=null}
addEventListener('hashchange',()=>{if(!onRoute())stopAll()});addEventListener('pagehide',stopAll);
addEventListener('message',e=>{if(e.data?.madar&&e.data.type==='quiet')stopAll()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});
/* خفض صوت البحر أثناء أي تسجيل حواري على هذه الصفحة */
const realPlay=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(...a){if(onRoute()&&sea){seaDuck(.25);const up=()=>{seaDuck(1)};this.addEventListener('ended',up,{once:true});this.addEventListener('pause',up,{once:true});this.addEventListener('error',up,{once:true})}return realPlay.apply(this,a)};

const motionOff=()=>document.body.dataset.motion==='off'||document.body.classList.contains('h-motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionLow=()=>motionOff()||document.body.dataset.motion==='reduced'||document.body.classList.contains('reduce-motion');
const has=k=>!!window.MadarCoreAudio?.has?.(k);

/* ---------- المشهد ---------- */
const f1=n=>Math.round(n*10)/10;
const STAR='<svg class="sl-star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3.5l4.9 10 11 1.6-8 7.8 1.9 10.9L20 28.6l-9.8 5.2 1.9-10.9-8-7.8 11-1.6z"/></svg>';
const DEFS='<defs>'+
 '<linearGradient id="sl-mast" x1="0" x2="1"><stop offset="0" stop-color="#6e3b17"/><stop offset=".45" stop-color="#d9a466"/><stop offset=".7" stop-color="#b47a41"/><stop offset="1" stop-color="#5d3011"/></linearGradient>'+
 '<linearGradient id="sl-cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf4"/><stop offset=".55" stop-color="#f7ead0"/><stop offset="1" stop-color="#e2c796"/></linearGradient>'+
 '<radialGradient id="sl-belly" gradientUnits="userSpaceOnUse" cx="640" cy="360" r="220"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="#fff8e6" stop-opacity=".2"/><stop offset="1" stop-color="#b98d52" stop-opacity=".38"/></radialGradient>'+
 '<pattern id="sl-tatreez" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#f6ead0"/><path d="M11 3l8 8-8 8-8-8z" fill="none" stroke="#b3261e" stroke-width="2.6"/><path d="M11 8l3 3-3 3-3-3z" fill="#1d1d1b"/></pattern>'+
 '<clipPath id="sl-sailclip"><path data-sail-clip d="M0 0"/></clipPath>'+
 '<linearGradient id="sl-rope" x1="0" x2="1"><stop offset="0" stop-color="#c79a5e"/><stop offset="1" stop-color="#9c6b35"/></linearGradient>'+
 '<radialGradient id="sl-glow"><stop offset="0" stop-color="#fff6b0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="sl-sea-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
 '</defs>';
function wavePath(y,amp,len,count){let d='M-40 '+y;for(let i=0;i<count;i++){const x=-40+i*len;d+=' q'+f1(len/4)+' '+(-amp)+' '+f1(len/2)+' 0 t'+f1(len/2)+' 0'}return d}
function seaSvg(){
 /* لمعان متحرك خفيف فوق صورة البحر نفسها؛ لا يغطي القارب */
 let s='<g class="sl-sea" aria-hidden="true">';
 const rows=[[470,3,90,.16,'a'],[560,4,120,.14,'b'],[680,5,150,.12,'a'],[810,6,190,.1,'b'],[900,6,220,.09,'a']];
 for(const [y,amp,len,op,dir] of rows)s+='<path class="sl-wave sl-wave-'+dir+'" d="'+wavePath(y,amp,len,Math.ceil(1800/len)+2)+'" stroke="#fff" stroke-opacity="'+op+'" stroke-width="2.2" fill="none"/>';
 return s+'</g>';
}
function flagSvg(){
 /* علم العلبة مرآويًا ليرفرف نحو مقدّمة القارب مع الريح الآتية من الخلف؛ المثلث الأحمر يبقى عند السارية */
 return '<g class="sl-flag-pos" transform="translate('+(MAST_X+11)+' 118) scale(-1.15 1.15)"><g class="sl-flag"><image href="assets/palestine-completion.svg" x="0" y="0" width="84" height="64"/></g></g>';
}
function view(){
 return '<article class="sl" data-own-sound aria-labelledby="sl-title"><div class="sl-head"><div><span class="sl-kicker">المثلث · الاستكشاف</span><h2 id="sl-title" tabindex="-1">أبحر بمثلثك</h2></div><div class="sl-stars" role="img" data-stars>'+STAR.repeat(3)+'</div></div>'+
 '<div class="sl-stage"><div class="sl-scene"><svg class="sl-svg" viewBox="0 0 '+VW+' '+VH+'" role="group" aria-labelledby="sl-scene-label">'+DEFS+'<title id="sl-scene-label">قارب صيد في ميناء غزة، وشراعه بين الصارية وطرف الحبل</title>'+
 '<image href="'+IMG+'harbor.webp" x="0" y="0" width="'+VW+'" height="'+VH+'" preserveAspectRatio="none"/>'+seaSvg()+
 '<g class="sl-voyage" data-voyage><g class="sl-wake" data-wake aria-hidden="true"><ellipse cx="1150" cy="738" rx="70" ry="9"/><ellipse cx="1215" cy="742" rx="48" ry="6"/><ellipse cx="1268" cy="745" rx="30" ry="4"/></g>'+
  '<g class="sl-bob" data-bob>'+
   '<path class="sl-mast" d="M'+MAST_X+' 628 V112" stroke="url(#sl-mast)" stroke-width="15" stroke-linecap="round"/><circle cx="'+MAST_X+'" cy="110" r="8" fill="#d5a33b"/>'+flagSvg()+
   '<g data-sail><path class="sl-limp" data-limp d="M0 0"/>'+
    '<g clip-path="url(#sl-sailclip)" class="sl-cloth-g" data-cloth><path data-poly class="sl-cloth" fill="url(#sl-cloth)" d="M0 0"/><path data-seams class="sl-seams" d="M0 0"/><path data-poly class="sl-belly" fill="url(#sl-belly)" d="M0 0"/><path data-poly class="sl-hem" d="M0 0"/></g>'+
    '<path class="sl-line" data-line d="M0 0"/>'+
    '<g class="sl-sides" data-sides><line data-side="0"/><line data-side="1"/><line data-side="2"/></g></g>'+
   '<image class="sl-hull" href="'+IMG+'boat.webp" x="380" y="552" width="820" height="202.5" preserveAspectRatio="none"/>'+
   '<path class="sl-rope-shadow" data-rope-shadow d="M0 0"/><path class="sl-rope" data-rope d="M0 0"/><path class="sl-rope-twist" data-rope-twist d="M0 0"/><circle class="sl-cleat" cx="'+CLEAT.x+'" cy="'+CLEAT.y+'" r="6"/>'+
   '<rect class="sl-touch" data-touch x="'+BOUNDS.x0+'" y="'+BOUNDS.y0+'" width="'+(BOUNDS.x1-BOUNDS.x0)+'" height="'+(BOUNDS.y1-BOUNDS.y0)+'" rx="20"/>'+
   '<g class="sl-vertices" data-vertices><g class="sl-v" data-v="0" transform="translate('+A.x+' '+A.y+')"><circle r="11"/><text y="5" text-anchor="middle"></text></g><g class="sl-v" data-v="1" transform="translate('+B.x+' '+B.y+')"><circle r="11"/><text y="5" text-anchor="middle"></text></g></g>'+
   '<g class="sl-handle" data-handle tabindex="0" role="button" aria-label="طرف الحبل، الرأس الثالث للشراع"><circle class="sl-halo" r="34" fill="url(#sl-glow)"/><circle class="sl-ring" r="25"/><circle class="sl-knot" r="13"/><text class="sl-num" y="5" text-anchor="middle"></text></g>'+
  '</g></g>'+
  '<g class="sl-water-front" aria-hidden="true"><path class="sl-wave sl-wave-a" d="'+wavePath(752,5,70,30)+'" stroke="#e9fbff" stroke-opacity=".55" stroke-width="3" fill="none"/></g>'+
 '</svg>'+
 '<div class="sl-cast"><div class="sl-shams-wrap"><div class="sl-bubble" aria-live="polite"><p data-bubble></p></div><div class="sl-shams" data-mood="say" role="img" aria-label="شمس، العصفور الفلسطيني"></div></div>'+
 '<div class="sl-comp-wrap"><div class="sl-comp-say" data-comp-say hidden><p></p></div><div class="sl-comp" data-comp></div></div></div>'+
 '<div class="sl-tray" data-tray></div></div></div></article>';
}

/* ---------- التركيب ---------- */
const mounted=new WeakMap();
const compImg=k=>CAST+(girl()?'girl-':'boy-')+k+'.webp';
function mount(){
 const root=content.querySelector('.sl');if(!root)return;
 if(mounted.has(root)){mounted.get(root).paint();return}
 const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
 const svg=$('.sl-svg'),stage=$('.sl-stage'),scene=$('.sl-scene'),tray=$('[data-tray]'),bob=$('[data-bob]'),handle=$('[data-handle]'),voyage=$('[data-voyage]');
 let st=saved(),ui={},timers=[],played=new Set(),listening=false;
 let C=st.done&&st.last?{...st.last}:{...REST},full=isTriangle(C)?1:0,fullAnim=0,dx=0,dxAnim=0,sag=1,sagAnim=0,drag=null;
 const later=(fn,ms)=>timers.push(setTimeout(()=>{if(root.isConnected&&onRoute())fn()},ms));
 const clearLater=()=>{timers.forEach(clearTimeout);timers=[]};

 /* تُشغَّل الردود على أفعال المتعلّم مرة واحدة لكل سطر؛ ويعيد سماعها بزر «استمع» */
 /* إرشادات شمس تُقرأ تلقائيًا في «أستمع وأتابع النص» أو بعد أن يطلب الطفل الاستماع؛ ردود الفعل على أفعاله تُسمع ما دام الصوت مفعّلًا */
 function say(k,done){const c=clipOf(k);const ok=root.isConnected&&onRoute()&&preferences.sound&&has(c)&&!played.has(k)&&(!NARRATION.has(k)||listening||preferences.reading==='listen'||window.QuietSpeakers?.listening());if(ok){played.add(k);window.MadarCoreAudio.play(c,'',done);return true}done?.();return false}
 function speaker(k){const c=clipOf(k);return '<button type="button" class="speaker-button" data-core-clip="'+c+'" data-core-managed="1" aria-label="استمع" title="استمع"'+(has(c)?'':' hidden')+'>'+(typeof speakerIcon==='string'?speakerIcon:'')+'</button>'}
 function setMood(m){$('.sl-shams').dataset.mood=m}
 function act(a){const c=$('[data-comp]');c.dataset.act='';void c.offsetWidth;c.dataset.act=a;later(()=>{if(c.dataset.act===a&&a!=='trophy')c.dataset.act=''},1900)}
 function bubble(k){ui.bubble=k;const p=$('[data-bubble]'),sig=k+girl();if(p.dataset.k===sig)return;p.dataset.k=sig;p.textContent=T(TX[k].t);const b=$('.sl-bubble');b.querySelector('.speaker-button')?.remove();b.insertAdjacentHTML('beforeend',speaker(k));if(!motionOff()){b.classList.remove('say');void b.offsetWidth;b.classList.add('say')}}
 function compSay(k){const box=$('[data-comp-say]');if(!k){box.hidden=true;box.dataset.k='';return}box.dataset.k=k;box.querySelector('p').textContent=T(TX[k].t);box.querySelector('.speaker-button')?.remove();box.insertAdjacentHTML('beforeend',speaker(k));box.hidden=false;if(!motionOff()){box.classList.remove('say');void box.offsetWidth;box.classList.add('say')}}
 /* حوار متتابع: سطر الرفيق ثم توجيه شمس، دون تداخل */
 function chain(compKey,shamsKey,gap){compSay(compKey);const next=()=>later(()=>{if(shamsKey){bubble(shamsKey);say(shamsKey)}},gap||200);if(!say(compKey,next)){later(()=>{if(shamsKey){bubble(shamsKey);say(shamsKey)}},2200)}}

 function paintComp(){
  const c=$('[data-comp]'),end=ui.phase==='end',g=girl()?'girl':'boy',sig=g+(end?'-end':'');
  if(c.dataset.sig===sig)return;c.dataset.sig=sig;
  c.style.cssText=g==='girl'?'--ax:29.3%;--ay:35.7%;--hx:50.8%;--hy:30.3%':'--ax:35.3%;--ay:36.5%;--hx:58.5%;--hy:32%';
  const alt=g==='girl'?'رفيقتك المستكشفة':'رفيقك المستكشف';
  c.innerHTML=end?'<img src="'+compImg('trophy')+'" alt="'+alt+(g==='girl'?' تحمل':' يحمل')+' كأس الإنجاز" decoding="async">':
   '<img class="sl-l-body" src="'+compImg('point-body')+'" alt="'+alt+(g==='girl'?' تشير':' يشير')+' إلى الشراع" decoding="async"><img class="sl-l-head" src="'+compImg('point-head')+'" alt="" decoding="async"><img class="sl-l-arm" src="'+compImg('point-arm')+'" alt="" decoding="async">';
  const k=$('[data-comp-say]').dataset.k;if(k)compSay(k);
 }
 function paintStars(glow){
  const marks=[st.seenTriangle,st.seenDifferent,st.seenLine],box=$('[data-stars]');
  box.setAttribute('aria-label','الاكتشافات: '+ar(marks.filter(Boolean).length)+' من '+ar(3));
  [...box.children].forEach((s,i)=>{s.classList.toggle('lit',!!marks[i]);if(glow===i&&!motionOff()){s.classList.remove('glow');void s.getBoundingClientRect();s.classList.add('glow')}});
 }
 function btn(label,attrs,cls){return '<button type="button" class="button'+(cls?' '+cls:'')+'" '+attrs+'>'+label+'</button>'}
 function paintTray(){
  let h='';
  if(ui.phase==='intro')h='<div class="sl-row">'+btn('هيّا نبدأ','data-act="begin"')+'</div>';
  else if(ui.phase==='explore')h='<div class="sl-row">'+btn('أعيد الحبل إلى الصارية','data-act="rest"','secondary sl-small')+'</div>';
  else if(ui.phase==='conclude')h='<p class="sl-sentence">نكوّن مثلثًا عندما نصل ثلاث نقاط <span class="sl-gap" data-gap>…</span> على استقامة واحدة.</p><div class="sl-row">'+btn('تقع','data-act="choose" data-v="0"','secondary')+btn('لا تقع','data-act="choose" data-v="1"','secondary')+'</div>';
  else if(ui.phase==='summary')h='<p class="sl-sentence done">نكوّن مثلثًا عندما نصل ثلاث نقاط <b>لا تقع</b> على استقامة واحدة.</p>';
  else if(ui.phase==='end')h='<p class="sl-sentence done">نكوّن مثلثًا عندما نصل ثلاث نقاط <b>لا تقع</b> على استقامة واحدة.</p><div class="sl-row">'+btn(T(G('أكمل الاستكشاف','أكملي الاستكشاف')),'data-act="next-activity"')+btn('أجرّب من جديد','data-act="replay"','secondary')+'</div>';
  tray.dataset.phase=ui.phase;tray.innerHTML=h;
 }
 function paint(){layout();paintStars();paintComp();bubble(ui.bubble);paintTray();draw();root.classList.toggle('sl-locked',ui.phase==='intro'||ui.phase==='summary');if(ui.phase==='end')setMood('happy')}

 /* ---------- الرسم الحيّ للشراع والحبل والرؤوس ---------- */
 const P=p=>f1(p.x)+' '+f1(p.y);
 function draw(){
  const tri=isTriangle(C),poly='M'+P(A)+' L'+P(B)+' L'+P(C)+'Z';
  $('[data-sail-clip]').setAttribute('d',poly);
  $$('[data-poly]').forEach(p=>p.setAttribute('d',poly));
  /* درزات القماش: خطوط من ركن الحبل نحو الصارية، داخل حدود الشراع فقط */
  let seams='';for(const k of [.25,.5,.75]){const m={x:A.x,y:A.y+(B.y-A.y)*k};seams+='M'+P(m)+' L'+P({x:m.x+(C.x-m.x)*.96,y:m.y+(C.y-m.y)*.96})}
  $('[data-seams]').setAttribute('d',seams);
  const cx=(A.x+B.x+C.x)/3,cy=(A.y+B.y+C.y)/3,bel=$('#sl-belly');
  /* الريح تملأ الشراع نحو مقدمة القارب: مركز اللمعان ينزاح قليلًا نحو الرأس الثالث */
  bel.setAttribute('cx',f1(cx+(C.x-MAST_X)*.12));bel.setAttribute('cy',f1(cy));bel.setAttribute('r',f1(Math.max(60,Math.sqrt(area(C))*1.1)));
  $('[data-cloth]').style.opacity=String(.12+.88*full);
  $('.sl-belly').style.opacity=String(full);
  /* القماش المرتخي: طيّات متموجة على طول الصارية حين لا يتكوّن مثلث */
  let limp='M'+P(A);const n=10,amp=7+5*(1-full);for(let i=1;i<=n;i++){const y=A.y+(B.y-A.y)*i/n;limp+=' Q'+f1(MAST_X-amp*(i%2?2.4:.6)-9)+' '+f1(y-(B.y-A.y)/(2*n))+' '+f1(MAST_X-5)+' '+f1(y)}
  const limpEl=$('[data-limp]');limpEl.setAttribute('d',limp+' L'+f1(MAST_X)+' '+f1(B.y)+'Z');limpEl.style.opacity=String(1-full);
  const sides=[[A,B],[B,C],[C,A]];
  $$('[data-side]').forEach((l,i)=>{const [p,q]=sides[i];l.setAttribute('x1',f1(p.x));l.setAttribute('y1',f1(p.y));l.setAttribute('x2',f1(q.x));l.setAttribute('y2',f1(q.y))});
  /* الخط الواحد: يظهر حين تقع النقاط الثلاث على استقامة واحدة */
  const ys=[A.y,B.y,C.y],line=$('[data-line]');line.setAttribute('d','M'+f1(MAST_X)+' '+f1(Math.min(...ys)-34)+' V'+f1(Math.max(...ys)+34));root.classList.toggle('sl-collinear',!tri);root.classList.toggle('sl-full',tri);
  handle.setAttribute('transform','translate('+P(C)+')');
  handle.setAttribute('aria-valuetext',tri?'الشراع مثلث':'النقاط على خط واحد');
  /* الحبل: يتدلّى حين يرتخي الشراع، ويشتدّ حين يمتلئ بالريح */
  const mid={x:(C.x+CLEAT.x)/2,y:(C.y+CLEAT.y)/2},len=Math.hypot(C.x-CLEAT.x,C.y-CLEAT.y),drop=(14+len*.16)*sag*(1-.75*full)+4;
  const rope='M'+P(C)+' Q'+f1(mid.x)+' '+f1(mid.y+drop)+' '+P(CLEAT);
  $('[data-rope]').setAttribute('d',rope);$('[data-rope-twist]').setAttribute('d',rope);$('[data-rope-shadow]').setAttribute('d','M'+f1(C.x+2)+' '+f1(C.y+5)+' Q'+f1(mid.x+2)+' '+f1(mid.y+drop+8)+' '+f1(CLEAT.x+2)+' '+f1(CLEAT.y+5));
  voyage.setAttribute('transform','translate('+f1(dx)+' 0)');
 }
 /* انتقالات هادئة بـ requestAnimationFrame: امتلاء الشراع، والإبحار، وارتداد الحبل */
 function tween(get,set,to,ms,done){const from=get(),t0=performance.now();if(motionOff()||ms<=0){set(to);draw();done?.();return 0}let id=0;const step=t=>{const k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;set(from+(to-from)*e);draw();if(k<1&&root.isConnected)id=requestAnimationFrame(step);else done?.()};id=requestAnimationFrame(step);return id}
 function setFull(to){cancelAnimationFrame(fullAnim);if(Math.abs(full-to)<.01)return;if(to>full)fx('cloth');fullAnim=tween(()=>full,v=>{full=v},to,to>full?900:500)}
 function maxSail(){return stage.hasAttribute("data-phone")?-70:-230}
 function sailTo(to,ms){cancelAnimationFrame(dxAnim);root.classList.toggle('sl-sailing',to<dx-1);dxAnim=tween(()=>dx,v=>{dx=v},to,ms,()=>root.classList.remove('sl-sailing'))}
 function ropeSpring(){cancelAnimationFrame(sagAnim);if(motionOff()){sag=1;draw();return}const t0=performance.now();const step=t=>{const k=(t-t0)/900;sag=1+Math.exp(-k*3.2)*Math.sin(k*15)*.35;draw();if(k<1&&root.isConnected)sagAnim=requestAnimationFrame(step);else{sag=1;draw()}};sagAnim=requestAnimationFrame(step)}

 /* ---------- منطق الاكتشاف: يُحكم بعد إفلات الحبل أو اللمس، لا أثناء كل حركة صغيرة ---------- */
 function live(){const tri=isTriangle(C);setFull(tri?1:0)}
 function commit(){
  if(ui.phase!=='explore')return;
  const tri=isTriangle(C);st.last={...C};
  if(!tri){
   setFull(0);sailTo(0,motionLow()?0:2600);
   if(st.seenTriangle&&!st.seenLine){st.seenLine=true;store(st);paintStars(2);fx('star')}
   setMood('think');later(()=>{if($('.sl-shams').dataset.mood==='think')setMood('idle')},2400);act('ponder');
   bubble('line');compSay('');
   const spoke=say('line',()=>later(toConclude,500));
   if(!spoke&&st.seenTriangle&&st.seenDifferent&&st.seenLine)later(toConclude,1500);
   return;
  }
  setFull(1);
  if(!st.seenTriangle){
   st.seenTriangle=true;st.first={...C};store(st);paintStars(0);
   fx('ok');later(()=>fx('breeze'),250);celebrate(false);
   chain('triangle','again',300);return;
  }
  if(!st.seenDifferent){
   if(different(C,st.first)){
    st.seenDifferent=true;store(st);paintStars(1);fx('ok');later(()=>fx('breeze'),250);celebrate(false);
    if(st.seenLine){compSay('discover');if(!say('discover',()=>later(toConclude,400)))later(toConclude,2600)}
    else chain('discover','tryline',300);
    return;
   }
   setMood('idle');later(()=>fx('breeze'),100);sailTo(Math.max(maxSail(),dx-40),motionLow()?0:1500);bubble('far');say('far');return;
  }
  /* بعد الاكتشافين: كل مثلث جديد يدفع القارب قليلًا، وبقي اكتشاف الخط الواحد */
  fx('breeze');sailTo(Math.max(maxSail(),dx-70),motionLow()?0:2200);
  if(!st.seenLine){bubble('tryline');say('tryline')}
 }
 /* مكافأة بصرية قصيرة: يمتلئ الشراع، ويبحر القارب ٢٫٦ ثانية، ويرفرف العلم، ويحلّق شمس، ويفرح الرفيق */
 function celebrate(big){
  sailTo(Math.max(maxSail(),dx-(big?200:130)),motionLow()?0:2600);if(!motionLow())later(()=>fx('sail'),150);
  setMood(motionLow()?'happy':'fly');later(()=>fx('flutter'),200);later(()=>{const m=$('.sl-shams').dataset.mood;if(m==='fly')setMood('happy')},2800);
  act(big?'trophy':'cheer');sparkle(big);
 }
 function sparkle(big){
  if(motionOff())return;const S=scene.getBoundingClientRect(),m=svg.getScreenCTM();if(!m)return;
  const c=new DOMPoint((A.x+B.x+C.x)/3+dx,(A.y+B.y+C.y)/3).matrixTransform(m);
  const cx=c.x-S.left,cy=c.y-S.top,n=big?24:14,rad=Math.max(60,S.width*(big?.15:.08));
  let s='<div class="sl-sparks">';for(let i=0;i<n;i++){const a=i/n*Math.PI*2,d=rad*(.6+(i%3)*.22);s+='<i class="'+(i%3===0?'st':'')+'" style="left:'+cx+'px;top:'+cy+'px;--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d*.8)+'px;animation-delay:'+(i%5*.07)+'s"></i>'}
  scene.insertAdjacentHTML('beforeend',s+'</div>');later(()=>scene.querySelector('.sl-sparks')?.remove(),1700);
 }
 function toConclude(){if(ui.phase!=='explore'||!(st.seenTriangle&&st.seenDifferent&&st.seenLine))return;ui.phase='conclude';paintTray();bubble('ask');say('ask');setMood('say');later(()=>{if($('.sl-shams').dataset.mood==='say')setMood('idle')},1600);$('[data-act=choose]')?.focus({preventScroll:true})}
 function choose(v,b){
  if(ui.phase!=='conclude')return;
  if(v!=='1'){fx('click');setMood('think');bubble('no');say('no');b.classList.add('sl-wrong');later(()=>b.classList.remove('sl-wrong'),500);
   /* تذكير بصري لا يمسّ موضع المتعلّم: الخط الواحد يومض فوق الصارية */
   root.classList.remove('sl-remind');void root.offsetWidth;root.classList.add('sl-remind');later(()=>root.classList.remove('sl-remind'),2200);return}
  fx('ok');st.concluded=true;store(st);
  if(!isTriangle(C)){C=st.first?{...st.first}:normalize({x:560,y:420});setFull(1);draw()}
  ui.phase='summary';paintTray();root.classList.add('sl-locked');setMood('say');bubble('summary');
  /* تثبيت المفهوم: تضاء الرؤوس الثلاثة بالتتابع، ثم الأضلاع الثلاثة */
  const steps=motionOff()?0:520;
  $$('[data-v]').forEach((v,i)=>later(()=>{v.classList.add('lit');v.querySelector('text').textContent=ar(i+1);fx('star')},steps*i));
  later(()=>{handle.classList.add('lit');$('.sl-num').textContent=ar(3);fx('star')},steps*2);
  $$('[data-side]').forEach((l,i)=>later(()=>{l.classList.add('lit');note('sine',880+i*220,0,.2,.03)},steps*(3+i)));
  const finish=()=>finishActivity();
  later(()=>{if(!say('summary',()=>later(finish,250)))later(finish,motionOff()?600:2600)},steps*6);
 }
 function finishActivity(){
  if(ui.phase!=='summary')return;
  st.done=true;st.plays++;store(st);ui.phase='end';paint();celebrate(true);fx('cheer');
  compSay('end');say('end');
  $('[data-act=next-activity]')?.focus({preventScroll:true});
 }
 function replay(){
  stopAudio?.();clearLater();played.clear();
  st={seenTriangle:false,seenDifferent:false,seenLine:false,concluded:false,done:false,first:null,last:null,plays:st.plays};store(st);
  $$('[data-v],[data-side]').forEach(e=>e.classList.remove('lit'));$$('[data-v] text').forEach(t=>t.textContent='');handle.classList.remove('lit');$('.sl-num').textContent='';
  C={...REST};setFull(0);sailTo(0,motionLow()?0:1800);compSay('');
  ui={phase:'explore',bubble:'guide'};paint();setMood('say');say('guide');handle.focus({preventScroll:true});
 }
 function begin(){
  ui={phase:'explore',bubble:'intro'};paint();fx('click');seaStart();act('present');
  chain('start','guide',250);handle.focus({preventScroll:true});
 }
 function goNext(){stopAudio?.();stopAll();if(parent!==window&&typeof tellHost==='function')tellHost('navigate',{target:NEXT});else location.hash=NEXT}

 /* ---------- التحكم: سحب طرف الحبل، أو لمس موضع في منطقة الشراع، أو الأسهم ---------- */
 const toLocal=e=>{const m=bob.getScreenCTM();if(!m)return C;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return {x:p.x,y:p.y}};
 const canMove=()=>ui.phase==='explore';
 function moveTo(p,glide){
  const to=normalize(p);compSay('');
  if(glide&&!motionOff()){const from={...C},t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/380),e=1-Math.pow(1-k,3);C={x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e};draw();if(k<1&&root.isConnected)requestAnimationFrame(step);else{C=to;draw();live();ropeSpring();commit()}};fx('cloth');requestAnimationFrame(step);return}
  C=to;draw();live();
 }
 handle.addEventListener('pointerdown',e=>{
  if(e.button>0||!canMove())return;e.preventDefault();e.stopPropagation();handle.focus({preventScroll:true});seaStart();
  drag={id:e.pointerId,t:performance.now(),p:toLocal(e)};try{handle.setPointerCapture(e.pointerId)}catch{}root.classList.add('sl-dragging');
 });
 handle.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;const p=toLocal(e),t=performance.now(),dt=Math.max(8,t-drag.t),speed=Math.hypot(p.x-drag.p.x,p.y-drag.p.y)/dt*16;
  drag.t=t;drag.p=p;ropeRub(speed);sag=1+Math.min(.6,speed*.02);C=normalize(p);draw();live();
 });
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;root.classList.remove('sl-dragging');ropeStop();ropeSpring();commit()};
 handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
 /* بديل السحب: لمس نقطة في منطقة الشراع ينقل الرأس الثالث إليها */
 $('[data-touch]').addEventListener('click',e=>{if(!canMove())return;seaStart();moveTo(toLocal(e),true)});
 handle.addEventListener('keydown',e=>{
  if(!canMove())return;const k=e.key,step=e.shiftKey?60:24,d={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[k];
  if(!d)return;e.preventDefault();seaStart();
  /* عند الاقتراب من الصارية بالأسهم يُعبر الخط مرّة واحدة: الوقوف عليه ثم تجاوزه */
  let nx=C.x+d[0];if(C.x!==MAST_X&&Math.sign(nx-MAST_X)!==Math.sign(C.x-MAST_X))nx=MAST_X;else if(C.x===MAST_X&&d[0])nx=MAST_X+Math.sign(d[0])*(SNAP+2);
  C=normalize({x:nx,y:C.y+d[1]});draw();live();fx('cloth');commitSoon();
 });
 let keyTimer=0;function commitSoon(){clearTimeout(keyTimer);keyTimer=setTimeout(()=>{if(root.isConnected)commit()},450)}

 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||!root.contains(b)||b.disabled)return;const a=b.dataset.act;
  if(a!=='begin'&&a!=='choose')fx('click');
  if(a==='begin')begin();
  else if(a==='rest'){C={...REST};draw();live();ropeSpring();commit()}
  else if(a==='choose')choose(b.dataset.v,b);
  else if(a==='replay')replay();
  else if(a==='next-activity')goNext();
 });
 root.addEventListener('core-play',()=>{listening=true});

 /* ---------- المقاس: صف للشخصيات فوق المشهد على الجهاز اللوحي والهاتف ---------- */
 function layout(){
  const w=root.clientWidth,dev=document.body.dataset.device,phone=w<700||dev==='phone',stack=phone||w<1000||dev==='tablet';
  stage.toggleAttribute('data-stack',stack);
  if(phone===stage.hasAttribute('data-phone'))return;
  stage.toggleAttribute('data-phone',phone);svg.setAttribute('viewBox',phone?PHONE_BOX.join(' '):'0 0 '+VW+' '+VH);
 }
 if(window.ResizeObserver)new ResizeObserver(()=>layout()).observe(root);

 const api={paint,root,state:()=>st,ui:()=>ui,point:()=>({...C}),moveTo:(p)=>{moveTo(p,false);commit()}};
 mounted.set(root,api);
 if(st.done){ui={phase:'end',bubble:'summary'};C=st.last&&isTriangle(st.last)?{...st.last}:(st.first?{...st.first}:C);full=1;$$('[data-v]').forEach((v,i)=>{v.classList.add('lit');v.querySelector('text').textContent=ar(i+1)});handle.classList.add('lit');$('.sl-num').textContent=ar(3);$$('[data-side]').forEach(l=>l.classList.add('lit'))}
 else if(st.seenTriangle&&st.seenDifferent&&st.seenLine){ui={phase:'conclude',bubble:'ask'};C=st.last?{...st.last}:C;full=isTriangle(C)?1:0}
 else if(st.seenTriangle){ui={phase:'explore',bubble:st.seenDifferent?'tryline':'again'};C=st.last?{...st.last}:{...st.first};full=isTriangle(C)?1:0}
 else ui={phase:'intro',bubble:'intro'};
 paint();setMood(ui.phase==='end'?'happy':'say');later(()=>{if($('.sl-shams').dataset.mood==='say')setMood('idle')},1800);
 if(ui.phase==='intro')(window.QuietSpeakers?.whenInView||((e,f)=>f()))(root,()=>{if(ui.phase==='intro')say('intro')});
}

/* ---------- المسار والربط بالموقع ---------- */
const onRoute=()=>location.hash===ROUTE;
const beforeGeneric=genericLesson;
genericLesson=function(index,stage){return index===3&&stage==='explore'?view():beforeGeneric(index,stage)};
function sync(){if(!onRoute())return;if(!content.querySelector('.sl')){content.innerHTML=view();syncCompanionAssets?.()}mount()}
const beforeRender=window.madarAfterRender;window.madarAfterRender=()=>{beforeRender?.();sync()};
const applyBefore=applyPreferences;
applyPreferences=function(...args){const r=applyBefore.apply(this,args);if(onRoute()){if(!preferences.sound)stopAll();mounted.get(content.querySelector('.sl'))?.paint()}return r};
new MutationObserver(list=>{if(!onRoute()||!list.some(m=>m.oldValue!==document.body.getAttribute(m.attributeName)))return;mounted.get(content.querySelector('.sl'))?.paint()}).observe(document.body,{attributes:true,attributeOldValue:true,attributeFilter:['data-companion','data-device']});
/* core-audio.js يُحمَّل بعد هذا الملف؛ تظهر أزرار «استمع» حين يصبح التسجيل متاحًا */
document.addEventListener('DOMContentLoaded',()=>{if(onRoute())content.querySelectorAll('.sl [data-core-clip][hidden]').forEach(b=>{if(has(b.dataset.coreClip))b.hidden=false})});
window.SailTriangle={A,B,REST,BOUNDS,SNAP,GAP,DIFF,det,area,normalize,isTriangle,different,sides,texts:TX,clipOf,saved,store,mounted:()=>mounted.get(content.querySelector('.sl'))};
sync();
})();
