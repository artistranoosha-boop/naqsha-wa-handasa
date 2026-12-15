// أمثلة من حياتنا في تجريب الدرس الأول: العلامات الهندسية منطبقة على الصور ومطابقة للمفهوم.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('ray-photo-examples.js','utf8'),css=fs.readFileSync('ray-photo-examples.css','utf8'),html=fs.readFileSync('activity.html','utf8');
assert(/<script defer src="ray-photo-examples\.js\?v=\d+"><\/script>/.test(html),'activity.html loads the module');
assert(!/https?:\/\//.test(src+css),'no external URLs');
assert(!/<audio|new Audio|speechSynthesis|استمع/.test(src),'no audio for now');
assert(!/quizzes|completed|recordAssessment/.test(src),'does not touch stars or mastery');
for(const rule of css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g,'').split('}')){const sel=rule.split('{')[0].replace(/@media[^{]*\{?/,'').trim();if(sel)assert(sel.split(',').every(s=>/\.rp-panel/.test(s)),'scoped CSS: '+sel)}
const box={render(){},content:null,location:{hash:''},document:{currentScript:null,body:{classList:{contains:()=>false}}},matchMedia:()=>({matches:false}),Intl};box.window=box;vm.createContext(box);vm.runInContext(src,box);
const R=box.RayPhotoExamples;assert.equal(R.examples.length,3);
assert.deepEqual(R.examples.map(e=>e.shape),['segment','ray','line']);
for(const e of R.examples){assert(fs.existsSync(e.src),e.src);for(const p of e.points)assert(p.x>0&&p.x<1448&&p.y>0&&p.y<1086,'point inside image')}
const [win,light,sea]=R.examples;
const count=(s,re)=>(s.match(re)||[]).length;
const seg=R.marks(win,2),ray=R.marks(light,2),line=R.marks(sea,2);
assert.equal(count(seg,/class="rp-dot rp-end"/g),2,'segment: two end points of the same color');assert(!/rp-head/.test(seg),'segment: no arrows');
assert.equal(count(ray,/rp-dot/g),1,'ray: one start point');assert(/rp-start/.test(ray),'ray: start point');assert.equal(count(ray,/class="rp-stroke rp-head"/g),1,'ray: one arrow');
assert.equal(count(line,/rp-dot/g),0,'line: no end points');assert.equal(count(line,/M[^L]*L[^L]*L/g)>=2,true,'line: two arrow heads');
assert.equal(R.marks(win,0),'','marks appear gradually');assert(/rp-dot/.test(R.marks(light,1))&&!/rp-stroke/.test(R.marks(light,1)),'ray start point appears before the ray');
// ray starts at the light source and stops before the image edge; line extends past both touch points without touching the edge.
const end=R.extend(light.points[0],light.points[1],150);assert(end.x<1448-140&&end.x>light.points[1].x,'ray stops in open sky');
const l1=R.extend(sea.points[1],sea.points[0],60),l2=R.extend(sea.points[0],sea.points[1],60);assert(l1.x<sea.points[0].x&&l2.x>sea.points[1].x&&l1.x>=50&&l2.x<=1398,'line spans the horizon');
// horizon in the photo runs from y≈517 (left) to y≈513 (right)
for(const p of sea.points)assert(Math.abs(p.y-(517-(p.x-100)*4/1250))<3,'line on the horizon');
assert(!/[0-9]/.test(R.note+R.examples.map(e=>[e.tab,e.alt,e.done,...e.steps].join(' ')).join(' ')),'Arabic numerals only in learner text');
assert(/الامتداد بلا نهاية فهو في الرسم الرياضي/.test(R.note),'model note');
console.log('PASS: real-life photos with independent SVG marks: segment on the window edge, ray from the lighthouse light, line on the horizon; gradual, scoped, no audio, progress only.');
