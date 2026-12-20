'use strict';
/* Approved touches: page tagging for warm-up/exploration styles, gentle heading reveal,
   and a short planet sound made in the browser (no file, no credits) when the learner
   goes to the planet. The sound follows «الصوت مفعّل» and «تقليل الحركة» is respected. */
(()=>{
const KEY='math-adventure.v1.madar-preferences';
const prefs=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}};
const soundOn=()=>{const p=(typeof preferences!=='undefined'&&preferences)||prefs();return p.sound===true||p.reading==='listen'};
const reduce=()=>{const p=(typeof preferences!=='undefined'&&preferences)||prefs();return !!p.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches};
function stage(){const m=location.hash.match(/lesson\/geometry\/\d+\/([a-z-]+)/);document.documentElement.dataset.stage=m?m[1]:'';document.documentElement.classList.toggle('pt-reduce',reduce())}
addEventListener('hashchange',stage);stage();

// Headings rise in once; a heading that was already shown does not animate again after a repaint.
const seen=new Set(),SEL='article h1,article h2,.sh-title h1,.h-goals h1';
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('pt-in');io.unobserve(e.target)}}),{threshold:.2}):null;
function scan(root){(root.querySelectorAll?root:document).querySelectorAll(SEL).forEach(h=>{if(h.dataset.ptDone)return;h.dataset.ptDone='1';const k=h.textContent.trim();if(!io||reduce()||seen.has(k)){h.classList.add('pt-reveal','pt-in');return}seen.add(k);h.classList.add('pt-reveal');io.observe(h)})}
const start=()=>{scan(document);new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches?.(SEL))scan(n.parentElement||document);else scan(n)}}).observe(document.body,{childList:true,subtree:true})};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();

// Planet sound: a soft rising swell, then four bright chimes.
let ac=null,last=0;
function planetSound(){if(!soundOn())return;const now=Date.now();if(now-last<900)return;last=now;
 try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{return}
 const c=ac,t0=c.currentTime+.02,out=c.createGain();out.gain.value=.55;out.connect(c.destination);
 const len=Math.floor(c.sampleRate*.9),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 const n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain();n.buffer=buf;bp.type='bandpass';bp.Q.value=.8;bp.frequency.setValueAtTime(400,t0);bp.frequency.exponentialRampToValueAtTime(2400,t0+.45);ng.gain.setValueAtTime(0,t0);ng.gain.linearRampToValueAtTime(.35,t0+.35);ng.gain.exponentialRampToValueAtTime(.001,t0+.85);n.connect(bp).connect(ng).connect(out);n.start(t0);n.stop(t0+.9);
 const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.setValueAtTime(260,t0);o.frequency.exponentialRampToValueAtTime(735,t0+.45);og.gain.setValueAtTime(0,t0);og.gain.linearRampToValueAtTime(.22,t0+.08);og.gain.exponentialRampToValueAtTime(.001,t0+.75);o.connect(og).connect(out);o.start(t0);o.stop(t0+.8);
 [1046.5,1318.5,1568,2093].forEach((f,i)=>{const t=t0+.32+i*.09,s=c.createOscillator(),g=c.createGain();s.type='sine';s.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.6);s.connect(g).connect(out);s.start(t);s.stop(t+.65)})}
window.planetSound=planetSound;
const TO_PLANET=['ابدأ الاستكشاف','كوكب الهندسة','العودة إلى الكوكب','العودة إلى كوكب الهندسة'];
document.addEventListener('click',e=>{const el=e.target.closest('a,button');if(!el)return;const h=el.getAttribute('href')||'',t=el.textContent.trim();if(h==='#planet'||h==='#world/geometry'||el.classList.contains('sh-back')||el.classList.contains('h-hero-planet')||TO_PLANET.includes(t))planetSound()},true);
})();
