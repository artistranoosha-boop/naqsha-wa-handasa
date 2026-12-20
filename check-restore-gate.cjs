// «رمّم بوابة التراث»: الربط بالمسار، صحة القطع رياضيًا، الحكم على كل خيار، الحفظ المعزول، الصور والتسجيلات.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/restore-gate.js','utf8');
const html=fs.readFileSync(__dirname+'/activity.html','utf8');
assert(html.indexOf('restore-gate.js')>html.indexOf('natural-application.js'),'game must load after natural-application.js to take over its route');
assert(html.includes('restore-gate.css'));
assert(fs.existsSync(__dirname+'/natural-application.js'),'previous activity stays on disk');
const saved=[];
const state={labs:{other:{keep:1}},quizzes:{4:{answers:[1]}},completed:[0,1],assessment:{x:1},drafts:{heritageApplicationV1:{current:2}}};
const ctx={window:{},location:{hash:''},document:{body:{dataset:{companion:'girl'},getAttribute(){},classList:{contains:()=>false}},addEventListener(){}},addEventListener(){},MutationObserver:function(){this.observe=()=>{}},
 genericLesson:(i,s)=>'old'+i+s,applyPreferences(){},content:{querySelector:()=>null},preferences:{sound:true},madarState:state,saveMadar:()=>saved.push(1),matchMedia:()=>({matches:false}),Math,Number,String,Array,Object,JSON,Set,WeakMap};
vm.createContext(ctx);vm.runInContext(src,ctx);
const RG=ctx.window.RestoreGate;
assert(vm.runInContext("genericLesson(4,'application')",ctx).includes('class="rg"'),'application stage of lesson 5 is the game');
for(const [i,s] of [[4,'experiment'],[3,'application'],[1,'experiment'],[4,'summary']])assert.equal(vm.runInContext("genericLesson("+i+",'"+s+"')",ctx),'old'+i+s,'other stages untouched');

// Every option is judged correctly, and every wrong option has its own explanation.
assert.equal(RG.tasks.length,4);
assert.deepEqual(RG.tasks.map(t=>t.id),['window','tile','triangle','corner']);
const clips=new Set();
for(let t=0;t<4;t++){const T=RG.tasks[t];assert.equal(T.options.length,3);assert(T.options.includes(T.answer));
 for(const o of T.options){const r=RG.judge(t,o);assert.equal(r.ok,o===T.answer,T.id+' '+o);assert(RG.texts[r.clip],'text for '+r.clip);clips.add(r.clip)}
 assert.equal(RG.judge(t,RG.tasks[(t+1)%4].answer),null,'pieces of another task are not accepted');}
assert.equal(clips.size,12,'four praises and eight distinct explanations');

// Mathematical accuracy of the pieces (box coordinates exported by tools/build_restore_gate_pieces.py).
const near=(a,b,e)=>Math.abs(a-b)<=e,all=(xs,f)=>xs.every(f);
const M=id=>RG.measure(id),eq=L=>Math.max(...L)/Math.min(...L)<1.02,right=A=>all(A,a=>near(a,90,.6));
let m=M('win-rect');assert(m.sides===4&&right(m.angles)&&Math.max(...m.lengths)/Math.min(...m.lengths)>1.5,'window: rectangle, long and narrow');
m=M('win-square');assert(m.sides===4&&right(m.angles)&&eq(m.lengths),'window distractor: square');
m=M('win-tri');assert(m.sides===3,'window distractor: triangle');
m=M('tile-square');assert(m.sides===4&&right(m.angles)&&eq(m.lengths),'tile: square');
m=M('tile-rect');assert(m.sides===4&&right(m.angles)&&!eq(m.lengths),'tile distractor: right angles, unequal sides');
m=M('tile-rhombus');assert(m.sides===4&&eq(m.lengths)&&all(m.angles,a=>Math.abs(a-90)>20),'tile distractor: equal sides, angles not right');
m=M('tri-good');assert(m.sides===3,'tatreez: triangle');
m=M('tri-square');assert(m.sides===4,'tatreez distractor: four vertices');
m=M('tri-trap');assert(m.sides===4&&!eq(m.lengths),'tatreez distractor: four sides');
assert(near(M('corner-90').angles[0],90,.6),'corner: right angle');
assert(M('corner-45').angles[0]<80,'corner distractor: acute');
assert(M('corner-130').angles[0]>100,'corner distractor: obtuse');
// The slots in the gate have the same properties as the right pieces, and the placed images fill them.
const sub=(a,b)=>[b[0]-a[0],b[1]-a[1]],ang=(v,a,b)=>{const p=sub(v,a),q=sub(v,b);return Math.acos((p[0]*q[0]+p[1]*q[1])/Math.hypot(...p)/Math.hypot(...q))*180/Math.PI};
const [W,Ti,Tr,C]=RG.tasks;
assert(W.slot.every((v,i,P)=>near(ang(v,P[(i+3)%4],P[(i+1)%4]),90,.01))&&W.placed[3]/W.placed[2]>1.5,'window slot is a tall rectangle');
assert(Ti.slot.every((v,i,P)=>near(ang(v,P[(i+3)%4],P[(i+1)%4]),90,.01)),'tile slot has right angles');
assert.equal(Tr.slot.length,3,'tatreez slot is a triangle');
assert(near(ang(...C.corner),90,.01),'corner slot is a right angle');
for(const T of RG.tasks){const xs=T.slot.map(p=>p[0]),ys=T.slot.map(p=>p[1]);assert.deepEqual(T.placed.map(Math.round),[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)].map(Math.round),T.id+' placed image covers its slot')}

