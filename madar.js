"use strict";
// Keep the existing lesson engine and audio catalog; these views implement the new identity.
const storedMadarState=store.get("madar-state",null);
const madarState=storedMadarState && typeof storedMadarState==="object" && !Array.isArray(storedMadarState) ? storedMadarState : {completed:[],quizzes:{},drafts:{},labs:{}};
if (!Array.isArray(madarState.completed)) madarState.completed=[];
for (const key of ["quizzes","drafts","labs"]) if (!madarState[key] || typeof madarState[key]!=="object") madarState[key]={};
let preferences = store.get("madar-preferences", {reading:"self",size:"medium",font:"naskh",sound:audioEnabled,reduce:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false});
if(!preferences || typeof preferences!=="object" || Array.isArray(preferences)) preferences={reading:"self",size:"medium",font:"naskh",sound:true,reduce:false};
let lastLegacyAction="";
document.addEventListener("click",event=>{lastLegacyAction=event.target.closest("[data-action]")?.dataset.action||"";
 // A repeated hint or check shows its window again, even when the message is the same as before.
 if(/-(hint|check)$/.test(lastLegacyAction))document.querySelectorAll(".apply-feedback,.drawing-feedback").forEach(fb=>{delete fb.dataset.modalText})},true);
// Drawing: once the arrows the task needs are in place, the drawing is checked without another button.
document.addEventListener("click",event=>{const b=event.target.closest?.('[data-action="drawing-arrow"]');if(!b)return;const panel=b.closest(".drawing-panel");if(!panel||panel.hasAttribute("data-assessment"))return;
 setTimeout(()=>{if(!panel.isConnected)return;const on=panel.querySelectorAll('[data-action="drawing-arrow"][aria-pressed="true"]').length,need=panel.dataset.mode==="line"?2:1;if(on===need)panel.querySelector('[data-action="drawing-check"]')?.click()},700)});
