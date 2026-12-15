'use strict';
const HP=window.MadarHeritage;
let hParentSettings=null;
const hParentPreviousApply=apply;apply=function(){pref=HP.normalize(pref);HP.apply(pref);hParentPreviousApply()};
hParentSettings=HP.mount(prefs,form,()=>pref,next=>{frames.forEach(f=>tell(f,'quiet'));pref=next;save()});
window.openHeritagePreferences=()=>{frames.forEach(f=>tell(f,'quiet'));hParentSettings.open()};
document.querySelector('#preferences-open').onclick=window.openHeritagePreferences;
document.querySelector('#pick-again')?.remove();
const hParentPreviousGo=go;go=function(route){if(route==='#preferences')return window.openHeritagePreferences();return hParentPreviousGo(route)};
window.addEventListener('message',e=>{if(e.origin!==location.origin||!e.data?.madar||![...frames.values()].some(f=>f.contentWindow===e.source))return;if(e.data.type==='open-preferences')window.openHeritagePreferences();if(e.data.type==='preferences-changed'){pref=HP.normalize(read(key,pref));apply()}});
window.addEventListener('storage',e=>{if(e.key===key){pref=HP.normalize(read(key,pref));apply();hParentSettings.refresh()}});
const hLogo=document.querySelector('header .orb');if(hLogo){hLogo.textContent='';const img=document.createElement('img');img.src='assets/heritage/planet-sm.webp';img.alt='';hLogo.append(img);hLogo.classList.add('h-brand-orb')}
document.querySelector('.choose-orbit img')?.setAttribute('src','assets/heritage/planet-sm.webp');
const hNewPortal=window.madarPortal;window.madarPortal=function(el){hNewPortal?.(el);document.querySelector('.portal-transition img')?.setAttribute('src','assets/heritage/planet.webp')};
const hHeaderObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){document.querySelectorAll('header nav a').forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}},{rootMargin:'-110px 0px -60% 0px'});for(const id of ['welcome','planet','achievements','about']){const el=document.getElementById(id);if(el)hHeaderObserver.observe(el)}
HP.watch(document.body);apply();hParentSettings.refresh();document.title='نَقْشة وهندسة | من شكلٍ نراه… إلى مفهومٍ نبنيه.';
