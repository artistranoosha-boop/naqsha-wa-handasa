// مفاتيح البلدة القديمة: التحميل مع شاشة التسمية، والقواعد الرياضية للتسمية، والتسجيلات، والصور، وعزل التنسيق.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const activity=read('activity.html'),game=read('old-city-keys.js'),css=read('old-city-keys.css'),madar=read('madar.js'),core=read('core-audio.js');
assert(/old-city-keys\.js\?v=\d+/.test(activity)&&/old-city-keys\.css\?v=\d+/.test(activity),'game is loaded with the activity page');
assert(activity.indexOf('old-city-keys.js')>activity.indexOf('madar.js'),'game loads after madar.js so it can wrap render');
// الشاشات السابقة باقية في madar.js دون حذف.
assert(madar.includes('function namingView(')&&madar.includes('function setupNaming('),'previous naming screens are kept');
// لا روابط خارجية، والصور موجودة.
assert(!/https?:\/\//.test(game+css),'no external URLs');
for(const f of ['alley','key','lock','slot','tile','jar','olive',...[1,2,3].flatMap(i=>['door-frame-'+i,'door-leaf-'+i,'door-inside-'+i])])assert(fs.existsSync(__dirname+'/assets/game/old-city-'+f+'.webp'),'image '+f);
for(const f of ['assets/boy-welcome-sm.webp','assets/girl-welcome-sm.webp','assets/heritage/shams-wings.webp','assets/rana-unified-v2-sm.webp','assets/heritage/help-trophy-front-v2.webp'])assert(fs.existsSync(__dirname+'/'+f),f);
for(const m of css.matchAll(/url\(([^)]+)\)/g))assert(fs.existsSync(__dirname+'/'+m[1]),'css image '+m[1]);
// التنسيق معزول تحت اللعبة.
for(const rule of css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/@(media|keyframes)[^{]*\{/g,'').split('}')){const sel=rule.split('{')[0].trim();if(!sel||/^(\d+%|from|to)/.test(sel))continue;for(const part of sel.split(','))assert(/\.ock-(game|end|flying-key)\b/.test(part),'scoped selector: '+part)}
// القواعد الرياضية: الشعاع يبدأ بنقطة بدايته؛ القطعة بطرفيها بأي ترتيب؛ المستقيم بأي نقطتين عليه.
const box={window:{},document:{},madarState:{labs:{}},preferences:{},console,render(){},setupNaming(){},applyPreferences(){},location:{hash:'#home'},content:{childElementCount:0}};box.window=box;vm.createContext(box);vm.runInContext(game,box);
const D=box.OldCityKeys.doors,pairs=l=>l.flatMap(a=>l.filter(b=>b!==a).map(b=>[a,b]));
assert.deepEqual(D.map(d=>d.shape),['ray','segment','line']);
const right=d=>pairs(d.tiles).filter(p=>d.correct(p)).map(p=>p.join(' ')).sort();
assert.deepEqual(right(D[0]),['أ ب'],'ray: only أ ب');
assert.deepEqual(right(D[1]),['أ ب','ب أ'],'segment: endpoints in either order');
assert.deepEqual(right(D[2]),['أ ب','أ ج','ب أ','ب ج','ج أ','ج ب'],'line: any two of its points, either order');
// الرسوم: نقطة البداية الخضراء للشعاع، والسهم في جهة واحدة؛ سهمان للمستقيم؛ لا أسهم للقطعة.
const fig=s=>box.OldCityKeys.figure(s,true);
assert((fig('ray').match(/ock-arrow/g)||[]).length===1&&/ock-start[^>]*><circle class="ock-halo" cx="40"/.test(fig('ray')),'ray: one arrow, green start at the far end from it');
assert((fig('line').match(/ock-arrow/g)||[]).length===2,'line: two arrows');
assert(!/ock-arrow/.test(fig('segment'))&&(fig('segment').match(/ock-end/g)||[]).length===2,'segment: two endpoints, no arrows');
// التسجيلات: كل مقطع مسجّل موجود؛ ولا ينتظر تسجيلًا جديدًا إلا نصّا المهمة الأولى والإنجاز.
const files=new Set([...core.matchAll(/'([\w-]+)'/g)].map(m=>m[1]).filter(k=>fs.existsSync(__dirname+'/assets/audio/'+k+'.mp3')));
const clips=new Set();for(const d of D){[d.task,d.hint,d.wrong].forEach(m=>clips.add(m.clip));for(const p of pairs(d.tiles))if(d.correct(p))clips.add(d.ok(p).clip)}
const pending=[...clips].filter(c=>!files.has(c)).sort();
assert.deepEqual(pending,[],'every message has a recording: '+pending);
assert(files.has(box.OldCityKeys.end.clip),'end message is recorded');
// أصوات الأزرار مولّدة في المتصفح وتتبع إعداد الصوت، ولا تتكرر مع نقرة الموقع العامة.
assert(/if\(!notes\|\|!soundOn\(\)\)return/.test(game)&&game.includes('const soundOn=()=>Boolean(preferences.sound)')&&game.includes('data-core-managed="1"')&&game.includes('say(msg.clip,true)')&&(game.match(/data-own-sound/g)||[]).length===2&&read('scroll-bridge.js').includes("!e.target.closest('[data-own-sound]')"),'button sounds follow the sound setting without doubling');
// أرقام عربية فقط في النصوص الظاهرة.
for(const t of [box.OldCityKeys.end.title,box.OldCityKeys.end.text,...D.flatMap(d=>[d.task.text,d.hint.text,d.wrong.text])])assert(!/[0-9]/.test(t),'Arabic numerals only: '+t);
// لا تغيير على النجوم أو الإتقان: التقدم في labs، والمحاولات في سجل التقويم كما كانت شاشات التسمية.
assert(!/quizzes|completed\s*=|madarState\.stars/.test(game),'game does not touch stars or mastery');
assert(game.includes("madarState.labs[KEY]")&&game.includes("recordAssessment('name','new-'+d.shape"));
// منع الاحتساب المكرر: لا تحقّق أثناء الحركة أو بعد فتح الباب.
assert(/function tryKey\(\)\{\s*if\(busy\|\|solved/.test(game),'try is ignored while animating or after solving');
console.log('PASS: old city keys load with naming, keep old screens, exact naming rules, accurate figures, approved recordings reused, scoped styles, stars untouched.');