// Saving: only madarState.labs['restore-gate'] changes, values are clamped, a star never exceeds one per task.
const before=JSON.stringify({...state,labs:{other:state.labs.other}});
state.labs['restore-gate']={step:9,stars:[5,1,'x',0,1],attempts:[-3,2],opened:true,plays:'2'};
let s=RG.saved();
assert.deepEqual([s.step,[...s.stars],[...s.attempts],s.opened,s.plays],[4,[1,1,1,0],[0,2,0,0],true,2]);
state.labs['restore-gate']={step:2,opened:true};assert.equal(RG.saved().opened,false,'the gate opens only after four pieces');
s.stars[0]=1;RG.store(s);assert.equal(saved.length,1);
const after=JSON.parse(JSON.stringify(state));delete after.labs['restore-gate'];assert.equal(JSON.stringify(after),before,'no assessment, quiz or other lab data is touched');
assert.deepEqual(Object.keys(state.labs['restore-gate']).sort(),['attempts','done','opened','plays','stars','step']);

// Images and recordings.
const exists=p=>assert(fs.existsSync(__dirname+'/'+p),'missing '+p);
exists('assets/game/restore-gate/gate-background.webp');
for(const T of RG.tasks){exists('assets/game/restore-gate/placed-'+T.id+'.webp');for(const o of T.options)exists('assets/game/restore-gate/'+o+'.webp')}
for(const g of ['boy','girl'])for(const k of ['point-body','point-head','point-arm','trophy'])exists('assets/game/shams-error/'+g+'-'+k+'.webp');
exists('assets/heritage/shams-wings.webp');exists('assets/palestine-completion.svg');
const core=fs.readFileSync(__dirname+'/core-audio.js','utf8'),files=new Set(JSON.parse('['+core.match(/const FILES=new Set\(\[([^\]]*)\]\)/)[1].replace(/'/g,'"')+']'));
const manifest=JSON.parse(fs.readFileSync(__dirname+'/restore-gate-recordings.json','utf8'));
assert.equal(Object.keys(manifest.clips).length,24);
for(const [id,c] of Object.entries(manifest.clips)){assert(files.has(id),id+' registered in core-audio');exists(c.file)}
const keys=Object.keys(RG.texts);
for(const k of keys){
 if(k==='start'||k==='end-comp'){for(const g of ['boy','girl'])assert(files.has('l05-gate-'+k+'-'+g),k+' '+g);assert(core.includes("'l05-gate-"+k+"':['l05-gate-"+k+"-boy','l05-gate-"+k+"-girl']"),'companion pair '+k);continue}
 if(k==='end'){assert(files.has('l05-gate-end-m')&&files.has('l05-gate-end-f'));continue}
 assert(files.has(RG.clipOf(k)),'clip for '+k);}
// Displayed texts use Arabic-Indic digits only.
assert(!/[0-9]/.test(JSON.stringify(RG.texts)),'no Latin digits in the dialogue');
console.log('PASS restore gate: route override, 12 options judged with distinct explanations, piece and slot geometry, isolated saving, assets and 24 recordings.');
