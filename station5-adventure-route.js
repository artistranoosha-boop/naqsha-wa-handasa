/* مسار مغامرة استعادة نور كوكب الهندسة (#adventure/4): يحمّل ملفي المغامرة عند فتح المسار فقط. */
(()=>{
'use strict';
const version=(document.currentScript?.src.match(/[?&]v=(\d+)/)||[])[1]||'';
const q=version?'?v='+version:'';
const isGame=()=>location.hash==='#adventure/4';
let loading=null;
function load(){
 if(window.Station5Adventure)return Promise.resolve();
 return loading||=new Promise((resolve,reject)=>{
  const css=document.createElement('link');css.rel='stylesheet';css.href='station5-adventure.css'+q;document.head.append(css);
  const js=document.createElement('script');js.src='station5-adventure.js'+q;js.onload=resolve;js.onerror=reject;document.head.append(js);
 });
}
const before=render;
render=function(moveFocus=false){
 if(!isGame()){window.Station5Adventure?.stop();return before(moveFocus)}
 window.madarBeforeRender?.();stopAudio();notice.textContent='';
 content.innerHTML='<p class="s5-loading" aria-live="polite">نجهّز خريطة المغامرة…</p>';
 load().then(()=>{if(isGame()){window.Station5Adventure.mount(content);window.madarAfterRender?.();if(moveFocus){window.scrollTo(0,0);content.querySelector('h2')?.focus({preventScroll:true})}}})
  .catch(()=>{content.innerHTML='<section class="panel"><h2>تعذّر فتح المغامرة</h2><p>تحقّق من الاتصال، ثم أعد فتح الصفحة.</p></section>'});
};
const applyBefore=applyPreferences;
applyPreferences=function(...args){const r=applyBefore.apply(this,args);if(isGame())window.Station5Adventure?.refresh();return r};
if(isGame())render();
})();
