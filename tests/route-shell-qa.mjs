import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
function walk(dir){
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(ent=>{
    const p=path.join(dir,ent.name);
    if(ent.isDirectory()){
      if(ent.name===".git"||ent.name==="node_modules"||p.includes(path.join("__grok","install")))return[];
      return walk(p);
    }
    return [p];
  });
}
const html=walk(root).filter(p=>p.endsWith(path.sep+"index.html")||p.endsWith(path.sep+"404.html"));
const failures=[],rows=[];
const standaloneShells=new Set(["study/maths/academic-review/index.html","study/maths/higher-practice/index.html","notes/year9-latin-key-revision-20261120/index.html","study/maths/index.html","study/maths/learn/index.html","study/maths/practise/index.html","study/maths/progress/index.html","assessment/latin-oct17/practice/index.html","progress/weekly/index.html","pet/index.html","assessment/index.html","preview/index.html","study/biology/school-notes/index.html","study/physics/mastery/index.html","notes/index.html","study/exam-practice/index.html","study/chemistry/exam-revision/index.html","study/chemistry/exam-revision/mock/index.html","assessment/french-nov26/index.html","study/latin/november-2026/index.html","study/latin/november-2026/nov23/index.html","rescue.html","scholar-marking-v8/index.html","assessment/biology-cell-structure/index.html","assessment/biology-nov2/practice/index.html"]);
const mainModule="/assets/index-BLVOhKhN.js";
for(const file of html){
  const rel=path.relative(root,file).replaceAll(path.sep,"/");
  const src=fs.readFileSync(file,"utf8");
  const standalone=standaloneShells.has(rel);
  // The academic-review route must be isolated, not a second student app.
  if(rel==="study/maths/academic-review/index.html"){
    const scripts=[...src.matchAll(/<script\b[^>]*>/gi)].map(m=>m[0]);
    if(scripts.length!==1||
       !/^<script type="module" src="\/assets\/math-study\/daily-v31-qa-preview\.js">$/.test(scripts[0])||
       !src.includes('ACADEMIC QA HOLD')||
       !src.includes('?qa=1&amp;bank=upgraded')||
       /index-BLVOhKhN|daily-v31-student|id="formal-maths"|__luxStore/.test(src))
      failures.push({type:"invalid-isolated-maths-academic-review",file:rel});
  }
  if(!standalone&&!src.includes(mainModule))failures.push({type:"missing-main-module",file:rel});
  // The November Latin exam has its own independent module and must not create a duplicate student-store instance.
  if(rel==="study/latin/november-2026/index.html" && !src.includes('type="module" src="./exam.js?v='))
    failures.push({type:"standalone-latin-exam-entrypoint-missing",file:rel});
  // The 23 Nov triple-paper route deliberately uses a separate isolated ES module and no student-store instance.
  if(rel==="study/latin/november-2026/nov23/index.html" && !src.includes('type="module" src="./app.js?v='))
    failures.push({type:"standalone-latin-three-mocks-entrypoint-missing",file:rel});
  if(rel==="study/chemistry/exam-revision/index.html" && !/type="module" src="\/assets\/chemistry-exam-revision-20261113\.js\?v=[^"]+"/.test(src))
    failures.push({type:"standalone-chemistry-exam-entrypoint-missing",file:rel});
  // School Mock owns a separate saved session; it must not load the primary Scholar store.
  if(rel==="study/chemistry/exam-revision/mock/index.html" &&
     !/type="module" src="\/assets\/chemistry-school-mock-20261114\.js\?v=[^"]+"/.test(src))
    failures.push({type:"standalone-chemistry-school-mock-entrypoint-missing",file:rel});
  // V8 focused practice is a separate, credit-isolated app; never load the main learner store.
  if(rel==="scholar-marking-v8/index.html" &&
     !src.includes('type="module" src="app.mjs"'))
    failures.push({type:"standalone-v8-practice-entrypoint-missing",file:rel});
  if(rel==="study/maths/higher-practice/index.html"){
    const hasPlayer=src.includes('src="./practice.js?v=daily-20261126"')&&fs.existsSync(path.join(path.dirname(file),"practice.js"));
    const questions=[...src.matchAll(/<article hidden data-question="([^"]+)"/g)];
    const choices=[...src.matchAll(/<button type="button" data-choice="[A-F]"/g)];
    if(src.includes(mainModule)||!hasPlayer||questions.length===0||new Set(questions.map(m=>m[1])).size!==questions.length||choices.length!==questions.length*6)
      failures.push({type:"invalid-standalone-maths-practice",file:rel});
  }
  if(rel==="notes/year9-latin-key-revision-20261120/index.html"&&
     (!src.includes("Year 9 Latin")||!src.includes('<section class="unit">')||src.includes(mainModule)))
    failures.push({type:"invalid-standalone-latin-notes",file:rel});
  const mainRefs=[...src.matchAll(/\/assets\/index-BLVOhKhN\.js(?:\?v=([^&"'<> ]+))?/g)].map(m=>({ref:m[0],version:m[1]||null}));
  if(!standalone&&mainRefs.some(x=>!x.version))failures.push({type:"unversioned-main-module",file:rel,refs:mainRefs.map(x=>x.ref)});
  const refs=[...src.matchAll(/(?:src|href)=["'](\/[^"'?#]+)(?:[?#][^"']*)?["']/g)].map(m=>m[1])
    .filter(ref=>ref.startsWith("/assets/")||ref.startsWith("/__grok/")||ref==="/app.css"||ref==="/favicon.svg");
  const missing=[];
  for(const ref of new Set(refs)){
    const disk=path.join(root,ref.slice(1));
    if(!fs.existsSync(disk))missing.push(ref);
  }
  if(missing.length)failures.push({type:"missing-local-assets",file:rel,missing});
  rows.push({file:rel,main:src.includes(mainModule),refs:refs.length,mainVersions:standalone?[]:[...new Set(mainRefs.map(x=>x.version).filter(Boolean))]});
}
const allMainVersions=[...new Set(rows.flatMap(row=>row.mainVersions||[]))];
if(allMainVersions.length!==1)failures.push({type:"main-module-version-drift",versions:allMainVersions});
const rootHtml=fs.readFileSync("index.html","utf8"),notFound=fs.readFileSync("404.html","utf8");
if(rootHtml!==notFound)failures.push({type:"404-shell-differs-from-root"});
const manifest=JSON.parse(fs.readFileSync("__grok/manifest.webmanifest","utf8"));
if(manifest.start_url!=="/"||manifest.scope!=="/"||manifest.display!=="standalone")failures.push({type:"manifest-shell",manifest});
for(const icon of manifest.icons||[]){
  const disk=path.join(root,String(icon.src||"").replace(/^\//,""));
  if(!fs.existsSync(disk))failures.push({type:"manifest-icon-missing",src:icon.src});
}
const summary={htmlShells:html.length,failures:failures.length,rootEquals404:rootHtml===notFound,mainModuleVersion:allMainVersions[0]||null,manifest:{name:manifest.name,start_url:manifest.start_url,scope:manifest.scope,display:manifest.display}};
console.log("ROUTE_SHELL_QA "+JSON.stringify(summary));
console.log("ROUTE_SHELL_FAILURES "+JSON.stringify(failures));
fs.mkdirSync("test-results",{recursive:true});
fs.writeFileSync("test-results/route-shell-qa.json",JSON.stringify({summary,failures,rows},null,2));
if(failures.length)process.exit(2);
