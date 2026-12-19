/* «رمّم بوابة التراث»: نشاط التطبيق في الدرس الخامس (المراجعة الشاملة).
   يحلّ محل «نجهّز بوابة التراث» في المسار نفسه #lesson/geometry/4/application، ويبقى natural-application.js دون حذف.
   أربع مهام بنائية: يختار المتعلّم من صندوق الأدوات القطعة التي تحقّق خصائص الشكل (مستطيل، مربع، مثلث، زاوية قائمة)
   ويثبّتها في موضعها من البوابة بالسحب، أو بلمس القطعة ثم الموضع، أو بلوحة المفاتيح.
   كل القطع الصحيحة والمشتِّتة مبنية من الصور نفسها بالخامة نفسها (tools/build_restore_gate_pieces.py)، فلا تكشف الخامةُ الإجابة.
   تحفظ تقدّمها في madarState.labs['restore-gate'] فقط؛ لا تمسّ سجل التقويم ولا النجوم في الدروس الأخرى. */
(function(){
'use strict';
const KEY='restore-gate',ROUTE='#lesson/geometry/4/application',NEXT='#test/4';
const IMG='assets/game/restore-gate/',CAST='assets/game/shams-error/',VW=1672,VH=941,PHONE_BOX=[440,0,900,690];
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const girl=()=>document.body.dataset.companion==='girl';
const G=(m,f)=>({m,f});
const T=x=>typeof x==='string'?x:(girl()?x.f:x.m);

/* ---------- النصوص ومعرّفات التسجيلات (assets/audio/l05-gate-*.mp3) ---------- */
const TX={
 intro:'بوابتنا التراثية تحتاج إلى أربع قطع. هيّا نعيد إليها جمالها بما تعلّمناه من أشكال!',
 start:'هيّا نبدأ الترميم!',
 'task-window':'نحتاج إطارًا للنافذة: له أربع زوايا قائمة، وطوله أكبر من عرضه.',
 'task-tile':'نحتاج بلاطة لها أربعة أضلاع متساوية، وأربع زوايا قائمة.',
 'task-triangle':'نكمل النقشة بقطعة لها ثلاثة أضلاع وثلاثة رؤوس.',
 'task-corner':'نرمّم الركن بحجر زاويته قائمة، تطابق ركن الدفتر.',
 'no-win-square':'أضلاع هذا الإطار الأربعة متساوية، فهو مربع. نحتاج إطارًا طوله أكبر من عرضه.',
 'no-win-tri':'لهذا الإطار ثلاثة أضلاع فقط. نحتاج إطارًا له أربعة أضلاع وأربع زوايا قائمة.',
 'no-tile-rect':'زوايا هذه البلاطة قائمة، لكنّ طولها أكبر من عرضها. نحتاج أربعة أضلاع متساوية.',
 'no-tile-rhombus':'أضلاع هذه البلاطة متساوية، لكنّ زواياها ليست قائمة؛ لا تطابق ركن الدفتر.',
 'no-tri-square':'لهذه القطعة أربعة أضلاع وأربعة رؤوس. نحتاج ثلاثة فقط.',
 'no-tri-trap':'لهذه القطعة أربعة أضلاع، فهي ليست مثلثًا. نحتاج ثلاثة أضلاع وثلاثة رؤوس.',
 'no-corner-acute':'فتحة هذا الحجر أضيق من ركن الدفتر، فزاويته حادة. نحتاج زاوية قائمة.',
 'no-corner-obtuse':'فتحة هذا الحجر أوسع من ركن الدفتر، فزاويته منفرجة. نحتاج زاوية قائمة.',
 'ok-window':'رائع! إطار مستطيل: زواياه الأربع قائمة، وطوله أكبر من عرضه.',
 'ok-tile':'رائع! بلاطة مربعة: أضلاعها الأربعة متساوية، وزواياها الأربع قائمة.',
 'ok-triangle':'جميل! نقشة مثلثة: لها ثلاثة أضلاع وثلاثة رؤوس.',
 'ok-corner':'ممتاز! زاوية الحجر قائمة، تطابق ركن الدفتر تمامًا.',
 open:'اكتمل الترميم! هيّا نفتح البوابة.',
 end:G('أحسنتَ يا مرمّمَ التراث! بمعرفتك الهندسية أعدتَ لبوابتنا الفلسطينية جمالها.','أحسنتِ يا مرمّمةَ التراث! بمعرفتكِ الهندسية أعدتِ لبوابتنا الفلسطينية جمالها.'),
 'end-comp':G('انظرْ! فُتحت البوابة، وارتفع علمُ فلسطين!','انظري! فُتحت البوابة، وارتفع علمُ فلسطين!')
};
/* «start» و«end-comp» بصوت الرفيق المختار؛ core-audio.js يختار ملف الطفل أو الطفلة */
const clipOf=k=>'l05-gate-'+(k==='end'?(girl()?'end-f':'end-m'):k);

/* ---------- المهام: المواضع بإحداثيات الخلفية 1672×941، والقطع بإحداثيات صندوق 360×360 ---------- */
const GEOM={"win-rect":[[91.2,16],[268.8,16],[268.8,344],[91.2,344]],"win-square":[[91.2,91.2],[268.8,91.2],[268.8,268.8],[91.2,268.8]],"win-tri":[[180,59.6],[319,300.4],[41,300.4]],"tile-square":[[70.7,70.7],[289.3,70.7],[289.3,289.3],[70.7,289.3]],"tile-rect":[[16,87.1],[344,87.1],[344,272.9],[16,272.9]],"tile-rhombus":[[16,85.3],[234.7,85.3],[344,274.7],[125.3,274.7]],"tri-good":[[178.9,63],[344,297],[16,297]],"tri-square":[[60.2,60.2],[299.8,60.2],[299.8,299.8],[60.2,299.8]],"tri-trap":[[104.3,85.4],[255.7,85.4],[344,274.6],[16,274.6]],"corner-90":[[109.5,24.9],[250.5,24.9],[109.5,335.1]],"corner-45":[[38.8,70.3],[179.8,70.3],[258.1,289.7]],"corner-130":[[209.2,32.5],[350.2,32.5],[9.8,270.1]]};
const PIECES={
 'win-rect':{label:'إطار طويل بأربعة أضلاع',note:'ok'},
 'win-square':{label:'إطار أضلاعه الأربعة متساوية',note:'no-win-square'},
 'win-tri':{label:'إطار بثلاثة أضلاع',note:'no-win-tri'},
 'tile-square':{label:'بلاطة أضلاعها متساوية وأركانها مستقيمة',note:'ok'},
 'tile-rect':{label:'بلاطة عريضة',note:'no-tile-rect'},
 'tile-rhombus':{label:'بلاطة مائلة أضلاعها متساوية',note:'no-tile-rhombus'},
 'tri-good':{label:'قطعة تطريز مدبّبة',note:'ok'},
 'tri-square':{label:'قطعة تطريز بأربعة أركان',note:'no-tri-square'},
 'tri-trap':{label:'قطعة تطريز عريضة القاعدة',note:'no-tri-trap'},
 'corner-90':{label:'حجر ركن بفتحة معتدلة',note:'ok'},
 'corner-45':{label:'حجر ركن بفتحة ضيقة',note:'no-corner-acute'},
 'corner-130':{label:'حجر ركن بفتحة واسعة',note:'no-corner-obtuse'}
};
const TASKS=[
 {id:'window',name:'إطار النافذة',answer:'win-rect',options:['win-rect','win-square','win-tri'],slot:[[1117,195],[1212,195],[1212,362],[1117,362]],placed:[1117,195,95,167]},
 {id:'tile',name:'البلاطة',answer:'tile-square',options:['tile-square','tile-rect','tile-rhombus'],slot:[[1136,467],[1226,467],[1226,563],[1136,563]],placed:[1136,467,90,96]},
 {id:'triangle',name:'نقشة التطريز',answer:'tri-good',options:['tri-good','tri-square','tri-trap'],slot:[[822,109],[894,211],[751,211]],placed:[751,109,143,102]},
 {id:'corner',name:'ركن الحجر',answer:'corner-90',options:['corner-90','corner-45','corner-130'],slot:[[487,330],[547,330],[547,390],[525,390],[525,462],[487,462]],placed:[487,330,60,132],corner:[[487,330],[547,330],[487,462]]}
];
function judge(t,piece){const T0=TASKS[t];if(!T0||!T0.options.includes(piece))return null;const ok=piece===T0.answer;return {ok,clip:ok?'ok-'+T0.id:PIECES[piece].note}}

/* ---------- قياسات للتحقّق من صحة القطع رياضيًا ---------- */
const sub=(a,b)=>[b[0]-a[0],b[1]-a[1]],len=v=>Math.hypot(v[0],v[1]),unit=v=>{const l=len(v)||1;return [v[0]/l,v[1]/l]};
function angleAt(v,a,b){const p=unit(sub(v,a)),q=unit(sub(v,b));return Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1])))*180/Math.PI}
function measure(id){
 const P=GEOM[id];if(id.startsWith('corner'))return {sides:2,angles:[angleAt(P[0],P[1],P[2])]};
 const n=P.length;return {sides:n,lengths:P.map((p,i)=>len(sub(p,P[(i+1)%n]))),angles:P.map((p,i)=>angleAt(p,P[(i+n-1)%n],P[(i+1)%n]))};
}

