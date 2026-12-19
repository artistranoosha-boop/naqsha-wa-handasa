'use strict';
const hostOrigin=location.origin;
document.body.dataset.scrollEmbed=String(parent!==window);
function tellHost(type,extra={}){if(parent!==window)parent.postMessage({madar:true,type,...extra},hostOrigin)}
function positionFeedback(){requestAnimationFrame(()=>{const dialog=document.querySelector('dialog[open]');tellHost('feedback',{dialogTop:dialog?.getBoundingClientRect().top})})}
const initialRoute=location.hash||'#home';let activityRoute=initialRoute;
const sameActivity=(a,b)=>a===b || (a.startsWith('#naming/')&&b.startsWith('#naming/'));
const activityRender=render;
render=function(focus=false){
 if(!sameActivity(location.hash,initialRoute)){
  const target=location.hash;history.replaceState(null,'',location.pathname+location.search+activityRoute);tellHost('navigate',{target});return;
 }
 activityRoute=location.hash;activityRender(false);
 cleanActivity();
};
function cleanActivity(){
 content.querySelectorAll('.scene').forEach(scene=>{
  if(scene.parentElement.classList.contains('scene-crop'))return;
  const crop=document.createElement('div');crop.className='scene-crop';if(initialRoute==='#world/geometry')crop.classList.add('planet-crop');scene.before(crop);crop.append(scene);
  scene.querySelectorAll('.scene-link').forEach(link=>{if(parseFloat(link.style.top)<15)link.hidden=true});
 });
 requestAnimationFrame(reportHeight);
}
function reportHeight(){tellHost('height',{height:Math.max(220,Math.ceil(content.getBoundingClientRect().height+20))})}
new ResizeObserver(reportHeight).observe(content);
const observedShowFeedback=showFeedback;
showFeedback=function(...args){observedShowFeedback(...args);positionFeedback()};
document.addEventListener('click',e=>{if(e.target.closest('[data-m-action="about-script"]'))positionFeedback();const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('aria-disabled')!=='true'){
 const target=a.getAttribute('href');if(!sameActivity(target,initialRoute)){e.preventDefault();tellHost('navigate',{target})}
}},true);
window.addEventListener('message',e=>{
 if(e.origin!==hostOrigin||e.source!==parent||!e.data?.madar)return;
 if(Number.isFinite(e.data.viewportHeight))document.documentElement.style.setProperty('--host-dialog-height',Math.max(220,e.data.viewportHeight-200)+'px');
 if(e.data.type==='quiet')stopAudio();
 if(e.data.type==='progress'){Object.assign(madarState,store.get('madar-state',madarState));window.madarRefreshProgress?.()}
 if(e.data.type==='motion')window.madarSceneMotion?.(e.data.visible);
 if(e.data.type==='preferences'){
  preferences=store.get('madar-preferences',preferences);applyPreferences();stopAudio();
  if(companionDialog.open)companionDialog.close();document.body.classList.remove('companion-pending');
 }
});
window.addEventListener('storage',e=>{
 if(e.key==='math-adventure.v1.madar-state'){Object.assign(madarState,store.get('madar-state',madarState));window.madarRefreshProgress?.()}
 if(e.key==='math-adventure.v1.madar-preferences'){
  preferences=store.get('madar-preferences',preferences);applyPreferences();stopAudio();
  if(companionDialog.open)companionDialog.close();document.body.classList.remove('companion-pending');
 }
});
document.addEventListener('pointerdown',()=>tellHost('active'),true);
document.addEventListener('keydown',()=>tellHost('active'),true);
stopAudio();if(companionDialog.open)companionDialog.close();document.body.classList.remove('companion-pending');cleanActivity();

document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('button,a[href],summary,input[type=radio],input[type=checkbox]')&&!e.target.closest('[data-own-sound]'))tellHost('ui-click')},true);
