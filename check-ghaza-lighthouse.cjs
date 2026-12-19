// منارة ميناء غزة: المسار، والتحميل عند الطلب، والدقة الهندسية، ونصوص الصوتيات، وعزل التنسيق.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const activity=read('activity.html'),game=read('ghaza-lighthouse.js'),route=read('ghaza-lighthouse-route.js'),css=read('ghaza-lighthouse.css');
// تُحمَّل اللعبة عند فتح مسارها فقط.
assert(/ghaza-lighthouse-route\.js\?v=\d+/.test(activity),'route hook is loaded with the activity');
assert(!/ghaza-lighthouse\.js|ghaza-lighthouse\.css/.test(activity.replace(/ghaza-lighthouse-route\.js/g,'')),'game files are not loaded with every activity');
assert(route.includes("'#lighthouse/0'")&&route.includes('ghaza-lighthouse.js')&&route.includes('ghaza-lighthouse.css'));
// لا مكتبات أو صور خارجية، والصور موجودة.
assert(!/https?:\/\//.test(game+route+css),'no external URLs');
for(const f of ['assets/game/ghaza-port.webp','assets/game/ghaza-lighthouse.webp','assets/game/ghaza-boat.webp','assets/heritage/help-trophy-front-v2.webp'])assert(fs.existsSync(__dirname+'/'+f),f);
// التنسيق معزول تحت .gl-game أو .gl-end.
for(const rule of css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/@media[^{]*\{/g,'').split('}')){const sel=rule.split('{')[0].trim();if(!sel)continue;for(const part of sel.split(','))assert(/\.gl-(game|end)\b/.test(part),'scoped selector: '+part)}
// الهندسة: النقاط على استقامة واحدة، والجولات بالأسماء الصحيحة.
const box={window:{},document:{},madarState:{labs:{}},fetch:()=>Promise.reject(),console};box.window=box;vm.createContext(box);vm.runInContext(game,box);
const geo=box.GhazaLighthouseGeometry;
for(const [w,h] of [[320,240],[390,292],[800,450],[1366,768]]){
 const g2=geo(2,w,h),o=g2.origin,[b,c]=g2.targets;const cross=(b.x-o.x)*(c.y-o.y)-(b.y-o.y)*(c.x-o.x);
 assert(Math.abs(cross)<1e-6,'ب و ج على شعاع واحد من أ عند '+w+'×'+h);
 assert(Math.hypot(b.x-o.x,b.y-o.y)<Math.hypot(c.x-o.x,c.y-o.y),'ب بين أ و ج');
 assert.deepEqual(g2.targets.map(t=>t.label),['ب','ج']);
 const g1=geo(1,w,h);assert.equal(g1.lighthouses[0].label,'أ');assert.equal(g1.targets[0].label,'ب');
 const g3=geo(3,w,h);assert.equal(g3.lighthouses.length,2);assert.equal(g3.lighthouses[0].o.y,g3.lighthouses[1].o.y,'منارتا الجولة ٣ على ارتفاع واحد');
}
// إجابات الجولات في الكود.
assert(game.includes("name==='أ ب'")&&game.includes("name==='أ ج'")&&game.includes("glChoice==='two'"),'round answers');
// النصوص المسجّلة لاحقًا مطابقة لنصوص اللعبة، ولا تسجيل متاح الآن.
const audio=JSON.parse(read('ghaza-lighthouse-audio.json')),T=box.GhazaLighthouse.texts;
assert.deepEqual(Object.keys(audio.clips).sort(),Object.keys(T).sort());
for(const [k,c] of Object.entries(audio.clips)){assert.equal(c.text,T[k],'audio text '+k);assert.equal(c.available,false);assert(/^assets\/audio\/l01-lighthouse-[\w-]+\.mp3$/.test(c.file))}
// لا أرقام لاتينية في النصوص الظاهرة.
for(const t of Object.values(T))assert(!/[0-9]/.test(t),'Arabic numerals only: '+t);
// لا تغيير على النجوم أو الإتقان: اللعبة تكتب في labs فقط.
assert(!/quizzes|completed\s*=|recordAssessment/.test(game),'game does not touch stars or mastery');
assert(game.includes("madarState.labs[KEY]"));
console.log('PASS: lighthouse game loads on demand, isolated styles, collinear ray points, matching audio scripts, progress kept in labs only.');
