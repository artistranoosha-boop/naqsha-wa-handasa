/* Station welcome screen: shown at the top of the lesson when a station is chosen on the planet.
   It reuses the shell's own title, navigation and preferences; nothing is removed from the page. */
(()=>{
'use strict';
const chapter=document.querySelector('#learning .chapter'),title=document.querySelector('#lesson-title'),nav=document.querySelector('#stage-nav');
if(!chapter||!title||!nav)return;
const ORDINAL=['المحطة الأولى','المحطة الثانية','المحطة الثالثة','المحطة الرابعة','المحطة الخامسة'];
const HOOK=['جاهز لاكتشاف الخطوط من حولك؟','جاهز لاكتشاف الزوايا في بيتك ومدرستك؟','جاهز لاكتشاف أسرار النوافذ والبلاط؟','جاهز لتكوين المثلثات وتصنيفها؟','جاهز لترميم بوابة التراث بكل ما تعلّمت؟'];
const ART=['station-1-lines','station-2-angles','station-3-rectangle','station-4-triangle','station-5-review'];
const CLIP=['station-geometry-01-lines','station-geometry-02-angles','station-geometry-03-quadrilaterals','station-geometry-04-triangle','station-geometry-05-review'];
const current=()=>{try{return typeof selected==='number'?selected:0}catch{return 0}};
const companion=()=>{try{return pref.companion==='girl'?'girl':'boy'}catch{return 'boy'}};
const svg=p=>'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const PIN=svg('<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.3"/>');
const hero=document.createElement('div');hero.className='sh-hero';
hero.innerHTML='<div class="sh-copy"><span class="sh-badge">'+PIN+'<span data-sh-ordinal></span></span><div class="sh-title"></div><svg class="sh-underline" viewBox="0 0 220 16" aria-hidden="true" preserveAspectRatio="none"><path d="M4 11 C60 3 150 3 216 9"/></svg><p class="sh-hook" data-sh-hook></p><div class="sh-actions"><button type="button" class="sh-start">ابدأ بأهداف الدرس</button><button type="button" class="sh-back">العودة إلى الكوكب</button></div></div><div class="sh-art" role="img"></div>';
chapter.prepend(hero);
hero.querySelector('.sh-title').append(title);
const art=hero.querySelector('.sh-art');
function speaker(){
 const row=hero.querySelector('.sh-title');let b=row.querySelector('.sh-listen');const clip=CLIP[current()];
 if(!clip){b?.remove();return}
 if(!b){b=document.createElement('button');b.type='button';b.className='speaker-button sh-listen';b.setAttribute('aria-label','استمع إلى تعريف المحطة');b.title='استمع إلى تعريف المحطة';b.innerHTML=svg('<path d="M3 9v6h4l5 4V5L7 9zM16 9a4 4 0 0 1 0 6m2.5-8a7 7 0 0 1 0 10"/>');row.append(b)}
 b.dataset.coreClip=clip;
}
function render(){
 const i=current(),who=companion();
 hero.dataset.shStation=String(i);
 // Station 5 opens straight on its adventure entry screen, which carries its own title and start button.
 hero.hidden=i===4;hero.style.display=i===4?'none':'';document.body.classList.toggle('sh-adventure-station',i===4);
 hero.querySelector('[data-sh-ordinal]').textContent=ORDINAL[i];
 hero.querySelector('[data-sh-hook]').textContent=HOOK[i];
 art.style.backgroundImage='url("assets/stations/'+ART[i]+'.webp")';
 art.dataset.companion=who;
 art.setAttribute('aria-label',(who==='girl'?'الطفلة المستكشفة':'الطفل المستكشف')+' مع المعلمة رنا عند مدخل '+title.textContent);
 speaker();
}
hero.querySelector('.sh-start').addEventListener('click',()=>{const goal=document.getElementById('lesson-'+current()+'-0');if(goal&&typeof revealSection==='function')revealSection(goal)});
hero.querySelector('.sh-back').addEventListener('click',()=>{if(typeof scrollToSection==='function')scrollToSection('planet')});
new MutationObserver(render).observe(title,{childList:true,characterData:true,subtree:true});
document.addEventListener('change',e=>{if(e.target?.name==='companion')setTimeout(render)},true);
document.querySelector('#choose')?.addEventListener('close',()=>setTimeout(render));
window.addEventListener('storage',e=>{if(e.key==='math-adventure.v1.madar-preferences')setTimeout(render)});
render();

// Lesson-section bar: one small icon for each section, joined by golden dots.
const ICON={
 'الأهداف':'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12l7-7M16 5h3v3"/>',
 'التهيئة':'<path d="M12 20v-8M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>',
 'الاستكشاف':'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
 'الشرح':'<path d="M3 5.5C5.5 4.5 9 4.5 12 6.5c3-2 6.5-2 9-1V19c-2.5-1-6-1-9 1-3-2-6.5-2-9-1z"/><path d="M12 6.5V20"/>',
 'التجريب':'<path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/>',
 'التطبيق':'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 'أختبر فهمي':'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.5l3 3 5-6"/>',
 'إنجازي':'<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
 'مراجعة إجاباتي':'<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/><path d="M12 8v4l3 2"/>',
 'الملخص':'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>'};
function decorate(){nav.querySelectorAll('a').forEach(a=>{if(a.querySelector('.sh-icon'))return;const label=a.textContent.trim();const p=ICON[label];if(!p)return;const s=document.createElement('span');s.className='sh-icon';s.innerHTML=svg(p);a.prepend(s)})}
new MutationObserver(decorate).observe(nav,{childList:true});decorate();
document.body.classList.add('sh-ready');
})();
