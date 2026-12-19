// One version number for every local script and stylesheet in the site's pages.
// Browsers keep files they have already downloaded; changing the number in
// "file.js?v=NUMBER" makes them fetch the new copy after a release.
//
//   node tools/set-version.cjs          show the current number
//   node tools/set-version.cjs next     add one to the number (use before each release)
//   node tools/set-version.cjs 105      set an exact number
//
// Images, fonts and JSON files are not numbered here.
'use strict';
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const pages=['index.html','scroll-preview.html','activity.html','legacy-lesson-app.html'];
const tag=/<(script)\b[^>]*?\bsrc="([^"]+)"[^>]*>|<(link)\b(?=[^>]*\brel="stylesheet")[^>]*?\bhref="([^"]+)"[^>]*>/g;
const local=url=>!/^(?:[a-z]+:|\/\/|#)/i.test(url)&&/\.(?:js|css)(?:\?|$)/.test(url);

// Every local script/stylesheet reference in a page: {file, version, url}.
function references(html){
 const out=[];
 for(const m of html.matchAll(tag)){
  const url=m[2]||m[4];
  if(!local(url))continue;
  const [file,query='']=url.split('?');
  out.push({file,url,version:new URLSearchParams(query).get('v')});
 }
 return out;
}
function read(page){return fs.readFileSync(path.join(root,page),'utf8')}
function current(){
 const versions=new Set();
 for(const page of pages)for(const r of references(read(page)))versions.add(r.version);
 return [...versions];
}
function apply(version){
 for(const page of pages){
  const html=read(page);
  const next=html.replace(tag,(whole,_s,src,_l,href)=>{
   const url=src||href;
   if(!local(url))return whole;
   return whole.replace('"'+url+'"','"'+url.split('?')[0]+'?v='+version+'"');
  });
  if(next!==html)fs.writeFileSync(path.join(root,page),next);
 }
}
module.exports={pages,references,current};

if(require.main===module){
 const arg=process.argv[2],now=current();
 if(!arg){
  console.log(now.length===1?'Current version: '+now[0]:'Versions differ between files: '+now.join(', '));
  process.exit(now.length===1?0:1);
 }
 let version=arg;
 if(arg==='next'){
  const numbers=now.map(Number).filter(Number.isInteger);
  if(numbers.length!==now.length){console.error('Cannot add one: not every file has a whole-number version ('+now.join(', ')+'). Give an exact number instead.');process.exit(1)}
  version=String(Math.max(...numbers)+1);
 }
 if(!/^\d+$/.test(version)){console.error('The version must be a whole number, for example 101.');process.exit(1)}
 apply(version);
 console.log('Set version '+version+' in '+pages.join(', ')+'.');
}
