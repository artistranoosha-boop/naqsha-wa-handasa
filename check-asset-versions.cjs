const fs=require('fs'),assert=require('assert');
const {pages,references,current}=require('./tools/set-version.cjs');
// One shared whole-number version on every local script and stylesheet, so a
// single bump (node tools/set-version.cjs next) refreshes all browser caches.
const versions=current();
assert.equal(versions.length,1,'all pages must share one version, found: '+versions.join(', '));
assert(/^\d+$/.test(versions[0]),'version must be a whole number, found: '+versions[0]);
let count=0;
for(const page of pages){
 const html=fs.readFileSync(__dirname+'/'+page,'utf8');
 for(const r of references(html)){count++;assert(fs.existsSync(__dirname+'/'+r.file),page+' refers to missing '+r.file);assert.equal(r.version,versions[0],page+': '+r.url)}
}
// The shared image-retry script replaces three identical inline copies and still loads first, before any image.
const retry=fs.readFileSync(__dirname+'/image-retry.js','utf8');
assert(retry.includes("document.addEventListener('error'")&&retry.includes("searchParams.set('retry'"));
for(const page of ['index.html','scroll-preview.html','activity.html']){
 const html=fs.readFileSync(__dirname+'/'+page,'utf8');
 assert(!html.includes('/* Retry local artwork'),page+' still has an inline retry copy');
 const at=html.indexOf('<script src="image-retry.js?v='+versions[0]+'"></script>');
 assert(at>0,page+' must load image-retry.js without defer');
 assert(at<html.indexOf('<img')&&at<html.indexOf('<body'),page+' must load image-retry.js before any image');
}
console.log('PASS asset versions: '+count+' local scripts/stylesheets in '+pages.length+' pages share version '+versions[0]+' and exist; shared image retry loads first in the three runtime pages.');
