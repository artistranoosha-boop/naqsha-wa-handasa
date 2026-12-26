const fs=require('fs'),vm=require('vm'),assert=require('assert');
const file=fs.readFileSync(__dirname+'/angle-story.js','utf8');
const events={},root={dataset:{},innerHTML:'',querySelectorAll:()=>[],querySelector:()=>({focus(){},textContent:''}),addEventListener:(k,f)=>events[k]=f};
let saves=0;
const right={hidden:true,querySelector:()=>({focus(){}}),getBoundingClientRect:()=>({top:100})};
const legacy={hidden:true,open:false,querySelector:()=>({focus(){}}),getBoundingClientRect:()=>({top:100})};
const context={Math,Number,Boolean,Object,window:{},preferences:{sound:true},madarState:{drafts:{}},number:new Intl.NumberFormat('ar'),refPortrait:()=>'<span></span>',stopAudio(){},saveMadar(){saves++},tellHost(){},fetch:()=>Promise.resolve({ok:false}),message(){},Audio:function(){throw Error('Pending audio must not play')}};
vm.createContext(context);vm.runInContext(file.slice(0,file.indexOf('const storyPreviousGeneric=')),context);
assert(!context.sidesComplete(null));assert(!context.sidesComplete({blue:'true',yellow:true}));
let state=context.sidesDiscover(null,'blue');assert(state.blue&&!state.yellow);state=context.sidesDiscover(state,'blue');assert(!context.sidesComplete(state));state=context.sidesDiscover(state,'yellow');assert(context.sidesComplete(state));assert(context.sidesComplete(context.sidesDiscover(context.sidesDiscover(null,'yellow'),'blue')));
const markup=context.sidesGeometry({blue:true});assert.equal((markup.match(/<circle/g)||[]).length,1);assert.equal((markup.match(/role="button"/g)||[]).length,2);assert.equal((markup.match(/ضلع الزاوية<\/text>/g)||[]).length,1);assert(markup.includes('stroke-width="46"'));
context.bindAngleSides({querySelector:s=>s==='[data-sides-root]'?root:s==='.angle-right-scene'?right:legacy});
function click(action){const el={dataset:{sidesAction:action}};events.click({target:{closest:()=>el}})}
click('continue');assert(!legacy.open);click('blue');click('blue');assert(!context.sidesComplete(context.madarState.drafts.angleStorySides));click('continue');assert(!legacy.open);
let prevented=false;events.keydown({key:'Enter',preventDefault(){prevented=true},target:{closest:()=>({dataset:{sidesAction:'yellow'}})}});assert(prevented);assert(context.sidesComplete(context.madarState.drafts.angleStorySides));assert(root.innerHTML.includes('اكتشفت ضلعَي الزاوية'));click('summary');assert(root.innerHTML.includes('للزاوية ضلعان ورأس واحد'));click('continue');assert(!right.hidden);assert(!legacy.open);click('replay');assert(!legacy.open&&legacy.hidden&&right.hidden);assert(!context.sidesComplete(context.madarState.drafts.angleStorySides));assert(saves>=4);
const clips=JSON.parse(fs.readFileSync(__dirname+'/angle-sides-audio.json')).clips;assert.equal(Object.keys(clips).length,4);Object.values(clips).forEach(c=>{assert(!c.available);assert(fs.existsSync(__dirname+'/'+c.file)&&fs.readFileSync(__dirname+'/core-audio.js','utf8').includes("'"+c.file.replace(/^assets\/audio\/|\.mp3$/g,'')+"'"),'reviewed recording '+c.file)});assert(fs.existsSync(__dirname+'/assets/story/angle-sides-companions.webp'));
console.log('PASS: both discovery orders, duplicate tap gate, keyboard interaction, summary, continue, replay, bookmarks, one vertex and pending audio.');
