/* مسار منارة ميناء غزة (#lighthouse/0): يحمّل ملفي اللعبة عند فتح المسار فقط. */
(()=>{
'use strict';
const version=(document.currentScript?.src.match(/[?&]v=(\d+)/)||[])[1]||'';
const q=version?'?v='+version:'';
const isGame=()=>location.hash==='#lighthouse/0';
let loading=null;
function load(){
 if(window.GhazaLighthouse)return Promise.resolve();
 return loading||=new Promise((resolve,reject)=>{
  const css=document.createElement('link');css.rel='stylesheet';css.href='ghaza-lighthouse.css'+q;document.head.append(css);
  const js=document.createElement('script');js.src='ghaza-lighthouse.js'+q;js.onload=resolve;js.onerror=reject;document.head.append(js);
 });
}
const before=render;
render=function(moveFocus=false){
 if(!isGame())return before(moveFocus);
 window.madarBeforeRender?.();stopAudio();notice.textContent='';
 content.innerHTML='<p class="gl-loading" aria-live="polite">نجهّز مشهد الميناء…</p>';
 load().then(()=>{if(isGame()){window.GhazaLighthouse.mount(content);window.madarAfterRender?.();if(moveFocus){window.scrollTo(0,0);content.querySelector('h2')?.focus({preventScroll:true})}}})
  .catch(()=>{content.innerHTML='<section class="panel"><h2>تعذّر فتح مشهد الميناء</h2><p>تحقّق من الاتصال، ثم أعد فتح الصفحة.</p></section>'});
};
const applyBefore=applyPreferences;
applyPreferences=function(...args){const r=applyBefore.apply(this,args);if(isGame())window.GhazaLighthouse?.refresh();return r};
if(isGame())render();
})();
