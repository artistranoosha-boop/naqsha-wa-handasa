const fs=require('fs'),vm=require('vm'),assert=require('assert'),os=require('os'),path=require('path');
const memory=new Map(),events={};
function node(id){
 return {id,dataset:{},style:{},attrs:{},innerHTML:'',textContent:'',isConnected:true,open:false,children:[],classList:{toggle(){},remove(){},add(){}},addEventListener(name,fn){this[name]=fn},removeAttribute(k){delete this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},querySelector(){return null},querySelectorAll(){return []},focus(){},replaceChildren(){this.children=[]},append(n){this.children.push(n)},showModal(){this.open=true},close(){this.open=false;this.closeEvent?.()},closest(){return null}};
}
const content=node('content'),audio=node('audio'),nodes=new Map([['#content',content],['#audio',audio]]);
for(const id of ['notice','preferences','feedback','feedback-title','feedback-text','feedback-face','feedback-actions','preferences-form','about-script','about-script-text','.skip'])nodes.set(id[0]==='.'?id:'#'+id,node(id));
const sandbox={Intl,Math,JSON,Number,String,Object,Array,Boolean,Set,Map,WeakMap,RegExp,Date,console,setTimeout:()=>0,clearTimeout(){},Audio:function(){},MutationObserver:function(){this.observe=()=>{};this.disconnect=()=>{}},window:{matchMedia:()=>({matches:false}),scrollTo(){},addEventListener(n,fn){events[n]=fn},speechSynthesis:{cancel(){},getVoices(){return []}}},document:{body:node('body'),activeElement:null,hidden:false,querySelector(s){return nodes.get(s)||null},querySelectorAll(){return []},addEventListener(n,fn){events['doc-'+n]=fn},createElement:()=>node('new')},location:{hash:'#home',replace(h){this.hash=h}},localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}};
sandbox.speechSynthesis=sandbox.window.speechSynthesis;
vm.createContext(sandbox);
for(const file of ['audio-assets.js','app.js','madar.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),sandbox,{filename:file});
assert(content.innerHTML.includes('ابدأ الاستكشاف'));
function run(code){return vm.runInContext(code,sandbox)}
assert.equal(run('Object.keys(worlds).length'),1);
assert(run('helpView()').includes('#world/geometry'));
assert(run('planetView()').includes('#entry/4'));
assert(run('lessonObjectives(worlds.geometry,0)').includes('أميّز'));
assert(run('edgesWarmup(worlds.geometry)').includes('trace-board'));
assert(run('edgesExplore(worlds.geometry)').includes('free-stroke'));
assert.equal(run('guideSteps.map(x=>x.state).join(",")'),'3,2,1,0');
assert.equal((run('shapeDiagram("line")').match(/<circle/g)||[]).length,0);
assert.equal((run('shapeDiagram("segment")').match(/<circle/g)||[]).length,2);
assert(run('namingView(0)').includes('data-name-point="د"'));
for(let i=1;i<5;i++)for(const stage of ['', 'warmup','explore','explain','experiment','application','summary']){
 assert(run('genericLesson('+i+','+JSON.stringify(stage)+')').includes('العودة')||run('genericLesson('+i+','+JSON.stringify(stage)+')').includes('رحلة'));
}
for(let i=0;i<5;i++){
 assert.equal(run('quizData('+i+').length'),4);
 for(let j=0;j<4;j++)assert(run('quizData('+i+')['+j+'].choices.some(c=>c[0]===quizData('+i+')['+j+'].answer)'));
 assert(run('testView('+i+')').includes('تحقّق'));
 assert(run('resultsView('+i+')').includes('نجمة')||run('resultsView('+i+')').includes('النجمة'));
}
assert.equal(run('starKind([{solved:true,attempts:1,supported:false}])'),'first');
assert.equal(run('starKind([{solved:true,attempts:2,supported:false}])'),'retry');
assert.equal(run('starKind([{solved:true,attempts:3,supported:false}])'),'support');
assert.equal(run('starKind([])'),'pending');
run('recordAssessment("draw","ray","رسم",true,"أ","صحيح");recordAssessment("draw","ray","رسم",false,"ب","حاول")');
assert.equal(run('assessmentLog["draw:ray"].attempts'),2);
assert(run('assessmentLog["draw:ray"].solved'));
assert(run('validDrawing([50,50],[250,50],[[50,50],[150,50]])'));
assert(!run('validDrawing([50,50],[55,51],[[50,50]])'));
const snapshots={home:run('home()'),planet:run('planetView()'),help:run('helpView()'),about:run('about()'),progress:run('achievementsView()')};
// Snapshot for manual inspection; kept outside the published site.
const checkOutput=path.join(os.tmpdir(),'naqsha-checks');fs.mkdirSync(checkOutput,{recursive:true});fs.writeFileSync(path.join(checkOutput,'template-check.json'),JSON.stringify(snapshots));
console.log('PASS: bootstrap, scope, navigation templates, five stations, objectives, tracing, exploration, hand states, geometry markers, naming, 20 questions, stars, local assessment data, drawing validation.');
// Exercise verification logic with actual handlers and isolated UI fixtures.
const captured=[];
sandbox.capture=(...args)=>captured.push(args);
run('showFeedback=function(...args){capture(...args)};mSpeak=function(){}');
let panel,selection;
content.querySelector=sel=>sel==='[data-test]'?panel:null;
for(let li=0;li<5;li++){
 run('madarState.quizzes['+li+']={current:0,answers:[]}');
 for(let qi=0;qi<4;qi++){
  panel={dataset:{test:String(li),question:String(qi)},querySelector(){return selection},querySelectorAll(){return []}};
  selection=null;run('handleTest("test-check",{})');
  assert.equal(run('madarState.quizzes['+li+'].answers['+qi+'].attempts'),0,'empty answer not counted');
  const correct=run('quizData('+li+')['+qi+'].answer');
  selection={dataset:{value:correct},textContent:run('quizData('+li+')['+qi+'].choices.find(c=>c[0]==='+JSON.stringify(correct)+')[1]')};
  run('handleTest("test-check",{})');
  assert(run('madarState.quizzes['+li+'].answers['+qi+'].solved'));
  assert.equal(run('madarState.quizzes['+li+'].answers['+qi+'].attempts'),1);
  run('handleTest("test-check",{})');
  assert.equal(run('madarState.quizzes['+li+'].answers['+qi+'].attempts'),1,'repeated check not counted twice');
 }
}
run('madarState.quizzes[1]={current:0,answers:[]}');
panel={dataset:{test:'1',question:'0'},querySelector(){return selection},querySelectorAll(){return []}};
selection={dataset:{value:'wrong'},textContent:'إجابة مختلفة'};
run('handleTest("test-check",{})');run('handleTest("test-check",{})');
assert(run('madarState.quizzes[1].answers[0].supported'));
const actions=captured.at(-1)[3];assert(actions.some(a=>a.label==='جرّب سؤالًا مشابهًا'));
run('madarState.quizzes[1].answers[0].phase="alternate"');
assert.notEqual(run('effectiveQuestion(1,0).prompt'),run('quizData(1)[0].prompt'));
run('madarState.labs.drawing=false;advanceTest(0,3)');
assert(run('madarState.completed.includes(0)'),'finished assessment completes station even before summary');
assert(!run('madarState.labs.drawing'),'station completion never invents drawing achievement');
run('madarState.labs.drawing=true;advanceTest(0,3);advanceTest(0,3)');
assert.equal(run('madarState.completed.filter(i=>i===0).length'),1);
console.log('PASS: 20 correct answers, incomplete input, duplicate checking, remediation question, completion gate, idempotent progress.');
run('speakFeedback=function(){}');
const appHandler=run('handleApplication');
function control(value){return {dataset:{value},attrs:{'aria-pressed':'false'},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}}}
for(let example=0;example<3;example++){
 const shapes=['ray','segment','line'].map(control),ends=['right','left','none'].map(control),fb={dataset:{},textContent:''},next={hidden:true},current={dataset:{},textContent:''};
 const fixture={dataset:{example:String(example)},querySelectorAll(q){return q.includes('apply-shape')?shapes:ends},querySelector(q){if(q==='.apply-feedback')return fb;if(q.includes('aria-current'))return current;return next}};
 const check={dataset:{action:'apply-check'},closest:()=>fixture};
 appHandler(check);assert(fb.textContent.includes('اختر'));
 shapes[example].setAttribute('aria-pressed','true');
 const required=example===0?['right']:example===1?['right','left']:['none'];
 for(const end of ends)end.setAttribute('aria-pressed',String(required.includes(end.dataset.value)));
 appHandler(check);assert.equal(fb.dataset.result,'success');
 for(const end of ends)end.setAttribute('aria-pressed',String(end.dataset.value==='left'));
 appHandler(check);assert.notEqual(fb.dataset.result,'success');
}
console.log('PASS: ray, segment and line application validation including incorrect endpoints.');
assert(run('edgesDrawing(worlds.geometry)').includes('data-action="drawing-check"'));
console.log('PASS: drawing practice exposes explicit verification before progress.');
nodes.set('#companion-choice',node('companion-choice'));
vm.runInContext(fs.readFileSync(__dirname+'/companion.js','utf8'),sandbox,{filename:'companion.js'});
assert(run('companionAssetPath("assets/madar-welcome.webp","girl")').endsWith('girl-home.webp'));
assert.equal(run('companionAssetPath("assets/lesson-ruler.webp","girl")'),'assets/lesson-ruler.webp');
assert.equal(run('companionAssetPath("assets/explorers.webp","boy")'),'assets/explorers.webp');
const fakeImage=node('picture');fakeImage.attrs.src='assets/madar-welcome.webp';fakeImage.alt='الطفل المستكشف';
Object.defineProperty(fakeImage,'src',{get(){return this.attrs.src},set(v){this.attrs.src=v}});
sandbox.document.querySelectorAll=s=>s==='img'?[fakeImage]:[];
run('preferences.companion="girl";syncCompanionAssets()');assert.equal(fakeImage.src,'assets/girl-home.webp');assert.equal(fakeImage.alt,'الطفلة المستكشفة');
run('preferences.companion="boy";syncCompanionAssets()');assert.equal(fakeImage.src,'assets/madar-welcome.webp');
run('selectCompanion("girl")');assert.equal(run('store.get("madar-preferences",{}).companion'),'girl');
assert(run('Object.keys(companionImageMap).includes("hands-sprite.webp")'));
console.log('PASS: first-entry companion picker, asset mappings, reversible live swapping, unchanged tools, persisted choice.');

run('madarState.completed=[];madarState.quizzes={0:{answers:[{solved:true},{solved:true},{solved:true}]}};saveMadar()');
assert.equal(run('madarState.completed.length'),0,'partial assessment cannot complete station');
run('madarState.quizzes[0].answers[3]={solved:true};saveMadar();saveMadar()');
assert.equal(run('madarState.completed.length'),1,'four solved answers complete one station exactly once');
assert(run('achievementsView()').includes('١'));
console.log('PASS: reactive completion source, partial attempt guard, migration and idempotent station counter.');
