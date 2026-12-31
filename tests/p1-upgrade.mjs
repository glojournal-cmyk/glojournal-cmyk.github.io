import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-07',today='2027-01-05'
const candidate=root,baseline=path.resolve(process.env.ROLLBACK_ROOT);let served=baseline
const srv=http.createServer((req,res)=>{
 let n=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(n==='/__fixture')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic QA</title>')
 let f=path.resolve(served,'.'+n)
 if(f!==served&&!f.startsWith(served+'/'))return res.writeHead(400).end()
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory())f+='/index.html'
 if(!fs.existsSync(f))return res.writeHead(404).end()
 const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(f))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port
const b=await (engine==='chromium'?chromium:webkit).launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:process.env.QA_WEBKIT?{executablePath:process.env.QA_WEBKIT}:{})
async function fresh(){
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(45000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
import {dayAt,vocabularyPool} from '../qa-reports/p1-academic-performance/audit-data.mjs'
const languages=['french','latin']
const pools=Object.fromEntries(languages.map(subject=>[subject,vocabularyPool(subject).rows]))
const science=[
  ['biology','bio-y8-balanced-diet','bio-y8-balanced-diet-balanced-diet-mc'],
  ['chemistry','chem-y8-chemical-analysis','chem-y8-chemical-analysis-filtration-mc'],
  ['physics','phys-y8-energy-stores-transfers','phys-y8-energy-stores-transfers-energy-chain-mc']
];
const history=length=>Array.from({length},(_,i)=>{
  const day=dayAt(-Math.ceil((length-i)/150));
  const clock=String(8+Math.floor((i%150)/10)).padStart(2,'0')+':'+String((i%10)*6).padStart(2,'0')+':00.000Z';
  const language=i%5<2?languages[i%5]:null;
  const row=language?pools[language][(i*13)%pools[language].length]:null;
  const [subject,topicId,questionId]=row?[language,row.topicId,row.questionId]:science[(i*11)%science.length];
  return {attemptId:'synthetic-'+i,subject,topicId,questionId,year:row?.year??8,day,at:day+'T'+clock,
    formal:true,correct:i%7!==0,...(row?{dailyTaskId:subject+'-vocab',dailyVocab:subject,vocabConcept:row.concept}:{})};
});

async function session(dir){
 served=dir
 const p=await fresh()
 await p.goto(url+'/__fixture')
 await p.evaluate(rows=>localStorage.setItem('lux-scholar-garden-v1',JSON.stringify({version:10,state:{
   year:9,today:'2027-01-05',daily:[],dailyLog:{},topicStats:{},formalAttemptLog:rows,seenCorrect:{},reviews:{}
 }})),history(1000))
 await p.goto(url+'/',{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxAppReady&&__luxStore.getState().daily.length===11)
 return p
}
async function read(p,sub){
 const link=await p.evaluate(sub=>__luxStore.getState().daily.find(t=>t.id===sub+'-vocab').href,sub)
 await p.goto(new URL(link,url).href,{waitUntil:'networkidle'})
 const q=await p.locator('.lux-practice-view [data-question-id]').first().getAttribute('data-question-id')
 const meta=await p.evaluate(sub=>[__luxPrimaryProgressCodec.release,__luxStore.getState().daily.find(t=>t.id===sub+'-vocab').vocabularyOrder||null,__luxStore.getState().formalAttemptLog.length],sub)
 console.log(engine,sub,meta,q);return {q,meta}
}
try{
 const p=await session(baseline)
 const old=[]
 for(const sub of languages)old.push(await read(p,sub))
 served=candidate
 for(const [i,sub] of languages.entries()){
  const after=await read(p,sub)
  assert.equal(after.q,old[i].q);assert.deepEqual(after.meta,['a153202612310001',null,1000])
 }
 const p2=await session(candidate)
 for(const [i,sub] of languages.entries()){
  const fresh=await read(p2,sub)
  assert.deepEqual(fresh.meta,['a153202612310001','exposure-v1',1000])
  assert.equal((await read(p2,sub)).q,fresh.q)
 }
 console.log('PASS')
}finally{await b.close();srv.close()}
