// «من أنا؟»: reasoning gates, stars tied to help after enough evidence, best star kept, assets and placement.
const fs=require('fs'),vm=require('vm'),assert=require('assert');const read=f=>fs.readFileSync(f,'utf8');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(read('who-am-i.js'),ctx);const G=ctx.window.WhoAmI;
const act0=()=>read('activity.html');const find=id=>G.PUZZLES.findIndex(p=>p.id===id);
const at=(id,extra={})=>G.normalize({index:find(id),revealed:1,...extra});
// Every puzzle: the last clue is the first point where exactly one shape fits, and it is the answer.
for(const p of G.PUZZLES){p.possible.forEach((fits,i)=>assert.equal(fits.length===1,i===p.clues.length-1,p.id+' evidence becomes enough only with the last clue'));assert.deepEqual([...p.possible.at(-1)],[p.answer])}
// Four sides and four right angles are not enough to tell a square from a rectangle.
let s=at('square',{revealed:2});assert(!G.enough(s));assert.equal(G.answer(s,'square').kind,'maybe');assert.equal(G.answer(s,'rect').kind,'maybe');assert.equal(G.answer(s,'unknown').kind,'wait');
assert.equal(G.answer(s,'square').state.level,0,'an early guess costs nothing');assert(!G.answer(s,'square').state.flipped,'an early guess does not reveal the card');
// Help before enough evidence does not change the star.
assert.equal(G.helpMe(s).level,0);
// Enough evidence, no help: gold.
s=G.reveal(s);assert(G.enough(s));let r=G.answer(s,'square');assert.equal(r.kind,'correct');assert.equal(r.star,'gold');assert(r.state.flipped);
// One helpful hint after enough evidence: green. Guided explanation and retry: turquoise.
s=at('rect',{revealed:3});s=G.helpMe(s);r=G.answer(s,'rect');assert.equal(r.star,'green');
s=at('rect',{revealed:3});r=G.answer(s,'square');assert.equal(r.kind,'impossible');r=G.answer(r.state,'unknown');assert.equal(r.kind,'enough-now');r=G.answer(r.state,'rect');assert.equal(r.star,'turquoise');
// The best star is kept: a later turquoise never replaces an earlier gold.
s=at('square',{revealed:3,solved:{square:'gold'},level:2});r=G.answer(s,'square');assert.equal(r.state.solved.square,'gold');
s=at('square',{revealed:3,solved:{square:'turquoise'}});r=G.answer(s,'square');assert.equal(r.state.solved.square,'gold');
// Lengths on the grid: two sides of 6 units and two of 3 make a rectangle; four sides of 4 units make a square.
s=at('lengths');assert.equal(G.answer(s,'square').kind,'maybe');s=G.reveal(s);assert.equal(G.answer(s,'square').kind,'impossible');assert.equal(G.answer(s,'rect').kind,'correct');
s=at('square-lengths');s=G.reveal(s);assert.equal(G.answer(s,'rect').kind,'impossible');assert.equal(G.answer(s,'square').kind,'correct');
// Only what the lesson teaches: no 'rectangle that is not a square', no 'special rectangle', no slanted equal-sided shape, no relation riddle.
assert.deepEqual(G.PUZZLES.map(p=>p.id),['square','rect','lengths','square-lengths']);
{const js=read('who-am-i.js');for(const t of ['غير مربع','مستطيل خاص','مائل','زوايا غير قائمة','الأدق','مَن أنا؟','wai-star-legend'])assert(!js.includes(t),'not in the lesson or repeated: '+t);
assert(js.includes("['rect','مستطيل']"));}
// Completion needs the square and the rectangle puzzles.
assert(!G.done(G.normalize({solved:{square:'gold'}})));assert(G.done(G.normalize({solved:{square:'gold',rect:'turquoise'}})));
// Next puzzle only after solving; varied colour, size and turn keep the true properties.
s=at('square');assert.equal(G.next(s).index,s.index);for(let seed=0;seed<40;seed++)for(let i=0;i<G.PUZZLES.length;i++){const v=G.variant(G.normalize({index:i,seed}));if(G.PUZZLES[i].answer==='square')assert.equal(v.w,v.h);else assert.notEqual(v.w,v.h)}
// Never says a square is not a rectangle.
const js=read('who-am-i.js');assert(!/المربع ليس مستطيل|ليس مستطيلًا/.test(js));
assert(!/new Audio|speechSynthesis|playClip|core\(\)\.play/.test(js),'usable without sound, no new recordings');
// Interface sounds are made in the browser, follow «الصوت مفعّل» and stay quiet under a recording.
{const u=read('ui-sounds.js');assert(u.includes('preferences.sound===false')&&u.includes('recording.paused')&&!/new Audio/.test(u));
// The recorded lines: every l03-whoami key the game names is a reviewed core recording on disk; the scenes play theirs through the core player.
{const core=read('core-audio.js'),g=read('who-am-i.js');const keys=new Set([...g.matchAll(/V\+'([\w-]+)'/g)].map(m=>'l03-whoami-'+m[1]).concat(Object.values({a:1}).length?[]:[]));for(const m of g.matchAll(/:'(clue-[\w-]+)'/g))keys.add('l03-whoami-'+m[1]);for(const k of keys)if(!/-$/.test(k)){assert(core.includes("'"+k+"'"),k+' listed in core-audio.js');assert(fs.existsSync('assets/audio/'+k+'.mp3'),k+' on disk')}assert(keys.size>=12);for(const f of ['rectangle-story.js','rectangle-story-angles.js','rectangle-square-story.js'])assert(!read(f).includes('new Audio')&&read(f).includes('storyCoreClip('),f+' plays through the core player');}assert(act0().indexOf('ui-sounds.js')<act0().indexOf('rectangle-story.js'));for(const f of ['who-am-i.js','rectangle-story.js','rectangle-story-angles.js','rectangle-square-story.js'])assert(read(f).includes('window.uiSound?.('),f+' plays interface sounds');}
for(const f of ['background','companions','elements'])assert(fs.existsSync('assets/game/who-am-i/'+f+'.webp'),f);
const act=read('activity.html');assert(act.indexOf('who-am-i.js')>act.indexOf('rectangle-compare.js'),'loads after the comparison it replaces');assert(act.includes('who-am-i.css'));
assert(fs.existsSync('rectangle-compare.js'),'the comparison file is kept');
assert(/min-height:(4[4-9]|[5-9]\d)px/.test(read('who-am-i.css')),'touch targets');assert(read('who-am-i.css').includes('prefers-reduced-motion'));
// The road to the game: in the square scene the top and left sides start at the same corner; a drop there must reach the left side too.
assert(read('rectangle-square-story.js').includes("sm=state.phase==='sides'?mid(p.x,p.y,state.rotation):null"),'square scene: a strip laid over a side counts for that side');
// The teacher's window waits for a whole step: all sides, then all angles; single matches are noted under the drawing.
{const sq=read('rectangle-square-story.js'),ra=read('rectangle-story-angles.js');
assert(sq.includes("if(kind!=='hint'&&!nx)")&&sq.includes("nx==='angles'?'أفحص الزوايا'")&&sq.includes("nx==='game'?'نلعب: من أنا؟'"),'square scene: dialog only when sides or angles are all done');
assert(ra.includes("if(kind!=='hint'&&kind!=='complete')")&&ra.includes("'نكتشف إطارًا مربعًا'"),'rectangle angles: dialog only when all four angles are checked');}
console.log('PASS who am I: evidence gates, no early penalty, stars by help after enough evidence, best star kept, relation riddle, varied shapes, placement and assets.');
