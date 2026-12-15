const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/scroll-shell.js','utf8');
const routes=src.slice(src.indexOf('function routes('),src.indexOf('function stageLabels('));
const go=src.slice(src.indexOf('function go('),src.indexOf('function refreshPanel('));
const selected=[];const visited=[];
const box={selected:0,showLesson(i){assert(Number.isInteger(i)&&i>=0&&i<5);box.selected=i;selected.push(i)},unlockResults(){},scrollToSection(s){visited.push(s)},refreshPanel(){},document:{querySelector(){return {open:false}}}};vm.createContext(box);vm.runInContext(routes+go,box);
for(let li=0;li<5;li++){box.selected=li;const rs=vm.runInContext('routes('+li+')',box);for(const route of rs){const n=visited.length;vm.runInContext('go('+JSON.stringify(route)+')',box);assert.equal(visited.length,n+1,route);assert.equal(visited.at(-1),'lesson-'+li+'-'+rs.indexOf(route));}}
box.selected=0;vm.runInContext('go("#lesson/geometry/3/experiment")',box);assert.equal(box.selected,3);assert.equal(visited.at(-1),'lesson-3-4');
box.selected=0;vm.runInContext('go("#lesson/geometry/0/formative")',box);assert.equal(visited.at(-1),'lesson-0-9');vm.runInContext('go("#lighthouse/0")',box);assert.equal(visited.at(-1),'lesson-0-8');vm.runInContext('go("#lesson/geometry/0/naming")',box);assert.equal(visited.at(-1),'lesson-0-7');
console.log('PASS: every scroll activity route in five lessons, cross-lesson link, naming and assessment aliases; no NaN station.');
// Embedded content supplies its own title. Retain the wrapper heading for
// locked-result hydration, hiding it only after its iframe is attached.
const add=src.slice(src.indexOf('function addFrame('),src.indexOf('\n',src.indexOf('function addFrame(')));
const heading={hidden:false,textContent:'إنجازي'};let appended=false;
const host={classList:{contains:c=>c==='activity-section'},querySelector:s=>{assert.equal(s,':scope > h2');return heading},append(){appended=true}};
const embed={frames:new Map(),document:{createElement:()=>({dataset:{},style:{},setAttribute(){}})},tell(){}};vm.createContext(embed);vm.runInContext(add,embed);
assert(!heading.hidden);embed.addFrame(host,'result','#results/0','إنجازي');assert(appended);assert(heading.hidden);assert.equal(heading.textContent,'إنجازي');assert.equal(embed.frames.size,1);
const plain={classList:{contains:()=>false},querySelector(){throw Error('do not hide child titles')},append(){}};embed.addFrame(plain,'home','#home','الرئيسية');assert.equal(embed.frames.size,2);
console.log('PASS: loaded wrapper title hidden; locked title retained until hydration; native title/route and ordinary frames preserved.');

assert.equal(embed.frames.get('result').loading,'lazy');assert.equal(embed.frames.get('home').loading,'lazy');embed.addFrame(plain,'welcome','#home','الرئيسية');assert.equal(embed.frames.get('welcome').loading,'eager');console.log('PASS: the welcome iframe loads eagerly and later sections defer until near the viewport or explicitly selected.');