const preferencesDialog=document.querySelector("#preferences"),feedbackDialog=document.querySelector("#feedback");
let feedbackOrigin=null, feedbackSerial=0, handTimer=null, guideSession=0;
function reconcileMadarCompletion(){
 madarState.completed=[...new Set(madarState.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<5))];
 for(let i=0;i<5;i++){const answers=madarState.quizzes[i]?.answers;if(answers?.length>=(i===3&&madarState.quizzes[i]?.triangleVersion?5:4)&&Array.from({length:i===3&&madarState.quizzes[i]?.triangleVersion?5:4},(_,j)=>answers[j]?.solved===true).every(Boolean)&&!madarState.completed.includes(i))madarState.completed.push(i)}
 madarState.completed.sort((a,b)=>a-b);
}
function saveMadar(){reconcileMadarCompletion();store.set("madar-state",madarState);window.madarRefreshProgress?.();if(typeof tellHost==='function')tellHost('progress')}
reconcileMadarCompletion();
function applyPreferences(){
  window.madarSyncCompanion?.();
  document.body.dataset.theme=["calm","bold","lively"].includes(preferences.theme)?preferences.theme:"calm";
  document.body.dataset.device=["phone","tablet","computer"].includes(preferences.device)?preferences.device:"auto";
  document.body.classList.toggle("large-type",preferences.size==="large");
  document.body.classList.toggle("small-type",preferences.size==="small");
  document.body.classList.toggle("simple-font",preferences.font==="simple");
  document.body.classList.toggle("reduce-motion",Boolean(preferences.reduce));
  audioEnabled=Boolean(preferences.sound);store.set("audio",audioEnabled);
  audio.textContent="تعلّمي بطريقتي";audio.setAttribute("aria-label","تعلّمي بطريقتي، إعدادات القراءة والصوت والخط والحركة");
}
function openPreferences(){
  stopAudio();clearTimeout(handTimer);feedbackOrigin=document.activeElement;
  const form=document.querySelector("#preferences-form");
  for(const name of ["reading","size","font","theme","device","companion"]){
    const values={reading:["self","listen"],size:["small","medium","large"],font:["naskh","simple"],theme:["calm","bold","lively"],device:["auto","phone","tablet","computer"],companion:["boy","girl"]};
    if(!values[name].includes(preferences[name])) preferences[name]=values[name][0];
    form.querySelectorAll('[name="'+name+'"]').forEach(r=>r.checked=r.value===preferences[name]);
  }
  form.elements.sound.checked=!!preferences.sound;form.elements.reduce.checked=!!preferences.reduce;
  if(!preferencesDialog.open)preferencesDialog.showModal();
}
audio.addEventListener("click",openPreferences);
updateAudio=function(enabled){
 preferences.sound=!!enabled;audioEnabled=!!enabled;store.set("audio",audioEnabled);store.set("madar-preferences",preferences);
 audio.textContent="تعلّمي بطريقتي";if(!enabled)stopAudio();
};
document.querySelector("#preferences-form").addEventListener("change",event=>{
  const form=event.currentTarget;
  preferences={...preferences,companion:form.elements.companion.value,theme:form.elements.theme.value,device:form.elements.device.value,reading:form.elements.reading.value,size:form.elements.size.value,font:form.elements.font.value,sound:form.elements.sound.checked,reduce:form.elements.reduce.checked};
  if(event.target.name==="reading"&&preferences.reading==="listen")preferences.sound=true;
  if(event.target.name==="sound"&&!preferences.sound)preferences.reading="self";
  form.elements.sound.checked=preferences.sound;form.elements.reading.value=preferences.reading;
  store.set("madar-preferences",preferences);applyPreferences();stopAudio();
});
document.querySelector("#preferences-form").addEventListener("submit",e=>{e.preventDefault();preferencesDialog.close()});
preferencesDialog.addEventListener("close",()=>{feedbackOrigin?.focus?.();document.querySelector("[data-m-action=guide-resume]")?.removeAttribute("hidden")});
function mSpeak(text,done){
  stopAudio();
  if(window.MADAR_AUDIO_READY===false||!audioEnabled){done?.();return}
  const session=audioRequest;
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){message("الصوت غير متاح هنا. اتبع النص وطبّق.");done?.();return}
  const u=new SpeechSynthesisUtterance(text);u.lang="ar";u.rate=.86;
  const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith("ar"));
  if(voice)u.voice=voice;
  u.onend=()=>{if(session===audioRequest)done?.()};
  u.onerror=e=>{if(session===audioRequest&&e.error!=="canceled"){message("تعذّر تشغيل الصوت. يمكنك قراءة النص.");done?.()}};
  speechSynthesis.speak(u);
}
function showFeedback(title,text,kind="teacher",actions=[]){
  feedbackOrigin=document.activeElement;feedbackSerial++;
  document.querySelector("#feedback-title").textContent=title;
  document.querySelector("#feedback-text").textContent=text;
  document.querySelector("#feedback-face").className="feedback-face";
  document.querySelector("#feedback-face").innerHTML=kind==="bird"?'<span class="apply-avatar avatar-bird"><img loading=lazy src="assets/data-scene-shams-sm.webp" alt="شمس، عصفور الشمس الفلسطيني"></span>':'<span class="apply-avatar avatar-teacher"><img loading=lazy src="assets/lesson-characters.webp" alt="المعلمة رنا"></span>';
  const box=document.querySelector("#feedback-actions");box.replaceChildren();
  const close=document.createElement("button");close.className="button";close.textContent=actions.length?"حسنًا":"أعود لأجرّب";close.onclick=()=>feedbackDialog.close();close.hidden=actions.some(action=>action.primary);box.append(close);
  for(const action of actions){const b=document.createElement("button");b.className=action.primary?"button":"button secondary";b.textContent=action.label;b.onclick=()=>{feedbackDialog.close();action.run()};box.append(b)}
  const replay=document.createElement("button");replay.className="speaker-button";replay.innerHTML=speakerIcon;replay.setAttribute("aria-label","استمع إلى الرسالة");replay.onclick=()=>{preferences.sound=true;applyPreferences();mSpeak(text)};box.append(replay);
  if(!feedbackDialog.open)feedbackDialog.showModal();mSpeak(text);
}
feedbackDialog.addEventListener("close",()=>{stopAudio();feedbackOrigin?.isConnected&&feedbackOrigin.focus()});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-m-action]");
  if(!b)return;
  const a=b.dataset.mAction;
  if(a==="close-dialog")b.closest("dialog").close();
  if(a==="preferences"){e.preventDefault();openPreferences()}
  if(a==="speak"){preferences.sound=true;applyPreferences();mSpeak(b.dataset.text || b.parentElement.textContent)}
});
function mListen(text){return '<button type="button" class="speaker-button" data-m-action="speak" data-text="'+escapeReview(text)+'" aria-label="استمع إلى النص">'+speakerIcon+'</button>'}
function sceneLink(label,target,x,y,w,h,action){
  return '<'+(action?'button type="button" data-m-action="'+action+'"':'a href="'+target+'"')+' class="scene-link" aria-label="'+label+'" title="'+label+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%">'+(action==='preferences'?label:'')+'</'+(action?'button':'a')+'>';
}
function sceneHeader(){
  return sceneLink("الرئيسية","#home",61,3,10,10)+sceneLink("كوكب الهندسة","#world/geometry",46,3,14,10)+sceneLink("إنجازاتي","#progress",35,3,10,10)+sceneLink("عن المشروع","#about",21,3,12,10)+sceneLink("تعلّمي بطريقتي","",2,3,18,10,"preferences");
}
function sceneView(file,alt,links,extra=""){return '<div class="scene"><img loading=lazy src="assets/'+file+'" alt="'+alt+'">'+sceneHeader()+links+'</div>'+extra}
home=function(){return sceneView("madar-welcome.webp","مرحبًا بك في نَقْشة وهندسة، الطفل المستكشف بالكوفية ورنا والعصفور حول الكوكب",sceneLink("ابدأ الاستكشاف","#world/geometry",68.5,61,26,12)+sceneLink("كيف ألعب؟","#help",72,74,20,10))};
worldsMap=function(){return planetView()};
worldPage=function(){return planetView()};
function planetView(){
  const completed=madarState.completed;
  const locations=[[46,59,28,23],[21,59,23,21],[51,40,29,18],[22,41,17,17],[39,28,31,17]];
  const links=worlds.geometry.lessons.map((name,i)=>sceneLink(name,"#entry/"+i,...locations[i])).join("");
  return sceneView(completed.includes(0)?"madar-planet-done.webp":"madar-planet.webp","خريطة كوكب الهندسة والقياس بخمس محطات",links+sceneLink("أتابع إلى الزاوية وأنواعها","#entry/1",37,25,26,7)+(completed.length?'<div class="scene-progress">أنجزت '+number.format(completed.length)+' من ٥ محطات</div>':'<div class="scene-progress">اختر محطة لتبدأ</div>'));
}
function helpView(){return sceneView("madar-help.webp","كيف ألعب؟ اختر محطتك، اكتشف وجرّب، أنجز واجمع نجومك",sceneLink("هيا إلى الكوكب","#world/geometry",45,79,30,10)+sceneLink("العودة للرئيسية","#home",24,80,19,9))}
function entryView(index){
  if(index===0)return sceneView("madar-entry.webp","مدخل محطة الشعاع والمستقيم",sceneLink("ابدأ بأهداف الدرس","#lesson/geometry/0",69,50,28,12)+sceneLink("العودة إلى الكوكب","#world/geometry",71,64,24,10));
  return page(worlds.geometry.lessons[index],'<section class="lesson-hero panel"><div><span class="tag">المحطة '+number.format(index+1)+'</span><h2>لنبدأ مغامرة جديدة</h2><p>'+topics[index].intro+'</p><div class="actions"><a class="button" href="#lesson/geometry/'+index+'">ابدأ بأهداف الدرس</a><a class="button secondary" href="#world/geometry">العودة إلى الكوكب</a></div></div><img loading=lazy class="art-side" src="assets/explorers-shams-sm.webp" alt="رنا والطفل المستكشف بالكوفية والعصفور"></section>');
}
const originalObjectives=lessonObjectives;
lessonObjectives=function(world,index=0){
  if(index)return genericLesson(index,"");
  return '<article>'+journeyHeader(world,-1)+'<section class="panel lesson-hero"><div><h2>في نهاية رحلتي سأستطيع أن</h2>'+[
    ["أميّز","القطعة المستقيمة والشعاع والمستقيم من نقاط الطرف والأسهم."],
    ["أرسم","شعاعًا يبدأ من نقطة ومستقيمًا يمتد في اتجاهين."],
    ["أسمّي","الأشكال باستخدام حروف النقاط."]
  ].map((g,i)=>'<div class="goal-card"><h3>'+number.format(i+1)+' · '+g[0]+'</h3><div class="spoken-text"><p>'+g[1]+'</p>'+listen("l01-01-goals-"+["distinguish","draw","name"][i])+'</div></div>').join("")+'<div class="actions"><a class="button" href="#lesson/geometry/0/warmup">ابدأ التهيئة</a></div></div><img loading=lazy class="art-side" src="assets/explorers-shams-sm.webp" alt="رنا والطفل بالكوفية مستعدان للرسم"></section></article>';
};
edgesWarmup=function(world){
  return '<article>'+journeyHeader(world,0)+'<section class="panel"><div class="spoken-text"><h2>أين تبدأ الحافّة وأين تنتهي؟</h2>'+listen("l01-02-warmup-prompt")+'</div><p>ضع إصبعك على الحافة المضيئة، واسحب حتى الطرف الآخر. يمكنك البدء من أي طرف.</p><div class="trace-grid">'+[["المسطرة","ruler"],["الكتاب","book"],["السبورة","board"]].map(([name,id])=>'<div class="trace-object"><img loading=lazy src="assets/lesson-'+id+'.webp" alt="'+name+'"><h3>'+name+'</h3><svg class="trace-board" data-object="'+id+'" viewBox="0 0 300 65" tabindex="0" role="slider" aria-label="تتبّع حافة '+name+'، بالأسهم" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><path d="M25 30H275" stroke="#ed9a28" stroke-width="10" stroke-linecap="round"/><path class="trace-ink" d="" stroke="#175bd0" stroke-width="10" stroke-linecap="round"/><text x="150" y="60" text-anchor="middle" fill="#32547c" font-size="12">تتبّع الحافة هنا</text></svg></div>').join("")+'</div><p class="trace-guide" role="status"></p><div class="actions"><a class="button" href="#lesson/geometry/0/explore">انتقل إلى الاستكشاف</a></div></section></article>';
};
function setupTrace(){
  for(const board of content.querySelectorAll(".trace-board")){
    let origin=null,extent=0;
    function move(x){if(origin===null)origin=x;extent=Math.max(extent,Math.abs(x-origin));board.querySelector(".trace-ink").setAttribute("d","M"+origin+" 30H"+x);board.setAttribute("aria-valuenow",Math.min(100,Math.round(extent/2.3)));if(extent>=220){content.querySelector(".trace-guide").textContent="أحسنت! تتبّعت الحافة من طرف إلى الطرف الآخر.";madarState.labs["trace-"+board.dataset.object]=true;saveMadar()}}
    board.onpointerdown=e=>{const x=(e.clientX-board.getBoundingClientRect().left)*300/board.getBoundingClientRect().width;if(x<55||x>245){origin=x<55?25:275;extent=0;board.setPointerCapture(e.pointerId);move(origin)}else message("ابدأ من أحد طرفَي الحافة المضيئة.")};
    board.onpointermove=e=>{if(board.hasPointerCapture?.(e.pointerId))move(Math.max(25,Math.min(275,(e.clientX-board.getBoundingClientRect().left)*300/board.getBoundingClientRect().width)))};
    board.onkeydown=e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();if(origin===null)origin=25;move(Math.min(275,25+extent+25))}};
  }
}
edgesExplore=function(world){
  return '<article>'+journeyHeader(world,1)+'<section class="panel lesson-hero"><div><h2>لوّن بين نقطتين</h2><div class="spoken-text"><p>اختر نقطتين مختلفتين، ثم اسحب لتلوّن بينهما.</p>'+listen("l01-03-explore-prompt")+'</div><svg id="free-explore" class="explore-svg" viewBox="0 0 640 230" aria-label="النقاط أ ب ج"><path id="free-stroke" fill="none" stroke="#195fd7" stroke-width="10" stroke-linecap="round"/>'+[["أ",520],["ب",320],["ج",120]].map(([n,x],i)=>'<g tabindex="0" role="button" class="diagram-point" data-e-point="'+i+'" aria-label="النقطة '+n+'"><circle cx="'+x+'" cy="105" r="16" fill="#183f85"/><text x="'+x+'" y="155" font-size="30" text-anchor="middle">'+n+'</text></g>').join("")+'</svg><div class="explore-status-row"><p id="free-status" role="status">اختر نقطة البداية.</p><button class="speaker-button" data-e-listen data-core-managed="1" aria-label="استمع إلى الرسالة" title="استمع إلى الرسالة">'+speakerIcon+'</button></div><div class="actions"><button class="button secondary" data-m-action="reset-explore">أعد الاختيار</button><button class="button" id="explore-next" disabled data-m-action="go-explain">انتقل إلى الشرح</button><button class="button secondary" id="keyboard-color">لوّن بين اختياريّ بلوحة المفاتيح</button></div></div><img loading=lazy class="art-side" src="assets/explorers-shams-sm.webp" alt="الطفل المستكشف مستعد لتلوين الرسم"></section></article>';
};
function setupExplore(){
 const svg=document.querySelector("#free-explore");if(!svg)return;
 const nodes=[...svg.querySelectorAll("[data-e-point]")];let selected=[],drawing=false,from=0;
 const xs=[520,320,120],names=["أ","ب","ج"],path=svg.querySelector("#free-stroke");
 const keys=["a","b","c"];let done=false;exploreListening=false;
 function statusKey(){if(!selected.length)return "l01-explore-status-start";if(selected.length===1)return "l01-explore-start-"+keys[selected[0]];return "l01-explore-"+(done?"done-":"pair-")+keys[selected[0]]+"-"+keys[selected[1]]}
 function say(){const c=window.MadarCoreAudio;if((exploreListening||c?.auto?.())&&c&&c.has(statusKey()))c.play(statusKey())}
 svg.closest("article").querySelector("[data-e-listen]").onclick=()=>{exploreListening=true;const c=window.MadarCoreAudio;if(c)c.play(statusKey())};
 function choose(i){if(selected.length===2)selected=[];if(selected.includes(i))return;selected.push(i);nodes.forEach((n,j)=>n.querySelector("circle").setAttribute("fill",j===selected[0]?"#18864f":j===selected[1]?"#e68b27":"#183f85"));path.setAttribute("d","");document.querySelector("#explore-next").disabled=true;document.querySelector("#free-status").textContent=selected.length===1?"بدأت من "+names[i]+". اختر نقطة أخرى.":"البداية "+names[selected[0]]+" والنهاية "+names[selected[1]]+". لوّن بينهما.";done=false;say()}
 function complete(){path.setAttribute("d","M"+xs[selected[0]]+" 105H"+xs[selected[1]]);document.querySelector("#free-status").textContent="بدأت من "+names[selected[0]]+" وانتهيت عند "+names[selected[1]]+".";done=true;say();document.querySelector("#explore-next").disabled=false;madarState.labs.explore=true;saveMadar()}
 nodes.forEach((n,i)=>{n.onclick=()=>choose(i);n.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(i)}}});
 svg.onpointerdown=e=>{if(selected.length<2)return;const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width;if(Math.abs(x-xs[selected[0]])<40){drawing=true;from=xs[selected[0]];svg.setPointerCapture(e.pointerId)}};
 svg.onpointermove=e=>{if(!drawing)return;const x=(e.clientX-svg.getBoundingClientRect().left)*640/svg.getBoundingClientRect().width;path.setAttribute("d","M"+from+" 105H"+x);if(Math.abs(x-xs[selected[1]])<35){drawing=false;complete()}};
 svg.onpointerup=()=>drawing=false;
 document.querySelector("#keyboard-color").onclick=()=>{if(selected.length===2)complete();else message("اختر نقطتين مختلفتين أولًا.")};
 content.querySelector("[data-m-action=reset-explore]").onclick=()=>{selected=[];nodes.forEach(n=>n.querySelector("circle").setAttribute("fill","#183f85"));path.setAttribute("d","");document.querySelector("#explore-next").disabled=true;done=false;document.querySelector("#free-status").textContent="اختر نقطة البداية.";window.MadarCoreAudio?.stop();say()};
}
let exploreListening=false;
window.addEventListener("click",e=>{if(e.target.closest?.('[data-core-clip="l01-03-explore-prompt"]'))exploreListening=true},true);
const guideSteps=[
 {title:"القطعة المستقيمة",state:3,text:"اقبض يدي الشخصية، ثم جرّب بيديك. بين القبضتين قطعة مستقيمة لها طرفان."},
 {title:"الشعاع",state:2,text:"افتح اليد على يسار الشاشة. تبقى نقطة البداية عند اليد المقبوضة، ويمتد الشعاع باتجاه اليد المفتوحة دون نهاية."},
 {title:"الشعاع في الاتجاه الآخر",state:1,text:"بدّل بين اليدين. انتقلت نقطة البداية إلى القبضة الأخرى وتغيّر الاتجاه. ما زال لدينا شعاع."},
 {title:"المستقيم",state:0,text:"افتح اليدين ومدّ الذراعين. يمتد المستقيم في الاتجاهين دون نهاية، وليس له نقطتا طرف."}
];
edgesExplain=function(world){
 return '<article>'+journeyHeader(world,2)+'<section class="panel"><h2>استمع وطبّق بيديك</h2><p>اضغط الدائرة فوق كل كف لفتحه أو قبضه. ننتقل تلقائيًا بعد التطبيق.</p><div class="pill-row" id="guide-pills"></div><div class="lesson-hero guide-hero"><div><div class="guide-speaker"><span class="ref-portrait teacher-portrait guide-rana"><img loading=lazy src="assets/rana-unified-v2-sm.webp" alt="المعلمة رنا"></span><h2 id="guide-title"></h2></div><p id="guide-text"></p><div class="actions"><button class="speaker-button" data-m-action="guide-listen" data-core-managed="1" aria-label="استمع إلى الشرح" title="استمع إلى الشرح">'+speakerIcon+'</button><button class="button secondary" data-m-action="guide-pause">أتابع على مهل</button><button class="button secondary" data-m-action="guide-resume" hidden>تابع الشرح</button></div><p class="guide-status" id="guide-status" role="status"></p><button class="button secondary" data-m-action="guide-back">السابق</button><a class="button" id="guide-next" href="#lesson/geometry/0/experiment" hidden>انتقل إلى التجريب</a></div><div class="hands-lab"><div class="figure"><img loading=lazy id="m-pose" src="'+handPoses[0]+'" alt="وضعية يدي الطفل"><div class="controls"><button id="m-left" aria-label="اليد على يسار الشاشة، مفتوحة" aria-pressed="false"></button><button id="m-right" aria-label="اليد على يمين الشاشة، مفتوحة" aria-pressed="false"></button></div></div><div id="m-model"></div><p class="hands-shape-name" id="m-shape-name" aria-live="polite"></p></div></div></section></article>';
};
setupHands=function(){setupGuidedHands()};
function setupGuidedHands(){
 const model=document.querySelector("#m-model");if(!model)return;
 let step=0,state=0,acted=false,narrated=false,paused=false,touched=false,listening=false,from=0,moves=0;const session=++guideSession;
 const clipKeys=["l01-hands-step-1-segment","l01-hands-step-2-ray","l01-hands-step-3-ray-switch","l01-hands-step-4-line"],core=()=>window.MadarCoreAudio;
 function quiet(){core()?.stop()}
 function draw(){
   const pose=document.querySelector("#m-pose");pose.src="assets/hands-sprite.webp";
   const cells={3:[0,0],2:[1,0],1:[0,1],0:[1,1]},cell=cells[state];
   pose.style.left=(-100*cell[0])+"%";pose.style.top=(-100*cell[1])+"%";
   pose.parentElement.classList.add("sprite-figure");
   document.querySelector("#m-pose").alt=state===3?"الطفل يقبض يديه":state?"الطفل يقبض يدًا ويفتح الأخرى":"الطفل يفتح اليدين";
   const handTargets={3:[[20,75],[81,75]],2:[[18,69],[82,75]],1:[[20,75],[84,73]],0:[[17,73],[84,73]]}[state];
   for(const [id,bit] of [["m-left",1],["m-right",2]]){const b=document.querySelector("#"+id);const point=handTargets[bit===1?0:1];b.style.left=point[0]+"%";b.style.top=point[1]+"%";b.innerHTML='<span class="hand-tap-label">اضغط</span>';b.setAttribute("aria-pressed",String(!!(state&bit)));b.setAttribute("aria-label","اليد على "+(bit===1?"يسار":"يمين")+" الشاشة، "+(state&bit?"مقبوضة":"مفتوحة"))}
   const shape=state===3?"segment":state?"ray":"line",name=document.querySelector("#m-shape-name");
   if(step===0&&!touched){model.innerHTML='<p class="hands-shape-hint">اضغط على الكفّين لترى الشكل.</p>';name.textContent=""}
   else{model.innerHTML=shapeDiagram(shape,state===1?"right":"left");name.textContent="ما تصنعه يداك الآن: "+{segment:"قطعة مستقيمة",ray:"شعاع",line:"مستقيم"}[shape]}
 }
 const voice=()=>listening||!!core()?.auto?.();
 // Speak a clip, then continue once it ends (or after a safe wait if the browser blocks it).
 function speakThen(key,cb){let over=false,t=0;const f=()=>{if(over)return;over=true;clearTimeout(t);cb()};if(voice()&&core()?.has(key)){t=setTimeout(f,12000);core().play(key,"",f)}else t=setTimeout(f,preferences.reduce?700:1600)}
 function advance(){if(session!==guideSession||paused||preferencesDialog.open||document.hidden)return;if(step<3){step++;begin()}else{document.querySelector("#guide-next").hidden=false;document.querySelector("#guide-status").textContent="أكملت الشرح والتطبيق. انتقل إلى التجريب.";if(voice())core()?.play("l01-hands-done");madarState.labs.hands=true;saveMadar()}}
 // Graduated step: short spoken instruction, the learner applies, immediate feedback, then the next step.
 function ready(){
   if(acted&&narrated&&!paused&&!preferencesDialog.open&&session===guideSession){
     document.querySelector("#guide-status").textContent="أحسنت! ننتقل إلى الفكرة التالية.";
     clearTimeout(handTimer);const at=step;speakThen("l01-hands-ok-"+(at+1),()=>{if(session===guideSession&&at===step&&!paused)handTimer=setTimeout(advance,400)})
   }
 }
 function narrate(){paused=false;document.querySelector("[data-m-action=guide-resume]").hidden=true;document.querySelector("[data-m-action=guide-pause]").hidden=false;narrated=true;if(acted)ready();else if(shown&&voice()&&core()?.has("l01-hands-do-"+(step+1)))core().play("l01-hands-do-"+(step+1))}
 // The first instruction waits until the activity is on screen (the scroll page loads frames ahead).
 let shown=false;const seen=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;seen.disconnect();shown=true;if(session===guideSession&&!acted&&!paused)setTimeout(()=>{if(session===guideSession&&!acted&&!paused&&voice())core()?.play("l01-hands-do-"+(step+1))},900)},{threshold:.6});seen.observe(document.querySelector("#guide-title"));
 function begin(){
   clearTimeout(handTimer);acted=false;narrated=false;quiet();
   document.querySelector("#guide-title").textContent=guideSteps[step].title;
   document.querySelector("[data-m-action=guide-back]").disabled=step===0;
   document.querySelector("#guide-text").textContent=guideSteps[step].text;
   document.querySelector("#guide-pills").textContent="الخطوة "+number.format(step+1)+" من "+number.format(guideSteps.length);
   document.querySelector("#guide-status").textContent="";
   if(step===0){state=0;touched=false} // The learner must act, rather than inheriting a completed pose.
   from=state;moves=0;draw();narrate();
 }
 for(const [id,bit] of [["m-left",1],["m-right",2]])document.querySelector("#"+id).onclick=()=>{const finished=!document.querySelector("#guide-next").hidden;if(finished){state^=bit;draw();return}if(acted)return;clearTimeout(handTimer);touched=true;state^=bit;moves++;acted=state===guideSteps[step].state;draw();document.querySelector("#guide-status").textContent=acted?"طبّقت الوضعية المطلوبة.":"جرّب حتى تصل للوضعية التي تصفها رنا.";
   // Only after the fewest presses that could reach the pose: an intermediate pose is not a mistake.
   const need=[1,2].filter(b=>(from^guideSteps[step].state)&b).length;if(!acted&&moves>=need&&voice())core()?.play("l01-hands-try");ready()};
 document.querySelector("[data-m-action=guide-listen]").onclick=()=>{listening=true;core()?.play(clipKeys[step])};
 document.querySelector("[data-m-action=guide-pause]").onclick=()=>{paused=true;clearTimeout(handTimer);stopAudio();quiet();document.querySelector("[data-m-action=guide-pause]").hidden=true;document.querySelector("[data-m-action=guide-resume]").hidden=false};
 document.querySelector("[data-m-action=guide-resume]").onclick=narrate;
 document.querySelector("[data-m-action=guide-back]").onclick=()=>{if(step>0){step--;begin()}};
 begin();
}
function shapeDiagram(shape,direction="left"){
 const left=direction==="right",start=left?80:300,end=left?300:80;
 let path='<path d="M80 70H300" stroke="#195bcc" stroke-width="7" fill="none"/>';
 if(shape==="line"||(shape==="ray"&&!left))path+='<path d="M98 55L80 70 98 85" stroke="#195bcc" stroke-width="6" fill="none"/>';
 if(shape==="line"||(shape==="ray"&&left))path+='<path d="M282 55L300 70 282 85" stroke="#195bcc" stroke-width="6" fill="none"/>';
 if(shape==="segment")path+='<circle cx="80" cy="70" r="10" fill="#16854d"/><circle cx="300" cy="70" r="10" fill="#e88c27"/>';
 if(shape==="ray")path+='<circle cx="'+start+'" cy="70" r="10" fill="#16854d"/>';
 return '<svg viewBox="0 0 380 140" role="img" aria-label="'+({line:"مستقيم بسهمين",ray:"شعاع بنقطة وسهم",segment:"قطعة بطرفين"})[shape]+'">'+path+'</svg>';
}
function setupClock(){
 const panel=content.querySelector(".ray-lab");if(!panel)return;
 const svg=panel.querySelector(".ray-board svg"),range=panel.querySelector("#ray-angle");
 let dragging=false;
 function point(e){const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*340/r.width-170,y=(e.clientY-r.top)*310/r.height-155;range.value=String(Math.round(Math.atan2(y,x)*180/Math.PI/5)*5);rotateRay(panel,true);madarState.labs.clock=true;saveMadar()}
 svg.onpointerdown=e=>{dragging=true;svg.setPointerCapture(e.pointerId);point(e)};
 svg.onpointermove=e=>{if(dragging)point(e)};svg.onpointerup=()=>dragging=false;svg.onpointercancel=()=>dragging=false;
 range.addEventListener("input",()=>{madarState.labs.clock=true;saveMadar()});
 if(madarState.labs.clock)panel.querySelector('[data-action=application]').disabled=false;
}
function namingView(mode=0){
 const shapes=["ray","segment","line"],shape=shapes[mode],names=["الشعاع","القطعة المستقيمة","المستقيم"];
 const pts=shape==="ray"?[["أ",520],["ب",380],["ج",240],["د",100]]:[["أ",500],["ج",320],["ب",140]];
 return '<article>'+journeyHeader(worlds.geometry,4)+'<section class="panel"><h2>سمِّ '+names[mode]+' بحروف النقاط</h2><div class="spoken-text naming-instruction"><p>'+ (shape==="ray"?"اختر أ أولًا ثم أي نقطة أخرى على الشعاع.":shape==="segment"?"اختر طرفَي القطعة كاملة بأي ترتيب.":"اختر أي نقطتين مختلفتين على المستقيم وبأي ترتيب.")+'</p><button type="button" class="speaker-button" data-core-clip="l01-naming-'+shape+'-instruction" data-naming-listen aria-label="استمع إلى التعليمات" title="استمع إلى التعليمات">'+speakerIcon+'</button></div><div class="lesson-hero"><div class="naming-board"><svg viewBox="0 0 640 230" role="group" aria-label="اختر نقطتين"><path d="M'+(shape==="segment"?140:55)+' 100H'+(shape==="segment"?500:shape==="ray"?520:585)+'" stroke="#195bcc" stroke-width="7"/>'+ (shape!=="segment"?'<path d="M75 83L55 100 75 117" fill="none" stroke="#195bcc" stroke-width="6"/>':"")+(shape==="line"?'<path d="M565 83L585 100 565 117" fill="none" stroke="#195bcc" stroke-width="6"/>':"")+pts.map(([n,x])=>'<g role="button" tabindex="0" class="diagram-point" data-name-point="'+n+'" aria-label="النقطة '+n+'"><circle cx="'+x+'" cy="100" r="'+(shape==="segment"&&n!=="ج"?14:10)+'" fill="'+(shape==="ray"&&n==="أ"?"#19864d":shape==="segment"&&n!=="ج"?"#e68c24":"#193e82")+'"/><text x="'+x+'" y="151" font-size="27" text-anchor="middle">'+n+'</text></g>').join("")+'</svg></div><div><p id="name-selection" aria-live="polite">اختيارك يظهر هنا</p><div class="actions"><button class="button" id="name-check">تحقّق من التسمية</button><button class="button secondary" id="name-hint">أعطني تلميحًا</button><button class="button secondary" id="name-clear">غيّر اختياري</button></div></div></div></section></article>';
}
// Station 1 naming audio: once the learner taps listen, later messages on these pages play too.
let namingListening=false;
const NAMING_LETTER={"أ":"alef","ب":"ba","ج":"jim","د":"dal"};
function namingSay(key){const c=window.MadarCoreAudio;if(namingListening&&key&&c?.has(key))c.play(key)}
function namingDialog(key){const b=document.querySelector("#feedback-actions .speaker-button"),c=window.MadarCoreAudio;if(b&&key&&c?.has(key)){b.dataset.coreClip=key;b.disabled=false;b.title="استمع إلى الرسالة";b.addEventListener("core-play",()=>{namingListening=true},{once:true})}namingSay(key)}
globalThis.addEventListener?.("core-play",e=>{if(e.target.closest?.("[data-naming-listen]"))namingListening=true});
function setupNaming(mode){
 let selected=[];const shape=["ray","segment","line"][mode];
 function choose(n){if(selected.length===2)selected=[];if(selected.includes(n))return;selected.push(n);document.querySelectorAll("[data-name-point]").forEach(g=>g.querySelector("circle").classList.toggle("selected-point",selected.includes(g.dataset.namePoint)));document.querySelector("#name-selection").textContent="اختيارك: "+selected.join(" ثم ")}
 content.querySelectorAll("[data-name-point]").forEach(g=>{g.onclick=()=>choose(g.dataset.namePoint);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(g.dataset.namePoint)}}});
 document.querySelector("#name-clear").onclick=()=>{selected=[];document.querySelector("#name-selection").textContent="اختر نقطتين من الرسم.";content.querySelectorAll(".selected-point").forEach(c=>c.classList.remove("selected-point"))};
 const hint=shape==="ray"?"ابدأ بحرف نقطة البداية، ثم اختر أي نقطة يمر بها الشعاع.":shape==="segment"?"ابحث عن طرفَي القطعة كاملة. ج نقطة داخلية.":"السهمان يدلان على الامتداد. اختر أي نقطتين مختلفتين على المستقيم.";
 document.querySelector("#name-hint").onclick=()=>{showFeedback("تلميح يساعدك",hint,"bird");namingDialog("l01-naming-"+shape+"-hint-bird")};
 document.querySelector("#name-check").onclick=()=>{
   if(selected.length!==2){message("اختر نقطتين مختلفتين أولًا.");namingSay("l01-naming-pick-two");return}
   const correct=shape==="ray"?selected[0]==="أ":shape==="segment"?selected.includes("أ")&&selected.includes("ب"):true;
   const explanation=correct?"أحسنت! "+selected.join(" ")+" تسمية صحيحة. "+(shape==="ray"?"بدأت بحرف نقطة البداية.":shape==="segment"?"استخدمت حرفَي طرفَي القطعة كاملة.":"استخدمت حرفَي نقطتين مختلفتين على المستقيم.") :hint;
   recordAssessment("name","new-"+shape,"تسمية "+shape,correct,selected.join(" "),explanation);
   showFeedback(correct?"إجابتك صحيحة":"لنحاول مرة أخرى",explanation,"teacher",correct?[{label:mode<2?"انتقل إلى التسمية التالية":"انتقل إلى منارة الميناء",run:()=>location.hash=mode<2?"#naming/"+(mode+1):"#lighthouse/0"}]:[]);
   namingDialog(correct?"l01-naming-"+shape+"-ok-"+selected.map(n=>NAMING_LETTER[n]).join("-"):"l01-naming-"+shape+"-wrong");
 };
}
const firstQuiz=[
 {prompt:"أي رسم يمثّل شعاعًا؟",choices:[["segment","قطعة مستقيمة"],["line","مستقيم"],["ray","شعاع"]],answer:"ray",diagramChoices:true,goal:"distinguish",explain:"للشعاع نقطة بداية ويمتد في اتجاه واحد دون نهاية.",hint:"عدّ نقاط الطرف ولاحظ الأسهم."},
 {prompt:"للمستقيم نقطتا طرف. صح أم خطأ؟",choices:[["true","صح"],["false","خطأ"]],answer:"false",shape:"line",goal:"distinguish",explain:"يمتد المستقيم في الاتجاهين دون نهاية، لذلك ليس له نقطتا طرف.",hint:"هل يدلّ السهمان على توقف الخط أم استمراره؟"},
 {prompt:"أكمل اسم القطعة كاملة: أ …",choices:[["أ","أ"],["ب","ب"],["ج","ج"]],answer:"ب",goal:"name",special:"segment-name",explain:"نسمّي القطعة كاملة بحرفَي طرفَيها أ وب. ج نقطة داخلية.",hint:"ابحث عن الطرف الآخر للقطعة المعروضة."},
 {prompt:"أي رسم اكتمل ليصبح مستقيمًا؟",choices:[["ray","أ"],["line","ب"],["segment","ج"]],answer:"line",diagramChoices:true,goal:"draw",explain:"نضيف سهمًا في كل اتجاه لندل على امتداد المستقيم. النقطتان تقعان عليه.",hint:"هل يوجد سهم في كل اتجاه؟"}
];
function quizData(index){return index===0?firstQuiz:topics[index].quiz}
const alternativeQuestions={
 0:[
 {prompt:"أي علامة تحدّد نقطة بداية الشعاع؟",choices:[["dot","النقطة"],["arrow","السهم"]],answer:"dot",explain:"النقطة تحدّد البداية، والسهم يدل على اتجاه الامتداد.",hint:"ابحث عن الموضع الذي ينطلق منه الشعاع."},
 {prompt:"المستقيم يستمر في اتجاهين دون نهاية. هل العبارة صحيحة؟",choices:[["yes","نعم"],["no","لا"]],answer:"yes",explain:"السهمان يوضّحان استمرار المستقيم في الاتجاهين.",hint:"لاحظ امتداده نحو الجهتين."},
 {prompt:"القطعة كاملة طرفاها س وص، وع داخلها. أي اسم يسمّيها كاملة؟",choices:[["full","س ص"],["part","س ع"]],answer:"full",explain:"نستخدم حرفَي الطرفين س وص لتسمية القطعة كاملة.",hint:"النقطة الداخلية لا تحدّد الطرف الآخر."},
 {prompt:"وضعت سهمًا واحدًا على رسم المستقيم. ماذا ينقصه؟",choices:[["arrow","سهم في الاتجاه الآخر"],["dot","نقطة نهاية"]],answer:"arrow",explain:"تمثيل المستقيم يحتاج سهمين في اتجاهين.",hint:"المستقيم لا يتوقف عند طرف."}
 ],
 1:[
 {prompt:"فتحة الزاوية القائمة مثل زاوية الدفتر. ما اسم الفتحة الأصغر منها؟",choices:[["acute","حادّة"],["obtuse","منفرجة"]],answer:"acute",explain:"الأصغر من القائمة حادّة.",hint:"قارن الفتحتين."},
 {prompt:"رأس زاوية عند س. أي تسمية تضع الرأس في مكانه؟",choices:[["middle","أ س ب"],["first","س أ ب"]],answer:"middle",explain:"نضع حرف الرأس في الوسط.",hint:"ابحث عن س في الحرف الأوسط."},
 {prompt:"ما الزاوية التي يصنعها ضلعان على استقامة واحدة في اتجاهين متعاكسين؟",choices:[["straight","مستقيمة"],["acute","حادّة"]],answer:"straight",explain:"تسمّى زاوية مستقيمة.",hint:"تخيّل نصف دورة."},
 {prompt:"ما الذي يحدّد كبر الزاوية؟",choices:[["opening","اتساع الفتحة"],["length","طول الضلع"]],answer:"opening",explain:"اتساع الفتحة يحدّد كبر الزاوية.",hint:"إطالة الضلع وحدها لا تغيّر الفتحة."}
 ],
 2:[
 {prompt:"مربع زواياه قائمة. هل أضلاعه الأربعة متساوية؟",choices:[["yes","نعم"],["no","لا"]],answer:"yes",explain:"جميع أضلاع المربع متساوية.",hint:"قارن كل الأضلاع."},
 {prompt:"في المستطيل، الضلع العلوي يساوي أي ضلع؟",choices:[["bottom","السفلي المقابل"],["any","أي ضلع دائمًا"]],answer:"bottom",explain:"كل ضلعين متقابلين متساويان.",hint:"ابحث عن المقابل."},
 {prompt:"شكل له أربع زوايا قائمة، وعرضه يساوي طوله. هل هو مربع؟",choices:[["yes","نعم"],["no","لا"]],answer:"yes",explain:"صار له أربعة أضلاع متساوية.",hint:"الطول يساوي العرض."},
 {prompt:"هل كل زوايا المربع قائمة؟",choices:[["yes","نعم"],["no","لا"]],answer:"yes",explain:"زواياه الأربع قائمة.",hint:"قارن كل ركن بزاوية الدفتر."}
 ],
 3:[
 {prompt:"ثلاث قطع مستقيمة تغلق شكلًا. ما الشكل؟",choices:[["triangle","مثلث"],["square","مربع"]],answer:"triangle",explain:"المثلث مغلق وله ثلاثة أضلاع.",hint:"عد الأضلاع."},
 {prompt:"كم موضعًا يلتقي فيه ضلعان في المثلث؟",choices:[["3","ثلاثة"],["4","أربعة"]],answer:"3",explain:"هذه رؤوسه الثلاثة.",hint:"تتبّع أركانه."},
 {prompt:"هل يتغيّر عدد أضلاع المثلث عندما نديره؟",choices:[["no","لا"],["yes","نعم"]],answer:"no",explain:"يبقى له ثلاثة أضلاع.",hint:"الدوران يغيّر الاتجاه."},
 {prompt:"حتى ترسم مثلثًا، هل تختار الرأس الثالث خارج خط النقطتين الأوليين؟",choices:[["yes","نعم"],["no","لا"]],answer:"yes",explain:"يكون الرأس الثالث خارج استقامة القاعدة.",hint:"نريد شكلًا مغلقًا له مساحة."}
 ]
};
function effectiveQuestion(index,qi){
 const original=quizData(index)[qi],entry=madarState.quizzes[index]?.answers?.[qi];
 const alt=alternativeQuestions[index===4?qi===0?0:qi===1?1:qi===2?2:3:index]?.[index===4?0:qi];
 return entry?.phase==="alternate"&&alt?{...alt,goal:original.goal}:original;
}
function testView(index){
 const session=madarState.quizzes[index]||{current:0,answers:[]};
 const qi=Math.min(session.current||0,quizData(index).length-1),q=effectiveQuestion(index,qi);
 const visual=q.special==="segment-name"?'<svg viewBox="0 0 380 170"><path d="M60 75H320" stroke="#195bcc" stroke-width="7"/>'+[["أ",320],["ج",190],["ب",60]].map(([n,x])=>'<circle cx="'+x+'" cy="75" r="10" fill="#173b85"/><text x="'+x+'" y="120" text-anchor="middle" font-size="26">'+n+'</text>').join("")+'</svg>':q.shape?shapeDiagram(q.shape):q.visual||"";
 return page("أختبر فهمي"+(quizKey(index,qi)?'<button type="button" class="speaker-button" data-core-clip="l01-quiz-title-boy" data-core-follow="'+quizKey(index,qi)+'-prompt" aria-label="استمع إلى العنوان والسؤال" title="استمع إلى العنوان والسؤال">'+speakerIcon+'</button>':""),'<section class="panel" data-test="'+index+'" data-question="'+qi+'"><span class="tag">السؤال '+number.format(qi+1)+' من '+number.format(quizData(index).length)+'</span><div class="mini-progress">'+quizData(index).map((_,i)=>'<span class="'+(i===qi?"active":"")+'">'+number.format(i+1)+'</span>').join("")+'</div><div class="spoken-text"><h2>'+q.prompt+'</h2>'+(quizKey(index,qi)?(qi===0&&!madarState.quizzes[index]?.answers?.[0]?.attempts?'<button type="button" class="speaker-button" data-core-clip="l01-quiz-title-boy" data-core-follow="'+quizKey(index,qi)+'-prompt" aria-label="استمع إلى السؤال" title="استمع إلى السؤال">':'<button type="button" class="speaker-button" data-core-clip="'+quizKey(index,qi)+'-prompt" aria-label="استمع إلى السؤال" title="استمع إلى السؤال">')+speakerIcon+'</button>':mListen(q.prompt))+'</div>'+visual+'<div class="quiz-options">'+q.choices.map(([v,label])=>'<button class="quiz-option" aria-pressed="false" data-m-action="test-choice" data-value="'+v+'">'+(q.diagramChoices?shapeDiagram(v):"")+'<span>'+label+'</span></button>').join("")+'</div><div class="actions"><button class="button" data-m-action="test-check">تحقّق من إجابتي</button><button class="button secondary" data-m-action="test-hint">أعطني تلميحًا</button><a class="button secondary" href="#lesson/geometry/'+index+'/explain">ارجع إلى الشرح</a></div></section>');
}
document.addEventListener("core-play",e=>{if(e.target.closest?.("[data-test='0']")||(e.target.closest?.("#feedback-actions")&&document.querySelector("[data-test='0']")))quizListening=true});
function handleTest(action,b){
 const panel=content.querySelector("[data-test]");if(!panel)return;
 const li=Number(panel.dataset.test),qi=Number(panel.dataset.question),q=effectiveQuestion(li,qi);
 if(action==="test-choice"){panel.querySelectorAll("[data-value]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));return}
 const session=madarState.quizzes[li] ||= {current:0,answers:[]};const entry=session.answers[qi] ||= {attempts:0,solved:false,supported:false};
 const qk=quizKey(li,qi);
 if(action==="test-hint"){entry.supported=true;saveMadar();showFeedback("تلميح يساعدك",q.hint,"bird");quizDialog(qk&&qk+"-hint-bird");return}
 const selected=panel.querySelector('[aria-pressed=true][data-value]');
 if(!selected){message("اختر إجابة أولًا.");if(li===0)quizSay("l01-quiz-choose-first");return}
 if(entry.solved){showFeedback("أجبت عن السؤال",entry.explanation,"teacher",[{label:qi<quizData(li).length-1?"السؤال التالي":"شاهد إنجازك",run:()=>advanceTest(li,qi)}]);quizDialog(qk&&qk+"-explain");return}
 const correct=selected.dataset.value===q.answer;entry.attempts++;entry.history ||= [];entry.history.push({answer:selected.textContent.trim(),correct,phase:entry.phase||"original"});entry.last=selected.textContent.trim();entry.correct=q.choices.find(c=>c[0]===q.answer)[1];entry.solved=correct;entry.explanation=q.explain;entry.goal=q.goal;
 if(li===0)recordAssessment(q.goal,"m-quiz-"+qi,q.prompt,correct,entry.last,q.explain);
 saveMadar();
 if(correct){const last=qi===quizData(li).length-1;showFeedback("أحسنت! إجابتك صحيحة",q.explain,"teacher",[{label:!last?"السؤال التالي":"شاهد إنجازك",run:()=>advanceTest(li,qi)}]);quizDialog(qk&&qk+"-explain",li===0&&last&&quizData(li).every((_,i)=>session.answers[i]?.solved)?"l01-quiz-done":"")}
 else if(entry.attempts>=2){
   entry.supported=true;saveMadar();
   showFeedback("نراجع الفكرة معًا",q.explain+" ثم جرّب سؤالًا مشابهًا.","teacher",[{label:"جرّب سؤالًا مشابهًا",run:()=>{entry.phase="alternate";saveMadar();render(true);quizSay(quizKey(li,qi)&&quizKey(li,qi)+"-prompt")}},{label:"أراجع الشرح",run:()=>location.hash="#lesson/geometry/"+li+"/explain"}]);quizDialog(qk&&qk+"-explain","l01-quiz-try-similar");
 }else{showFeedback("لنحاول مرة أخرى",q.hint,"teacher");quizDialog(qk&&qk+"-hint-teacher")}
}
function advanceTest(li,qi){
 const session=madarState.quizzes[li];session.current=Math.min(qi+1,quizData(li).length-1);saveMadar();
 if(qi===quizData(li).length-1){saveMadar();location.hash="#results/"+li}
 else{render(true);quizSay(quizKey(li,qi+1)&&quizKey(li,qi+1)+"-prompt")}
}
let quizListening=false;
function quizKey(li,qi){if(li!==0)return "";const e=madarState.quizzes[0]?.answers?.[qi];return "l01-quiz-"+(e?.phase==="alternate"?"alt":"q")+(qi+1)}
function quizSay(key,next){const c=globalThis.MadarCoreAudio;if((quizListening||c?.auto?.())&&key&&c?.has(key))c.play(key,next)}
function quizDialog(key,next){const b=globalThis.document?.querySelector("#feedback-actions .speaker-button"),c=globalThis.MadarCoreAudio;if(b&&key&&c?.has(key)){b.dataset.coreClip=key;if(next)b.dataset.coreFollow=next;b.disabled=false;b.title="استمع إلى الرسالة"}quizSay(key,next)}
function starKind(entries){if(!entries.length||entries.some(e=>!e.solved))return "pending";if(entries.some(e=>e.supported||e.attempts>2))return "support";return entries.every(e=>e.attempts===1)?"first":"retry"}
function celebrationStar(kind='pending'){
 const color=kind==='retry'?'#21a46b':kind==='pending'?'#b7c5d5':kind==='support'?'#71a6d6':'#ffc526';
 return '<svg class="achievement-star" viewBox="0 0 120 120" role="img" aria-label="'+({first:'نجمة صفراء',retry:'نجمة خضراء',support:'أنجزت بمساعدة',pending:'قيد الإنجاز'})[kind]+'"><defs><linearGradient id="star-'+kind+'" x2=".8" y2="1"><stop stop-color="#fff7ce"/><stop offset=".45" stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'"/></linearGradient></defs><path d="M60 7 76 39 111 44 86 69 92 105 60 88 28 105 34 69 9 44 44 39Z" fill="url(#star-'+kind+')" stroke="'+color+'" stroke-width="5" stroke-linejoin="round"/><path d="M60 15 48 43 22 47" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>';
}
function resultsView(index){
 const entries=madarState.quizzes[index]?.answers||[];
 const groups=index===0?[["distinguish","أميّز الأشكال"],["draw","أرسم الأشكال"],["name","أسمّي الأشكال"]]:[["concept","أفهم الفكرة"],["classify","أصنّف"],["apply","أطبّق"]];
 return page("خريطة إنجازي",'<section class="panel achievement-panel"><div class="achievement-intro"><div><span class="tag">كل خطوة إنجاز</span><h2>'+worlds.geometry.lessons[index]+'</h2><p>أنظر إلى النجوم لأتعرّف إلى إنجازي، ثم أختار خطوتي التالية.</p><div class="star-key"><span><i class="key-dot gold"></i>نجمة صفراء: من أول محاولة</span><span><i class="key-dot green"></i>نجمة خضراء: من ثاني محاولة</span><span><i class="key-dot blue"></i>نجمة زرقاء: أنجزت بمساعدة</span></div></div><img loading=lazy class="achievement-companion" src="assets/lesson-trophy.webp" alt="المستكشف يحتفل بكأس الإنجاز"></div><div class="stars-map polished-stars">'+groups.map(([key,title])=>{const items=entries.filter(e=>e.goal===key);let kind=starKind(items);if(index===0&&key==="draw"&&!madarState.labs.drawing)kind="pending";return '<div class="goal-star-card '+kind+'">'+celebrationStar(kind)+'<h3>'+title+'</h3><p>'+({pending:"قيد الإنجاز",first:"من أول محاولة",retry:"من ثاني محاولة",support:"أنجزت بمساعدة"})[kind]+'</p></div>'}).join("")+'</div>'+(index===0?'<p class="micro-copy">'+(madarState.labs.drawing?"أنجزت الرسم الفعلي على الشبكة.":'<a href="#lesson/geometry/0/drawing">أكمل الرسم الفعلي لتحصل على نجمة هدف الرسم.</a>')+'</p>':"")+'<div class="actions result-actions"><a class="button" href="#answers/'+index+'">راجع إجاباتي</a><a class="button purple" href="#lesson/geometry/'+index+'/explain">ارجع إلى الشرح</a><a class="button teal" href="#lesson/geometry/'+index+'/summary">انتقل إلى الملخّص</a></div></section>');
}
function answersView(index){
 const entries=madarState.quizzes[index]?.answers||[];
 return page("أراجع إجاباتي",'<section class="panel">'+quizData(index).map((original,i)=>{const q=effectiveQuestion(index,i);return '<div class="answer-review"><h3>'+number.format(i+1)+' · '+q.prompt+'</h3><p>إجابتك السابقة: '+escapeReview(entries[i]?.last||"لم تجب بعد")+'</p><p>الإجابة الصحيحة: '+escapeReview(q.choices.find(c=>c[0]===q.answer)[1])+'</p><p>'+q.explain+'</p><span class="micro-copy">'+(entries[i]?.supported?"استخدمت مساعدة في هذا السؤال.":"")+'</span></div>'}).join("")+'<div class="actions"><a class="button" href="#results/'+index+'">العودة إلى إنجازي</a><a class="button secondary" href="#lesson/geometry/'+index+'/explain">أراجع الشرح</a></div></section>');
}
const topics={
 1:{intro:"حرّك الشريطين وافتح الباب ولاحظ كيف تتغيّر الفتحة.",goals:["أحدّد رأس الزاوية وضلعَيها.","أسمّي الزاوية مع وضع حرف الرأس في الوسط.","أصنّف الزوايا إلى حادّة وقائمة ومنفرجة ومستقيمة وأرسمها."],warm:"افتح كتابًا قليلًا، ثم افتحه أكثر. كيف تغيّرت الفتحة بين الغلافين؟",explain:"تتكوّن الزاوية من شعاعين لهما نقطة بداية مشتركة. هذه النقطة رأس الزاوية، والشعاعان ضلعاها. الفتحة الأصغر من القائمة حادّة، والمساوية لها قائمة، والأكبر منها والأصغر من المستقيمة منفرجة. الزاوية المستقيمة امتداد في اتجاهين متعاكسين.",summary:"للزاوية رأس وضلعان. عند التسمية بثلاثة حروف نضع حرف الرأس في الوسط. نقارن الفتحة بالقائمة لنصنّف الزوايا.",quiz:[
 {prompt:"زاوية فتحتها أصغر من القائمة. ما نوعها؟",choices:[["acute","حادّة"],["right","قائمة"],["obtuse","منفرجة"]],answer:"acute",goal:"classify",explain:"الفتحة الأصغر من القائمة زاوية حادّة.",hint:"قارن فتحتها بزاوية الدفتر."},
 {prompt:"في الزاوية أ ب ج، ما حرف الرأس؟",choices:[["أ","أ"],["ب","ب"],["ج","ج"]],answer:"ب",goal:"concept",explain:"ب حرف رأس الزاوية لأنه الحرف الأوسط.",hint:"حرف الرأس يكون في الوسط."},
 {prompt:"حرّكنا ضلع الزاوية حتى صار مع الآخر على استقامة واحدة في اتجاهين متعاكسين. ما نوعها؟",choices:[["straight","مستقيمة"],["right","قائمة"],["acute","حادّة"]],answer:"straight",goal:"apply",explain:"الضلعان المتعاكسان على استقامة واحدة يصنعان زاوية مستقيمة.",hint:"تخيّل خطًّا واحدًا يمتد في اتجاهين."},
 {prompt:"هل تكبر الزاوية بمجرد إطالة ضلعيها مع بقاء الفتحة نفسها؟",choices:[["yes","نعم"],["no","لا"]],answer:"no",goal:"concept",explain:"اتساع الزاوية يعتمد على الفتحة بين الضلعين.",hint:"راقب الفتحة بين الضلعين."}
 ]},
 2:{intro:"ابنِ أشكالًا بأربعة أضلاع وقارن أطوالها وزواياها.",goals:["أميّز المستطيل والمربع من خصائصهما.","أقارن الأضلاع المتقابلة والزوايا.","أبني مستطيلًا ومربعًا وأفسّر اختياري."],warm:"انظر إلى غلاف كتاب وبلاطة مربّعة. كم ضلعًا لكل منهما؟",explain:"للمستطيل أربعة أضلاع وأربع زوايا قائمة، وكل ضلعين متقابلين متساويان. للمربع أربعة أضلاع متساوية وأربع زوايا قائمة. المربع يحقّق أيضًا خصائص المستطيل.",summary:"كلا الشكلين له أربع زوايا قائمة. في المربع جميع الأضلاع متساوية، وفي المستطيل كل ضلعين متقابلين متساويان.",quiz:[
 {prompt:"شكل له أربعة أضلاع متساوية وأربع زوايا قائمة. ما اسمه الأدق؟",choices:[["square","مربع"],["triangle","مثلث"],["ray","شعاع"]],answer:"square",goal:"classify",explain:"هذا مربع لأن جميع أضلاعه متساوية وزواياه قائمة.",hint:"عدّ الأضلاع وقارن أطوالها."},
 {prompt:"أي عبارة تصف المستطيل؟",choices:[["opposite","كل ضلعين متقابلين متساويان"],["three","له ثلاثة أضلاع"],["none","ليس له رؤوس"]],answer:"opposite",goal:"concept",explain:"للمستطيل أربعة أضلاع، وكل ضلعين متقابلين متساويان.",hint:"قارن الأعلى بالأسفل، واليمين باليسار."},
 {prompt:"عدّلت المستطيل حتى تساوى طوله وعرضه. ما الشكل الذي حصلت عليه؟",choices:[["square","مربع"],["triangle","مثلث"],["line","مستقيم"]],answer:"square",goal:"apply",explain:"عند تساوي الطول والعرض تصبح الأضلاع الأربعة متساوية، فنحصل على مربع.",hint:"جميع الأضلاع أصبحت متساوية."},
 {prompt:"كم زاوية قائمة للمربع؟",choices:[["3","ثلاث"],["4","أربع"],["2","اثنتان"]],answer:"4",goal:"concept",explain:"زوايا المربع الأربع قائمة.",hint:"تتبّع أركان المربع."}
 ]},
 3:{intro:"حرّك الرؤوس وابنِ مثلثات بأشكال واتجاهات مختلفة.",goals:["أميّز المثلث المغلق من الأشكال الأخرى.","أعدّ أضلاعه ورؤوسه.","أرسم مثلثًا من ثلاث نقاط غير واقعة على استقامة واحدة."],warm:"ابحث حولك عن شكل يشبه سقف بيت مثلث. تتبّع أضلاعه بإصبعك.",explain:"المثلث شكل مغلق يتكوّن من ثلاث قطع مستقيمة. له ثلاثة أضلاع وثلاثة رؤوس. يتغيّر شكله عندما نحرّك رأسًا، لكنه يبقى مثلثًا ما دام مغلقًا ورؤوسه ليست على استقامة واحدة.",summary:"المثلث مغلق وله ثلاثة أضلاع مستقيمة وثلاثة رؤوس. الدوران وتغيير أطوال الأضلاع لا يغيّران عددها.",quiz:[
 {prompt:"ما الذي يجعل الشكل مثلثًا؟",choices:[["closed","ثلاثة أضلاع مستقيمة تشكّل شكلًا مغلقًا"],["open","ثلاثة خطوط مفتوحة"],["four","أربعة أضلاع"]],answer:"closed",goal:"concept",explain:"المثلث شكل مغلق من ثلاث قطع مستقيمة.",hint:"هل تلتقي الأضلاع لتغلق الشكل؟"},
 {prompt:"كم رأسًا للمثلث؟",choices:[["2","رأسان"],["3","ثلاثة رؤوس"],["4","أربعة رؤوس"]],answer:"3",goal:"classify",explain:"يلتقي كل ضلعين في رأس، وللمثلث ثلاثة رؤوس.",hint:"تتبّع أماكن التقاء الأضلاع."},
 {prompt:"أدرنا مثلثًا حتى اتجه أحد رؤوسه إلى الأسفل. هل يبقى مثلثًا؟",choices:[["yes","نعم"],["no","لا"]],answer:"yes",goal:"apply",explain:"يبقى له ثلاثة أضلاع وثلاثة رؤوس مهما تغيّر اتجاهه.",hint:"عدّ أضلاعه بعد الدوران."},
 {prompt:"هل يمكن تكوين مثلث من ثلاث نقاط على استقامة واحدة؟",choices:[["yes","نعم"],["no","لا"]],answer:"no",goal:"concept",explain:"يحتاج المثلث إلى ثلاث نقاط غير واقعة على استقامة واحدة حتى يغلق مساحة.",hint:"تخيّل النقاط الثلاث على خط واحد."}
 ]},
 4:{intro:"اجمع ما تعلّمته في مغامرة هندسية أخيرة.",goals:["أربط الأشكال بخصائصها.","أستخدم التسمية والتمييز في مواقف جديدة.","أراجع أخطائي وأفسّر الإجابة."],warm:"تذكّر محطة أحببتها. ما الفكرة التي اكتشفتها فيها؟",explain:"قارن العلامات في كل شكل. النقاط والأسهم توضّح الامتداد، وفتحة الزاوية توضّح نوعها، وعدد الأضلاع والزوايا يساعد على تمييز الأشكال.",summary:"أنت الآن مستكشف للهندسة. واصل الرسم والتجريب، وارجع إلى شرح الفكرة التي تحتاجها.",quiz:[
 {prompt:"أين نكتب حرف بداية الشعاع عند تسميته؟",choices:[["first","أولًا"],["last","أخيرًا"]],answer:"first",goal:"concept",explain:"نكتب حرف نقطة البداية أولًا ثم حرف نقطة يمر بها الشعاع.",hint:"ابدأ التسمية من نقطة انطلاق الشعاع."},
 {prompt:"زاوية أكبر من القائمة وأصغر من المستقيمة. ما نوعها؟",choices:[["obtuse","منفرجة"],["acute","حادّة"],["right","قائمة"]],answer:"obtuse",goal:"classify",explain:"هذه زاوية منفرجة.",hint:"قارِن الفتحة بالقائمة والمستقيمة."},
 {prompt:"أردت إطارًا بأربعة أضلاع متساوية وأربع زوايا قائمة. ماذا أبني؟",choices:[["square","مربعًا"],["triangle","مثلثًا"],["ray","شعاعًا"]],answer:"square",goal:"apply",explain:"المربع يحقّق الشروط الأربعة للأضلاع والزوايا.",hint:"الشكل له أربعة أضلاع متساوية."},
 {prompt:"شكل مغلق من ثلاث قطع مستقيمة. كم رأسًا له؟",choices:[["3","ثلاثة"],["4","أربعة"],["2","اثنان"]],answer:"3",goal:"concept",explain:"إنه مثلث له ثلاثة رؤوس.",hint:"عدّ التقاء كل ضلعين."}
 ]}
};
function topicHeader(index,stage){
 const active={"":-1,warmup:0,explore:1,explain:2,experiment:3,application:4,formative:5,summary:6}[stage]??-1;
 return journeyHeader(worlds.geometry,active,index).replace("المحطة الثانية","المحطة "+number.format(index+1));
}
function genericLesson(index,stage){
 const t=topics[index],url="#lesson/geometry/"+index+"/";
 if(!stage)return '<article class="generic-stage">'+topicHeader(index,"")+'<section class="panel lesson-hero"><div><h2>أهداف رحلتي</h2>'+t.goals.map((g,i)=>'<div class="goal-card"><p>'+number.format(i+1)+' · '+g+' '+mListen(g)+'</p></div>').join("")+'<a class="button" href="'+url+'warmup">ابدأ التهيئة</a></div><img loading=lazy class="art-side" src="assets/explorers-shams-sm.webp" alt="رنا والطفل المستكشف"></section></article>';
 if(stage==="warmup")return '<article class="generic-stage">'+topicHeader(index,stage)+'<section class="panel lesson-hero"><div><h2>تأمّل واكتشف</h2><p>'+t.warm+' '+mListen(t.warm)+'</p><div class="actions"><a class="button" href="'+url+'explore">انتقل إلى الاستكشاف</a></div></div><img loading=lazy class="art-side" src="assets/explorers-shams-sm.webp" alt="شخصيات رحلة الاستكشاف"></section></article>';
 if(stage==="formative")return testView(index);
 if(stage==="summary")return '<article class="generic-stage">'+topicHeader(index,stage)+'<section class="panel"><h2>ماذا تعلّمنا؟</h2><p>'+t.summary+' '+mListen(t.summary)+'</p>'+labMarkup(index,true)+'<div class="actions"><a class="button" href="#world/geometry">العودة إلى الكوكب</a><a class="button secondary" href="#answers/'+index+'">أراجع إجاباتي</a></div></section></article>';
 if(stage==="explain")return '<article class="generic-stage">'+topicHeader(index,stage)+'<section class="panel"><div class="lesson-hero"><div><h2>نفهم الفكرة مع رنا</h2><p>'+t.explain+' '+mListen(t.explain)+'</p></div><img loading=lazy class="art-side" src="assets/explorers-shams-sm.webp" alt="رنا تشير إلى نشاط الهندسة"></div>'+labMarkup(index)+'<div class="actions"><a class="button" href="'+url+'experiment">انتقل إلى التجريب</a></div></section></article>';
 if(stage==="application")return '<article class="generic-stage">'+topicHeader(index,stage)+'<section class="panel"><h2>طبّق ما اكتشفته</h2><p>'+({1:"اصنع زاوية قائمة، ثم سمِّ رأسها.",2:"اصنع مربعًا بتغيير الطول والعرض.",3:"كوّن مثلثًا وحرك رأسه بعيدًا عن القاعدة.",4:"اختر فكرة وجرّب أدواتها قبل التحدّي."})[index]+'</p>'+labMarkup(index)+'<div class="actions"><button class="button" data-m-action="check-lab" data-index="'+index+'">تحقّق من تطبيقي</button><button class="button secondary" data-m-action="lab-hint" data-index="'+index+'">أعطني تلميحًا</button><a class="button" id="lab-quiz" href="#test/'+index+'" hidden>أختبر فهمي</a></div></section></article>';
 const next=stage==="explore"?"explain":"application";
 return '<article class="generic-stage">'+topicHeader(index,stage)+'<section class="panel"><h2>'+ (stage==="explore"?"اكتشف بالتجربة":"غيّر وراقب")+'</h2><p>'+({1:"حرّك الشريط الأزرق، ثم جرّب فتحة الباب وعقرب الساعة.",2:"غيّر الطول والعرض. متى تصبح الأضلاع الأربعة متساوية؟",3:"حرّك الرأس الثالث. هل يبقى الشكل مغلقًا؟",4:"استعمل أدوات الهندسة، ثم اختر ما تريد مراجعته."})[index]+'</p>'+labMarkup(index)+'<div class="actions"><a class="button lab-next" '+(index<4?'aria-disabled="true"':'')+' href="'+url+next+'">انتقل إلى '+(next==="explain"?"الشرح":"التطبيق")+'</a><p class="micro-copy">جرّب تغيير الأداة أولًا.</p></div></section></article>';
}
function labMarkup(index,readOnly=false){
 if(index===4)return '<div class="pill-row">'+[0,1,2,3].map(i=>'<a class="button secondary" href="#lesson/geometry/'+i+'/experiment">'+worlds.geometry.lessons[i]+'</a>').join("")+'</div>';
 const value=madarState.labs["value-"+index]|| (index===1?45:index===2?160:100);
 const modes=index===1?'<div class="pill-row"><button class="button secondary" data-m-action="lab-mode" data-mode="strips">الشريطان</button><button class="button secondary" data-m-action="lab-mode" data-mode="door">الباب</button><button class="button secondary" data-m-action="lab-mode" data-mode="clock">الساعة</button><button class="button secondary" data-m-action="lab-mode" data-mode="draw">أرسم زاوية</button></div>':"";
 return '<div class="geometry-lab" data-index="'+index+'" data-mode="strips">'+modes+'<div class="lesson-hero"><div class="lab-visual" id="lab-svg"></div><div class="lab-controls"><label for="lab-value">'+({1:"حرّك الضلع",2:"الطول",3:"موضع الرأس الثالث"})[index]+'</label><input id="lab-value" type="range" min="'+(index===1?10:index===2?80:50)+'" max="'+(index===1?180:index===2?280:290)+'" value="'+value+'" step="'+(index===1?5:10)+'" dir="ltr">'+(index===2?'<label for="lab-height">العرض</label><input id="lab-height" type="range" min="80" max="280" value="160" step="10" dir="ltr">':"")+'<p id="lab-observation" role="status"></p><div class="actions">'+(index===1?'<button class="button secondary" data-m-action="snap-angle">زاوية قائمة</button>':"")+'<button class="button secondary" data-m-action="lab-reset">أعد التجربة</button></div></div></div></div>';
}
function setupAngleDrawing(lab,range){
 const box=lab.querySelector("#lab-svg");let strokes=[],gesture=null;
 box.innerHTML='<svg class="activity-canvas" viewBox="0 0 500 300" tabindex="0" role="group" aria-label="ارسم ضلعين من الرأس ب"><defs><marker id="angle-draw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M1 1L9 5L1 9" stroke="#195bcc" stroke-width="2" fill="none"/></marker></defs><g id="angle-strokes"></g><circle cx="210" cy="230" r="11" fill="#19854f"/><text x="210" y="270" text-anchor="middle" font-size="24">ب</text></svg>';
 const svg=box.querySelector("svg"),ink=svg.querySelector("#angle-strokes");
 const observation=lab.querySelector("#lab-observation");observation.textContent="اسحب من ب لترسم ضلعًا، ثم ارسم الضلع الآخر من ب.";
 function coords(e){const r=svg.getBoundingClientRect();return [Math.max(20,Math.min(480,(e.clientX-r.left)*500/r.width)),Math.max(20,Math.min(280,(e.clientY-r.top)*300/r.height))]}
 function paint(tip){const paths=[...strokes,...(tip?[tip]:[])];ink.innerHTML=paths.map(([x,y])=>'<path d="M210 230L'+x+' '+y+'" stroke="#195bcc" stroke-width="6" marker-end="url(#angle-draw-arrow)"/>').join("")}
 function finish(tip){
  if(Math.hypot(tip[0]-210,tip[1]-230)<50){message("مدّ الضلع مسافة أطول من الرأس.");paint();return}
  strokes.push(tip);paint();
  if(strokes.length===2){
   let a=Math.abs(Math.atan2(strokes[0][1]-230,strokes[0][0]-210)-Math.atan2(strokes[1][1]-230,strokes[1][0]-210))*180/Math.PI;if(a>180)a=360-a;
   range.value=Math.max(10,Math.min(180,Math.round(a/5)*5));madarState.labs["angle-drawing"]=true;madarState.labs["tried-1"]=true;saveMadar();
   observation.textContent="رسمت زاوية من ضلعين يلتقيان عند ب. جرّب تغيير الاتجاه في وضع الشريطين.";
   content.querySelector(".lab-next")?.removeAttribute("aria-disabled");
  }else observation.textContent="أكمل برسم الضلع الثاني من ب.";
 }
 svg.onpointerdown=e=>{if(strokes.length===2){strokes=[];paint()}const tip=coords(e);if(Math.hypot(tip[0]-210,tip[1]-230)>40){message("ابدأ من الرأس الأخضر ب.");return}gesture={id:e.pointerId,tip:[210,230]};svg.setPointerCapture(e.pointerId)};
 svg.onpointermove=e=>{if(gesture?.id===e.pointerId){gesture.tip=coords(e);paint(gesture.tip)}};
 svg.onpointerup=e=>{if(gesture?.id===e.pointerId){const tip=coords(e);gesture=null;finish(tip)}};
 svg.onpointercancel=()=>{gesture=null;paint()};
 svg.onkeydown=e=>{
  if(e.key==="Enter"){e.preventDefault();if(gesture?.id===null){const tip=gesture.tip;gesture=null;finish(tip)}else{if(strokes.length===2)strokes=[];gesture={id:null,tip:[300,200]};paint(gesture.tip)}}
  const dir={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
  if(dir&&gesture?.id===null){e.preventDefault();gesture.tip=gesture.tip.map((n,i)=>Math.min(i?280:480,Math.max(20,n+dir[i])));paint(gesture.tip)}
 };
}
function setupLab(){
 const lab=content.querySelector(".geometry-lab");if(!lab)return;
 const index=Number(lab.dataset.index),range=lab.querySelector("#lab-value"),h=lab.querySelector("#lab-height");
 function update(acted=false){
   const v=Number(range.value),w=h?Number(h.value):160;
   const box=lab.querySelector("#lab-svg"),obs=lab.querySelector("#lab-observation");
   if(index===1){
     const a=v*Math.PI/180,x=180+150*Math.cos(a),y=215-150*Math.sin(a),kind=v<90?"حادّة":v===90?"قائمة":v<180?"منفرجة":"مستقيمة";
     const door=lab.dataset.mode==="door",clock=lab.dataset.mode==="clock",draw=lab.dataset.mode==="draw";if(draw){setupAngleDrawing(lab,range);return}
     box.innerHTML='<svg class="activity-canvas" viewBox="0 0 500 300" aria-label="زاوية '+kind+'">'+(clock?'<circle cx="180" cy="215" r="155" fill="#f6faff" stroke="#91b5e7" stroke-width="4"/>':"")+(door?'<rect x="175" y="211" width="190" height="13" fill="#965b30"/>':"")+'<path d="M180 215L245 215A65 65 0 '+(v===180?0:0)+' 0 '+(180+65*Math.cos(a))+' '+(215-65*Math.sin(a))+'Z" fill="#d6baf7" stroke="#8a5cc5" stroke-width="2"/><path d="M180 215H330 M180 215L'+x+' '+y+'" fill="none" stroke="'+(door?"#c58142":"#2469ce")+'" stroke-width="'+(draw?5:12)+'" stroke-linecap="round"/><circle cx="180" cy="215" r="11" fill="#19834e"/><circle id="angle-handle" cx="'+x+'" cy="'+y+'" r="17" fill="#3382ed" stroke="white" stroke-width="3"/><text x="180" y="253" text-anchor="middle" font-size="22">ب</text><text x="350" y="225" font-size="22">أ</text><text x="'+x+'" y="'+Math.max(22,y-25)+'" font-size="22">ج</text></svg>';
     obs.textContent="الزاوية "+kind+". ب هو الرأس. نسمّيها أ ب ج أو ج ب أ.";
     box.onpointerdown=e=>{const svg=box;svg.setPointerCapture(e.pointerId);svg.onpointermove=ev=>{if(!svg.hasPointerCapture(ev.pointerId))return;const r=svg.getBoundingClientRect(),px=(ev.clientX-r.left)*500/r.width-180,py=215-(ev.clientY-r.top)*300/r.height;range.value=Math.max(10,Math.min(180,Math.round(Math.atan2(py,px)*180/Math.PI/5)*5));update(true)}};
   }else if(index===2){
     box.innerHTML='<svg viewBox="0 0 500 320"><rect x="'+(250-v/2)+'" y="'+(160-w/2)+'" width="'+v+'" height="'+w+'" rx="2" fill="#dbeaff" stroke="#2469ce" stroke-width="7"/>'+[[250-v/2,160-w/2],[250+v/2-18,160-w/2],[250-v/2,160+w/2-18],[250+v/2-18,160+w/2-18]].map(([x,y])=>'<rect x="'+x+'" y="'+y+'" width="18" height="18" fill="none" stroke="#8b54bf" stroke-width="2"/>').join("")+'</svg>';
     obs.textContent=v===w?"مربع: أربعة أضلاع متساوية وأربع زوايا قائمة.":"مستطيل: كل ضلعين متقابلين متساويان، والزوايا الأربع قائمة.";
   }else{
     box.innerHTML='<svg viewBox="0 0 500 320"><path d="M100 260L400 260 '+v+' 65Z" fill="#fff0b7" stroke="#2469ce" stroke-width="7"/>'+[[100,260],[400,260],[v,65]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="12" fill="#1b8652"/><text x="'+x+'" y="'+(y>200?295:42)+'" text-anchor="middle" font-size="24">'+["أ","ب","ج"][i]+'</text>').join("")+'</svg>';
     obs.textContent="ثلاثة أضلاع وثلاثة رؤوس. تغيّر الشكل وبقي مثلثًا.";
   }
   if(acted){madarState.labs["value-"+index]=v;madarState.labs["tried-"+index]=true;saveMadar();const next=content.querySelector(".lab-next");if(next){next.removeAttribute("aria-disabled");next.classList.add("ready")}}
 }
 range.addEventListener("input",()=>update(true));h?.addEventListener("input",()=>update(true));
 lab.querySelectorAll("[data-m-action=lab-mode]").forEach(b=>b.onclick=()=>{lab.dataset.mode=b.dataset.mode;update(false)});
 lab.querySelector("[data-m-action=snap-angle]")?.addEventListener("click",()=>{range.value=90;update(true)});
 lab.querySelector("[data-m-action=lab-reset]").onclick=()=>{range.value=index===1?45:index===2?160:100;if(h)h.value=160;update(false)};
 update(false);
 if(madarState.labs["tried-"+index])content.querySelector(".lab-next")?.removeAttribute("aria-disabled");
}
const legacyEdgesApplication=edgesApplication;
edgesApplication=function(world){
 const current=Math.min(2,Number(madarState.drafts.applicationIndex)||0);
 // Moving into the application stage: a short spoken lead before the first question.
 const intro=current===0?'<p class="apply-intro">هيّا نطبّق ما تعلّمناه على أشياء من حولنا. <button class="speaker-button" type="button" data-core-clip="l01-06-apply-intro" data-core-follow="l01-06-apply-ray-question" aria-label="استمع إلى بداية التطبيق" title="استمع إلى بداية التطبيق">'+speakerIcon+'</button></p>':'';
 return '<article class="warmup">'+journeyHeader(world,4)+applicationActivity(current).replace('<h2 id="apply-title"',intro+'<h2 id="apply-title"')+'</article>';
};
function checkLab(index,hintOnly){
 const lab=content.querySelector(".geometry-lab"),v=Number(lab?.querySelector("#lab-value")?.value),h=Number(lab?.querySelector("#lab-height")?.value);
 const correct=index===1?v===90:index===2?v===h:index===3?!!madarState.labs["tried-"+index]:true;
 const hints={1:"غيّر الفتحة حتى تصبح مثل زاوية الدفتر. زر زاوية قائمة يساعدك.",2:"اجعل الطول والعرض متساويين.",3:"حرّك الرأس الثالث ولاحظ بقاء ثلاثة أضلاع مغلقة.",4:"عد إلى أداة تريد مراجعتها ثم جرّب."};
 if(hintOnly){showFeedback("تلميح يساعدك",hints[index],"bird");return}
 if(correct){content.querySelector("#lab-quiz").hidden=false;showFeedback("أحسنت!","طبّقت الفكرة. "+(lab?.querySelector("#lab-observation").textContent||""),"teacher",[{label:"أختبر فهمي",run:()=>location.hash="#test/"+index}])}
 else showFeedback("لنحاول مرة أخرى",hints[index]);
}
function palestineCompletionFlag(){return '<img loading=lazy class="completion-flag" src="assets/palestine-completion.svg" alt="علم فلسطين، محطة منجزة" width="84" height="64">'}
function achievementsView(){
 const done=madarState.completed;
 return page("إنجازاتي",'<section class="panel achievements-collection"><div class="achievement-intro"><div><span class="tag">رحلتي على كوكب الهندسة</span><h2>خطوات صغيرة… إنجازات كبيرة!</h2><p>كل محطة تعلّمت فيها تقرّبك من لقب مستكشف الهندسة.</p><p class="achievement-count">'+number.format(done.length)+' <span>من ٥ محطات مكتملة</span></p><a class="button" href="#entry/'+([0,1,2,3,4].find(i=>!done.includes(i))??0)+'">أكمل مغامرتي</a></div><img loading=lazy class="achievement-companion" src="assets/lesson-trophy.webp" alt="المستكشف يحمل كأسًا ويحتفل بتقدمه"></div><ol class="collection-stations">'+worlds.geometry.lessons.map((title,i)=>'<li class="'+(done.includes(i)?'complete':'')+'"><div class="station-medallion">'+(done.includes(i)?palestineCompletionFlag():'<span>'+number.format(i+1)+'</span>')+'</div><div><h3>'+title+'</h3><p>'+ (done.includes(i)?"أنجزت المحطة، أحسنت!":"بانتظار اكتشافك")+'</p></div><div class="actions"><a class="button secondary" href="#entry/'+i+'">'+(done.includes(i)?'أراجع المحطة':'أفتح المحطة')+'</a>'+ (madarState.quizzes[i]?.answers?.some(a=>a.solved)?'<a class="button" href="#results/'+i+'">نجوم إنجازي</a>':"")+'</div></li>').join("")+'</ol></section>',"تُحفظ اختياراتك وتقدّمك على هذا الجهاز دون حساب.");
}
const legacyRecordDrawing=recordDrawing;
recordDrawing=function(panel,correct,points,arrows,explanation){
 legacyRecordDrawing(panel,correct,points,arrows,explanation);
 if(correct){madarState.labs["draw-"+panel.dataset.mode]=true;madarState.labs.drawing=!!(madarState.labs["draw-ray"]&&madarState.labs["draw-line"]);saveMadar()}
};

const aboutIntro="نَقْشة وهندسة بيئة تعلّم رقمية تفاعلية لطلبة الصف الثالث الأساسي، مستندة إلى وحدة الهندسة والقياس في كتاب الرياضيات الفلسطيني. تعالج صعوبة تصوّر المفاهيم الهندسية من خلال الملاحظة والتجريب والرسم والتسمية، في رحلة فلسطينية إبداعية بخمس محطات.";
about=function(){
 const blocks=[["الفكرة والمشكلة","تجسيد المفاهيم الهندسية التي يصعب تصوّرها بالشرح اللفظي وحده، وربطها بالملاحظة والحركة والرسم والتسمية."],["إطار التصميم","نموذج ADDIE بمراحله الخمس، مع مراعاة مبادئ ماير للوسائط المتعددة والتصميم الشامل للتعلّم UDL."],["خط السير","تمرير متتابع: أهداف، تهيئة، استكشاف، شرح موجّه، تجريب، تطبيق، رسم وتسمية في الدرس الأول، تقويم، مراجعة وملخص."],["الاستراتيجيات في الأنشطة","استكشاف الحواف، والتعلّم بالممارسة عبر اليدين ومؤشر الساعة والرسم، والتلعيب بالنجوم والكأس، والتقويم التكويني بتفسير الإجابات."],["تعلّمي بطريقتي","زر ثابت يتيح اختيار الرفيق، والقراءة أو الاستماع، وحجم الخط وشكله، وثلاثة أنماط لونية، والصوت والحركة وطريقة عرض الجهاز."],["التكيّف بحسب الأداء","تلميح عند التعثر، ثم تفسير وسؤال مشابه بعد استمرار الخطأ، وتحدٍّ إضافي عند النجاح المستقل، مع مراجعة الإجابات والرجوع إلى الشرح."],["الهوية والإنجاز","شخصيات فلسطينية بالكوفية والتطريز، وصورة موحّدة للمعلمة. النجوم توضّح المحاولة الأولى والثانية والإنجاز بمساعدة، مع حفظ التقدم محليًا."],["التطوير المقبل","استكمال تدقيق جميع المحطات والأصول الصوتية والحركية، واختبار اللمس ولوحة المفاتيح والأجهزة، والتحقق من العمل دون إنترنت، وتقويم الأثر مع طلبة الصف الثالث."]];
 return page("عن نَقْشة وهندسة",'<section class="panel lesson-hero"><div><p>'+aboutIntro+'</p>'+mListen(aboutIntro)+'</div><img loading=lazy class="art-side" src="assets/explorers-shams-sm.webp" alt="شخصيات نَقْشة وهندسة الفلسطينية"></section><div class="definition-cards">'+blocks.map(([h,p])=>'<div class="card"><h3>'+h+'</h3><p>'+p+'</p></div>').join("")+'</div><section class="panel"><h2>الإعداد والإشراف</h2><p>تصميم وإعداد المعلمة رنا أحمد زعرب · إشراف الدكتور مجدي سعيد عقل</p><p>مساق تصميم المحتوى الرقمي · برنامج الماجستير · كلية التربية · الجامعة الإسلامية بغزة</p><button class="button" data-m-action="about-script">نبذة العرض · ثلاث دقائق</button></section><section class="panel"><h2>المراجع وحقوق الوسائط</h2><p>كتاب الرياضيات الفلسطيني للصف الثالث الأساسي، الجزء الأول، مرجع للمحتوى، وحقوقه لأصحابها. صور الشخصيات والهوية أُنتجت بالذكاء الاصطناعي استنادًا إلى مرجع المعلمة رنا. التسجيلات المحلية من ملفات المشروع. الصوتيات الجديدة المطلوبة من ElevenLabs تنتظر ربط الحساب ومراجعة الأداء؛ لا يُستبدل التسجيل المفقود بصوت الجهاز.</p><p>خطوط Noto العربية بترخيص SIL Open Font License. <a href="assets/FONT-LICENSE.txt">اقرأ الترخيص</a></p></section>');
};
views.home=home;views.worlds=worldsMap;views.help=helpView;views.progress=achievementsView;views.about=about;views.lab=planetView;views.challenges=()=>testView(4);
const oldRender=render;
render=function(moveFocus=false){
 const [route,id,lesson,stage]=location.hash.slice(1).split("/");
 const li=Number(lesson);
 if(route==="entry"||route==="naming"||route==="test"||route==="results"||route==="answers"||(route==="lesson"&&id==="geometry"&&li>0&&li<5)){
  window.madarBeforeRender?.();stopAudio();notice.textContent="";
  if(route==="entry")content.innerHTML=entryView(Math.max(0,Math.min(4,Number(id)||0)));
  else if(route==="naming")content.innerHTML=namingView(Math.max(0,Math.min(2,Number(id)||0)));
  else if(route==="test")content.innerHTML=testView(Math.max(0,Math.min(4,Number(id)||0)));
  else if(route==="results")content.innerHTML=resultsView(Math.max(0,Math.min(4,Number(id)||0)));
  else if(route==="answers")content.innerHTML=answersView(Math.max(0,Math.min(4,Number(id)||0)));
  else content.innerHTML=genericLesson(li,stage||"");
  window.madarAfterRender?.();if(moveFocus){window.scrollTo(0,0);content.focus({preventScroll:true})}
 }else if(route==="lesson"&&id==="geometry"&&li===0&&["naming","naming-segment","naming-line","formative","review","review-answers"].includes(stage)){
  const target={naming:"#naming/0","naming-segment":"#naming/1","naming-line":"#naming/2",formative:"#test/0",review:"#results/0","review-answers":"#answers/0"}[stage];
  location.replace(target);
 }else oldRender(moveFocus);
};
let observedFeedback=null;
window.madarBeforeRender=()=>{
 guideSession++;clearTimeout(handTimer);
 observedFeedback?.disconnect();
 if(feedbackDialog.open)feedbackDialog.close();
 content.classList.remove("transition-enter");
};
// After a correct drawing or application example, offer the next step rather than "try again".
function legacyNextActions(fb){
 const drawing=fb.closest(".drawing-panel"),apply=fb.closest(".application-panel");
 if(drawing&&drawing.dataset.assessment===undefined&&drawing.dataset.short===undefined){
  const rest=[...drawing.querySelectorAll('[data-action="drawing-mode"]')].find(b=>b.dataset.done!=="true");
  if(rest)return [{label:rest.dataset.mode==="line"?"انتقل إلى رسم المستقيم":"انتقل إلى رسم الشعاع",primary:true,run:()=>rest.click()}];
  return [{label:"انتقل إلى التسمية",primary:true,run:()=>location.hash="#naming/0"}];
 }
 if(apply){
  const next=apply.querySelector('[data-action="apply-next"]')||apply.querySelector("[data-naming-link]");
  if(next)return [{label:next.textContent.trim(),primary:true,run:()=>next.click()}];
 }
 return [];
}
window.madarAfterRender=()=>{
 document.body.classList.toggle("scene-mode",!!content.querySelector(".scene"));
 void content.offsetWidth;content.classList.add("transition-enter");
 applyPreferences();setupTrace();setupExplore();setupClock();setupLab();
 const [route,id]=location.hash.slice(1).split("/");
 if(route==="naming")setupNaming(Number(id)||0);
 // Reuse the legacy lesson's validated feedback, displayed in a real popup.
 observedFeedback=new MutationObserver(records=>{
   for(const change of records){
    const el=change.target.nodeType===3?change.target.parentElement:change.target;
    const fb=el.closest?.(".apply-feedback,.drawing-feedback");
    if(!fb||!fb.textContent.trim()||!fb.isConnected)continue;
    if(fb.classList.contains("drawing-feedback") && lastLegacyAction!=="drawing-check")continue;
    if(fb.dataset.modalText===fb.textContent)continue;fb.dataset.modalText=fb.textContent;
    const kind=fb.dataset.result==="bird"?"bird":"teacher";
    showFeedback(kind==="bird"?"تلميح يساعدك":fb.dataset.result==="success"?"أحسنت!":"نراجع إجابتك",fb.textContent,kind,fb.dataset.result==="success"?legacyNextActions(fb):[]);
   }
 });
 // Watch the whole content: the next application example replaces its panel and feedback element.
 observedFeedback.observe(content,{childList:true,subtree:true,characterData:true});
 if(route==="results"){
  const items=madarState.quizzes[id]?.answers||[];
  if(items.filter(x=>x.solved&&x.attempts===1&&!x.supported).length>=2){
    const challenge=document.createElement("button");challenge.className="button secondary";challenge.textContent="تحدٍّ إضافي";challenge.onclick=()=>showFeedback("تحدٍّ جديد","هل يتغيّر اسم المستقيم إذا أدرنا الرسم؟ فكّر في عدد الأسهم وامتداده، ثم قارن ذلك بالمثلث عندما نديره.","bird",[{label:"أرى التفسير",run:()=>showFeedback("تفسير التحدّي","الدوران يغيّر اتجاه الرسم، وتبقى خصائص الشكل نفسها.")}]);content.querySelector(".actions")?.append(challenge);
  }
 }

 if(content.querySelector(".drawing-panel")){
   const panel=content.querySelector(".drawing-panel");
   // Follow drawing with naming, rather than reopening application.
   const next=panel.querySelector('[data-action="application"]');
   if(next){next.textContent="انتقل إلى التسمية";if(madarState.labs.drawing)next.disabled=false}
   panel.querySelectorAll("[data-action=drawing-mode]").forEach(b=>{if(madarState.labs["draw-"+b.dataset.mode]){b.dataset.done="true";b.textContent+=" · تمّ"}})
 }
 if(content.querySelector(".summary-grid")){madarState.labs.summary=true;saveMadar()}
};
document.addEventListener("click",event=>{
 const legacy=event.target.closest("[data-action]");
 if(legacy?.dataset.action==="apply-check"){
  const panel=legacy.closest(".application-panel");
  if(panel?.querySelector(".apply-feedback")?.dataset.result==="success"){madarState.drafts.applicationIndex=Number(panel.dataset.example);saveMadar()}
 }
 const button=event.target.closest("[data-m-action]");
 if(button){
  const action=button.dataset.mAction;
  if(action==="go-explain")location.hash="#lesson/geometry/0/explain";
  if(action==="drawing-to-name")location.hash="#naming/0";
  if(action.startsWith("test-"))handleTest(action,button);
  if(action==="check-lab"||action==="lab-hint")checkLab(Number(button.dataset.index),action==="lab-hint");
  if(action==="about-script")document.querySelector("#about-script").showModal();
 }
 const locked=event.target.closest('a[aria-disabled=true]');
 if(locked){event.preventDefault();message("جرّب تغيير الأداة أولًا.")}
});
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopAudio();clearTimeout(handTimer);document.querySelector("[data-m-action=guide-resume]")?.removeAttribute("hidden")}});
document.querySelector("#about-script-text").innerHTML="<p>نَقْشة وهندسة بيئة تعلّم رقمية تفاعلية لطلبة الصف الثالث الأساسي، تستند إلى وحدة الهندسة والقياس في كتاب الرياضيات الفلسطيني، الجزء الأول. أعددت هذا المشروع، أنا المعلمة رنا أحمد زعرب، بإشراف الدكتور مجدي سعيد عقل، ضمن مساق تصميم المحتوى الرقمي، في برنامج الماجستير بكلية التربية في الجامعة الإسلامية بغزة.</p><p>ينطلق المشروع من مشكلة صعوبة تصوّر المفاهيم الهندسية عندما يقتصر عرضها على النص والرسم الثابت. لذلك يصحب الطفل في رحلة استكشافية يلاحظ فيها، ويجرّب، ويطبّق، ويرسم، ويسمّي الأشكال، ثم يراجع فهمه بتغذية راجعة تفسيرية.</p><p>اعتمدت نموذج ADDIE إطارًا للتصميم التعليمي، بدءًا بتحليل المحتوى وخصائص المتعلمين، ثم تصميم الأهداف والأنشطة وتطويرها، وصولًا إلى التنفيذ والتقويم. ويراعي التصميم مبادئ ماير والتصميم الشامل للتعلّم، بتقريب النص من الصورة، وتقليل التشتت، وتوفير بدائل للقراءة والاستماع والتفاعل.</p><p>تظهر الهوية الإبداعية في كوكب الهندسة بمحطاته الخمس: الشعاع والمستقيم، والزاوية وأنواعها، والمستطيل والمربع، والمثلث، والمراجعة الشاملة. ترافق المتعلّم المعلمة رنا وشمس، عصفور الشمس الفلسطيني، ويختار طفلًا أو طفلة رفيقًا للمغامرة، مع الكوفية والتطريز الفلسطيني. وتتتابع أنشطة الدرس بالتمرير، عبر شريط علوي موحّد وتذييل واحد في نهاية الموقع.</p><p>تظهر استراتيجية الاستكشاف في تتبّع حواف الأشياء والتلوين بين نقطتين. ويظهر التعلّم بالممارسة في قبض اليدين وفتحهما، وتحريك مؤشر الساعة حول نقطة ثابتة، والرسم الفعلي على الشبكة. وينتقل المتعلّم من الشرح الموجّه إلى التجريب ثم التطبيق، مع تعليمات قصيرة وتلميحات عند الحاجة.</p><p>يتيح زر تعلّمي بطريقتي، في جميع المراحل، اختيار القراءة أو الاستماع، وحجم الخط وشكله، وثلاثة أنماط لونية، والصوت والحركة وطريقة عرض الجهاز. هذه تفضيلات لتخصيص التجربة. وإلى جانبها، يتدرّج الدعم بحسب الأداء: تلميح عند الخطأ، ثم تفسير وسؤال مشابه عند استمرار الصعوبة، وتحدٍّ إضافي عند النجاح المستقل. وهذا تكيّف قائم على قواعد محددة، يحتاج إلى تقويم تربوي مع المتعلمين.</p><p>يقيس التقويم التكويني الفهم بأسئلة قصيرة، وتُحفظ الإجابات لمراجعتها مع تفسير الصحيح والخاطئ. وتعرض خريطة الإنجاز نجمة صفراء للإنجاز من أول محاولة، وخضراء من الثانية، وزرقاء للإنجاز بمساعدة. ويستطيع الطفل مراجعة إجاباته، أو العودة إلى الشرح، أو الانتقال إلى الملخص، مع حفظ تقدمه محليًا دون حساب.</p><p>تتمثل خطوات التطوير المقبلة في استكمال تدقيق المحطات والأصول الصوتية والحركية، واختبار سهولة الاستخدام على الأجهزة المختلفة والتحقق من التشغيل دون إنترنت، ثم قياس أثر المشروع في الفهم والدافعية. فالغاية تجربة هندسية واضحة وممتعة، تحترم هوية الطفل وتمنحه فرصة حقيقية للتفكير والتجريب.</p>";
applyPreferences();render();
