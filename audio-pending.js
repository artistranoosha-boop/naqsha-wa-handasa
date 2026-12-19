/* Keep future audio positions available without failed requests or generated speech. */
(()=>{
'use strict';
if(window.MADAR_AUDIO_READY!==false)return;
let queued=false;
function refresh(){
 document.querySelectorAll('button').forEach(b=>{
  if(b.dataset.coreClip||b.dataset.coreManaged)return; // core-managed: a lesson script plays reviewed recordings itself // reviewed core recordings (core-audio.js)
  const label=(b.textContent+' '+(b.getAttribute('aria-label')||'')).trim();
  if(b.classList.contains('speaker-button')||/^(استمع|أستمع|أعد سماع)/.test(label)){
   if(!b.disabled)b.disabled=true;
   if(b.title!=='التسجيلات قيد الإعداد')b.title='التسجيلات قيد الإعداد';
  }
 });
}
const observer=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;refresh()})});
observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled']});
window.MadarAudioPending={refresh};refresh();
})();