/* ---------- الحفظ ---------- */
function saved(){
 madarState.labs=madarState.labs||{};const s=madarState.labs[KEY]||{};
 const bit=(x,i)=>x?.[i]?1:0;
 return {step:Math.max(0,Math.min(4,Number(s.step)||0)),stars:[0,1,2,3].map(i=>bit(s.stars,i)),attempts:[0,1,2,3].map(i=>Math.max(0,Number(s.attempts?.[i])||0)),opened:!!s.opened&&Number(s.step)>=4,done:!!s.done,plays:Math.max(0,Number(s.plays)||0)};
}
function store(st){madarState.labs=madarState.labs||{};madarState.labs[KEY]={step:st.step,stars:st.stars.slice(),attempts:st.attempts.slice(),opened:st.opened,done:st.done,plays:st.plays};saveMadar()}

/* ---------- المؤثرات الصوتية: نغمات قصيرة تتبع «الصوت مفعّل» وتتوقف مع أي انتقال ---------- */
let ac=null,noise=null;const live=new Set();
function ctx(){if(!preferences.sound)return null;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{return null}return ac}
function keep(node,end){live.add(node);node.onended=()=>live.delete(node);node.start(end[0]);node.stop(end[1])}
function note(type,f,at,dur,vol,glide){
 const c=ctx();if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(c.destination);keep(o,[t,t+dur+.05]);
}
function hiss(at,dur,vol,freq,q,rate){
 const c=ctx();if(!c)return;const t=c.currentTime+at;
 if(!noise){noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
 g.gain.setValueAtTime(0,t);
 if(rate){for(let k=0;k<dur*rate;k++){const u=t+k/rate;g.gain.setValueAtTime(.0001,u);g.gain.linearRampToValueAtTime(vol,u+.3/rate);g.gain.linearRampToValueAtTime(.0001,u+.9/rate)}}
 else{g.gain.linearRampToValueAtTime(vol,t+dur*.3);g.gain.linearRampToValueAtTime(.0001,t+dur)}
 s.connect(f).connect(g).connect(c.destination);keep(s,[t,t+dur+.05]);
}
function creak(){
 const c=ctx();if(!c)return;const t=c.currentTime,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
 o.type='sawtooth';o.frequency.setValueAtTime(92,t);o.frequency.linearRampToValueAtTime(150,t+.7);o.frequency.linearRampToValueAtTime(78,t+1.7);
 lfo.frequency.value=17;lg.gain.value=9;lfo.connect(lg).connect(o.frequency);
 f.type='bandpass';f.frequency.value=620;f.Q.value=5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.25);g.gain.setValueAtTime(.05,t+1.3);g.gain.exponentialRampToValueAtTime(.0001,t+1.9);
 o.connect(f).connect(g).connect(c.destination);keep(o,[t,t+2]);keep(lfo,[t,t+2]);
}
const FX={
 click:()=>note('sine',1250,0,.05,.025),
 pick:()=>note('sine',520,0,.12,.05,820),
 drag:()=>hiss(0,.22,.03,1800,.8),
 snap:()=>{note('square',1900,0,.03,.02);note('triangle',880,.05,.22,.06);note('triangle',1318,.15,.32,.05)},
 no:()=>{note('sine',330,0,.16,.045);note('sine',262,.12,.22,.04)},
 star:()=>{note('triangle',1568,0,.5,.035);note('sine',2093,.08,.7,.03);note('sine',2637,.18,.9,.022)},
 flutter:()=>hiss(0,.6,.035,2600,1.2,14),
 creak,
 cheer:()=>{[523,659,784,1046].forEach((f,i)=>note('triangle',f,i*.13,.42,.06));note('triangle',1318,.55,.8,.05);hiss(.5,1,.018,5200,.7,9)}
};
function fx(k){if(onRoute())try{FX[k]?.()}catch{}}
function stopFx(){for(const n of live){try{n.stop()}catch{}}live.clear()}
addEventListener('hashchange',stopFx);addEventListener('pagehide',stopFx);
addEventListener('message',e=>{if(e.data?.madar&&e.data.type==='quiet')stopFx()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFx()});

