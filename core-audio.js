/* Trial: reviewed core recordings for the shell, planet, station intros, preferences and achievements.
   Only clips listed here play; every other audio position stays "قيد الإعداد". */
(()=>{
'use strict';
const DIR='assets/audio/';
const FILES=new Set(['heritage-choose-rana','heritage-common-hint','heritage-common-no-selection','heritage-help-hint','heritage-my-way-colors','heritage-my-way-device','heritage-my-way-intro','heritage-my-way-motion','heritage-my-way-read','heritage-review-intro','heritage-shams-intro','heritage-station-complete','station-geometry-02-angles','station-geometry-03-quadrilaterals','station-geometry-04-triangle','station-geometry-05-review','ui-01-welcome','ui-04-geometry','ui-08-progress','ui-09-about','ui-11-cover-start','ui-16-world-choice','ui-21-progress-review','heritage-achievement-boy','heritage-achievement-girl','heritage-choose-boy','heritage-choose-girl','ui-03-worlds','ui-03-worlds-girl','ui-10-cover-title','ui-10-cover-title-girl','ui-17-geometry-stations','ui-17-geometry-stations-girl','l01-01-goals-distinguish','l01-01-goals-draw','l01-01-goals-name','l01-heritage-warmup-instruction-teacher','l01-03-explore-prompt','l01-05-clock-prompt','l01-05-draw-ray-prompt','l01-05-draw-line-prompt','l01-06-apply-ray-question','l01-06-apply-segment-question','l01-06-apply-line-question','l01-08-quiz-draw-ray','l01-08-quiz-draw-line','l01-10-summary-intro','l01-10-summary-segment','l01-10-summary-ray','l01-10-summary-line','l01-05-clock-observation','l01-05-draw-short-stroke','l01-05-draw-miss-points','l01-05-draw-ray-arrows','l01-05-draw-line-arrows','l01-08-quiz-draw-empty','l01-08-quiz-draw-ray-retry','l01-08-quiz-draw-line-retry','l01-08-quiz-draw-ray-correct','l01-08-quiz-draw-line-correct','l01-06-apply-ray-hint','l01-06-apply-segment-hint','l01-06-apply-line-hint','l01-06-apply-missing-shape','l01-06-apply-fix-points','l01-06-apply-fix-shape','l01-06-apply-retry','l01-06-apply-ray-correct','l01-06-apply-segment-correct','l01-06-apply-line-correct','l01-hands-step-1-segment','l01-hands-step-2-ray','l01-hands-step-3-ray-switch','l01-hands-step-4-line','l01-hands-done','l01-explore-status-start','l01-explore-start-a','l01-explore-start-b','l01-explore-start-c','l01-explore-pair-a-b','l01-explore-pair-a-c','l01-explore-pair-b-a','l01-explore-pair-b-c','l01-explore-pair-c-a','l01-explore-pair-c-b','l01-explore-done-a-b','l01-explore-done-a-c','l01-explore-done-b-a','l01-explore-done-b-c','l01-explore-done-c-a','l01-explore-done-c-b','l01-lighthouse-r1-aim-teacher','l01-lighthouse-r1-name-teacher','l01-lighthouse-r1-hint-aim-bird','l01-lighthouse-r1-hint-name-bird','l01-lighthouse-r1-wrong-teacher','l01-lighthouse-r1-correct-teacher','l01-lighthouse-r2-aim-teacher','l01-lighthouse-r2-name-teacher','l01-lighthouse-r2-hint-aim-bird','l01-lighthouse-r2-hint-name-bird','l01-lighthouse-r2-wrong-teacher','l01-lighthouse-r2-again-teacher','l01-lighthouse-r2-first-teacher','l01-lighthouse-r2-correct-teacher','l01-lighthouse-r3-explore-teacher','l01-lighthouse-r3-quiz-teacher','l01-lighthouse-r3-hint-bird','l01-lighthouse-r3-wrong-teacher','l01-lighthouse-r3-correct-teacher','l01-lighthouse-end-teacher','l01-quiz-q1-prompt','l01-quiz-q1-hint-bird','l01-quiz-q1-hint-teacher','l01-quiz-q1-explain','l01-quiz-q2-prompt','l01-quiz-q2-hint-bird','l01-quiz-q2-hint-teacher','l01-quiz-q2-explain','l01-quiz-q3-prompt','l01-quiz-q3-hint-bird','l01-quiz-q3-hint-teacher','l01-quiz-q3-explain','l01-quiz-q4-prompt','l01-quiz-q4-hint-bird','l01-quiz-q4-hint-teacher','l01-quiz-q4-explain','l01-quiz-alt1-prompt','l01-quiz-alt1-hint-bird','l01-quiz-alt1-hint-teacher','l01-quiz-alt1-explain','l01-quiz-alt2-prompt','l01-quiz-alt2-hint-bird','l01-quiz-alt2-hint-teacher','l01-quiz-alt2-explain','l01-quiz-alt3-prompt','l01-quiz-alt3-hint-bird','l01-quiz-alt3-hint-teacher','l01-quiz-alt3-explain','l01-quiz-alt4-prompt','l01-quiz-alt4-hint-bird','l01-quiz-alt4-hint-teacher','l01-quiz-alt4-explain','l01-quiz-try-similar','l01-quiz-choose-first','l01-warmup-hint-bird','l01-warmup-done-window','l01-warmup-done-tile','l01-warmup-done-both','l01-warmup-start-edge','l01-warmup-off-edge','l01-warmup-switch-done','l01-warmup-switch-new','l01-naming-ray-instruction','l01-naming-segment-instruction','l01-naming-line-instruction','l01-naming-ray-hint-bird','l01-naming-segment-hint-bird','l01-naming-line-hint-bird','l01-naming-ray-wrong','l01-naming-segment-wrong','l01-naming-pick-two','l01-naming-ray-ok-alef-ba','l01-naming-ray-ok-alef-jim','l01-naming-ray-ok-alef-dal','l01-naming-segment-ok-alef-ba','l01-naming-segment-ok-ba-alef','l01-naming-line-ok-alef-jim','l01-naming-line-ok-alef-ba','l01-naming-line-ok-jim-alef','l01-naming-line-ok-jim-ba','l01-naming-line-ok-ba-alef','l01-naming-line-ok-ba-jim','mastery-l1-v1-q1-teacher','mastery-l1-v1-q2-teacher','mastery-l1-v1-q3-teacher','mastery-l1-v1-q4-teacher','mastery-l1-v1-q5-teacher','mastery-l1-v2-q1-teacher','mastery-l1-v2-q2-teacher','mastery-l1-v2-q3-teacher','mastery-l1-v2-q4-teacher','mastery-l1-v2-q5-teacher']);
// Clips voiced by the chosen companion: the boy file has no suffix or "-boy"; the girl file ends in "-girl".
const COMPANION={'companion-achievement':['heritage-achievement-boy','heritage-achievement-girl'],'companion-choose':['heritage-choose-boy','heritage-choose-girl'],'ui-03-worlds':['ui-03-worlds','ui-03-worlds-girl'],'ui-10-cover-title':['ui-10-cover-title','ui-10-cover-title-girl'],'ui-17-geometry-stations':['ui-17-geometry-stations','ui-17-geometry-stations-girl']};
const icon='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9zM16 9a4 4 0 0 1 0 6m2.5-8a7 7 0 0 1 0 10"/></svg>';
function companion(){try{return JSON.parse(localStorage.getItem('math-adventure.v1.madar-preferences'))?.companion==='girl'?'girl':'boy'}catch{return 'boy'}}
function resolve(key){const pair=COMPANION[key];const file=pair?pair[companion()==='girl'?1:0]:key;return FILES.has(file)?DIR+file+'.mp3':null}
let player=null;
function stop(){if(player){player.pause();player=null}}
function play(key,next,done){const src=resolve(key);if(!src){done?.();return}stop();try{window.speechSynthesis?.cancel()}catch{}const a=new Audio(src);player=a;let over=false;const finish=()=>{if(over)return;over=true;done?.()};if(next&&resolve(next))a.addEventListener('ended',()=>{if(player===a)play(next,'',done)},{once:true});else a.addEventListener('ended',finish,{once:true});a.addEventListener('error',finish,{once:true});a.play().catch(()=>{if(player===a)player=null;finish()})}
function button(key,label){const b=document.createElement('button');b.type='button';b.className='speaker-button core-speaker';b.dataset.coreClip=key;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=icon;return b}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-core-clip]');if(b){e.preventDefault();e.stopPropagation();b.dispatchEvent(new CustomEvent('core-play',{bubbles:true}));play(b.dataset.coreClip,b.dataset.coreFollow||(b.dataset.coreLegacy?b.dataset.followUp:''))}},true);
// Speaking the chosen companion's line is a direct answer to the learner's own tap.
document.addEventListener('click',e=>{const c=e.target.closest?.('#choose [data-companion]');if(c){const pick=c.dataset.companion==='girl'?1:0;const src=DIR+COMPANION['companion-choose'][pick]+'.mp3';stop();const a=new Audio(src);player=a;a.play().catch(()=>{})}});
function stationIndex(){const m=location.hash.match(/^#lesson\/geometry\/([0-4])(?:\/goals)?$/);return m?Number(m[1]):-1}
const STATIONS=[null,'station-geometry-02-angles','station-geometry-03-quadrilaterals','station-geometry-04-triangle','station-geometry-05-review'];
const RULES=[
 // Main page (shell)
 ['#choose .choose-intro p','heritage-choose-rana','استمع إلى المعلمة رنا'],
 ['#welcome .h-hero-copy h1','ui-10-cover-title','استمع إلى رفيقك يقرأ العنوان'],
 ['#welcome .h-hero-copy p','ui-01-welcome','استمع إلى ترحيب المعلمة رنا'],
 ['#welcome .h-actions','ui-11-cover-start','استمع إلى شمس'],
 ['#prefs-title,#preferences-title','heritage-my-way-intro','استمع إلى تعريف «تعلّمي بطريقتي»'],
 ['fieldset legend',el=>({'القراءة':'heritage-my-way-read','ألوان تريحني':'heritage-my-way-colors','الصوت والحركة':'heritage-my-way-motion','طريقة العرض':'heritage-my-way-device'})[el.textContent.trim()],'استمع إلى شرح هذا الخيار'],
 ['#shams-profile-title','heritage-shams-intro','استمع إلى شمس يعرّف بنفسه'],
 // Planet
 ['.h-world h1','ui-04-geometry','استمع إلى ترحيب كوكب الهندسة'],
 ['.h-world h1 + p','ui-16-world-choice','استمع إلى طريقة اختيار المحطة'],
 ['.h-world .world-progress','ui-17-geometry-stations','استمع إلى رفيقك يعدّد المحطات'],
 // Station introductions (stations ٢–٥)
 ['.h-goals .h-goals-station',()=>STATIONS[stationIndex()]||null,'استمع إلى تعريف المحطة'],
 // Achievements, results and review
 ['.achievements-collection .achievement-intro h2','ui-08-progress','استمع إلى شرح إنجازاتي'],
 ['.h-achievement #h-achievement-title','companion-achievement','استمع إلى رفيقك'],
 ['.h-achievement .h-achievement-key','ui-21-progress-review','استمع إلى معنى النجوم'],
 ['.h-achievement .h-achievement-status',el=>el.closest('.h-achievement')?.querySelector('.h-achievement-boy')?'heritage-station-complete':null,'استمع إلى تهنئة المعلمة'],
 ['.u-review h1.ref-heading','heritage-review-intro','استمع إلى شرح المراجعة'],
 // Help, hints and about
 ['.h-help .h-help-cards li:nth-child(2) h2','heritage-help-hint','استمع إلى شمس عن التلميح'],
 ['.h-hint .h-hint-guide','heritage-common-hint','استمع إلى تلميح شمس'],
 ['.h-about #h-about-title','ui-09-about','استمع إلى نبذة المشروع']
];
let queued=false;
function apply(){queued=false;upgrade();for(const [sel,key,label] of RULES){document.querySelectorAll(sel).forEach(el=>{const k=typeof key==='function'?key(el):key;const have=el.querySelector(':scope > [data-core-clip]');if(have&&have.dataset.coreClip===k)return;have?.remove();if(k&&resolve(k))el.append(button(k,label))})}}
// Station 1 (ray and line): reviewed recordings for listen buttons the lesson already shows.
function legacyKey(b){if(b.dataset.action==='play-clip'||b.dataset.action==='replay-feedback')return b.dataset.clip;if(b.dataset.action==='drawing-listen'){const p=b.closest('.drawing-panel');return p?(p.dataset.assessment!==undefined?'l01-08-quiz-draw-'+p.dataset.mode:'l01-05-draw-'+p.dataset.mode+'-prompt'):null}if(b.hasAttribute('data-h-edge-listen'))return 'l01-heritage-warmup-instruction-teacher';if(b.closest('#feedback-actions'))return dialogKey(b);return null}
// The feedback window repeats the lesson's own message: use the recording of the matching message.
function dialogKey(b){const t=document.querySelector('#feedback-text')?.textContent.trim();if(!t)return null;for(const r of document.querySelectorAll('[data-action=replay-feedback][data-clip]')){if(r.parentElement.textContent.trim()===t){b.dataset.followUp=r.dataset.followUp||'';return r.dataset.clip}}return null}
function upgrade(){document.querySelectorAll('.speaker-button:not(.core-speaker)').forEach(b=>{const k=legacyKey(b);if(!k||!resolve(k)){if(b.dataset.coreClip&&b.dataset.coreLegacy){delete b.dataset.coreClip;delete b.dataset.coreLegacy;b.disabled=true;b.title='التسجيلات قيد الإعداد'}return}if(b.dataset.coreClip!==k){b.dataset.coreClip=k;b.dataset.coreLegacy='1'}let label=b.getAttribute('aria-label')||'استمع';if(/قيد الإعداد/.test(label)){label='استمع إلى التعليمات';b.setAttribute('aria-label',label)}if(b.disabled)b.disabled=false;if(b.title!==label)b.title=label})}
function schedule(){if(!queued){queued=true;requestAnimationFrame(apply)}}
new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','data-mode','data-clip']});
addEventListener('hashchange',schedule);addEventListener('pagehide',stop);
// Quiet a playing clip when the shell asks frames to stop audio.
addEventListener('message',e=>{if(e.data?.madar&&e.data.type==='quiet')stop()});
const style=document.createElement('style');style.textContent='.core-speaker{margin-inline-start:.35em;vertical-align:middle}';document.head.append(style);
schedule();
window.MadarCoreAudio={play,stop,has:k=>!!resolve(k)};
})();
