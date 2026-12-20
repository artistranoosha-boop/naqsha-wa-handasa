// «أبحر بمثلثك»: الربط بمسار استكشاف المثلث، الحكم بالمحدِّد، التقاط خط الصارية، منع انطباق الرؤوس، الحفظ المعزول، الصور والتسجيلات.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/sail-triangle.js','utf8');
const html=fs.readFileSync(__dirname+'/activity.html','utf8');
assert(html.indexOf('sail-triangle.js')>html.indexOf('triangle-lesson.js'),'simulation must load after triangle-lesson.js to take over its route');
assert(html.includes('sail-triangle.css'));
assert(fs.readFileSync(__dirname+'/triangle-lesson.js','utf8').includes('triExplore'),'previous activity stays on disk');
const saved=[];
const state={labs:{other:{keep:1}},quizzes:{3:{answers:[1]}},completed:[0,1],assessment:{x:1},drafts:{triangleV1:{version:1,explore:{mode:0,edges:[],sets:[false,false],set:0,selected:[]},explain:{k:1}}}};
const ctx={window:{},location:{hash:''},document:{body:{dataset:{companion:'boy'},getAttribute(){},classList:{contains:()=>false}},addEventListener(){}},addEventListener(){},MutationObserver:function(){this.observe=()=>{}},
 HTMLMediaElement:function(){},genericLesson:(i,s)=>'old'+i+s,applyPreferences(){},content:{querySelector:()=>null},preferences:{sound:true},madarState:state,saveMadar:()=>saved.push(1),matchMedia:()=>({matches:false}),Math,Number,String,Array,Object,JSON,Set,Map,WeakMap};
