// مغامرة المحطة الخامسة (الدفعة الأولى: الخريطة وطريق البلدة القديمة):
// التحميل عند الطلب، والتحقق الهندسي، والتحقق من البيانات المحفوظة، وعزل التنسيق، وعدم المساس بالمحطات الأخرى.
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const activity=read('activity.html'),game=read('station5-adventure.js'),route=read('station5-adventure-route.js'),css=read('station5-adventure.css'),shell=read('scroll-shell.js');
// تُحمَّل المغامرة عند فتح مسارها فقط، وهي المحطة الخامسة كلها: لا أقسام أخرى ولا اختبار في عرضها.
assert(/station5-adventure-route\.js\?v=\d+/.test(activity),'route hook is loaded');
assert(!/station5-adventure\.(js|css)/.test(activity.replace(/station5-adventure-route\.js/g,'')),'game files load on demand only');
assert(route.includes("'#adventure/4'"));
assert(shell.includes("return li===4?['#adventure/4']:"),'station 5 is the adventure alone');
assert(!/li===4\?\[[^\]]*#test/.test(shell),'station 5 shows no test');
assert(read('station-hero.js').includes('hero.hidden=i===4'),'station 5 opens on the adventure entry');
// لا روابط خارجية، والصور موجودة.
assert(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(game+route+css),'no external URLs');
for(const m of game.matchAll(/assets\/[\w\/-]+\.webp/g))assert(fs.existsSync(__dirname+'/'+m[0]),m[0]);
// التنسيق معزول تحت .s5-adventure.
// Animation names are prefixed s5- too.
for(const k of css.matchAll(/@keyframes\s+([\w-]+)/g))assert(k[1].startsWith('s5-'),'keyframes: '+k[1]);
for(const rule of css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/@keyframes\s+[\w-]+\{(?:[^{}]*\{[^}]*\})*\s*\}/g,'').replace(/@media[^{]*\{/g,'').split('}')){const sel=rule.split('{')[0].trim();if(!sel)continue;for(const part of sel.split(','))assert(/\.s5-adventure\b/.test(part),'scoped: '+part)}
// تحميل الملف في صندوق معزول.
let saved=null;const box={madarState:{completed:[],quizzes:{},drafts:{},labs:{}},preferences:{sound:true,reading:'self'},store:{set(){return true}},saveMadar(){saved=JSON.parse(JSON.stringify(box.madarState))}};box.window=box;
vm.createContext(box);vm.runInContext(game,box);
const g=box.S5Geometry,S=box.S5Store;
// ١) القطعة: طرفان مختلفان، وأي اتجاه مقبول.
assert.equal(g.checkSegment({from:'A',to:'B'}),'done');assert.equal(g.checkSegment({from:'B',to:'A'}),'done');
assert.equal(g.checkSegment({from:'A',to:'A'}),'same');assert.equal(g.checkSegment({from:'A',to:null,end:{x:500,y:440}}),'short');assert.equal(g.checkSegment(null),'empty');
// ٢) الشعاع: يبدأ من أ الثابتة ويمرّ بالفانوس ويمتدّ بعده؛ الاتجاه المعاكس لا يُقبل.
const {A,L,r}=g.G.s2,toL=Math.atan2(L.y-A.y,L.x-A.x);
assert.equal(g.checkRay(toL),'done');assert.equal(g.checkRay(toL+Math.PI),'back','pointing away from the lantern');
assert.equal(g.checkRay(toL+0.3),'miss');
const end=g.exit(A,{x:Math.cos(toL),y:Math.sin(toL)},g.G.s2.w,g.G.s2.h);assert(Math.hypot(end.x-A.x,end.y-A.y)>Math.hypot(L.x-A.x,L.y-A.y)+r,'the ray continues beyond the lantern');
// ٣) المستقيم: يصل حافتي المشهد من الجهتين، فـأ و ب نقطتان داخله لا طرفان.
const {near,far}=g.lineEnds(),A3=g.G.s3.A,B3=g.G.s3.B,full=Math.hypot(near.x-A3.x,near.y-A3.y);
const onEdge=p=>Math.min(p.x-18,982-p.x,p.y-18,542-p.y)<1e-6;assert(onEdge(near)&&onEdge(far),'both ends on the scene edge');
const cross=(far.x-near.x)*(A3.y-near.y)-(far.y-near.y)*(A3.x-near.x),cross2=(far.x-near.x)*(B3.y-near.y)-(far.y-near.y)*(B3.x-near.x);assert(Math.abs(cross)<1e-6&&Math.abs(cross2)<1e-6,'A and B on the line');
const along=p=>((p.x-near.x)*(far.x-near.x)+(p.y-near.y)*(far.y-near.y))/((far.x-near.x)**2+(far.y-near.y)**2);assert(along(A3)>0.05&&along(A3)<0.95&&along(B3)>0.05&&along(B3)<0.95,'A and B inside, not endpoints');
assert.equal(g.checkLine(full),'done');assert.equal(g.checkLine(full/2),'short');assert.equal(g.checkLine(0),'empty');
for(const d of [20,45,75,10,85])assert(g.checkAcute(d),'acute '+d);for(const d of [90,120,160,0,180])assert(!g.checkAcute(d),'not acute '+d);assert.equal(g.angleBetween({x:1,y:0},{x:0,y:-1}),90);
// الحفظ: مخطط مُتحقَّق منه، ولا قطعة دون إكمال المراحل الثلاث، ولا تكرار.
assert.equal(S.KEY,'stationFiveAdventureV1');
const ok=S.read(undefined);assert(!ok.bad&&ok.state.pieces.length===0);
for(const bad of [null,'x',{version:2},{version:1,places:{oldTown:{stages:'x'}}},{version:1,places:{oldTown:{stages:[{},{},{}]}}}])assert(S.read(bad).bad,'rejects '+JSON.stringify(bad));
const stage=(done,draft=null)=>({done,attempts:1,hint:false,draft});
const forged=S.read({version:1,places:{oldTown:{current:1,stages:[stage(true),stage(false),stage(false)]}},pieces:['oldTown','oldTown']});
assert(!forged.bad&&forged.state.pieces.length===0&&!forged.state.places.oldTown.complete,'no piece without three solved stages');
const real=S.read({version:1,places:{oldTown:{current:2,stages:[stage(true,{from:'B',to:'A',end:null}),stage(true,{angle:toL}),stage(true,{ext:300})]}},pieces:['oldTown','oldTown']});
const wb=S.read({version:1,places:{oldTown:{current:0,stages:[stage(true),stage(true),stage(true)]},windows:{current:0,stages:[{done:true,attempts:1,hint:false,hints:0,draft:{deg:0}},{done:true},{done:true}]}},pieces:['windows']});assert(!wb.bad&&wb.state.places.oldTown.complete&&wb.state.places.windows.stages[0].draft===null&&!wb.state.places.windows.complete&&!wb.state.pieces.includes('windows'),'a broken windows draft is dropped alone; no windows piece without its tasks');
assert.deepEqual([...real.state.pieces],['oldTown'],'a piece is kept once');
assert(S.read({version:1,places:{oldTown:{current:0,stages:[stage(false,{from:'Z',to:null,end:null}),stage(false),stage(false)]}},pieces:[]}).bad,'rejects a bad draft');
// لا تمسّ المغامرة النجوم ولا الإتقان ولا علامة إكمال المحطات.
assert(!/quizzes|\.completed\b|recordAssessment|madarState\.completed/.test(game),'adventure does not touch stars, mastery or station marks');
assert(game.includes('madarState.labs[KEY]'));
// النصوص الظاهرة بأرقام عربية فقط، ولكل مفتاح صوت نصّ.
const X=box.S5Texts,visible=[...Object.values(X.T),...X.STAGES.flatMap(x=>[x.tab,x.title]),...[...X.PLACES,X.GATE].flatMap(x=>[x.name,x.concept,x.effect])];
for(const t of visible)assert(!/[0-9]/.test(t),'Arabic numerals only: '+t);
for(const k of Object.keys(box.S5Audio))assert(typeof X.T[k]==='string'&&X.T[k].length>0,'text for audio key '+k);
// مفاتيح الصوت موثقة في قائمة التسجيلات الناقصة.
const doc=read('STATION-5-ADVENTURE.md');for(const v of Object.values(box.S5Audio))assert(doc.includes(v),'listed recording '+v);
console.log('PASS: station 5 adventure loads on demand, isolated styles, geometric checks for segment/ray/line, validated save area, no change to other stations, recordings listed.');
