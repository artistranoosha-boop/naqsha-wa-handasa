/* Geometry of the visible edges, in each square sprite tile's native 0..1000 coordinate space. */
window.MadarHeritageEdgesModel=(()=>{
 const objects={window:{name:'النافذة',x1:200,x2:803,y:795},tile:{name:'البلاطة',x1:171,x2:840,y:802}};
 const clamp=x=>Math.min(1,Math.max(0,x));
 function empty(done=false){return {active:false,from:0,t:done?1:0,progress:done?1:0,done:!!done}}
 function begin(previous,key,x,y){const e=objects[key];if(!e||!Number.isFinite(x)||!Number.isFinite(y))return {...previous,active:false};const t=(x-e.x1)/(e.x2-e.x1);if(Math.abs(y-e.y)>90||t<-.1||t>1.1||Math.min(Math.abs(t),Math.abs(1-t))>.12)return {...previous,active:false};const from=t<.5?0:1;return {active:true,from,t:from,progress:0,done:previous.done}}
 function move(previous,key,x,y){if(!previous.active)return previous;const e=objects[key];if(!e||!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(y-e.y)>90)return {...previous,active:false};const t=clamp((x-e.x1)/(e.x2-e.x1)),progress=Math.max(previous.progress,Math.abs(t-previous.from));return {...previous,t,progress,done:previous.done||progress>=.96}}
 function key(previous,keyName){if(keyName==='Home')return {active:true,from:0,t:0,progress:0,done:previous.done};if(keyName==='End')return {active:true,from:1,t:1,progress:0,done:previous.done};if(!['ArrowLeft','ArrowRight'].includes(keyName))return previous;let s=previous;if(!s.active)s={...s,active:true,from:keyName==='ArrowRight'?0:1,t:keyName==='ArrowRight'?0:1,progress:0};const t=clamp(s.t+(keyName==='ArrowRight'?.1:-.1)),progress=Math.max(s.progress,Math.abs(t-s.from));return {...s,t,progress,done:s.done||progress>=.96}}
 function normalize(input){return {version:1,object:Object.hasOwn(objects,input?.object)?input.object:'window',completed:{window:input?.completed?.window===true,tile:input?.completed?.tile===true}}}
 return {objects,empty,begin,move,key,normalize};
})();
