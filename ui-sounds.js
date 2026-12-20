'use strict';
/* Short interface sounds made in the browser (no recorded files, no credits):
   a soft tap for buttons, a card flip, a bright match, a short tune when a whole step is done,
   and a gentle "think again" tone. They follow «الصوت مفعّل», stay quiet while a recording
   is playing, and are used in the rectangle-and-square story and the «من أنا؟» game. */
(()=>{
let ac=null,master=null,lastTap=0,coreSpeaking=false;
document.addEventListener('core-speaking',e=>{coreSpeaking=!!e.detail});
function ctx(){
 if(typeof preferences!=='undefined'&&preferences&&preferences.sound===false)return null;
 try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.9;master.connect(ac.destination)}if(ac.state==='suspended')ac.resume()}catch{return null}
 return ac;
}
// A spoken recording keeps the floor: effects stay silent while one plays.
const speaking=()=>{if(coreSpeaking)return true;try{return typeof recording!=='undefined'&&recording&&!recording.paused}catch{return false}};
function note(c,type,f,at,dur,vol,glide){const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05)}
function swish(c,at,dur,vol,from,to){const t=c.currentTime+at,n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.value=vol;s.connect(f).connect(g).connect(master);s.start(t)}
const SOUNDS={
 tap:c=>note(c,'sine',660,0,.07,.05),
 reveal:c=>{note(c,'triangle',520,0,.12,.06);note(c,'triangle',780,.07,.14,.05)},
 flip:c=>{swish(c,0,.22,.35,900,2600);note(c,'sine',440,.12,.16,.05,660)},
 match:c=>{note(c,'triangle',784,0,.14,.08);note(c,'triangle',1047,.09,.22,.08)},
 step:c=>{[523,659,784,1047].forEach((f,i)=>note(c,'triangle',f,i*.11,.3,.07));note(c,'sine',1568,.44,.4,.04)},
 think:c=>{note(c,'sine',392,0,.16,.05);note(c,'sine',349,.12,.22,.045)}
};
function uiSound(kind){
 const play=SOUNDS[kind];if(!play||speaking())return;
 const c=ctx();if(!c)return;
 if(kind==='tap'){const now=performance.now();if(now-lastTap<60)return;lastTap=now}
 try{play(c)}catch{}
}
window.uiSound=uiSound;
// Recorded lines of the rectangle story and the «من أنا؟» game (files listed in core-audio.js).
// An answer to the learner's own action is heard whenever sound is on; an instruction only in «أستمع وأتابع النص».
window.uiVoice=(key,opt={})=>{const C=window.MadarCoreAudio;if(!C||!key||!C.has(key))return false;
 try{if(typeof preferences!=='undefined'&&preferences&&!preferences.sound)return false;if(opt.narration&&!(preferences.reading==='listen'||window.QuietSpeakers?.listening()))return false}catch{return false}
 try{stopAudio()}catch{}C.play(key,opt.next||'');return true};
// The story scenes list their lines in *-audio.json (kept pending there); a line is heard only when its file is a reviewed core recording.
window.storyClipKey=c=>/^assets\/audio\/([\w-]+)\.mp3$/.exec(c?.file||'')?.[1]||'';
window.storyCoreClip=c=>{const k=window.storyClipKey(c);return !!k&&!!window.MadarCoreAudio?.has(k)};
// Every button in these scenes gives a soft tap; results add their own sound from the scene's code.
const ROOTS='[data-rs-root],[data-ra-root],[data-sq-root],[data-wai-root],.ra-feedback,.sq-feedback';
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&b.closest(ROOTS)&&!b.closest('[data-wai-choice]'))uiSound('tap')},true);
})();
