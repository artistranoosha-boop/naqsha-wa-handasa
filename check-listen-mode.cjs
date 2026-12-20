// «أستمع وأتابع النص»: يعمل بالتسجيلات المعتمدة فقط، ولا يطفئ «أقرأ بنفسي» الصوت، والقفل العام يبقى كما هو.
const fs=require('fs'),assert=require('assert');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const qs=read('quiet-speakers.js');
assert(!/speechSynthesis|new Audio|MADAR_AUDIO_READY\s*=/.test(qs),'listen mode plays only through MadarCoreAudio');
assert(/core\(\)\.play\(/.test(qs)&&/\.has\(b\.dataset\.coreClip\)/.test(qs),'only registered recordings are read');
assert(/window\.MADAR_AUDIO_READY=false/.test(read('audio-status.js')),'the global gate stays closed');
for(const f of ['index.html','activity.html','scroll-preview.html']){const h=read(f);const a=h.indexOf('core-audio.js'),b=h.indexOf('quiet-speakers.js');assert(a>0&&b>a,f+' loads quiet-speakers.js after core-audio.js');assert(h.includes('quiet-speakers.css'),f)}
assert(!/preferences\.sound=preferences\.reading==="listen"/.test(read('madar.js')),'choosing «أقرأ بنفسي» does not mute replies');
assert(!/pref\.sound=pref\.reading==='listen'/.test(read('scroll-shell.js')),'choosing «أقرأ بنفسي» does not mute replies (main page)');
// Activities that run their own dialogue wait until they are in the middle of the screen before reading their opening line.
for(const f of ['sail-triangle.js','restore-gate.js','old-city-keys.js'])assert(read(f).includes('QuietSpeakers?.whenInView'),f+' opening line waits until in view');
// The hint dialog shows one «استمع إلى التلميح»: the generic Shams button steps aside only when the hint has its own recording.
assert(/\.h-hint:has\(#feedback-actions \.speaker-button\[data-core-clip\]:not\(\[data-core-clip="heritage-common-hint"\]\)/.test(read('quiet-speakers.css')),'one hint listen button');
console.log('PASS listen mode: reviewed recordings only, global gate closed, reading by myself keeps replies, loaded on every page.');
