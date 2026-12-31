import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||"chromium",root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-07',today='2026-12-08'
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__fixture')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(root,'.'+n)
 if(f!==root&&!f.startsWith(root+'/'))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{})
async function fresh(){
 const c=await b.newContext({hasTouch:true,serviceWorkers:'block',timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(45000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const p=await fresh()
try{
 await p.goto(url+'/',{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxAppReady&&__luxStore.getState().daily.length===11)

 // Run the actual importer, including receipt lock, vault and codec, not an extracted fragment.
 await p.evaluate(async()=>{
 const store=window.__luxStore
 const assert={equal(actual,expected,label){if(actual!==expected)throw Error((label||"backup mismatch")+": "+JSON.stringify({actual,expected}))}}
 const settle=async()=>{for(let i=0;i<15;i++){const before=JSON.stringify({...localStorage});await new Promise(resolve=>setTimeout(resolve,300));if(before===JSON.stringify({...localStorage}))return}throw Error("Fixture still changing")};
 const api={exporter:()=>store.getState().exportProgress(),importer:async text=>{
   await settle();const result=await store.getState().importProgress(text)
   if(!result.ok && JSON.parse(text).state?.xp!==12 && !Array.isArray(JSON.parse(text).mathsStudy) && !Array.isArray(JSON.parse(text).assessmentProgress))throw Error(result.error)
   return result
 }}
 store.setState({xp:8200,dailyTopicAttemptsByDay:{"2026-10-03":{latin:25}},dailyYear8FormalByDay:{"2026-10-03":{latin:25}},dailyLog:{...store.getState().dailyLog,"2026-10-02":[{id:"latin-vocab",progress:30}]}})
localStorage.setItem("lux-assessment-v1",JSON.stringify({drafts:{latin:{answers:{0:"porto"}}},results:[{score:90}],tracker:[{subject:"French"}]}));
localStorage.setItem("lux-pet-companion-v1",JSON.stringify({species:"moss-hornling",masteryPoints:30}));
const mathsSample={version:1,records:{"math-y9-indices-001":{attempts:2,reviewed:true,correct:false}}};
localStorage.setItem("lux-maths-study-v1",JSON.stringify(mathsSample));
localStorage.setItem("lux-maths-draft-v1",JSON.stringify({"math-y9-indices-001":"x² × x³ = x⁵"}));
const serialized=api.exporter();const saved=JSON.parse(serialized);
assert.equal(saved.state.dailyTopicAttemptsByDay["2026-10-03"].latin,25);
assert.equal(saved.state.dailyLog["2026-10-02"][0].progress,30);
assert.equal(saved.mathsStudy.records["math-y9-indices-001"].attempts,2);
assert.equal(saved.mathsDrafts["math-y9-indices-001"],"x² × x³ = x⁵");
store.setState({xp:0});localStorage.setItem("lux-assessment-v1","{}");localStorage.setItem("lux-pet-companion-v1","{}");localStorage.setItem("lux-maths-study-v1","{}");localStorage.setItem("lux-maths-draft-v1","{}");
assert.equal((await api.importer(serialized)).ok,true);
assert.equal(store.getState().dailyYear8FormalByDay["2026-10-03"].latin,25);
assert.equal(JSON.parse(localStorage.getItem("lux-assessment-v1")).results[0].score,90);
assert.equal(JSON.parse(localStorage.getItem("lux-pet-companion-v1")).masteryPoints,30);
assert.equal(JSON.parse(localStorage.getItem("lux-maths-study-v1")).records["math-y9-indices-001"].correct,false);
assert.equal(JSON.parse(localStorage.getItem("lux-maths-draft-v1"))["math-y9-indices-001"],"x² × x³ = x⁵");
assert.equal((await api.importer(JSON.stringify({...saved,mathsStudy:[]}))).ok,false,"Array-shaped Maths data must be rejected");
assert.equal((await api.importer(JSON.stringify({...saved,assessmentProgress:[]}))).ok,false);
assert.equal((await api.importer(JSON.stringify({state:{xp:12,daily:[]}}))).ok,false,"Legacy file cannot reduce XP");
assert.equal(store.getState().xp,8200,"Preserve newer XP");
assert.equal((await api.importer(JSON.stringify({state:{xp:8300,daily:[]}}))).ok,true,"Old backups remain supported");
assert.equal(JSON.parse(localStorage.getItem("lux-assessment-v1")).results[0].score,90,"Old backups do not erase separate assessment records");
assert.equal(JSON.parse(localStorage.getItem("lux-maths-study-v1")).records["math-y9-indices-001"].attempts,2,"Old backups must not erase new Maths records");
console.log("COMPLETE_BACKUP_QA passed: daily ledgers, history, assessments, companion, Maths scores/drafts and legacy import");

 })
 console.log('Complete backup contract verified through active browser store')
}finally{await b.close();srv.close()}
