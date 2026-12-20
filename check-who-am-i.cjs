// «من أنا؟»: reasoning gates, stars tied to help after enough evidence, best star kept, assets and placement.
const fs=require('fs'),vm=require('vm'),assert=require('assert');const read=f=>fs.readFileSync(f,'utf8');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(read('who-am-i.js'),ctx);const G=ctx.window.WhoAmI;
const find=id=>G.PUZZLES.findIndex(p=>p.id===id);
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
// The relation riddle: a rectangle whose four sides are equal is, more precisely, a square.
s=at('relation');assert.equal(G.answer(s,'rect').kind,'maybe');s=G.reveal(s);assert.equal(G.answer(s,'rect').kind,'impossible');assert.equal(G.answer(s,'square').kind,'correct');
// Equal sides alone could still be a slanted shape: not enough before the right angles.
s=at('sides-first',{revealed:2});assert(!G.enough(s));assert.equal(G.answer(s,'rect').kind,'impossible');assert.equal(G.answer(s,'square').kind,'maybe');
// Completion needs the square, the rectangle and the relation riddle.
assert(!G.done(G.normalize({solved:{square:'gold',rect:'gold'}})));assert(G.done(G.normalize({solved:{square:'gold',rect:'turquoise',relation:'green'}})));
// Next puzzle only after solving; varied colour, size and turn keep the true properties.
s=at('square');assert.equal(G.next(s).index,s.index);for(let seed=0;seed<40;seed++)for(let i=0;i<G.PUZZLES.length;i++){const v=G.variant(G.normalize({index:i,seed}));if(G.PUZZLES[i].answer==='square')assert.equal(v.w,v.h);else assert.notEqual(v.w,v.h)}
// Never says a square is not a rectangle.
const js=read('who-am-i.js');assert(!/المربع ليس مستطيل|ليس مستطيلًا/.test(js));assert(js.includes('وهو أيضًا مستطيل خاص'));
assert(!/new Audio|speechSynthesis|playClip|core\(\)\.play/.test(js),'usable without sound, no new recordings');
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
