// «اكتشف خطأ شمس»: الربط بالمسار، صحة الزوايا المرسومة، وجود الصور، النصوص والتسجيلات المعلّقة.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/shams-error.js','utf8');
const html=fs.readFileSync(__dirname+'/activity.html','utf8');
assert(html.indexOf('shams-error.js')>html.indexOf('angle-lab.js'),'game must load after angle-lab.js to take over its route');
assert(html.includes('shams-error.css'));
const ctx={window:{},location:{hash:''},document:{body:{dataset:{companion:'girl'},getAttribute(){},classList:{contains:()=>false}}},MutationObserver:function(){this.observe=()=>{}},
 genericLesson:(i,s)=>'old'+i+s,syncAngleExperiment(){},applyPreferences(){},content:{querySelector:()=>null},preferences:{sound:true},matchMedia:()=>({matches:false}),Math,Number,String,Array,Object,JSON};
vm.createContext(ctx);vm.runInContext(src,ctx);
const {rounds,texts,startDir}=ctx.window.ShamsError;
assert.equal(vm.runInContext("genericLesson(1,'experiment')",ctx).includes('class="sse"'),true,'experiment stage of lesson 2 is the game');
assert.equal(vm.runInContext("genericLesson(1,'application')",ctx),'old1application','other stages untouched');
assert.equal(vm.runInContext("genericLesson(2,'experiment')",ctx),'old2experiment','other lessons untouched');
const open=an=>{const d=p=>Math.atan2(an.v[1]-p[1],p[0]-an.v[0])*180/Math.PI;let x=Math.abs(d(an.a)-d(an.b));return x>180?360-x:x};
const kind=x=>x<85?'acute':x>95?'obtuse':'right';
assert.equal(rounds.length,5);
assert.equal(kind(open(rounds[0].angles[0])),'right');assert(Math.abs(open(rounds[0].angles[0])-90)<1,'window corner is exact');
assert.equal(kind(open(rounds[1].angles[0])),'acute');
assert.equal(kind(open(rounds[2].angles[0])),'obtuse');
const [a4,b4]=rounds[3].angles,[a5,b5]=rounds[4].angles,len=an=>Math.hypot(an.a[0]-an.v[0],an.a[1]-an.v[1]);
assert(Math.abs(open(a4)-45)<.01&&Math.abs(open(b4)-125)<.01&&len(a4)>len(b4)*2,'round 4: long acute (أ) vs short obtuse (ب)');
assert(Math.abs(open(a5)-open(b5))<.01&&kind(open(a5))==='acute'&&len(a5)>=len(b5)*2,'round 5: same opening, sides twice as long');
assert.deepEqual(rounds.map(r=>r.shams),[true,false,true,false,false],'Shams is right in rounds 1 and 3 only');
for(const r of rounds)for(const an of r.angles){const s=startDir(an),o=open(an);
 // The notebook corner placed on the start side covers the opening counterclockwise: the other side is inside, on or outside it.
 const other=[an.a,an.b].map(p=>Math.atan2(an.v[1]-p[1],p[0]-an.v[0])*180/Math.PI).map(d=>((d-s)%360+360)%360).find(d=>d>.01);
 assert(Math.abs(other-o)<.01,'alignment side');
 for(const p of [an.v,an.a,an.b])assert(p[0]>=553&&p[0]<=1220&&p[1]>=96&&p[1]<=626,'angle inside the item area');}
for(const r of rounds)if(r.options)assert(r.answer>=0&&r.answer<r.options.length);
const all=JSON.stringify(Object.values(texts).map(v=>v.t))+JSON.stringify(rounds.map(r=>r.options||[]));
assert(!/[0-9٠-٩]|°|درجة/.test(all),'no degree numbers in the game texts');
for(const f of ['house','window','embroidery','scissors','boy-point-body','boy-point-arm','boy-point-head','girl-point-body','girl-point-arm','girl-point-head','boy-trophy','girl-trophy'])assert(fs.existsSync(__dirname+'/assets/game/shams-error/'+f+'.webp'),'missing '+f);
for(const m of src.matchAll(/(?:IMG\+'|href="|src="|url\()((?:assets\/)?[\w\/.-]+\.(?:webp|svg|png))/g)){const p=m[1].startsWith('assets/')?m[1]:'assets/game/shams-error/'+m[1];assert(fs.existsSync(__dirname+'/'+p),'missing image '+p)}
assert(fs.readFileSync(__dirname+'/shams-error.css','utf8').includes('assets/heritage/shams-wings.webp'));
const manifest=JSON.parse(fs.readFileSync(__dirname+'/shams-error-audio.json','utf8'));
const ids=new Set(manifest.clips.map(c=>c.id));
for(const [k,v] of Object.entries(texts)){if(typeof v.t==='string')assert(ids.has('l02-shams-'+k),k);else{assert(ids.has('l02-shams-'+k+'-m')&&ids.has('l02-shams-'+k+'-f'),k)}}
assert(manifest.clips.every(c=>c.available===false),'no recordings yet');
assert(!/recordAssessment|madarState\.completed|quizzes/.test(src),'the game never touches completion or assessment records');
console.log('PASS shams error game: lesson-2 experiment route only, exact right/acute/obtuse angles, round 4/5 side-length contrast, corner alignment covers each opening, no degree numbers, all images present, '+ids.size+' pending dialogue clips, no completion or assessment writes.');
