'use strict';
/* Optional sentence reading. One arbiter for explicit playback, hover and tap. */
(()=>{
const KEY='math-adventure.v1.madar-preferences';
const prefs=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}};
const enabled=()=>{const p=prefs();return p.readingPointer===true&&p.reading==='listen'&&p.sound!==false};
const core=()=>window.MadarCoreAudio;
let pending=0,hot=null,spoken=null,highlight=null,permit=false,active=enabled();
function clear(){clearTimeout(pending);pending=0;hot?.classList.remove('rp-ready');hot=null}
function stop(){clear();spoken=null;core()?.stop();highlight?.classList.remove('rp-speaking');highlight=null}
function allowed(){if(!enabled())return true;return permit}
window.ReadingPointer={enabled,allowed,companionClick(el){const o=companion(el);if(!o)return false;clear();if(!previewOn())return true;permit=true;try{core()?.play(o.key)}finally{permit=false}return true},allowFollow(){permit=true;queueMicrotask(()=>{permit=false})}};
document.addEventListener('core-play',()=>{permit=true;queueMicrotask(()=>{permit=false})});
function previewOn(){return prefs().sound!==false}
function keyOf(o){return o.preview?o.key:o.b.dataset.coreClip}
function canPlay(o){return o.preview?previewOn()&&core()?.has(o.key):enabled()&&usable(o.b)}
function companion(t){const el=t?.closest?.('#choose button[data-companion],#companion-choice button[data-select-companion]');if(!el)return null;return {el,key:'heritage-choose-'+((el.dataset.companion||el.dataset.selectCompanion)==='girl'?'girl':'boy'),preview:true}}
// Browsers may require one deliberate gesture before the first audible preview.
document.addEventListener('core-audio-blocked',e=>{const key=e.detail?.key;if(!/^heritage-choose-(boy|girl)$/.test(key||''))return;const dialog=document.querySelector('#choose[open],#companion-choice[open]');if(!dialog)return;let b=dialog.querySelector('.rp-enable-audio');if(!b){b=document.createElement('button');b.type='button';b.className='button rp-enable-audio';b.textContent='تفعيل الصوت';b.title='اضغط مرة، ثم قف بالمؤشر على صورة رفيقك لتسمعه';dialog.append(b);b.addEventListener('click',()=>{if(!previewOn())return;permit=true;try{core()?.play(b.dataset.clip)}finally{permit=false}})}b.dataset.clip=key;});
document.addEventListener('core-speaking',e=>{if(e.detail)document.querySelector('.rp-enable-audio')?.remove()});
function usable(b){return !!b&&!b.disabled&&!b.hidden&&core()?.has(b.dataset.coreClip)&&b.getClientRects().length>0}
const SKIP='button,a,input,select,textarea,label,summary,[role=button],[role=slider],svg';
function owner(t){const c=companion(t);if(c)return c;if(!t?.closest||t.closest(SKIP))return null;let el=t.closest('.qs-bubble,h1,h2,h3,p,li,legend,.story-line,.h-goals-word,[role=status]');
while(el){const buttons=[...el.querySelectorAll('[data-core-clip]')].filter(usable);if(buttons.length===1)return {el,b:buttons[0]};el=el.parentElement?.closest('.qs-bubble,h1,h2,h3,p,li,legend,[role=status]')}return null}
function blocked(el){const d=document.querySelector('dialog[open]');if(d&&!d.contains(el))return true;try{if(parent!==window&&parent.document.querySelector('dialog[open]'))return true}catch{}return false}
function play(o){if(!canPlay(o)||!o.el.isConnected||blocked(o.el))return;
spoken=o.el;permit=true;try{core().play(keyOf(o),o.preview?'':o.b.dataset.coreFollow||'')}finally{permit=false}}
function move(e){if(e.pointerType!=='mouse')return;let o=owner(e.target);if(o&&!canPlay(o))o=null;if(o&&hot===o.el)return;clear();if(!o||blocked(o.el)){spoken=null;return}hot=o.el;hot.classList.add('rp-ready');if(spoken===hot)return;pending=setTimeout(()=>{pending=0;if(hot===o.el)play(o)},600)}
document.addEventListener('pointermove',move,{passive:true});
document.addEventListener('pointerout',e=>{if(hot&&!hot.contains(e.relatedTarget)){clear();spoken=null}},true);
let down=null;document.addEventListener('pointerdown',e=>{clear();if(e.pointerType!=='mouse')down={x:e.clientX,y:e.clientY,t:Date.now()};},true);
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||!down)return;const d=down;down=null;if(!enabled()||Date.now()-d.t>600||Math.hypot(d.x-e.clientX,d.y-e.clientY)>12)return;const o=owner(e.target);if(o&&!o.preview){e.preventDefault();play(o)}},true);
// A touch on the sentence must not also trigger quiet-speakers' synthetic click.
document.addEventListener('click',e=>{const o=owner(e.target);if(enabled()&&o&&!o.preview){e.stopImmediatePropagation()}},true);
document.addEventListener('core-speaking',e=>{highlight?.classList.remove('rp-speaking');highlight=null;if(!e.detail||!enabled())return;const b=[...document.querySelectorAll('[data-core-clip]')].find(b=>b.dataset.coreClip===e.detail&&usable(b));if(b){highlight=b.closest('.qs-bubble,h1,h2,h3,p,li,legend,[role=status]')||b.parentElement;highlight?.classList.add('rp-speaking')}});
function mark(){document.querySelectorAll('.rp-readable').forEach(el=>el.classList.remove('rp-readable'));if(enabled())document.querySelectorAll('[data-core-clip]').forEach(b=>{if(usable(b)){const o=owner(b.parentElement);o?.el.classList.add('rp-readable')}})}
function sync(){const next=enabled();if(next!==active){active=next;stop()}mark();document.querySelectorAll('[name=readingPointer]').forEach(c=>{c.checked=prefs().readingPointer===true;c.closest('.rp-option').hidden=prefs().reading!=='listen'})}
function setup(){for(const form of document.querySelectorAll('#prefs-form,#preferences-form')){if(form.querySelector('[name=readingPointer]'))continue;const field=form.querySelector('[name=reading]')?.closest('fieldset');if(!field)continue;const box=document.createElement('div');box.className='rp-option';box.innerHTML='<label><input type="checkbox" name="readingPointer"> القراءة بالإشارة</label><p class="micro-copy">قف بالمؤشّر على الجملة قليلًا لتسمعها. على الهاتف المس الجملة. يتوقف السرد التلقائي في هذا الوضع.</p>';field.append(box);
box.querySelector('input').addEventListener('change',e=>{const value=e.target.checked;if(typeof pref==='object'&&typeof save==='function'){pref.readingPointer=value;save()}else if(typeof preferences==='object'&&typeof savePreferences==='function'){preferences.readingPointer=value;savePreferences()}else{const p=prefs();p.readingPointer=value;localStorage.setItem(KEY,JSON.stringify(p));if(typeof preferences==='object')preferences.readingPointer=value;}stop();sync()});}sync()}
let queued=false;const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;setup()})}};
new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-core-clip','hidden','disabled','open']});
document.addEventListener('change',()=>setTimeout(sync,0),true);
addEventListener('storage',sync);addEventListener('message',e=>{if(e.origin!==location.origin||!e.data?.madar)return;if(e.data.type==='quiet'){clear();spoken=null}if(e.data.type==='preferences')sync()});
addEventListener('hashchange',stop);addEventListener('pagehide',stop);addEventListener('blur',clear);document.addEventListener('scroll',clear,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('DOMContentLoaded',setup);if(document.readyState!=='loading')setup();
})();
