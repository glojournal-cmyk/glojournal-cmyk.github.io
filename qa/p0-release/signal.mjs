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
 await p.goto(url+'/__fixture')
 const batches=JSON.parse(fs.readFileSync('speech-test.json'))
 await p.evaluate(()=>{
  const original=AudioContext.prototype.createBufferSource
  window.readings=[]
  AudioContext.prototype.createBufferSource=function(){
   const src=original.call(this),tap=this.createAnalyser()
   src.connect(tap)
   const data=new Float32Array(tap.fftSize)
   const item={peak:0,start:this.currentTime}
   readings.push(item)
   const tick=setInterval(()=>{tap.getFloatTimeDomainData(data);for(const x of data)item.peak=Math.max(item.peak,Math.abs(x))},25)
   src.addEventListener('ended',()=>{clearInterval(tick);item.duration=src.buffer.duration;item.elapsed=this.currentTime-item.start})
   return src
  }
  document.body.innerHTML='<button>Play</button>'
 },null)
 const out=[]
 for(let i=0;i<batches.length;i+=10){
  const chunk=batches.slice(i,i+10)
  await p.evaluate(async chunk=>{
   const {playClip}=await import('/assets/listening.js')
   const clips=await Promise.all(chunk.map(async ([k,f])=>(await import('/assets/'+f)).default[k]))
   document.querySelector('button').onclick=()=>{window.work=Promise.all(clips.map(s=>new Promise(r=>playClip(s,r))))}
  },chunk)
  for(let n=0;n<2;n++){
   await p.click('button')
   const result=await p.evaluate(async()=>({results:await window.work,samples:readings.splice(0)}))
   out.push({chunk,n,...result})
   if(!result.results.every(Boolean)||result.samples.length!==chunk.length||result.samples.some(s=>!(s.peak>.02&&s.duration>.18)))throw Error('Invalid audio output '+i+' '+n)
  }
  if(i%100===0)console.log('through',i+chunk.length)
 }
 console.log('SIGNAL PASS',engine,out.flatMap(z=>z.samples).length,Math.min(...out.flatMap(z=>z.samples.map(s=>s.peak))))
}finally{await b.close();srv.close()}
