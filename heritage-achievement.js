/* Re-layout the existing result cards. Scoring and completion remain owned by each lesson. */
(()=>{
 'use strict';
 const status={first:'من أول محاولة',retry:'من ثاني محاولة',support:'أنجزت بمساعدة',pending:'قيد الإنجاز'};
 function describe(index,cards,completed){
  const goals=cards.map(card=>{const kind=['pending','support','retry','first'].find(k=>card.classList.contains(k))||'pending';return {label:card.querySelector('h3')?.textContent.trim()||'هدف من أهداف المحطة',kind,earned:kind!=='pending'}});
  return {index,goals,complete:goals.length>0&&goals.every(g=>g.earned)&&completed.includes(index)};
 }
 function refresh(){
  const match=location.hash.match(/^#results\/([0-4])$/);if(!match||content.querySelector('.h-achievement'))return;
  const index=Number(match[1]),cards=[...content.querySelectorAll('.goal-star-card')];if(!cards.length)return;
  const model=describe(index,cards,madarState.completed),links=[...content.querySelectorAll('a')];
  const nativeLink=href=>links.find(a=>a.getAttribute('href')===href);
  const destinations=['#answers/'+index,'#lesson/geometry/'+index+'/explain','#lesson/geometry/'+index+'/summary'];
  // Keep native action nodes, including optional challenge handlers and unfinished drawing links.
  const actions=destinations.map(nativeLink),extra=[...content.querySelectorAll('button')].filter(b=>!b.closest('dialog'));
  const drawing=links.find(a=>a.getAttribute('href')==='#lesson/geometry/0/drawing');
  const root=document.createElement('article');root.className='h-achievement';root.dir='rtl';root.dataset.lesson=String(index);
  root.innerHTML='<section class="h-achievement-main" aria-labelledby="h-achievement-title"><div class="h-achievement-heading"><h1 id="h-achievement-title">خريطة إنجازي</h1><span class="h-kicker"></span></div><p class="h-achievement-status"></p><div class="h-achievement-track"><svg class="h-achievement-path" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path d="M12 82C150 12 250 145 380 80S620 15 750 80 900 140 988 65"/></svg><ol class="h-achievement-steps"></ol></div><div class="h-achievement-key" aria-label="دلالة النجوم"><span class="h-key-first">صفراء: من أول محاولة</span><span class="h-key-retry">خضراء: من ثاني محاولة</span><span class="h-key-support">زرقاء: أنجزت بمساعدة</span></div><div class="h-achievement-actions"></div><div class="h-achievement-extra"></div><p class="h-achievement-saved">تقدّمي محفوظ على هذا الجهاز.</p></section><div class="h-achievement-figure"><div class="h-achievement-companion" role="img" aria-label="رفيق المغامرة بالهوية الفلسطينية المعتمدة يحمل كأس الإنجاز وينظر إلى الأمام"></div><span class="h-achievement-badge"></span></div>';
  root.querySelector('.h-kicker').textContent=H_STATIONS[index][0];
  const line=root.querySelector('.h-achievement-status');if(model.complete){line.innerHTML=palestineCompletionFlag();line.append(document.createTextNode('أنجزت المحطة!'))}else line.textContent='كل خطوة تقرّبني من الإنجاز.';
  const track=root.querySelector('.h-achievement-steps');track.style.setProperty('--goal-count',model.goals.length);
  model.goals.forEach((goal,i)=>{const item=document.createElement('li');item.className='h-achievement-step';item.dataset.kind=goal.kind;item.setAttribute('aria-label',goal.label+'، '+status[goal.kind]);item.title=status[goal.kind];const stage=document.createElement('div');stage.className='h-achievement-star-stage';stage.innerHTML='<span class="h-achievement-pedestal" aria-hidden="true"></span>';const star=cards[i].querySelector('.achievement-star');if(star)stage.append(star);if(goal.earned){const flag=document.createElement('span');flag.className='h-achievement-flag';flag.setAttribute('aria-hidden','true');flag.innerHTML=palestineCompletionFlag();stage.append(flag)}const label=document.createElement('h2');label.textContent=goal.label;item.append(stage,label);track.append(item)});
  if(model.goals.some(g=>!g.earned)){const pending=document.createElement('span');pending.className='h-key-pending';pending.textContent='رمادية: قيد الإنجاز';root.querySelector('.h-achievement-key').append(pending)}
  const box=root.querySelector('.h-achievement-actions');actions.forEach((a,i)=>{if(!a)return;a.className='button h-achievement-action-'+i;a.textContent=['راجع إجاباتي','ارجع للشرح','انتقل للملخص'][i];box.append(a)});
  const extras=root.querySelector('.h-achievement-extra');if(drawing)extras.append(drawing);extra.forEach(b=>extras.append(b));if(!extras.children.length)extras.remove();
  const badge=root.querySelector('.h-achievement-badge');badge.innerHTML=model.complete?'<span class="h-achievement-boy">مستكشف الهندسة</span><span class="h-achievement-girl">مستكشفة الهندسة</span>':'أواصل الاستكشاف';
  content.replaceChildren(root);
 }
 const previous=window.madarAfterRender;window.madarAfterRender=()=>{previous?.();refresh()};
 const previousProgress=window.madarRefreshProgress;window.madarRefreshProgress=()=>{const retained=[...content.querySelectorAll('.h-achievement-extra button')];previousProgress?.();const match=location.hash.match(/^#results\/([04])$/);if(match&&content.querySelector('.h-achievement'))content.innerHTML=resultsView(Number(match[1]));refresh();const main=content.querySelector('.h-achievement-main');if(main&&retained.length){let box=main.querySelector('.h-achievement-extra');if(!box){box=document.createElement('div');box.className='h-achievement-extra';main.append(box)}for(const button of retained)if(![...box.querySelectorAll('button')].some(b=>b.textContent===button.textContent))box.append(button)}};
 window.MadarAchievementUI={refresh,describe};refresh();
})();
