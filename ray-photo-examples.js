/* أمثلة من حياتنا في تجريب درس الشعاع والمستقيم (#lesson/geometry/0/experiment).
   صور حقيقية، والعلامات الهندسية عناصر SVG مستقلة فوقها تظهر بالتدريج.
   لا تمسّ النجوم أو الإتقان؛ تحفظ موضع المتعلّم فقط في madarState.labs. */
(()=>{
'use strict';
const version=(document.currentScript?.src.match(/[?&]v=(\d+)/)||[])[1]||'';
const q=version?'?v='+version:'';
const ROUTE='#lesson/geometry/0/experiment';
const W=1448,H=1086;
const ar=n=>new Intl.NumberFormat('ar-EG').format(n);
// الإحداثيات بوحدات الصورة الأصلية ١٤٤٨×١٠٨٦، فتبقى العلامات منطبقة على الصورة في كل المقاسات.
const EXAMPLES=[
 {key:'window',shape:'segment',tab:'النافذة',src:'assets/experiment/ray-window.webp',
  alt:'طفل فلسطيني يشير إلى نافذة خشبية في جدار حجري',
  points:[{x:556,y:767},{x:1066,y:767}],
  steps:['المس طرف الحافة السفلية لإطار النافذة.','المس الطرف الآخر للحافة.'],
  done:'حافة النافذة نمثّلها بقطعة مستقيمة: لها طرفان.'},
 {key:'lighthouse',shape:'ray',tab:'المنارة',src:'assets/experiment/ray-lighthouse.webp',
  alt:'منارة ميناء غزة ليلًا يخرج منها ضوء نحو السماء فوق البحر',
  points:[{x:226,y:322},{x:1180,y:313}],
  steps:['المس مصدر الضوء في المنارة.','المس الضوء حيث يتّجه نحو السماء.'],
  done:'ضوء المنارة نمثّله بشعاع: يبدأ من نقطة، ويمتدّ في اتجاه واحد.'},
 {key:'horizon',shape:'line',tab:'الأفق',src:'assets/experiment/ray-horizon.webp',
  alt:'أفق بحر غزة حيث يلتقي البحر بالسماء',
  points:[{x:330,y:516.6},{x:1120,y:514}],
  steps:['المس خط الأفق بين البحر والسماء.','المس الأفق في الجهة الأخرى.'],
  done:'الأفق نمثّله بمستقيم: يمتدّ في الاتجاهين، وليس له طرفان.'}
];
const NOTE='الأمثلة من حياتنا تساعدنا على تخيّل الشكل الهندسي. في الواقع للحافة والضوء والأفق حدود، أمّا الامتداد بلا نهاية فهو في الرسم الرياضي فقط.';

const isRoute=()=>location.hash===ROUTE;
const reduce=()=>document.body.classList.contains('reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
function load(){
 const old=document.querySelector('link[data-ray-photos]');if(old)return;
 const css=document.createElement('link');css.rel='stylesheet';css.href='ray-photo-examples.css'+q;css.dataset.rayPhotos='';document.head.append(css);
}
function saved(){
 const s=(typeof madarState!=='undefined'&&madarState.labs?.['experiment-photos'])||{};
 const done=Math.max(0,Math.min(3,Number(s.done)||0));
 return {done,current:Math.max(0,Math.min(done>=3?2:done,Number.isInteger(s.current)?s.current:done))};
}
function persist(state){
 if(typeof madarState==='undefined'||!madarState.labs)return;
 madarState.labs['experiment-photos']={done:state.done,current:state.current};
 if(typeof saveMadar==='function')saveMadar();
}
// امتداد الخط حتى قرب حافة الصورة، دون أن يصل إليها (لا نقطة نهاية للشعاع والمستقيم).
function extend(a,b,margin){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
 const t=Math.min(ux>0?(W-margin-b.x)/ux:ux<0?(margin-b.x)/ux:Infinity,uy>0?(H-margin-b.y)/uy:uy<0?(margin-b.y)/uy:Infinity);
 return {x:b.x+ux*t,y:b.y+uy*t};
}
function head(tip,from){
 const a=Math.atan2(tip.y-from.y,tip.x-from.x),s=34,w=20;
 const p=(d,o)=>({x:tip.x-Math.cos(a)*d-Math.sin(a)*o,y:tip.y-Math.sin(a)*d+Math.cos(a)*o});
 const l=p(s,w),r=p(s,-w);return 'M'+l.x+' '+l.y+'L'+tip.x+' '+tip.y+'L'+r.x+' '+r.y;
}
function marks(ex,stage){
 // stage: 0 لا شيء، 1 النقطة الأولى، 2 الشكل كاملًا
 const [a,b]=ex.points;let out='';
 if(stage>=2){
  let from=a,to=b,heads='';
  if(ex.shape==='ray'){to=extend(a,b,150);heads=head(to,a)}
  if(ex.shape==='line'){from=extend(b,a,60);to=extend(a,b,60);heads=head(to,from)+head(from,to)}
  const d='M'+from.x+' '+from.y+'L'+to.x+' '+to.y;
  out+='<g class="rp-shape"><path class="rp-halo" d="'+d+'"/><path class="rp-stroke" d="'+d+'" pathLength="1"/>'+(heads?'<path class="rp-halo rp-head" d="'+heads+'"/><path class="rp-stroke rp-head" d="'+heads+'"/>':'')+'</g>';
 }
 const dot=(p,cls)=>'<circle class="rp-dot '+cls+'" cx="'+p.x+'" cy="'+p.y+'" r="15"/>';
 if(ex.shape==='segment'){if(stage>=1)out+=dot(a,'rp-end');if(stage>=2)out+=dot(b,'rp-end')}
 if(ex.shape==='ray'&&stage>=1)out+=dot(a,'rp-start');
 return out;
}

function mount(article){
 article.querySelector('.rp-panel')?.remove();
 const state=saved();let step=0;
 const panel=document.createElement('section');
 panel.className='warmup-panel rp-panel';panel.setAttribute('aria-labelledby','rp-title');
 panel.innerHTML='<div class="rp-head"><h2 id="rp-title" tabindex="-1">أمثلة من حياتنا</h2><ol class="rp-tabs" aria-label="الأمثلة"></ol></div>'+
  '<p class="rp-task" aria-live="polite"></p>'+
  '<div class="rp-stage"><img alt="" decoding="async"><svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true" focusable="false"></svg><button type="button" class="rp-hot"></button></div>'+
  '<p class="rp-note" hidden>'+NOTE+'</p>'+
  '<div class="actions rp-actions"><button type="button" class="button" data-rp-next hidden></button></div>';
 article.prepend(panel);
 const $=s=>panel.querySelector(s),img=$('.rp-stage img'),svg=$('svg'),hot=$('.rp-hot'),task=$('.rp-task'),next=$('[data-rp-next]');
 function tabs(){
  $('.rp-tabs').innerHTML=EXAMPLES.map((ex,i)=>{const open=i<=state.done&&i<3,cur=i===state.current;
   return '<li><button type="button" class="rp-tab'+(cur?' is-current':'')+(i<state.done?' is-done':'')+'" data-rp-tab="'+i+'"'+(open?'':' disabled')+(cur?' aria-current="step"':'')+'>'+ar(i+1)+' · '+ex.tab+(i<state.done?' ✓':'')+'</button></li>'}).join('');
 }
 function draw(animate){
  const ex=EXAMPLES[state.current];
  svg.innerHTML=marks(ex,step);
  if(animate&&step>=2&&!reduce())svg.querySelector('.rp-shape')?.classList.add('rp-grow');
 }
 function show(i,focus){
  state.current=i;const ex=EXAMPLES[i];step=i<state.done?2:0;
  img.src=ex.src;img.alt=ex.alt;tabs();paint(false);persist(state);
  if(focus)$('#rp-title').focus({preventScroll:true});
 }
 function paint(animate){
  const ex=EXAMPLES[state.current];draw(animate);
  const finished=step>=2;
  task.textContent=finished?ex.done:ex.steps[step];
  task.classList.toggle('rp-done',finished);
  const p=ex.points[Math.min(step,1)];
  hot.hidden=finished;hot.style.left=(p.x/W*100)+'%';hot.style.top=(p.y/H*100)+'%';
  hot.setAttribute('aria-label',finished?'':ex.steps[step]);
  const last=state.current===EXAMPLES.length-1;
  $('.rp-note').hidden=!(finished&&last);
  next.hidden=!finished;
  next.textContent=last?'انتقل إلى تجربة الساعة':'المثال التالي: '+EXAMPLES[state.current+1].tab;
 }
 hot.addEventListener('click',()=>{
  if(step>=2)return;step++;
  if(step>=2&&state.current>=state.done){state.done=state.current+1;persist(state);tabs()}
  paint(true);
  window.madarClickSound?.();
  if(step>=2)next.focus({preventScroll:true});else hot.focus({preventScroll:true});
 });
 // لمسة خارج الدائرة: تذكير قصير دون كشف أو عقاب.
 $('.rp-stage').addEventListener('click',e=>{if(e.target===hot||step>=2)return;hot.classList.remove('rp-nudge');void hot.offsetWidth;hot.classList.add('rp-nudge')});
 next.addEventListener('click',()=>{
  if(state.current<EXAMPLES.length-1){show(state.current+1,true);return}
  const lab=article.querySelector('.ray-lab');
  if(lab){lab.scrollIntoView({behavior:reduce()?'instant':'smooth',block:'start'});lab.querySelector('#ray-angle')?.focus({preventScroll:true})}
 });
 $('.rp-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-rp-tab]');if(b&&!b.disabled)show(Number(b.dataset.rpTab),false)});
 show(state.current,false);
 return panel;
}

const before=render;
render=function(...args){
 const result=before.apply(this,args);
 if(isRoute()){
  const article=content.querySelector('article.warmup');
  if(article&&article.querySelector('.ray-lab')){load();const panel=mount(article);if(args[0])panel.querySelector('#rp-title')?.focus({preventScroll:true})}
 }
 return result;
};
window.RayPhotoExamples={examples:EXAMPLES,note:NOTE,marks,extend};
if(isRoute())render();
})();
