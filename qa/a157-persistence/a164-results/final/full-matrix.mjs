// Synthetic inputs only. Nonzero until all missing gates have evidence.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const arg=k=>process.argv[process.argv.indexOf('--'+k)+1]
for(const k of ['baseline','candidate','rollback','engine','output','sha'])assert(process.argv.includes('--'+k),k)
const base=path.resolve(arg('baseline')),root=path.resolve(arg('candidate')),rb=path.resolve(arg('rollback')),engine=arg('engine'),sha=arg('sha')
assert(['chromium','webkit'].includes(engine)&&/^[a-f0-9]{40}$/.test(sha))
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.resolve(arg('output'),engine)
fs.mkdirSync(out,{recursive:true})
const runtime=dir=>fs.readFileSync(path.join(dir,'index.html'),'utf8').match(/runtime=(a\d{15})/)[1]
assert.equal(sha,'6930a04095ec4318db08a842f4896d02a98bd89e')
assert.equal(createHash('sha256').update(fs.readFileSync(rb+'/core-manifest.json')).digest('hex'),'ee83711292f89ae0dd934a0dcd6b53106981172a74f4f7b01be27e0350025b81')
assert.equal(runtime(base),'a157202612310001')
assert.equal(runtime(rb),'a163202612310001')
assert.equal(runtime(root),'a164202612310001')
const mf=fs.readFileSync(root+'/core-manifest.json')
assert.equal(createHash('sha256').update(mf).digest('hex'),'08ebc0d8309aecc8c28f5814aa5ea0ce99659c14bd31d1cef8def0983c4b9d5f')
for(const [name,sum] of Object.entries(JSON.parse(mf).files))assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex'),sum,name)
const port=engine==='webkit'?8972:8971,url='http://127.0.0.1:'+port
const srv=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'})
const env={...process.env,MATRIX_ENGINE:engine,QA_BASE_URL:url,SITE:root,ORIGINAL:base,LEGACY:base,TRIAL:root,ROLLBACK:rb}
const baselinePort=port+10,baselineURL='http://127.0.0.1:'+baselinePort
const ctrl=spawn('python3',['-m','http.server',String(baselinePort),'--bind','127.0.0.1','--directory',base],{stdio:'ignore'})
let red=false
function row(gate,fixture,expected,actual,status,ms=null){
 if(status!=='pass')red=true
 const data={sha,engine,gate,fixture,expected,actual,status,ms}
 fs.appendFileSync(out+'/rows.jsonl',JSON.stringify(data)+'\n')
 console.log(engine,fixture,status)
}
async function run(gate,fixture,file,expected,args=[engine]){
 const start=Date.now(),f=fs.openSync(out+'/'+fixture+'.log','wx')
 const p=spawn(process.execPath,['--require',here+'/loop.cjs',here+'/'+file,...args],{env:{...env,...(fixture.startsWith('baseline-')?{QA_BASE_URL:baselineURL}:{} )},stdio:['ignore',f,f],timeout:fixture==='nine'?900000:330000})
 fs.closeSync(f)
 const [exit,signal]=await once(p,'exit')
 const log=fs.readFileSync(out+'/'+fixture+'.log','utf8')
 const lines=log.split('\n').filter(x=>x.startsWith('{"engine":')).map(x=>JSON.parse(x))
 const ok=exit===0&&expected.every(k=>log.includes(k))
 row(gate,fixture,expected,{exit,signal,log:fixture+'.log',pageErrors:log.split('\n').filter(x=>x.startsWith('pageerror'))},ok?'pass':'fail',Date.now()-start)
 if(fixture==='nine')for(const id of ['french-vocab','latin-vocab','y8-standard-a','y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light','maths-daily']){
   const result=log.split('\n').find(x=>x.startsWith('RECOVERY_COMPLETION_PASS '+engine+' '+id+' '))
   row(gate,'recovery-'+id,'completed with original date only',result||null,result?'pass':'fail')
 }
 for(const r of lines.filter(r=>r.scenario)){
  const good=r.after[0]===10008&&r.after[2]===2&&r.ledger[2][2]&&r.wallet.masteryPoints===37
  row(gate,fixture+':'+r.scenario,'two first answers, two awards, XP 10008 MP 37',r,good?'pass':'fail')
 }
}
try{
 await new Promise(r=>setTimeout(r,300))
 assert(srv.exitCode===null)
 await Promise.all([ (async()=>{
 await run('R1','real-peer','ui.mjs',['"scenario":"staggered"','"scenario":"simultaneous"','"scenario":"before-intent"'])
 await run('R5','checked-gap','gap.mjs',['"ok":true'])
 await run('R5','overnight','rollover.mjs',['original attribution','"ok":true'])
 await run('R6','rollback-pending','swap.mjs',['pending across rollback completed once'])
 await run('R6','restore','restore.mjs',['tampered sequence and stale source refused'])
 await run('R5','awards','matrix.mjs',['serial','simultaneous','same','quota','closed','lost','abort'].map(x=>'"scenario":"'+x+'"'))
 await run('R5','ack','loss.mjs',['Reward decision unknown','page closed','"scenario":"unknown"'])
 await run('R5','linked','linked.mjs',['10008,43','Publisher archive reconciliation required'])
 await run('R6','export','stage.mjs',['"rev":2','"xp":10008'])
 await run('R3','admission','receipts.cjs',['migration abort/resume'])
 await run('R2','contention','fault.mjs',['R2 activity held','PASS no-lock'])
 await run('R4','cutover','bridge.mjs',['app rollback and forward','PASS real Home'])
 for(const type of ['both','mixed'])for(const reverse of [false,true])await run('R1',type+(reverse?'-reverse':'-forward'),type+'.cjs',['original mark intact'],['repair','--players',...(reverse?['--reverse']:[])])
 await run('R7','large','large.mjs',['ROUNDTRIP '+engine+' 20001'])
 await run('R8','retry','p0-checked-retry-20261215.mjs',['RETRY_PASS'])
 })(),(async()=>{
 await run('R9','initial','routes.mjs',['11/11 initial routes'])
 await run('R9','nine','nine.mjs',['RECOVERY_COMPLETION_PASS'])
 await run('R9','core','core-check.mjs',['keyboard, Recovery date'])
 for(const sub of ['latin','french'])await run('R9','vocab-'+sub,'vocab.mjs',['DAILY_30_PASS'],[engine,sub])
 for(const sub of ['latin','french'])await run('R10','baseline-'+sub,'vocab.mjs',['DAILY_30_PASS'],[engine,sub])
 })() ])
 for(const prefix of ['vocab','baseline']){
  const logs=['latin','french'].map(s=>fs.readFileSync(out+'/'+prefix+'-'+s+'.log','utf8')).join('\n')
  const samples=[...logs.matchAll(/^sample (\d+) (\d+) (\d+)/gm)]
  const stats=col=>{const ordered=samples.map(x=>Number(x[col])).sort((a,b)=>a-b);return {n:ordered.length,p50:ordered[Math.ceil(ordered.length*.5)-1],p95:ordered[Math.ceil(ordered.length*.95)-1],max:ordered.at(-1)}}
  const submit=stats(2),next=stats(3)
  row('R10',prefix+'-pooled','at least 30 feedback/next samples; p95 within 2000/1000ms',{submit,next},submit.n>=30&&submit.p95<=2000&&next.p95<=1000?'pass':'fail')
 }
 for(const [g,reason] of [['R5','all Finish crash boundaries and legacy owners'],['R6','full emergency restore and interrupted linked imports'],['R9','all Daily and eligible Recovery route inventory'],['R10','separate timing of durable commit and Finish']])row(g,'remaining-'+g,reason,null,'blocked')
}finally{srv.kill();ctrl.kill()}
process.exitCode=red?1:0
