"use strict";
// One shared learning engine; only visual companion assets vary.
const companionImageMap={
 "madar-welcome.webp":"girl-home.webp","madar-planet.webp":"girl-planet.webp","madar-planet-done.webp":"girl-planet.webp",
 "madar-help.webp":"girl-help.webp","madar-entry.webp":"girl-entry.webp","explorers.webp":"girl-explorers-shams-sm.webp","explorers-shams-sm.webp":"girl-explorers-shams-sm.webp",
 "welcome.webp":"girl-explorers-shams-sm.webp","welcome-shams-sm.webp":"girl-explorers-shams-sm.webp","geometry-scene.webp":"girl-explorers-shams-sm.webp","lesson-objectives.webp":"girl-explorers-shams-sm.webp","lesson-phone.webp":"girl-explorers-shams-sm.webp",
 "lesson-characters.webp":"girl-characters.webp","hands-sprite.webp":"girl-hands.webp",
 "lesson-ray-demo.webp":"girl-clock.webp","lesson-drawing.webp":"girl-drawing.webp","lesson-trophy.webp":"girl-trophy.webp"
};
const boyIdentityImageMap={
 "welcome.webp":"explorers-shams-sm.webp","welcome-shams-sm.webp":"explorers-shams-sm.webp","geometry-scene.webp":"explorers-shams-sm.webp","lesson-objectives.webp":"explorers-shams-sm.webp","lesson-phone.webp":"explorers-shams-sm.webp",
 "lesson-characters.webp":"boy-characters.webp",
 "lesson-ray-demo.webp":"boy-clock.webp",
 "lesson-drawing.webp":"boy-drawing.webp",
 "lesson-trophy.webp":"boy-trophy.webp"
};
function companionAssetPath(source,choice){
 const name=source.split('/').pop();
 const map=choice==="girl"?companionImageMap:boyIdentityImageMap;
 return map[name]?"assets/"+map[name]:source;
}
function companionSourceKey(raw){
 if(raw.startsWith("assets/"))return raw;
 if(typeof MADAR_ASSETS!=="undefined")return Object.keys(MADAR_ASSETS).find(key=>MADAR_ASSETS[key]===raw)||raw;
 return raw;
}
function companionResolvedAsset(path){return typeof MADAR_ASSETS!=="undefined"?(MADAR_ASSETS[path]||path):path}
function syncCompanionAssets(){
 if(!["boy","girl"].includes(preferences.companion))return;
 document.body.dataset.companion=preferences.companion;
 document.querySelectorAll("img").forEach(img=>{
  if(img.closest("[data-companion-preview]"))return;
  const raw=img.getAttribute("src")||"",key=companionSourceKey(raw),name=key.split('/').pop();
  // Remember source identity once, including dynamic images changed by an activity.
  if(companionImageMap[name])img.dataset.companionSource=key;
  const source=img.dataset.companionSource;if(!source)return;
  const next=companionAssetPath(source,preferences.companion),resolved=companionResolvedAsset(next);
  if(raw!==resolved){
   img.classList.add("companion-loading");
   img.addEventListener("load",()=>img.classList.remove("companion-loading"),{once:true});
   img.src=next;
  }
  if(img.dataset.companionAlt===undefined || img.alt!==img.dataset.companionLastAlt)img.dataset.companionAlt=img.alt||"";
  const alt=img.dataset.companionAlt;
  img.alt=preferences.companion==="girl"?alt.replace(/الطفل(?!ة)/g,"الطفلة").replace(/المستكشف(?!ة)/g,"المستكشفة"):alt;
  img.dataset.companionLastAlt=img.alt;
 });
}
window.madarSyncCompanion=syncCompanionAssets;
const companionObserver=new MutationObserver(syncCompanionAssets);
companionObserver.observe(document.querySelector("#content"),{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
const companionDialog=document.querySelector("#companion-choice");
function selectCompanion(value){
 if(!["boy","girl"].includes(value))return;
 stopAudio();preferences.companion=value;store.set("madar-preferences",preferences);
 document.body.classList.remove("companion-pending");syncCompanionAssets();
 companionDialog.close();
}
companionDialog.querySelectorAll("[data-select-companion]").forEach(button=>button.addEventListener("click",()=>selectCompanion(button.dataset.selectCompanion)));
companionDialog.addEventListener("cancel",event=>{if(!preferences.companion)event.preventDefault()});
if(!["boy","girl"].includes(preferences.companion)){
 document.body.classList.add("companion-pending");
 if(preferencesDialog.open)preferencesDialog.close();
 companionDialog.showModal();
}else syncCompanionAssets();

const beforeCompanionRender=window.madarAfterRender;
window.madarAfterRender=()=>{
 beforeCompanionRender?.();
 if(/^#(?:results|progress)/.test(location.hash)){
  const panel=content.querySelector("section.panel");
  if(panel&&!panel.querySelector(".companion-trophy")){const art=document.createElement("img");art.loading="lazy";art.className="companion-trophy";art.src="assets/lesson-trophy.webp";art.alt="رفيق المغامرة يحمل كأس الإنجاز";panel.prepend(art)}
 }
 syncCompanionAssets();
};