const motionOff=()=>document.body.dataset.motion==='off'||document.body.classList.contains('h-motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const has=k=>!!window.MadarCoreAudio?.has?.(k);

/* ---------- رسوم التوضيح: زوايا قائمة، وعلامات تساوي الأضلاع، والرؤوس، وركن الدفتر ---------- */
const f1=n=>Math.round(n*10)/10;
const pt=p=>f1(p[0])+' '+f1(p[1]);
const add=(p,v,s)=>[p[0]+v[0]*s,p[1]+v[1]*s];
const centroid=P=>[P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length];
function rightMark(v,a,b,s){const ua=unit(sub(v,a)),ub=unit(sub(v,b)),p1=add(v,ua,s),p3=add(v,ub,s),p2=add(p1,ub,s);return '<path class="rg-rm" d="M'+pt(p1)+' L'+pt(p2)+' L'+pt(p3)+'"/>'}
function arcMark(v,a,b,r){const ua=unit(sub(v,a)),ub=unit(sub(v,b)),p=add(v,ua,r),q=add(v,ub,r),cr=ua[0]*ub[1]-ua[1]*ub[0];return '<path class="rg-arc" d="M'+pt(p)+' A'+f1(r)+' '+f1(r)+' 0 0 '+(cr>0?1:0)+' '+pt(q)+'"/>'}
function ticks(a,b,s){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],u=unit(sub(a,b)),n=[-u[1],u[0]];return '<path class="rg-tick" d="M'+pt(add(m,n,-s))+' L'+pt(add(m,n,s))+'"/>'}
function sideLine(a,b,cls){return '<path class="'+cls+'" d="M'+pt(a)+' L'+pt(b)+'"/>'}
function badgeNum(p,n,r){return '<g class="rg-num"><circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+f1(r)+'"/><text x="'+f1(p[0])+'" y="'+f1(p[1]+r*.36)+'" font-size="'+f1(r*1.15)+'" text-anchor="middle">'+ar(n)+'</text></g>'}
function vertexNums(P,r){r*=1.6;const c=centroid(P);return P.map((p,i)=>{const u=unit(sub(c,p));return '<circle class="rg-dot" cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+f1(r*.42)+'"/>'+badgeNum(add(p,u,r*1.35),i+1,r)}).join('')}
function sideNums(P,r){r*=1.6;const c=centroid(P);return P.map((p,i)=>{const q=P[(i+1)%P.length],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],u=unit(sub(c,m));return sideLine(p,q,'rg-side')+badgeNum(add(m,u,r*1.3),i+1,r)}).join('')}
/* ركن الدفتر يُوضع على رأس الزاوية بمحاذاة الضلع الأول، في جهة الضلع الثاني */
function paper(v,a,b,L){
 const ua=unit(sub(v,a)),cand=[-ua[1],ua[0]],tb=sub(v,b),side=cand[0]*tb[0]+cand[1]*tb[1]>=0?1:-1,up=[cand[0]*side,cand[1]*side];
 let rules='';for(let k=.22;k<.95;k+=.2){const p=add(v,up,L*k);rules+='<path class="rg-paper-rule" d="M'+pt(add(p,ua,L*.04))+' L'+pt(add(p,ua,L*(1-k)-L*.04))+'"/>'}
 return '<g class="rg-paper"><path class="rg-paper-sheet" d="M'+pt(v)+' L'+pt(add(v,ua,L))+' L'+pt(add(v,up,L))+'Z"/>'+rules+'<path class="rg-paper-edge" d="M'+pt(add(v,ua,L))+' L'+pt(v)+' L'+pt(add(v,up,L))+'"/></g>';
}
function polyNotes(P,kind,s){
 const n=P.length,at=i=>[P[i],P[(i+n-1)%n],P[(i+1)%n]];let h='';
 if(kind==='right'||kind==='rect'||kind==='square')P.forEach((_,i)=>{const [v,a,b]=at(i);h+=rightMark(v,a,b,s*2.2)});
 if(kind==='rect'){const L=P.map((p,i)=>len(sub(p,P[(i+1)%n]))),m=L.reduce((x,y)=>x+y)/n;P.forEach((p,i)=>{if(L[i]>m)h+=sideLine(p,P[(i+1)%n],'rg-long')})}
 if(kind==='square'||kind==='equal'||kind==='rhombus')P.forEach((p,i)=>{h+=ticks(p,P[(i+1)%n],s*1.5)});
 if(kind==='rhombus')P.forEach((_,i)=>{const [v,a,b]=at(i);h+=arcMark(v,a,b,s*2.6)});
 if(kind==='vertices')h+=vertexNums(P,s*1.6);
 if(kind==='sides')h+=sideNums(P,s*1.6);
 return h;
}
function cornerNotes(C,s,right){const [v,a,b]=C;return paper(v,a,b,len(sub(v,a))*.92)+(right?rightMark(v,a,b,s*2.2):arcMark(v,a,b,s*3.2))}
const KIND={'win-rect':'rect','win-square':'equal','win-tri':'vertices','tile-square':'square','tile-rect':'rect','tile-rhombus':'rhombus','tri-good':'vertices','tri-square':'vertices','tri-trap':'sides'};
function notesFor(id,P,s){return id.startsWith('corner')?cornerNotes(P,s,id==='corner-90'):polyNotes(P,KIND[id],s)}

/* ---------- عناصر المشهد ---------- */
const STAR='<svg class="rg-star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3.5l4.9 10 11 1.6-8 7.8 1.9 10.9L20 28.6l-9.8 5.2 1.9-10.9-8-7.8 11-1.6z"/></svg>';
const ARCH='M657 635V394 Q657 255 821 255 Q978 265 978 394 V635Z';
const DEFS='<defs>'+
 '<clipPath id="rg-arch"><path d="'+ARCH+'"/></clipPath>'+
 '<clipPath id="rg-left"><rect x="657" y="252" width="164" height="384"/></clipPath>'+
 '<clipPath id="rg-right"><rect x="821" y="252" width="157" height="384"/></clipPath>'+
 '<radialGradient id="rg-sun" cx=".5" cy=".55" r=".62"><stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/><stop offset=".55" stop-color="#ffe08a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="rg-shade" x1="0" x2="1"><stop offset="0" stop-color="#2c1606" stop-opacity=".55"/><stop offset="1" stop-color="#2c1606" stop-opacity=".1"/></linearGradient>'+
 '<linearGradient id="rg-shade-r" x1="1" x2="0"><stop offset="0" stop-color="#2c1606" stop-opacity=".55"/><stop offset="1" stop-color="#2c1606" stop-opacity=".1"/></linearGradient>'+
 '<clipPath id="rg-sky"><rect x="990" y="-20" width="200" height="'+(132+20)+'"/></clipPath>'+
 '<filter id="rg-lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#3b2208" flood-opacity=".45"/></filter>'+
 '</defs>';
function doorSvg(){
 return '<g class="rg-door" clip-path="url(#rg-arch)" aria-hidden="true">'+
  '<rect x="650" y="250" width="340" height="390" fill="#cfe7f7"/>'+
  '<svg x="657" y="255" width="321" height="380" viewBox="1370 75 302 650" preserveAspectRatio="xMidYMid slice"><use href="#rg-bg"/></svg>'+
  '<rect class="rg-sunlight" x="650" y="250" width="340" height="390" fill="url(#rg-sun)"/>'+
  '<g class="rg-leaf rg-leaf-l" clip-path="url(#rg-left)"><use href="#rg-bg"/><rect class="rg-leaf-shade" x="657" y="252" width="164" height="384" fill="url(#rg-shade)"/></g>'+
  '<g class="rg-leaf rg-leaf-r" clip-path="url(#rg-right)"><use href="#rg-bg"/><rect class="rg-leaf-shade" x="821" y="252" width="157" height="384" fill="url(#rg-shade-r)"/></g>'+
 '</g>';
}
const POLE_X=1062,POLE_TOP=8,POLE_BASE=132;
function flagSvg(){
 return '<g class="rg-flag" aria-hidden="true"><path class="rg-pole" d="M'+POLE_X+' '+POLE_BASE+' V'+POLE_TOP+'"/><circle cx="'+POLE_X+'" cy="'+(POLE_TOP-1)+'" r="5" fill="#d5a33b"/>'+
  '<g clip-path="url(#rg-sky)"><g class="rg-cloth"><image href="assets/palestine-completion.svg" x="'+(POLE_X-12.5)+'" y="'+(POLE_TOP-7.5)+'" width="105" height="80"/></g></g></g>';
}
function slotSvg(i){
 const t=TASKS[i],d='M'+t.slot.map(pt).join(' L')+'Z';
 return '<g class="rg-slot" data-slot="'+i+'" role="button" tabindex="-1" aria-label="موضع '+t.name+'"><path class="rg-slot-hit" d="'+d+'"/><path class="rg-slot-glow" d="'+d+'"/></g>';
}
function placedSvg(i){const t=TASKS[i],[x,y,w,h]=t.placed;return '<g class="rg-placed" data-placed="'+i+'"><image href="'+IMG+'placed-'+t.id+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/><g class="rg-scene-note" data-scene-note="'+i+'"></g></g>'}
function sceneNote(i){const t=TASKS[i];return t.corner?cornerNotes(t.corner,3.6,true):polyNotes(t.slot,KIND[t.answer],3.6)}

/* ---------- الواجهة ---------- */
const mounted=new WeakMap();
const compImg=k=>CAST+(girl()?'girl-':'boy-')+k+'.webp';
function view(){
 return '<article class="rg" data-own-sound aria-labelledby="rg-title"><div class="rg-head"><div><span class="rg-kicker" data-kicker></span><h2 id="rg-title" tabindex="-1">رمّم بوابة التراث</h2></div><div class="rg-stars" role="img" data-stars>'+STAR.repeat(4)+'</div></div>'+
  '<div class="rg-stage"><div class="rg-scene"><svg class="rg-svg" viewBox="0 0 '+VW+' '+VH+'" role="group" aria-labelledby="rg-scene-label">'+DEFS+'<title id="rg-scene-label">بوابة تراثية فلسطينية تحتاج إلى ترميم</title>'+
  '<image id="rg-bg" href="'+IMG+'gate-background.webp" x="0" y="0" width="'+VW+'" height="'+VH+'" preserveAspectRatio="none"/>'+doorSvg()+flagSvg()+
  '<g data-placed-layer>'+TASKS.map((_,i)=>placedSvg(i)).join('')+'</g><g data-slots>'+TASKS.map((_,i)=>slotSvg(i)).join('')+'</g></svg>'+
  '<div class="rg-cast"><div class="rg-shams-wrap"><div class="rg-bubble" aria-live="polite"><p data-bubble></p></div><div class="rg-shams" data-mood="say" role="img" aria-label="شمس، العصفور الفلسطيني"></div><span class="rg-thought" aria-hidden="true"><i></i><i></i><i></i></span></div>'+
  '<div class="rg-comp-wrap"><div class="rg-comp-say" data-comp-say hidden><p></p></div><div class="rg-comp" data-comp></div><div class="rg-badge" data-badge hidden></div></div></div>'+
  '<div class="rg-tray" data-tray></div></div></div></article>';
}
function badgeHtml(){
 return '<svg viewBox="0 0 220 120" aria-hidden="true"><path d="M70 74 L52 116 L74 106 L86 120 L98 80Z M150 74 L168 116 L146 106 L134 120 L122 80Z" fill="#b3261e"/><circle cx="110" cy="52" r="46" fill="#f2b51e" stroke="#9a6a07" stroke-width="4"/><circle cx="110" cy="52" r="34" fill="#fff6dc" stroke="#c28a12" stroke-width="3"/>'+
  '<path d="M92 66 V40 Q92 30 110 30 Q128 30 128 40 V66Z" fill="#8a4b1d" stroke="#5c3010" stroke-width="2.5"/><path d="M110 31 V66" stroke="#5c3010" stroke-width="2"/><circle cx="104" cy="52" r="2.2" fill="#f2c14e"/><circle cx="116" cy="52" r="2.2" fill="#f2c14e"/></svg>'+
  '<span>'+(girl()?'مرمّمة التراث':'مرمّم التراث')+'</span>';
}
function mount(){
 const root=content.querySelector('.rg');if(!root)return;
 if(mounted.has(root)){mounted.get(root).paint();return}
 const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
 const svg=$('.rg-svg'),stage=$('.rg-stage'),scene=$('.rg-scene'),tray=$('[data-tray]');
 let st=saved(),ui={},timers=[],selected=null,order=[],tried=new Set(),drag=null,busy=false,listening=false;
 const later=(fn,ms)=>timers.push(setTimeout(()=>{if(root.isConnected&&onRoute())fn()},ms));
 const clearLater=()=>{timers.forEach(clearTimeout);timers=[]};
 const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};

 function startTask(){selected=null;tried=new Set();order=st.step<4?shuffle(TASKS[st.step].options):[];ui={phase:st.step>=4?(st.opened?'end':'ready'):'task',bubble:st.step>=4?(st.opened?'end':'open'):'task-'+TASKS[st.step].id}}
 /* تُشغَّل الردود على فعل المتعلّم تلقائيًا إن كان الصوت مفعّلًا؛ وتُقرأ المهام تلقائيًا بعد فعله أو عند اختيار «أستمع» */
 function say(k,reply,done){const c=clipOf(k);if(root.isConnected&&onRoute()&&(reply?preferences.sound:(listening||preferences.reading==='listen'||(preferences.sound&&window.QuietSpeakers?.listening())))&&has(c)){window.MadarCoreAudio.play(c,'',done);return true}done?.();return false}
 function speaker(k){const c=clipOf(k);return '<button type="button" class="speaker-button" data-core-clip="'+c+'" data-core-managed="1" aria-label="استمع" title="استمع"'+(has(c)?'':' hidden')+'>'+(typeof speakerIcon==='string'?speakerIcon:'')+'</button>'}
 function setMood(m){$('.rg-shams').dataset.mood=m}
 function act(a){const c=$('[data-comp]');c.dataset.act='';void c.offsetWidth;c.dataset.act=a;later(()=>{if(c.dataset.act===a&&a!=='trophy')c.dataset.act=''},1900)}
 function compSay(k){const box=$('[data-comp-say]');if(!k){box.hidden=true;box.dataset.k='';return}box.dataset.k=k;box.querySelector('p').textContent=T(TX[k]);box.querySelector('.speaker-button')?.remove();box.insertAdjacentHTML('beforeend',speaker(k));box.hidden=false;if(!motionOff()){box.classList.remove('say');void box.offsetWidth;box.classList.add('say')}}

 function paintComp(){
  const c=$('[data-comp]'),end=ui.phase==='end',g=girl()?'girl':'boy',sig=g+(end?'-end':'');
  if(c.dataset.sig===sig)return;c.dataset.sig=sig;
  c.style.cssText=g==='girl'?'--ax:29.3%;--ay:35.7%;--hx:50.8%;--hy:30.3%':'--ax:35.3%;--ay:36.5%;--hx:58.5%;--hy:32%';
  const alt=g==='girl'?'رفيقتك المستكشفة':'رفيقك المستكشف';
  c.innerHTML=end?'<img src="'+compImg('trophy')+'" alt="'+alt+(g==='girl'?' تحمل':' يحمل')+' كأس الإنجاز" decoding="async">':
   '<img class="rg-l-body" src="'+compImg('point-body')+'" alt="'+alt+(g==='girl'?' تشير':' يشير')+' إلى البوابة" decoding="async"><img class="rg-l-head" src="'+compImg('point-head')+'" alt="" decoding="async"><img class="rg-l-arm" src="'+compImg('point-arm')+'" alt="" decoding="async">';
  const b=$('[data-badge]');b.hidden=!end;if(end)b.innerHTML=badgeHtml();
  if($('[data-comp-say]').dataset.k)compSay($('[data-comp-say]').dataset.k);
 }
 function paintHead(glow){
  $('[data-kicker]').textContent=st.step>=4?'المراجعة الشاملة':'المهمة '+ar(st.step+1)+' من '+ar(4);
  const lit=st.stars.filter(Boolean).length,box=$('[data-stars]');box.setAttribute('aria-label','النجوم: '+ar(lit)+' من '+ar(4));
  [...box.children].forEach((s,i)=>{s.classList.toggle('lit',!!st.stars[i]);if(glow===i&&!motionOff()){s.classList.remove('glow');void s.getBoundingClientRect();s.classList.add('glow')}});
 }
 function paintScene(){
  $$('[data-placed]').forEach(g=>{const i=Number(g.dataset.placed);g.classList.toggle('on',i<st.step||(ui.phase==='won'&&i===st.step))});
  $$('[data-slot]').forEach(g=>{const i=Number(g.dataset.slot),cur=ui.phase==='task'&&i===st.step;g.classList.toggle('current',cur);g.setAttribute('tabindex',cur?'0':'-1');g.setAttribute('aria-hidden',cur?'false':'true')});
  root.classList.toggle('rg-open',ui.phase==='end'||ui.phase==='opening');
 }
 function paintBubble(){
  const p=$('[data-bubble]'),k=ui.bubble,sig=k+girl();
  if(p.dataset.k===sig)return;p.dataset.k=sig;p.textContent=T(TX[k]);
  const b=$('.rg-bubble');b.querySelector('.speaker-button')?.remove();b.insertAdjacentHTML('beforeend',speaker(k));
  if(!motionOff()){b.classList.remove('say');void b.offsetWidth;b.classList.add('say')}
 }
 function btn(label,attrs,cls){return '<button type="button" class="button'+(cls?' '+cls:'')+'" '+attrs+'>'+label+'</button>'}
 function cardHtml(id){
  const P=GEOM[id],note=tried.has(id)?notesFor(id,P,11):'';
  return '<button type="button" class="rg-card'+(tried.has(id)?' tried':'')+'" data-piece="'+id+'" aria-pressed="'+(selected===id)+'" aria-label="'+PIECES[id].label+'"><img src="'+IMG+id+'.webp" alt="" draggable="false" decoding="async"><svg class="rg-note" viewBox="0 0 360 360" aria-hidden="true">'+note+'</svg></button>';
 }
 function paintTray(){
  let h='';
  if(ui.phase==='intro')h='<div class="rg-row">'+btn('نبدأ الترميم','data-act="begin"')+'</div>';
  else if(ui.phase==='task')h='<div class="rg-cards" role="group" aria-label="صندوق الأدوات">'+order.map(cardHtml).join('')+'</div>';
  else if(ui.phase==='won')h='<div class="rg-row">'+btn('القطعة التالية','data-act="advance"')+'</div>';
  else if(ui.phase==='ready')h='<div class="rg-row">'+btn(T(G('افتح البوابة','افتحي البوابة')),'data-act="open"','rg-open-btn')+'</div>';
  else if(ui.phase==='end')h='<div class="rg-row">'+btn(T(G('أكمل الدرس','أكملي الدرس')),'data-act="next-activity"')+btn('ألعب من جديد','data-act="replay"','secondary')+'</div>';
  tray.dataset.phase=ui.phase;tray.innerHTML=h;
 }
 function paint(){layout();paintHead();paintScene();paintComp();paintBubble();paintTray();if(ui.phase==='end')setMood('happy')}
 function focus(sel){const el=typeof sel==='string'?$(sel):sel;el?.focus({preventScroll:true})}

 /* ---------- اختيار القطعة وتثبيتها ---------- */
 const slotEl=()=>$('[data-slot="'+st.step+'"]');
 const cardEl=id=>$('[data-piece="'+id+'"]');
 function select(id,keyboard){
  if(busy||ui.phase!=='task')return;compSay('');
  selected=selected===id?null:id;fx(selected?'pick':'click');
  $$('.rg-card').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.piece===selected)));
  slotEl()?.classList.toggle('armed',!!selected);
  if(selected&&keyboard)focus(slotEl());
 }
 function nudgeTray(){if(motionOff())return;tray.classList.remove('nudge');void tray.offsetWidth;tray.classList.add('nudge')}
 function slotRect(){const r=slotEl()?.getBoundingClientRect();return r&&r.width?r:null}
 function pieceBox(id){const P=GEOM[id],xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]}
 /* نسخة طائرة من صورة القطعة تبدأ من مكانها وتنتهي فوق الموضع بالمقاس نفسه */
 function flyer(id,from){const im=document.createElement('img');im.src=IMG+id+'.webp';im.alt='';im.className='rg-flyer';Object.assign(im.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});document.body.appendChild(im);return im}
 function flyTo(im,id,from,done){
  const S=slotRect();if(!S||motionOff()||!im.animate){im.remove();done();return}
  const k=from.width/360,[bx,by,bw,bh]=pieceBox(id),sx=S.width/(bw*k),sy=S.height/(bh*k),tx=S.left-from.left-sx*bx*k,ty=S.top-from.top-sy*by*k;
  const mx=tx*.5,my=Math.min(ty*.5,0)-Math.max(40,from.height*.45);
  const a=im.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+mx+'px,'+my+'px) scale('+((sx+1)/2*1.08)+','+((sy+1)/2*1.08)+')',offset:.55},{transform:'translate('+tx+'px,'+ty+'px) scale('+sx+','+sy+')'}],{duration:640,easing:'cubic-bezier(.35,.05,.3,1)',fill:'forwards'});
  a.onfinish=()=>{done();requestAnimationFrame(()=>im.remove())};a.oncancel=()=>{im.remove()};
 }
 function flyBack(im,to,done){
  if(motionOff()||!im.animate){im.remove();done?.();return}
  const r=im.getBoundingClientRect();im.getAnimations?.().forEach(x=>x.cancel?.());
  Object.assign(im.style,{transform:'none',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const dx=to.left-r.left,dy=to.top-r.top,s=to.width/(r.width||1),tr=(x,y,k)=>'translate('+x+'px,'+y+'px) scale('+k+')';
  im.style.transformOrigin='0 0';
  const a=im.animate([{transform:tr(0,0,1)},{transform:tr(-9,0,1),offset:.12},{transform:tr(8,0,1),offset:.26},{transform:tr(-4,0,1),offset:.38},{transform:tr(0,0,1),offset:.46},{transform:tr(dx,dy,s)}],{duration:900,easing:'ease-in-out',fill:'forwards'});
  a.onfinish=()=>{im.remove();done?.()};a.oncancel=()=>im.remove();
 }
 function place(id,ghost){
  if(busy||ui.phase!=='task')return;
  const r=judge(st.step,id);if(!r)return;compSay('');
  const card=cardEl(id),img=card?.querySelector('img');
  busy=true;selected=null;slotEl()?.classList.remove('armed','hover');
  $$('.rg-card').forEach(c=>c.setAttribute('aria-pressed','false'));
  const from=ghost?ghost.getBoundingClientRect():img.getBoundingClientRect();
  const im=ghost||flyer(id,from);
  if(r.ok){card?.classList.add('gone');flyTo(im,id,from,()=>success(id))}
  else{
   if(!ghost)im.remove();
   miss(id,ghost?im:null);
  }
 }
 function success(id){
  const i=st.step,first=!st.stars[i];
  st.stars[i]=1;store(st);
  ui={phase:'won',bubble:'ok-'+TASKS[i].id};busy=false;
  const g=$('[data-placed="'+i+'"]');g.classList.add('on');
  g.querySelector('[data-scene-note]').innerHTML=sceneNote(i);
  if(!motionOff()){g.classList.remove('settle');void g.getBoundingClientRect();g.classList.add('settle')}
  paint();paintHead(first?i:undefined);
  fx('snap');sparkle(g);setMood('happy');act('cheer');later(()=>fx('flutter'),120);
  if(first)later(()=>fx('star'),260);
  later(()=>say('ok-'+TASKS[i].id,true),first?620:420);
  focus('[data-act=advance]');
 }
 function miss(id,ghost){
  st.attempts[st.step]++;store(st);tried.add(id);
  ui.bubble=PIECES[id].note;paintBubble();
  fx('no');setMood('think');act('ponder');
  const settle=()=>{busy=false;paintTray();const c=cardEl(id);if(c){if(!motionOff()){c.classList.add('shake');later(()=>c.classList.remove('shake'),520)}focus(c)}};
  if(ghost){const c=cardEl(id),to=c?.querySelector('img').getBoundingClientRect();if(to)flyBack(ghost,to,settle);else{ghost.remove();settle()}}
  else settle();
  later(()=>say(PIECES[id].note,true),320);
  later(()=>{if($('.rg-shams').dataset.mood==='think')setMood('idle')},2600);
 }
 function advance(){
  stopAudio?.();clearLater();$$('[data-scene-note]').forEach(n=>n.innerHTML='');st.step++;
  if(st.step>=4){store(st);startTask();paint();setMood('say');act('present');say('open',true);focus('[data-act=open]');return}
  store(st);startTask();paint();taskIntro(true);focus('#rg-title');
 }
 function taskIntro(reply){setMood('say');act('present');fx('flutter');later(()=>say(ui.bubble,reply),250);later(()=>{if($('.rg-shams').dataset.mood==='say')setMood('idle')},1700)}
 function begin(){
  ui={phase:'task',bubble:'task-'+TASKS[st.step].id};compSay('start');paint();act('cheer');fx('click');
  const go=()=>{if(ui.phase!=='task')return;compSay('');taskIntro(true)};
  if(!say('start',true,()=>later(go,150)))later(go,1300);
  later(()=>{if($('[data-comp-say]').dataset.k==='start')compSay('')},3200);
  focus('.rg-card');
 }

 /* ---------- فتح البوابة والاحتفال ---------- */
 function openGate(){
  if(ui.phase!=='ready')return;stopAudio?.();clearLater();
  st.opened=true;st.done=true;st.plays++;store(st);
  ui={phase:'opening',bubble:'open'};paintScene();paintTray();
  const quick=motionOff();
  fx('creak');
  later(()=>{fx('flutter');if(!quick)setMood('fly')},quick?0:900);
  later(()=>{ui={phase:'end',bubble:'end'};paint();act('trophy');fx('cheer');sparkle(null,true);
   say('end',true,()=>later(()=>{compSay('end-comp');say('end-comp',true)},250));
   if(!preferences.sound||!has(clipOf('end')))later(()=>compSay('end-comp'),2600);
   focus('[data-act=next-activity]');
  },quick?0:2600);
 }
 function replay(){
  stopAudio?.();clearLater();st.step=0;st.stars=[0,0,0,0];st.attempts=[0,0,0,0];st.opened=false;store(st);
  $$('[data-scene-note]').forEach(n=>n.innerHTML='');compSay('');
  startTask();ui.phase='intro';ui.bubble='intro';paint();setMood('say');say('intro',true);focus('[data-act=begin]');
 }
 function goNext(){stopAudio?.();stopFx();if(parent!==window&&typeof tellHost==='function')tellHost('navigate',{target:NEXT});else location.hash=NEXT}
 /* نقاط ضوء ونجوم صغيرة حول القطعة المثبّتة، أو فوق البوابة عند الاحتفال */
 function sparkle(el,big){
  if(motionOff())return;const S=scene.getBoundingClientRect(),r=el?el.getBoundingClientRect():svgRect(657,255,321,380);
  const cx=r.left+r.width/2-S.left,cy=r.top+r.height/2-S.top,n=big?26:14,rad=big?Math.max(140,S.width*.16):Math.max(50,r.width*.9);
  let s='<div class="rg-sparks">';
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(i%2)*.2,d=rad*(.6+(i%3)*.22);s+='<i class="'+(i%3===0?'st':'')+'" style="left:'+cx+'px;top:'+cy+'px;--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d*.8)+'px;animation-delay:'+(i%5*.07)+'s"></i>'}
  scene.insertAdjacentHTML('beforeend',s+'</div>');later(()=>scene.querySelector('.rg-sparks')?.remove(),1700);
 }
 function svgRect(x,y,w,h){const m=svg.getScreenCTM();if(!m)return {left:0,top:0,width:0,height:0};const p=new DOMPoint(x,y).matrixTransform(m),q=new DOMPoint(x+w,y+h).matrixTransform(m);return {left:p.x,top:p.y,width:q.x-p.x,height:q.y-p.y}}

 /* ---------- السحب: نسخة تتبع الإصبع، والموضع يضيء حين تقترب منه ---------- */
 const overSlot=(x,y)=>{const S=slotRect();if(!S)return false;const m=Math.max(26,Math.min(S.width,S.height)*.45);return x>S.left-m&&x<S.right+m&&y>S.top-m&&y<S.bottom+m};
 tray.addEventListener('pointerdown',e=>{
  const c=e.target.closest('.rg-card');if(!c||busy||ui.phase!=='task'||e.button>0)return;
  drag={id:c.dataset.piece,card:c,pid:e.pointerId,x0:e.clientX,y0:e.clientY,moved:false,ghost:null};
  try{c.setPointerCapture(e.pointerId)}catch{}
 });
 tray.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;
  if(!drag.moved){if(Math.hypot(dx,dy)<8)return;drag.moved=true;compSay('');const r=drag.card.querySelector('img').getBoundingClientRect();drag.from=r;drag.ghost=flyer(drag.id,r);drag.ghost.classList.add('held');drag.card.classList.add('lifted');fx('drag');selected=null;$$('.rg-card').forEach(b=>b.setAttribute('aria-pressed','false'))}
  e.preventDefault();drag.ghost.style.transform='translate('+dx+'px,'+dy+'px) scale(1.06)';
  slotEl()?.classList.toggle('hover',overSlot(e.clientX,e.clientY));
 });
 const endDrag=(e,cancel)=>{
  if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;d.card.classList.remove('lifted');slotEl()?.classList.remove('hover');
  if(!d.moved){if(!cancel)select(d.id,false);return}
  d.ghost.classList.remove('held');
  if(!cancel&&overSlot(e.clientX,e.clientY)){const r=d.ghost.getBoundingClientRect();d.ghost.style.transform='';Object.assign(d.ghost.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});place(d.id,d.ghost)}
  else{fx('click');flyBack(d.ghost,d.from)}
 };
 tray.addEventListener('pointerup',e=>endDrag(e,false));tray.addEventListener('pointercancel',e=>endDrag(e,true));
 tray.addEventListener('click',e=>{const c=e.target.closest('.rg-card');if(c&&e.detail===0)select(c.dataset.piece,true)});
 svg.addEventListener('click',e=>{const s=e.target.closest('[data-slot]');if(!s||Number(s.dataset.slot)!==st.step||ui.phase!=='task')return;if(selected)place(selected);else nudgeTray()});
 svg.addEventListener('keydown',e=>{const s=e.target.closest('[data-slot]');if(!s||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();if(selected)place(selected);else{nudgeTray();focus('.rg-card')}});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected){const id=selected;select(id,false);focus(cardEl(id))}});

 /* ---------- الأزرار ---------- */
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||!root.contains(b)||b.disabled)return;const a=b.dataset.act;
  if(a!=='begin'&&a!=='open')fx('click');
  if(a==='begin')begin();else if(a==='advance')advance();else if(a==='open')openGate();else if(a==='replay')replay();else if(a==='next-activity')goNext();
 });
 root.addEventListener('core-play',()=>{listening=true});

 /* ---------- المقاس: صف للشخصيات فوق المشهد على الهاتف ---------- */
 function layout(){
  const w=root.clientWidth,dev=document.body.dataset.device,phone=w<700||dev==='phone',stack=phone||w<1000||dev==='tablet';
  stage.toggleAttribute('data-stack',stack);
  if(phone===stage.hasAttribute('data-phone'))return;
  stage.toggleAttribute('data-phone',phone);
  svg.setAttribute('viewBox',phone?PHONE_BOX.join(' '):'0 0 '+VW+' '+VH);
 }
 if(window.ResizeObserver)new ResizeObserver(()=>layout()).observe(root);
 function preload(){for(const t of TASKS){new Image().src=IMG+'placed-'+t.id+'.webp';for(const o of t.options)new Image().src=IMG+o+'.webp'}new Image().src=compImg('trophy')}

 const api={paint,root,state:()=>st,ui:()=>ui};
 mounted.set(root,api);
 startTask();
 if(st.step===0&&!st.attempts[0]&&!st.opened){ui.phase='intro';ui.bubble='intro'}
 paint();
 (window.QuietSpeakers?.whenInView||((e,f)=>f()))(root,()=>{if(ui.phase==='intro'){setMood('say');say('intro',false)}else if(ui.phase==='task')taskIntro(false)});
 later(preload,400);
}

