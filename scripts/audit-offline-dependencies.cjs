// Run from repository root: node scripts/audit-offline-dependencies.cjs
// Static inventory only; never activates a service worker.
const fs=require('node:fs');
const path=require('node:path');
const root=process.cwd();
const inventory=JSON.parse(fs.readFileSync(path.resolve(root,process.argv[2]||'qa/offline-entry-inventory-20261223.json'),'utf8'));
const origin='https://offline-audit.invalid';
const urls=new Set(inventory.urls), visited=new Set(), missing=[], external=new Set();
const queue=[...urls];
while(queue.length){
 const raw=queue.shift(), url=new URL(raw,origin);
 if(url.origin!==origin){external.add(raw);continue}
 const pathname=url.pathname;
 if(visited.has(pathname))continue;
 visited.add(pathname);
 const local=path.resolve(root,'.'+pathname);
 if(!local.startsWith(root+path.sep)||!fs.existsSync(local)||!fs.statSync(local).isFile()){missing.push(pathname);continue}
 if(!pathname.endsWith('.js')&&!pathname.endsWith('.css'))continue;
 const source=fs.readFileSync(local,'utf8');
 const matches=pathname.endsWith('.js')?[...source.matchAll(/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)["'](\.{1,2}\/[^"']+|\/[^"']+)["']/g)].map(m=>m[1]):[...source.matchAll(/url\(\s*["']?([^"'\s)]+)["']?\s*\)/g)].map(m=>m[1]);
 for(const ref of matches){
  if(ref.startsWith('data:')||ref.startsWith('#'))continue;
  const next=new URL(ref,url);
  if(next.origin!==origin){external.add(next.href);continue}
  const key=next.pathname+next.search;
  if(!urls.has(key)){urls.add(key);queue.push(key)}
 }
}
console.log(JSON.stringify({status:'static-inventory-only',urls:[...urls].sort(),scannedPaths:visited.size,missing,external:[...external],limitations:['Computed URLs, runtime fetches and approved question eligibility require separate verification']},null,2));
if(missing.length)process.exitCode=1;
