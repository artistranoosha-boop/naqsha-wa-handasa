/* Shared presentation adapter: retain each activity's hint, audio, attempts and listeners. */
(()=>{
 'use strict';
 const decorated=new WeakSet(),labels=new WeakMap(),origins=new WeakMap(),bound=new WeakSet();
 let lastOrigin=null,queued=false;
 const audioButton=b=>b.classList.contains('speaker-button')||/استمع|استماع|اسمع/.test(b.textContent+' '+b.getAttribute('aria-label'));
 const returnButton=b=>!audioButton(b)&&!b.hidden&&!b.disabled&&!b.matches('.dialog-close,[data-h-hint-close]')&&/^(أعود|أتابع|أخفي|حسنًا|حسناً|حسنا|أغلق)/.test(b.textContent.trim());
 function isHint(root){return !!root.querySelector('.bird-portrait,.avatar-bird')}
 function active(root){return root.tagName==='DIALOG'?root.open:!root.hidden}
 function restoreFocus(root){const origin=origins.get(root);if(origin?.isConnected)origin.focus({preventScroll:true})}
 function cleanup(root){
  if(!decorated.has(root))return;
  root.classList.remove('h-hint');
  root.querySelectorAll('[data-h-hint-added]').forEach(el=>el.remove());
  root.querySelectorAll('.h-hint-return').forEach(b=>{if(b.textContent==='أعود للمحاولة'&&labels.has(b))b.textContent=labels.get(b);b.classList.remove('h-hint-return')});
  root.querySelectorAll('.h-hint-repeat').forEach(p=>{p.classList.remove('h-hint-repeat');p.removeAttribute('aria-hidden')});
  root.querySelectorAll('.h-hint-message,.h-hint-audio').forEach(el=>el.classList.remove('h-hint-message','h-hint-audio'));
  const loose=root.querySelector('.h-hint-loose-actions');if(loose){while(loose.firstChild)root.insertBefore(loose.firstChild,loose);loose.remove()}
  decorated.delete(root);
 }
 function decorate(root){
  if(!active(root)||!isHint(root)){cleanup(root);return}
  if(!decorated.has(root)){
   decorated.add(root);root.classList.add('h-hint');origins.set(root,lastOrigin);
   const heading=document.createElement('div');heading.className='h-hint-intro';heading.dataset.hHintAdded='true';heading.setAttribute('aria-hidden','true');heading.innerHTML='<span class="h-hint-heading">فكّر مع شمس</span>';root.prepend(heading);
   const guide=document.createElement('div');guide.className='h-hint-guide';guide.dataset.hHintAdded='true';guide.innerHTML='<span class="h-hint-medallion"><span class="h-hint-facing"><span class="h-hint-bird" role="img" aria-label="شمس، عصفور الشمس الفلسطيني"></span></span></span>';root.prepend(guide);
   if(!root.querySelector('.dialog-close')){const close=document.createElement('button');close.type='button';close.className='h-hint-close';close.dataset.hHintAdded='true';close.dataset.hHintClose='true';close.setAttribute('aria-label','إغلاق التلميح');close.textContent='×';close.addEventListener('click',()=>{const back=[...root.querySelectorAll('button')].find(b=>b.classList.contains('h-hint-return'));if(back)back.click();else if(root.tagName==='DIALOG')root.close();else root.hidden=true;restoreFocus(root)});root.append(close)}
   if(root.tagName==='DIALOG'&&!bound.has(root)){bound.add(root);root.addEventListener('close',()=>{if(decorated.has(root)){if(typeof stopAudio==='function')stopAudio();restoreFocus(root);cleanup(root)}})}
   if(typeof tellHost==='function')requestAnimationFrame(()=>{if(root.isConnected&&active(root))tellHost('feedback',{dialogTop:root.getBoundingClientRect().top})});
  }
  const message=root.querySelector('p');if(message)message.classList.add('h-hint-message');
  // Moving existing direct buttons retains their listeners and data attributes.
  const loose=[...root.children].filter(el=>el.tagName==='BUTTON'&&!el.matches('.dialog-close,[data-h-hint-close]'));
  if(loose.length){let row=root.querySelector('.h-hint-loose-actions');if(!row){row=document.createElement('div');row.className='h-hint-loose-actions';root.insertBefore(row,loose[0])}loose.forEach(b=>row.append(b))}
  const buttons=[...root.querySelectorAll('button')];
  buttons.filter(returnButton).forEach(b=>{if(!labels.has(b))labels.set(b,b.textContent);b.classList.add('h-hint-return');if(b.textContent!=='أعود للمحاولة')b.textContent='أعود للمحاولة'});
  const speakers=buttons.filter(audioButton);speakers.forEach(b=>{b.classList.add('h-hint-audio');if(!b.textContent.trim()){const label=document.createElement('span');label.dataset.hHintAdded='true';label.textContent='استمع إلى التلميح';b.append(label)}});
  // Keep only real audio controls; do not add an unavailable placeholder or repeated note.
  const seen=new Set();root.querySelectorAll('p').forEach(p=>{const text=p.textContent.replace(/\s+/g,' ').trim();if(text&&seen.has(text)){p.classList.add('h-hint-repeat');p.setAttribute('aria-hidden','true')}else {if(p.classList.contains('h-hint-repeat')){p.classList.remove('h-hint-repeat');p.removeAttribute('aria-hidden')}if(text)seen.add(text)}});

 }
 function hidePromotedSources(){
  // The legacy controller already promotes these exact messages into the real popup.
  // Retain its source text/data for correction, attempts and replay; hide only its old presentation.
  document.querySelectorAll('.apply-feedback,.drawing-feedback').forEach(source=>{
   if(source.dataset.modalText===undefined)return;
   const box=source.closest('.apply-feedback-card,.spoken-text')||source;
   box.classList.add('h-feedback-source');if(box.getAttribute('aria-hidden')!=='true')box.setAttribute('aria-hidden','true');
  });
 }
 function refresh(){hidePromotedSources();document.querySelectorAll('dialog,.lab-hint').forEach(decorate)}
 document.addEventListener('click',e=>{const target=e.target.closest('button,a,[role="button"]');if(target&&!target.closest('.h-hint'))lastOrigin=target},true);
 const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;refresh()})}});
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden']});
 window.MadarHintUI={refresh};refresh();
})();
