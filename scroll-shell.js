'use strict';
const key='math-adventure.v1.madar-preferences';
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))||fallback}catch{return fallback}};
let pref=read(key,{companion:null,theme:'calm',device:'auto',reading:'self',size:'medium',font:'naskh',sound:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches});
const titles=['الشعاع والمستقيم','الزاوية وأنواعها','المستطيل والمربع','المثلث','المراجعة الشاملة'];
const labels=['الأهداف','التهيئة','الاستكشاف','الشرح','التجريب','التطبيق','الرسم','التسمية','منارة الميناء','أختبر فهمي','إنجازي','مراجعة إجاباتي','الملخص'];
const frames=new Map(),panels=new Map();let selected=0,started=false;
const prefs=document.querySelector('#prefs'),form=document.querySelector('#prefs-form'),choice=document.querySelector('#choose');
const groups=[['companion','رفيق مغامرتي',[['boy','الطفل المستكشف'],['girl','الطفلة المستكشفة']]],['theme','ألوان تريحني',[['calm','هادئة'],['bold','جريئة وواضحة'],['lively','حيوية']]],['reading','أقرأ وأستمع',[['self','أقرأ بنفسي'],['listen','أستمع وأتابع']]],['size','حجم الخط',[['small','صغير مريح'],['medium','متوسط'],['large','كبير']]],['font','نوع الخط',[['naskh','نسخ واضح'],['simple','خط مبسّط']]],['device','طريقة عرض الجهاز',[['auto','تلقائي'],['phone','هاتف'],['tablet','لوحي'],['computer','حاسوب']]]];
form.innerHTML=groups.map(([name,title,values])=>'<fieldset><legend>'+title+'</legend>'+values.map(([v,label])=>'<label><input type="radio" name="'+name+'" value="'+v+'">'+(name==='companion'?'<img loading=lazy class="pref-companion-image" src="assets/'+(v==='boy'?'boy-welcome-sm.webp':'girl-welcome-sm.webp')+'" alt="">':'')+label+'</label>').join('')+'</fieldset>').join('')+'<fieldset><legend>الصوت والحركة</legend><label><input type="checkbox" name="sound">تشغيل الصوت</label><label><input type="checkbox" name="reduce">تقليل الحركة</label></fieldset><button type="submit">تم</button>';
function tell(frame,type,extra={}){frame.contentWindow?.postMessage({madar:true,type,viewportHeight:window.innerHeight,...extra},location.origin)}
function apply(){document.body.dataset.theme=pref.theme||'calm';document.body.dataset.device=pref.device||'auto';document.body.classList.toggle('reduce',!!pref.reduce);document.body.classList.toggle('large',pref.size==='large');document.body.classList.toggle('simple',pref.font==='simple');frames.forEach(frame=>tell(frame,'preferences'))}
function save(){try{localStorage.setItem(key,JSON.stringify(pref))}catch{}apply()}
document.querySelector('#preferences-open').onclick=()=>{frames.forEach(f=>tell(f,'quiet'));for(const [name,,values]of groups){const value=values.some(x=>x[0]===pref[name])?pref[name]:values[0][0];form.elements[name].value=value}form.elements.sound.checked=!!pref.sound;form.elements.reduce.checked=!!pref.reduce;prefs.showModal()};
form.onchange=e=>{for(const[name]of groups)pref[name]=form.elements[name].value;pref.sound=form.elements.sound.checked;pref.reduce=form.elements.reduce.checked;if(e.target.name==='reading')pref.sound=pref.reading==='listen';if(e.target.name==='sound'&&!pref.sound)pref.reading='self';form.elements.sound.checked=pref.sound;form.elements.reading.value=pref.reading;save()};
form.onsubmit=e=>{e.preventDefault();prefs.close()};prefs.querySelector('.close').onclick=()=>prefs.close();
choice.querySelectorAll('[data-companion]').forEach(b=>b.onclick=()=>{pref.companion=b.dataset.companion;save();choice.close();start()});choice.oncancel=e=>{if(!pref.companion)e.preventDefault()};
function addFrame(container,id,route,title){if(frames.has(id))return frames.get(id);const frame=document.createElement('iframe');frame.title=title;frame.dataset.route=route;frame.dataset.frameId=id;frame.src='activity.html?scroll=1&entry=1'+route;frame.setAttribute('scrolling','no');frame.loading=id==='welcome'?'eager':'lazy';frame.style.height='400px';frame.onload=()=>{frame.dataset.loaded='true';tell(frame,'preferences')};container.append(frame);if(container.classList.contains('activity-section')){const heading=container.querySelector(':scope > h2');if(heading)heading.hidden=true}frames.set(id,frame);return frame}
function routes(li){const p='#lesson/geometry/'+li+'/';return li===0?[p,p+'warmup',p+'explore',p+'explain',p+'experiment',p+'application',p+'drawing','#naming/0','#lighthouse/0','#test/0','#results/0','#answers/0',p+'summary']:[p,p+'warmup',p+'explore',p+'explain',p+'experiment',p+'application','#test/'+li,'#results/'+li,'#answers/'+li,p+'summary']}
const applicationParts=['الرسم','التسمية','منارة الميناء'];
function stageLabels(li){return li===0?labels:labels.filter(x=>!applicationParts.includes(x))}
// Group first-lesson drawing, naming and the Gaza lighthouse game under Application.
function stageGroup(li,index){return li===0&&index>=6&&index<=8?5:index}
function stageNavigation(li){return stageLabels(li).map((label,index)=>({label,index})).filter(item=>!applicationParts.includes(item.label))}
let activeObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){document.querySelectorAll('#stage-nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+(e.target.dataset.navTarget||e.target.id)?'step':'false'))}},{rootMargin:'-160px 0px -55% 0px'});
function showLesson(li,move=true){selected=Math.max(0,Math.min(4,li));frames.forEach(f=>tell(f,'quiet'));panels.forEach((p,i)=>p.hidden=i!==selected);document.querySelector('#lesson-title').textContent=titles[selected];
 document.querySelectorAll('[data-station]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.station)===selected)));
 const names=stageLabels(selected);const rs=routes(selected);
 if(!panels.has(selected)){const panel=document.createElement('div');panel.dataset.lesson=selected;document.querySelector('#lesson-panels').append(panel);panels.set(selected,panel);const entry=document.createElement('section');entry.id='station-entry-'+selected;entry.className='station-entry-section';entry.setAttribute('aria-label','مدخل محطة '+titles[selected]);entry.dataset.navTarget=entry.id;panel.append(entry);addFrame(entry,entry.id,'#entry/'+selected,'مدخل محطة '+titles[selected]);activeObserver.observe(entry);rs.forEach((route,i)=>{const section=document.createElement('section');section.id='lesson-'+selected+'-'+i;section.className='activity-section';section.setAttribute('aria-label',names[i]);section.dataset.navTarget='lesson-'+selected+'-'+stageGroup(selected,i);if(selected===0&&i>=6&&i<=8){section.classList.add('application-substage');section.setAttribute('aria-label','التطبيق: '+names[i])}section.innerHTML='<h2>'+names[i]+'</h2>';panel.append(section);if(route.startsWith('#results/')||route.startsWith('#answers/')){section.dataset.lockedRoute=route;section.innerHTML+='<p class="locked">أكمل أسئلة الدرس أولًا لتظهر نتائجك ومراجعة إجاباتك هنا.</p>'}else addFrame(section,'lesson-'+selected+'-'+i,route,names[i]+' — '+titles[selected]);activeObserver.observe(section)});}
 document.querySelector('#stage-nav').innerHTML=stageNavigation(selected).map(({label,index})=>'<a href="#lesson-'+selected+'-'+index+'">'+label+'</a>').join('');unlockResults();if(move)scrollToSection('station-entry-'+selected);}
function unlockResults(){const state=read('math-adventure.v1.madar-state',{});panels.forEach((panel,li)=>{const answers=state.quizzes?.[li]?.answers||[];const done=answers.length>=4&&answers.every(x=>x.solved);if(done)panel.querySelectorAll('[data-locked-route]').forEach(s=>{s.querySelector('.locked')?.remove();addFrame(s,s.id,s.dataset.lockedRoute,s.querySelector('h2').textContent)})})}
// Activities above a destination load lazily and grow after the jump starts.
// Keep the chosen section just below the sticky bars until the layout settles,
// and stop as soon as the learner scrolls by themselves.
let alignJob=0;
function sectionOffset(el){
 const header=document.querySelector('body>header')?.getBoundingClientRect().height||0;
 const nav=document.querySelector('#stage-nav');
 const inLesson=el.id!=='learning'&&!!el.closest('#learning')&&nav&&!nav.hidden&&nav.children.length;
 return header+(inLesson?nav.getBoundingClientRect().height:0)+12;
}
function alignSection(el,smooth){
 const job=++alignJob,events=['wheel','touchstart','keydown','pointerdown'];
 const off=()=>sectionOffset(el),want=()=>Math.max(0,Math.round(window.scrollY+el.getBoundingClientRect().top-off()));
 const finish=()=>{events.forEach(n=>window.removeEventListener(n,interrupt,true));if(job===alignJob)alignJob++};
 const interrupt=()=>finish();
 events.forEach(n=>window.addEventListener(n,interrupt,{passive:true,capture:true}));
 const begin=performance.now();let changed=begin,travelling=smooth,lastY=window.scrollY,still=0,expected;
 window.scrollTo({top:want(),behavior:smooth?'smooth':'instant'});expected=window.scrollY;
 function settle(){window.scrollTo({top:want(),behavior:'instant'});expected=window.scrollY;changed=performance.now()}
 function tick(now){
  if(job!==alignJob||!el.isConnected)return finish();
  if(travelling){
   const y=window.scrollY;still=Math.abs(y-lastY)<1?still+1:0;lastY=y;
   if(still>8||now-begin>4000){travelling=false;settle()}
   return requestAnimationFrame(tick);
  }
  const gap=el.getBoundingClientRect().top-off();
  if(Math.abs(gap)<=2)expected=window.scrollY;
  else if(Math.abs(window.scrollY-expected)>2)return finish();
  else settle();
  if(now-begin>12000||(now-changed>1500&&now-begin>2500))return finish();
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}
function revealSection(el){const targetFrame=el.querySelector('iframe');if(targetFrame)targetFrame.loading='eager';alignSection(el,!pref.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches);el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}
function scrollToSection(id){const el=document.getElementById(id);if(el){if(id==='planet')window.madarPortal?.(el);revealSection(el)}}
// Stage tabs and header links use the same steady jump instead of native anchors.
document.querySelector('#stage-nav').addEventListener('click',e=>{const a=e.target.closest('a[href^="#lesson-"]');if(!a)return;const el=document.getElementById(a.hash.slice(1));if(!el)return;e.preventDefault();revealSection(el)});
document.querySelectorAll('body>header a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const el=document.getElementById(a.hash.slice(1));if(!el)return;e.preventDefault();revealSection(el)}));
// On narrow screens the stage tabs scroll sideways: keep the current tab visible.
// A soft fade marks the side of a sideways-scrolling bar that still hides links.
function edgeHint(bar){if(!bar)return;const update=()=>{const max=bar.scrollWidth-bar.clientWidth;bar.classList.toggle('has-more',max>2&&Math.abs(bar.scrollLeft)<max-2)};bar.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(bar);new MutationObserver(update).observe(bar,{childList:true});update()}
edgeHint(document.querySelector('body>header nav'));edgeHint(document.querySelector('#stage-nav'));
new MutationObserver(()=>{const nav=document.querySelector('#stage-nav'),a=nav.querySelector('a[aria-current=step]');if(!a||nav.scrollWidth<=nav.clientWidth+1)return;const n=nav.getBoundingClientRect(),r=a.getBoundingClientRect(),pad=12;if(r.left<n.left+pad)nav.scrollBy({left:r.left-n.left-pad,behavior:'instant'});else if(r.right>n.right-pad)nav.scrollBy({left:r.right-n.right+pad,behavior:'instant'})}).observe(document.querySelector('#stage-nav'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
function feedbackClearance(includeStages=false){let clearance=document.querySelector('header').getBoundingClientRect().height+24;if(includeStages){const nav=document.querySelector('#stage-nav')?.getBoundingClientRect();if(nav&&nav.top<=clearance&&nav.bottom>0)clearance=Math.max(clearance,nav.bottom+24)}return clearance}
function go(route){
 const alias=route.match(/^#lesson\/geometry\/(\d+)\/(naming|naming-segment|naming-line|formative|review|review-answers)$/);if(alias){const i=alias[1],a=alias[2];route={naming:'#naming/0','naming-segment':'#naming/1','naming-line':'#naming/2',formative:'#test/'+i,review:'#results/'+i,'review-answers':'#answers/'+i}[a]}
 if(/^#lesson\/geometry\/\d+$/.test(route))route+='/';
 if(route==='#home')return scrollToSection('welcome');if(['#world/geometry','#worlds','#lab'].includes(route))return scrollToSection('planet');if(route==='#help'){document.querySelector('#help').open=true;return scrollToSection('help')};if(route==='#progress'){refreshPanel('achievements');return scrollToSection('achievements')}if(route==='#about')return scrollToSection('about');
 if(route.startsWith('#entry/')){showLesson(Number(route.split('/')[1]));return}
 let li=selected;if(route.startsWith('#lesson/geometry/'))li=Number(route.split('/')[2]);else if(/^#(?:test|results|answers)\//.test(route))li=Number(route.split('/')[1]);else if(/^#(?:naming|lighthouse)\//.test(route))li=0;
 if(li!==selected)showLesson(li,false);const rs=routes(selected);let i=rs.indexOf(route);if(route.startsWith('#naming/'))i=rs.indexOf('#naming/0');if(i>=0){unlockResults();scrollToSection('lesson-'+selected+'-'+i)}
}
function refreshPanel(id){const frame=frames.get(id);if(frame){frame.loading='eager';if(frame.dataset.loaded==='true')frame.contentWindow?.location.reload()}}
window.addEventListener('message',e=>{if(e.origin!==location.origin||!e.data?.madar)return;const frame=[...frames.values()].find(f=>f.contentWindow===e.source);if(!frame)return;const d=e.data;if(d.type==='height'&&Number.isFinite(d.height))frame.style.height=Math.min(15000,Math.max(220,d.height))+'px';if(d.type==='progress'){window.madarProgressBadges?.();unlockResults();frames.forEach(f=>{if(f!==frame)tell(f,'progress')})}if(d.type==='ui-click')window.madarClickSound?.();if(d.type==='navigate')go(d.target);if(d.type==='active')frames.forEach(f=>{if(f!==frame)tell(f,'quiet')});if(d.type==='feedback'){if(Number.isFinite(d.dialogTop))window.scrollTo({top:Math.max(0,window.scrollY+frame.getBoundingClientRect().top+d.dialogTop-feedbackClearance(d.avoidStageNav)),behavior:'instant'});else frame.scrollIntoView({behavior:pref.reduce?'instant':'smooth',block:'center'})}});
window.addEventListener('storage',e=>{if(e.key==='math-adventure.v1.madar-state'){window.madarProgressBadges?.();unlockResults();frames.forEach(f=>tell(f,'progress'))}});
document.querySelector('#help').addEventListener('toggle',e=>{if(e.target.open)addFrame(document.querySelector('#help-frame'),'help','#help','كيف ألعب؟')});
// Render the approved cover in the shell before lesson scripts finish.
function mountWelcome(){
 const host=document.querySelector('#welcome');
 host.innerHTML=`<article class="adventure-welcome h-home"><section class="h-hero-copy"><span class="h-kicker">رحلة فلسطينية للصف الثالث</span><h1>نَقْشة وهندسة</h1><h2>من شكلٍ نراه… إلى مفهومٍ نبنيه.</h2><p>مع المعلمة رنا، نلاحظ الأشكال، نجرّب، ونبني اكتشافاتنا.</p><div class="h-actions"><a class="button" href="#world/geometry">ابدأ الاستكشاف</a><a class="button secondary" href="#help">كيف ألعب؟</a></div></section><div class="h-hero-art"><a class="h-hero-planet" href="#world/geometry" aria-label="افتح محطات كوكب الهندسة"><img fetchpriority="high" src="assets/heritage/planet-lessons-v2.webp" alt="كوكب تراثي بمحطات الشعاع والمستقيم يمينًا، ثم الزوايا والمستطيل والمربع والمثلث والمراجعة الشاملة"></a><div class="h-people"><img fetchpriority="high" src="assets/heritage/explorers.webp" alt="المعلمة رنا ورفيق المغامرة بالكوفية والتطريز الفلسطيني"></div><div class="h-hero-bird"><span class="bird-sprite h-shams" role="img" aria-label="شمس، عصفور الشمس الفلسطيني"></span></div></div></article>`;
 host.classList.add('scene-visible');
 host.querySelectorAll('a').forEach(a=>a.addEventListener('click',event=>{
   event.preventDefault();
   go(a.hash);
 }));
}
function start(){if(started)return;started=true;mountWelcome();addFrame(document.querySelector('#planet'),'planet','#world/geometry','كوكب الهندسة');document.querySelector('#station-buttons').innerHTML=titles.map((t,i)=>'<button data-station="'+i+'">'+t+'</button>').join('');document.querySelectorAll('[data-station]').forEach(b=>b.onclick=()=>showLesson(Number(b.dataset.station)));const entryRoute=location.hash.match(/^#entry\/([0-4])\/?$/);const station=entryRoute?.[1]||new URLSearchParams(location.search).get('station');showLesson(/^[0-4]$/.test(station||'')?Number(station):0,false);addFrame(document.querySelector('#achievements-frame'),'achievements','#progress','إنجازاتي');addFrame(document.querySelector('#about-frame'),'about','#about','عن المشروع');if(entryRoute)scrollToSection('station-entry-'+selected);}
// Start each page visit at the companion chooser, preserving existing preferences and progress.
function beginCompanionVisit(){
 choice.querySelectorAll('[data-companion]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.companion===pref.companion)));
 choice.addEventListener('close',()=>{if(['boy','girl'].includes(pref.companion))start()},{once:true});
 choice.showModal();
}
function warmCover(){
 if(location.protocol==='file:'||window.__MADAR_FILES)return;
 // Warm the original cover artwork while the learner decides.
 for(const file of ['planet-lessons-v2','explorers','shams-wings']){
  const link=document.createElement('link');
  link.rel='preload';link.as='image';link.fetchPriority='low';
  link.href='assets/heritage/'+file+'.webp';
  document.head.append(link);
 }
}
apply();beginCompanionVisit();warmCover();

window.addEventListener('resize',()=>frames.forEach(f=>tell(f,'viewport')));

window.addEventListener('hashchange',()=>{if(started&&/^#entry\/[0-4]\/?$/.test(location.hash))go(location.hash)});
