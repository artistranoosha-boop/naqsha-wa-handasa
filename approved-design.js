'use strict';
// Visual source of truth: Madar-Al-Handasa/APPROVALS.md and its approved images.
function refCrop(file,box,alt,extra=''){
 const [x,y,w,h]=box;const sw=1672;
 return '<span class="ref-crop '+extra+'" style="aspect-ratio:'+w+'/'+h+'"><img loading=lazy src="assets/approved/'+file+'.webp" alt="'+alt+'" style="width:'+(sw/w*100)+'%;left:'+(-x/w*100)+'%;top:'+(-y/h*100)+'%"></span>';
}
function refPortrait(kind='child'){
 if(kind==='teacher')return '<span class="ref-portrait teacher-portrait"><img loading=lazy src="assets/rana-unified-v2-sm.webp" alt="المعلمة رنا بالهوية المعتمدة"></span>';
 if(kind==='bird')return refCrop('22-draw-ray-preview',[1205,637,85,85],'شمس، عصفور الشمس الفلسطيني','ref-portrait bird-portrait');
 return '<span class="ref-companion-portrait">'+refCrop('27-formative-identification-preview',[416,129,148,135],'الطفل المستكشف','ref-portrait ref-boy')+'<span class="ref-portrait ref-girl"><img loading=lazy src="assets/girl-welcome-sm.webp" alt="الطفلة المستكشفة"></span></span>';
}
function refScene(file,box,girlFile,alt){return '<div class="ref-character-scene">'+refCrop(file,box,alt,'ref-boy')+'<img loading=lazy class="ref-girl-scene" src="assets/'+girlFile+'" alt="الطفلة المستكشفة بالهوية الفلسطينية"></div>'}
function addPortrait(heading,kind='child'){
 if(!heading||heading.querySelector('.ref-portrait'))return;
 heading.classList.add('ref-heading');heading.insertAdjacentHTML('afterbegin',refPortrait(kind));
}
function applyApprovedDesign(){
 const hash=location.hash;const firstLesson=hash.startsWith('#lesson/geometry/0/');
 if(!(hash==='#progress'||hash==='#about'||firstLesson||(/^#naming\//.test(hash)||hash==='#results/0'||hash==='#answers/0')||hash==='#test/0'||hash==='#lesson/geometry/0'))return;
 document.body.classList.add('approved-design');
 const primary=content.querySelector('.panel,.warmup-panel,.summary-cards');if(primary?.dataset.approved==='true')return;if(primary)primary.dataset.approved='true';
 const stage=hash.split('/')[3]||'';
 if(firstLesson&&!stage || hash==='#lesson/geometry/0'){
  const art=content.querySelector('.art-side');if(art)art.outerHTML=refScene('08-first-lesson-objectives-preview',[0,153,810,590],'girl-explorers-shams-sm.webp','رنا والمستكشف مع دفتر الرحلة المعتمد');
 }
 if(stage==='warmup'){
  const toolBoxes=[[1260,340,355,120],[910,278,300,215],[520,282,300,215]];
  content.querySelectorAll('.trace-object').forEach((card,i)=>{const image=card.querySelector('img');if(image)image.outerHTML='<div class="ref-tool-slot">'+refCrop('09-first-lesson-warmup-preview',toolBoxes[i],['المسطرة','الكتاب','السبورة'][i],'ref-tool-art')+'</div>'});
  const grid=content.querySelector('.trace-grid');if(grid){const layout=document.createElement('div');layout.className='ref-warmup-layout';grid.before(layout);layout.insertAdjacentHTML('beforeend',refScene('09-first-lesson-warmup-preview',[0,166,490,580],'girl-characters.webp','رنا والطفل يفكران في الحواف'));layout.append(grid)}
 }
 if(stage==='explore'){
  const art=content.querySelector('.art-side');if(art)art.outerHTML=refScene('11b-exploration-hand-corrected',[0,174,520,555],'girl-explorers-shams-sm.webp','المستكشف يلون على لوح مع العصفور، من الاستكشاف المعتمد');
  addPortrait(content.querySelector('h2,h3'),'teacher');
 }
 if(stage==='explain')addPortrait(content.querySelector('h2,h3'),'teacher');
 if(stage==='experiment'){
  const lab=content.querySelector('.ray-lab');if(lab){addPortrait(lab.querySelector('h2'),'teacher');const old=lab.querySelector('.ray-demo');const board=lab.querySelector('.ray-board');if(old&&board){const visual=document.createElement('div');visual.className='ref-ray-scene';old.before(visual);visual.insertAdjacentHTML('beforeend','<div class="experiment-companion"><span class="pointing-sprite ref-boy"><img loading=lazy src="assets/companions-pointing-v2.webp" alt="الطفل يشير إلى مؤشر الساعة"></span><span class="pointing-sprite ref-girl"><img loading=lazy src="assets/companions-pointing-v2.webp" alt="الطفلة تشير إلى مؤشر الساعة"></span></div>');visual.append(board);old.remove();lab.classList.add('ref-ray-lab')}}
 }
 if(stage==='application'){
  const panel=content.querySelector('.application-panel');if(panel){panel.classList.add('ref-application');addPortrait(panel.querySelector('#apply-title'),'teacher');const old=panel.querySelector('.apply-characters');old?.remove();const diagram=panel.querySelector('.apply-diagram');if(diagram&&!diagram.querySelector('.ref-companion-portrait'))diagram.insertAdjacentHTML('afterbegin',refPortrait('child'));}
 }
 if(stage==='drawing'){
  const heading=content.querySelector('.drawing-heading');heading?.querySelector('img')?.remove();if(heading){heading.insertAdjacentHTML('afterbegin',refPortrait('teacher'));heading.insertAdjacentHTML('beforeend',refPortrait('child'));}
  const controls=content.querySelector('.drawing-controls'),panel=content.querySelector('.drawing-panel');if(controls&&panel){controls.classList.add('ref-drawing-controls');const actions=controls.querySelector('[data-action="drawing-clear"]')?.parentElement;if(actions){actions.classList.add('drawing-action-strip');panel.append(actions);const hint=document.createElement('button');hint.className='button secondary';hint.type='button';hint.textContent='أعطني تلميحًا';hint.onclick=()=>showFeedback('تلميح يساعدك',panel.dataset.mode==='ray'?'ابدأ من أ، ارسم في اتجاه واحد، ثم أضف سهمًا بعيدًا عن نقطة البداية.':'مدّ خطك إلى ما بعد النقطتين، ثم أضف سهمًا عند كل جهة.','bird');actions.append(hint);}}

 }
 if(hash.startsWith('#naming/')){
  const mode=Number(hash.split('/')[1])||0;const panel=content.querySelector('section.panel');panel?.classList.add('ref-naming');addPortrait(panel?.querySelector('h2'),mode===0?'teacher':'child');const board=panel?.querySelector('.naming-board');if(board){const svg=board.querySelector('svg');svg?.setAttribute('preserveAspectRatio','none');board.classList.add('ref-grid-board');}
  const selection=panel?.querySelector('#name-selection');if(selection){selection.classList.add('ref-selection-status');selection.setAttribute('role','status');selection.setAttribute('aria-live','polite');selection.insertAdjacentHTML('beforebegin','<div class="ref-name-slots" aria-hidden="true"><div><strong>١ · '+(mode===0?'البداية':'النقطة الأولى')+'</strong><span class="ref-name-first">؟</span></div><div><strong>٢ · '+(mode===0?'نقطة أخرى':'النقطة الثانية')+'</strong><span class="ref-name-second">؟</span></div></div>');const update=()=>{const p=selection.textContent.replace('اختيارك: ','').split(' ثم ');panel.querySelector('.ref-name-first').textContent=p[0]?.length===1?p[0]:'؟';panel.querySelector('.ref-name-second').textContent=p[1]||'؟'};new MutationObserver(update).observe(selection,{childList:true});update();}
 }
 if(hash==='#test/0'){
  const title=content.querySelector('h1');addPortrait(title,'child');content.querySelector('[data-test]')?.classList.add('ref-quiz');
 }
 if(hash.startsWith('#results/'))content.querySelector('section.panel')?.classList.add('ref-achievement-panel');
 if(hash.startsWith('#answers/')){
  const panel=content.querySelector('section.panel');panel?.classList.add('ref-answer-panel');addPortrait(content.querySelector('h1'),'child');const cards=[...content.querySelectorAll('.answer-review')];if(cards.length){const tabs=document.createElement('div');tabs.className='ref-review-tabs';panel.prepend(tabs);cards.forEach((card,i)=>{const diagram=document.createElement('div');diagram.className='ref-review-diagram';diagram.innerHTML=shapeDiagram(i===0?'ray':i===2?'segment':'line');const body=document.createElement('div');body.className='ref-review-body';card.querySelector('h3').after(body);const texts=document.createElement('div');texts.className='ref-review-text';[...card.querySelectorAll(':scope>p,:scope>span')].forEach(n=>texts.append(n));body.append(diagram,texts);card.insertAdjacentHTML('beforeend','<div class="ref-review-explanation">'+refPortrait('teacher')+'<span>اقرأ التفسير، ويمكنك الرجوع إلى شرح الفكرة.</span></div>');const b=document.createElement('button');b.className='button secondary';b.textContent='السؤال '+number.format(i+1);b.onclick=()=>{cards.forEach((c,j)=>c.hidden=j!==i);tabs.querySelectorAll('button').forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)))};tabs.append(b)});tabs.querySelector('button').click();}
 }
 if(stage==='summary'){
  content.querySelector('.formative-avatar')?.remove();content.querySelectorAll('.summary-card').forEach(card=>{const type=card.classList.contains('segment')?'segment':card.classList.contains('ray')?'ray':'line';const old=card.querySelector('img');if(old){old.classList.add('summary-original-teacher');old.src=type==='ray'?'assets/lesson-summary-ray-v2.webp':'assets/lesson-summary-'+type+'.webp';old.alt=type==='ray'?'المعلمة رنا: يد مقبوضة تمثّل البداية، وذراع ممتدة بكف مفتوحة تمثّل استمرار الشعاع':old.alt;}const svg=card.querySelector('svg');if(svg){svg.setAttribute('viewBox','0 0 270 75');svg.innerHTML='<path d="M20 22H250 '+(type==='line'?'M33 12L20 22 33 32':'')+' '+(type!=='segment'?'M237 12L250 22 237 32':'')+'" fill="none" stroke="#195bcc" stroke-width="5"/>'+(type==='segment'?'<circle cx="20" cy="22" r="8" fill="#e58928"/><circle cx="250" cy="22" r="8" fill="#168b42"/>':type==='ray'?'<circle cx="20" cy="22" r="8" fill="#168b42"/><circle cx="125" cy="22" r="5" fill="#173d88"/>':'<circle cx="85" cy="22" r="6" fill="#173d88"/><circle cx="185" cy="22" r="6" fill="#173d88"/>')+'<text x="'+(type==='line'?185:type==='ray'?20:250)+'" y="62" font-size="23" text-anchor="middle">أ</text><text x="'+(type==='line'?85:type==='ray'?125:20)+'" y="62" font-size="23" text-anchor="middle">ب</text>'; }card.insertAdjacentHTML('beforeend','<p class="ref-name-example">'+(type==='ray'?'نبدأ بحرف البداية: أ ب':'أ ب أو ب أ')+'</p>');});
 }
}
const beforeApprovedRender=window.madarAfterRender;
window.madarAfterRender=()=>{beforeApprovedRender?.();applyApprovedDesign()};
const approvedFeedback=showFeedback;
showFeedback=function(title,text,kind='teacher',actions=[]){approvedFeedback(title,text,kind,actions);document.querySelector('#feedback-face').innerHTML=refPortrait(kind==='bird'?'bird':'teacher');document.querySelector('#feedback-face').className='feedback-face ref-feedback-face'};
let approvedTick=false;new MutationObserver(()=>{if(approvedTick)return;approvedTick=true;requestAnimationFrame(()=>{approvedTick=false;applyApprovedDesign()})}).observe(content,{childList:true,subtree:true});
applyApprovedDesign();
