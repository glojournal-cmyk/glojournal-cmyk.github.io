// Independent read-only checker: node /tmp/qa/continuity/verify-stage.mjs FULL_SHA /path/to/staged/public [pause]
// Run from a trusted app checkout containing the candidate and adccf6e. No network or deploy.
import {execFileSync} from 'node:child_process'
import {readFileSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,sep} from 'node:path'
function check({sha,manifest,meta,files,changes,reference,pause=false}){
 const problems=[],manual=[],unchangedURL=[]
 if(!/^[0-9a-f]{40}$/.test(sha)||manifest.source!==sha||meta.source!==sha)problems.push('SHA mismatch')
 if(meta.count!==Object.keys(manifest.files).length||!meta.runtime)problems.push('bad count/runtime')
 if(pause?(!manifest.fallback||meta.fallback!==manifest.fallback):(!!manifest.fallback||!!meta.fallback))problems.push('bad release mode')
 for(const [name,h] of Object.entries(manifest.files)){
   if(!/^[a-f0-9]{64}$/.test(h)||files[name]!==h)problems.push('missing or corrupt: '+name)
 }
 for(const name of reference)if(!Object.hasOwn(manifest.files,name))problems.push('baseline path absent: '+name)
 for(const [name,h] of Object.entries(changes)){
   if(!h||!Object.hasOwn(manifest.files,name))problems.push('unmapped or deleted: '+name)
   else if(files[name]!==h){
     if(/\.html$/.test(name)||['assets/primary-progress-compact-20261226.js','assets/first-answer-store-v2.js','assets/daily-ledger-vault-20261023.js','assets/study-once.js','assets/study-start-1.js'].includes(name)||(pause&&name==='assets/daily-tasks-v3-20261122.js'))manual.push('prove transformed delta: '+name)
     else problems.push('candidate bytes not staged: '+name)
   }
   if(/\.(js|css)$/.test(name))unchangedURL.push(name)
 }
 return {problems,manual,cacheReview:unchangedURL}
}
const [sha,dir,mode]=process.argv.slice(2)
if(!/^[0-9a-f]{40}$/.test(sha)||!dir||(mode&&mode!=='pause'))throw Error('Expected full SHA, public directory and optional pause')
const base='adccf6e078865c280e00b3a5ddf1c4d7a5e2bc5e'
const git=(...args)=>execFileSync('git',args,{maxBuffer:96*1024*1024})
const hash=b=>createHash('sha256').update(b).digest('hex')
const root=realpathSync(dir)
const read=name=>{
 const path=realpathSync(resolve(root,name))
 if(!path.startsWith(root+sep))throw Error('Path outside stage')
 return readFileSync(path)
}
const bytes=read('core-manifest.json'),manifest=JSON.parse(bytes),meta=JSON.parse(read('source.json'))
const reference=JSON.parse(readFileSync(new URL('baseline-paths.json',import.meta.url)))
const files=Object.create(null),changes=Object.create(null)
for(const name of Object.keys(manifest.files)){
 try{
  const b=name==='content/notes/french/French_Future_Tense_Image_Notes.pdf'?Buffer.concat([read('pdf-piece-0.bin'),read('pdf-piece-1.bin')]):read(name)
  files[name]=hash(b)
 }catch{files[name]=null}
}
const outside=[]
for(const name of git('diff','--name-only','--no-renames','-z',base,sha,'--').toString().split('\0').filter(Boolean)){
 if(!reference.includes(name)&&!name.startsWith('assets/')&&!name.startsWith('content/')&&!Object.hasOwn(manifest.files,name)){
  outside.push(name);continue
 }
 try{changes[name]=hash(git('show',sha+':'+name))}catch{changes[name]=null}
}
const report=check({sha,manifest,meta,files,changes,reference,pause:mode==='pause'})
const unclassified=outside.filter(n=>!n.startsWith('qa/')&&!n.startsWith('qa-reports/')&&!n.startsWith('.github/'))
console.log(JSON.stringify({sha,runtime:meta.runtime,mode:mode||'candidate',manifestHash:hash(bytes),count:Object.keys(files).length,...report,unclassified},null,2))
if(report.problems.length)process.exitCode=1
else if(report.manual.length||unclassified.length||report.cacheReview.length)process.exitCode=2
// Even zero is not release approval: inspect private Worker, caches, synthetic UI and rollback separately.
