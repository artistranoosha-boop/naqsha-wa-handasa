const fs=require('fs'),assert=require('assert');const r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
for(const page of ['index.html','activity.html'])for(const f of ['polish-touches.css','polish-touches.js','auto-voice.js'])assert(r(page).includes(f),page+' loads '+f);
const av=r('auto-voice.js'),pt=r('polish-touches.js'),core=r('core-audio.js');
assert(!/new Audio\(/.test(av)&&!/\.mp3/.test(av),'auto voice plays only reviewed core recordings');
assert(av.includes("p.sound===true||p.reading==='listen'"),'auto voice follows the learner sound choice');
assert(pt.includes("p.sound===true||p.reading==='listen'"),'planet sound follows the learner sound choice');
assert(core.includes('(?:\\/|\\/goals)?$'),'station goal frames in the main page get their station recording');
assert(!/math-adventure\.v1\.[a-z-]+/.test(av.replace('math-adventure.v1.madar-preferences','')),'no new storage keys');
console.log('PASS auto voice: follows sound choice, core recordings only, planet sound, station goal recordings in the main page.');
