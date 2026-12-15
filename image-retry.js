/* Retry local artwork after transient failures, without restarting the activity. */
(function(){
 const jobs=new WeakMap();
 document.addEventListener('error',function(event){
  const image=event.target;
  if(!(image instanceof HTMLImageElement)||!image.getAttribute('src'))return;
  const url=new URL(image.src,document.baseURI);
  if(url.origin!==location.origin||!url.pathname.includes('/assets/'))return;
  const count=Number(url.searchParams.get('retry')||0);
  if(!(count<2))return;
  const before=image.src;
  clearTimeout(jobs.get(image));
  jobs.set(image,setTimeout(function(){
   if(!image.isConnected||image.src!==before||image.naturalWidth)return;
   url.searchParams.set('retry',count+1);
   image.src=url.href;
  },count===0?900:3200));
 },true);
})();