ctx.HTMLMediaElement.prototype={play(){}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const S=ctx.window.SailTriangle;
assert(vm.runInContext("genericLesson(3,'explore')",ctx).includes('class="sl'),'explore stage of the triangle lesson is the simulation');
for(const [i,s] of [[3,'explain'],[3,'warmup'],[2,'explore'],[4,'explore'],[3,'application']])assert.equal(vm.runInContext("genericLesson("+i+",'"+s+"')",ctx),'old'+i+s,'other stages untouched');

// Geometry: the two fixed vertices are on the mast; the determinant decides.
const {A,B,REST,BOUNDS,GAP,SNAP}=S;
assert.equal(A.x,B.x,'A and B on the mast');
assert.equal(S.det(A,B,REST),0,'the rope starts tied to the mast: collinear');
assert(!S.isTriangle(REST));
for(const p of [{x:A.x+SNAP-1,y:300},{x:A.x-SNAP+1,y:450},{x:A.x+3,y:220},{x:A.x,y:900},{x:A.x+1,y:0}]){const q=S.normalize(p);assert.equal(S.det(A,B,q),0,'snapped onto the mast line '+JSON.stringify(p));assert(!S.isTriangle(q))}
for(const p of [{x:520,y:430},{x:1000,y:250},{x:440,y:150},{x:1120,y:600},{x:A.x+SNAP+2,y:380}]){const q=S.normalize(p);assert(S.isTriangle(q),'triangle '+JSON.stringify(p));assert(S.area(q)>0)}
// Never coincides with a fixed vertex, and stays inside the sail area.
for(let x=BOUNDS.x0-40;x<=BOUNDS.x1+40;x+=7)for(let y=BOUNDS.y0-40;y<=BOUNDS.y1+40;y+=7){const q=S.normalize({x,y});
 assert(q.x>=BOUNDS.x0&&q.x<=BOUNDS.x1&&q.y>=BOUNDS.y0&&q.y<=BOUNDS.y1,'inside bounds');
 for(const V of [A,B])assert(Math.hypot(q.x-V.x,q.y-V.y)>=GAP-0.2,'away from a fixed vertex at '+x+','+y);
 if(q.x!==A.x)assert(Math.abs(q.x-A.x)>=SNAP-0.2,'no near-line triangle that looks flat');}
// Live sides: three positive lengths that satisfy the triangle inequality only when det ≠ 0.
const L=S.sides({x:520,y:430});assert.equal(L.length,3);assert(L.every(v=>v>0)&&L[0]<L[1]+L[2]);
const Lf=S.sides({x:A.x,y:300});assert(Math.abs(Lf[0]-(Lf[1]+Lf[2]))<1e-9||Math.abs(Lf[1]-(Lf[0]+Lf[2]))<1e-9||Math.abs(Lf[2]-(Lf[0]+Lf[1]))<1e-9,'collinear: one side equals the sum of the other two');
// A different triangle: far enough, or on the other side of the mast.
const first={x:520,y:430};
assert(!S.different({x:540,y:450},first));assert(S.different({x:520,y:560},first));assert(S.different({x:900,y:430},first));assert(!S.different({x:900,y:430},null));

// Saving: only madarState.labs['sail-triangle'] changes, plus the explore flag the old activity used.
const snapshot=()=>{const c=JSON.parse(JSON.stringify(state));delete c.labs['sail-triangle'];delete c.drafts.triangleV1.explore;return JSON.stringify(c)};
const before=snapshot();
state.labs['sail-triangle']={seenTriangle:true,first:{x:'x'},seenDifferent:true,seenLine:true,concluded:true,done:true,plays:'3'};
let s=S.saved();assert.deepEqual([s.seenTriangle,s.seenDifferent,s.concluded,s.done],[false,false,false,false],'nothing counts without a real first triangle');
state.labs['sail-triangle']={seenTriangle:true,first:{x:520,y:430},seenDifferent:true,seenLine:false,concluded:true,done:true,plays:'3'};
s=S.saved();assert.deepEqual([s.concluded,s.done,s.plays],[false,false,3],'the rule is not concluded before the line was seen');
s.seenLine=true;s.concluded=true;s.done=true;S.store(s);assert.equal(saved.length,1);
assert.equal(snapshot(),before,'no assessment, quiz, other lab or other lesson draft is touched');
assert.deepEqual(Object.keys(state.labs['sail-triangle']).sort(),['concluded','done','first','last','plays','seenDifferent','seenLine','seenTriangle']);
assert.deepEqual(state.drafts.triangleV1.explore.sets,[true,true],'explore stage counted as done like the previous activity');
assert.equal(state.labs.other.keep,1);

// Images, cast and recordings.
const exists=p=>assert(fs.existsSync(__dirname+'/'+p),'missing '+p);
for(const f of ['harbor','boat'])exists('assets/game/sail/'+f+'.webp');
for(const g of ['boy','girl'])for(const k of ['point-body','point-head','point-arm','trophy'])exists('assets/game/shams-error/'+g+'-'+k+'.webp');
exists('assets/heritage/shams-wings.webp');exists('assets/palestine-completion.svg');
const core=fs.readFileSync(__dirname+'/core-audio.js','utf8'),files=new Set(JSON.parse('['+core.match(/const FILES=new Set\(\[([^\]]*)\]\)/)[1].replace(/'/g,'"')+']'));
const manifest=JSON.parse(fs.readFileSync(__dirname+'/sail-triangle-recordings.json','utf8'));
for(const [id,c] of Object.entries(manifest.clips)){assert(files.has(id),id+' registered in core-audio');exists(c.file)}
let count=0;
for(const [k,v] of Object.entries(S.texts)){
 if(v.who==='comp'){for(const g of ['boy','girl'])assert(files.has('l04-sail-'+k+'-'+g),k+' '+g);assert(core.includes("'l04-sail-"+k+"':['l04-sail-"+k+"-boy','l04-sail-"+k+"-girl']"),'companion pair '+k);count+=2;continue}
 if(typeof v.t==='string'){assert(files.has('l04-sail-'+k),'clip '+k);count++;continue}
 for(const g of ['m','f'])assert(files.has('l04-sail-'+k+'-'+g),'clip '+k+'-'+g);count+=2}
assert.equal(Object.keys(manifest.clips).length,count,'one recording per line and form');
assert(!/[0-9]/.test(JSON.stringify(S.texts)),'no Latin digits in the dialogue');
console.log('PASS sail triangle: route override, determinant and mast snap, no coinciding vertices, different triangles, isolated saving, assets and '+count+' recordings.');
