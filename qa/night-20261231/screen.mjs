import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
const engine=process.argv[2]||'chromium',root=path.resolve(process.env.SITE||'.'),id='y8-standard-b',date='2026-12-30',today='2027-01-05'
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
 const c=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage();p.setDefaultTimeout(12000)
 await p.clock.setFixedTime(new Date(today+'T12:00Z'))
 p.on('pageerror',e=>console.error('pageerror',e.message.slice(0,115)))
 return p
}
const p=await fresh()
try{
 await p.goto(url+'/',{waitUntil:'networkidle'})
 const data=JSON.parse(fs.readFileSync('resolved.json'))
 const ids=fs.readFileSync('s2-14','utf8').trim().split('\n').slice(1).map(l=>JSON.parse(l)).map(r=>[r[0],r[1],r[8]])
 const bank=ids.map(([s,i,f])=>[s,i,f,data[i]?.[1]]).filter(([s,i,f,q])=>q&&Array.isArray(q.answer?.accepted)&&q.answer.accepted.length&&['mc_single','typed_equivalent','typed_short','controlled_translation','typed_exact'].includes(f)&&q.answer.accepted.every(a=>typeof a==='string'))
 const file='screen-'+engine+'.jsonl';fs.writeFileSync(file,'')
 for(let j=0;j<bank.length;j+=120){
 const r=await p.evaluate(async rows=>{
 const {markPinnedRecoveryQuestion:mark}=await import('/assets/quiz-session-y8fix-20260920.js?runtime=a166202612310001')
 return rows.map(([s,i,f,q])=>{
  const a=q.answer.accepted,opts=q.options||[],mc=f==='mc_single'
  const test=mc?opts:[...new Set([...a,'','zz_unrelated_86371','???',...a.map(t=>t+' zz_unrelated_86371')])]
  if(!Array.isArray(test)||test.some(v=>typeof v!=='string'))return [i,0,0,0,0,'bad type']
  const wrong=[];let yes=0,no=0,errs=0
  for(let k=0;k<test.length;k++){
   const val=test[k],expect=a.includes(val)
   try{const got=!!mark(q,val,s,{}).ok
   if(expect)yes++;else no++
   if(expect!==got)wrong.push([k,expect?'-':'+'])
   }catch(e){errs++}
  }
  return [i,yes,no,wrong,errs,mc?(yes===1&&new Set(opts).size===opts.length&&no>0?'':'key/options'):'']
 })
 },bank.slice(j,j+120))
 fs.appendFileSync(file,r.map(x=>JSON.stringify(x)).join('\n')+'\n')
 }
 console.log('screen complete',engine,bank.length)
}finally{await b.close();srv.close()}
