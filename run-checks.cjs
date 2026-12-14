// Run every developer check (check-*.cjs) from the repository root:
//   node run-checks.cjs            all checks
//   node run-checks.cjs triangle   only checks whose name contains "triangle"
// Checks read the site files beside them and write scratch output to the
// system temp folder, so nothing is added to the published site.
'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=__dirname,filter=process.argv[2]||'';
const checks=fs.readdirSync(root).filter(f=>/^check-.+\.cjs$/.test(f)&&f.includes(filter)).sort();
if(!checks.length){console.error('No checks match "'+filter+'".');process.exit(1)}
const before=new Set(fs.readdirSync(root));
const failed=[];
for(const file of checks){
 const started=Date.now();
 const run=spawnSync(process.execPath,[path.join(root,file)],{cwd:root,encoding:'utf8',timeout:120000});
 const seconds=((Date.now()-started)/1000).toFixed(1);
 if(run.status===0)console.log('PASS  '+file+'  ('+seconds+'s)');
 else{
  failed.push(file);
  console.log('FAIL  '+file+'  ('+seconds+'s)');
  const output=((run.stdout||'')+(run.stderr||'')+(run.error?String(run.error):'')).trim().split('\n').slice(0,15).join('\n');
  console.log(output.replace(/^/gm,'      '));
 }
}
const added=fs.readdirSync(root).filter(f=>!before.has(f));
if(added.length)console.log('\nNote: these files appeared in the repository root during the run: '+added.join(', '));
console.log('\n'+(checks.length-failed.length)+' of '+checks.length+' checks passed.'+(failed.length?' Failed: '+failed.join(', '):''));
process.exit(failed.length||added.length?1:0);
