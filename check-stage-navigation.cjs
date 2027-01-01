const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(__dirname+'/scroll-shell.js','utf8');
const labels=source.match(/const labels=(\[[^;]+\]);/)[1];
const functions=source.slice(source.indexOf('function routes('),source.indexOf('let activeObserver='));
const box={};vm.createContext(box);vm.runInContext('const labels='+labels+';'+functions,box);
const run=expr=>JSON.parse(JSON.stringify(vm.runInContext(expr,box)));
const expected=['الأهداف','التهيئة','الاستكشاف','الشرح','التجريب','التطبيق','أختبر فهمي','إنجازي','مراجعة إجاباتي','الملخص'];
for(let li=0;li<4;li++){
 const nav=run('stageNavigation('+li+')'),routes=run('routes('+li+')');
 assert.deepEqual(nav.map(x=>x.label),expected);
 assert.equal(new Set(nav.map(x=>x.index)).size,10);
 nav.forEach(x=>assert(routes[x.index],'each visible tab has its own valid activity'));
 routes.forEach((r,i)=>assert(nav.some(x=>x.index===run('stageGroup('+li+','+i+')')),'every activity highlights an existing visible tab'));
}
// Station 5 is the closing adventure alone: one activity and no stage bar.
assert.deepEqual(run('routes(4)'),['#adventure/4']);assert.deepEqual(run('stageNavigation(4)'),[]);
const first=run('routes(0)');assert.equal(first[6],'#lesson/geometry/0/drawing');assert.equal(first[7],'#naming/0');assert.equal(first[8],'#lighthouse/0');assert.equal(first[9],'#test/0');assert.equal(run('stageGroup(0,6)'),5);assert.equal(run('stageGroup(0,7)'),5);assert.equal(run('stageGroup(0,8)'),5);assert.equal(run('stageGroup(0,9)'),9);
assert(source.includes('e.target.dataset.navTarget||e.target.id'));assert(source.includes("section.dataset.navTarget='lesson-'+selected+'-'+stageGroup(selected,i)"));
console.log('PASS: identical ten-stage navigation across lessons 1-4, station 5 is the adventure alone; drawing, naming and the lighthouse game sit under Application, and leave assessment/result links unchanged.');
