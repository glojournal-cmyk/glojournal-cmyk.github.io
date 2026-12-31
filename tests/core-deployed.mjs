// Read-only network. The browser has no device profile, sign-in or live storage.
import {chromium,webkit} from 'playwright'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const manifest=JSON.parse(fs.readFileSync(process.env.MANIFEST||'../stage/core-manifest.json'))
const target=new URL(process.env.CORE_URL)
assert.ok((target.protocol==='https:'&&(target.hostname==='glojournal-cmyk.github.io'||/^glojournal-cmyk-github-[a-z0-9]+-glojournal-cmyk\.vercel\.app$/.test(target.hostname)))||(target.protocol==='http:'&&target.hostname==='127.0.0.1'))
assert.ok(!target.username&&!target.password&&!target.search&&!target.hash&&target.pathname==='/')
const engine=process.argv[2]==='webkit'?webkit:chromium
const executablePath=engine===chromium?process.env.QA_CHROMIUM:process.env.QA_WEBKIT
const b=await engine.launch({executablePath})
try{
 const ctx=await b.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1194,height:834}})
 await ctx.route('**/*',r=>r.request().method()==='GET'&&new URL(r.request().url()).origin===target.origin?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',s=>s.close())
 const p=await ctx.newPage()
 p.setDefaultTimeout(90000)
 const failures=[],requests=[],observed=new Set()
 p.on('response',r=>{
  const u=new URL(r.url())
  if(u.origin!==target.origin||r.status()>=300&&r.status()<400)return
  const key=decodeURIComponent(u.pathname.slice(1))+(u.pathname.endsWith('/')?'index.html':'')
  const path=manifest.files[key]?key:key+'/index.html'
  if(!r.ok()){failures.push(key+':'+r.status());return}
  if(!manifest.files[path]){failures.push('unlisted:'+key);return}
  if(observed.has(path))return
  requests.push(r.body().then(data=>{
    let bytes=data
    if(path.endsWith('.html')&&target.hostname.endsWith('.vercel.app'))
     bytes=Buffer.from(data.toString().replace(/<script async data-explicit-opt-in="true" data-deployment-id="dpl_\w+" src="https:\/\/vercel\.live\/_next-live\/feedback\/feedback.js"><\/script>$/,''))
    if(createHash('sha256').update(bytes).digest('hex')!==manifest.files[path])failures.push('different:'+path)
    observed.add(path)
  }).catch(()=>failures.push('unreadable:'+path)))
 })
 await p.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'))
 await p.goto(target.href,{waitUntil:'networkidle'})
 await p.waitForFunction(()=>window.__luxAppReady&&__luxStore.getState().daily.length===11)
 assert.equal(await p.evaluate(()=>__luxPrimaryProgressCodec.release),manifest.runtime)
 const id='y8-standard-b',day='2026-12-07'
 const daily=await p.evaluate(id=>__luxStore.getState().daily.find(t=>t.id===id).href,id)
 await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click()
 await p.locator('#lux-recovery-date').selectOption(day)
 await p.getByRole('button',{name:'Prepare V3 replacement Recovery',exact:true}).click()
 await p.waitForFunction(d=>__luxStore.getState().dailyLog?.[d]?.replacementCreatedAt,day)
 const item=p.locator('[data-recovery-task="'+id+'"]')
 await item.getByRole('button',{name:/^Prepare fixed Recovery/}).click()
 const recovery=await item.getByRole('link',{name:/^Continue .+ Recovery/}).first().getAttribute('href')
 // Fetch, decode and byte-check diagram dependencies even when today's slot is text.
 await p.evaluate(async paths=>{
  for(const src of paths){const image=new Image();image.src=src;await image.decode();if(!image.naturalWidth)throw Error(src)}
 },Object.keys(manifest.files).filter(k=>k.startsWith('qa-staging/science-')&&k.endsWith('.svg')).map(k=>'/'+k))
 for(const href of [daily,recovery]){
  await p.goto(new URL(href,target).href,{waitUntil:'networkidle'})
  const card=p.locator('[data-question-id]').first()
  await card.waitFor()
  assert.equal(await p.evaluate(()=>__luxPrimaryProgressCodec.release),manifest.runtime)
  assert.ok(await card.locator('button:enabled,input:enabled,textarea:enabled').count()>0)
 }
 await Promise.all(requests)
 assert.deepEqual(failures,[])
 console.log(engine.name(),manifest.runtime,'Home, Daily, Recovery, verified resources:',observed.size)
}finally{await b.close()}