/* ---------- المسار والربط بالموقع ---------- */
const onRoute=()=>location.hash===ROUTE;
const beforeGeneric=genericLesson;
genericLesson=function(index,stage){return index===4&&stage==='application'?view():beforeGeneric(index,stage)};
function sync(){if(!onRoute())return;if(!content.querySelector('.rg')){content.innerHTML=view();syncCompanionAssets?.()}mount()}
const beforeRender=window.madarAfterRender;window.madarAfterRender=()=>{beforeRender?.();sync()};
const applyBefore=applyPreferences;
applyPreferences=function(...args){const r=applyBefore.apply(this,args);if(onRoute())mounted.get(content.querySelector('.rg'))?.paint();return r};
new MutationObserver(list=>{if(!onRoute()||!list.some(m=>m.oldValue!==document.body.getAttribute(m.attributeName)))return;mounted.get(content.querySelector('.rg'))?.paint()}).observe(document.body,{attributes:true,attributeOldValue:true,attributeFilter:['data-companion','data-device']});
/* core-audio.js يُحمَّل بعد هذا الملف؛ تظهر أزرار «استمع» حين يصبح التسجيل متاحًا */
document.addEventListener('DOMContentLoaded',()=>{if(onRoute())content.querySelectorAll('.rg [data-core-clip][hidden]').forEach(b=>{if(has(b.dataset.coreClip))b.hidden=false})});
window.RestoreGate={tasks:TASKS,pieces:PIECES,geom:GEOM,texts:TX,clipOf,judge,measure,saved,store,mounted:()=>mounted.get(content.querySelector('.rg'))};
sync();
})();
