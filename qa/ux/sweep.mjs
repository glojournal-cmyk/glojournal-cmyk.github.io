import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import {serve} from '../continuity/loopback.mjs'
const root=path.resolve(process.env.SITE||'staging/public')
const engine=process.argv[2]||'chromium',stage=process.argv[3]||'before'
const out=path.resolve(process.env.PROOF||'../proof',stage,engine)
fs.mkdirSync(out,{recursive:true})
const sizes={portrait:[820,1180],landscape:[1180,820],desktop:[1440,940]}
const paths=fs.readdirSync(root,{recursive:true}).filter(s=>s.endsWith('index.html')||/^(cloud-backup|emergency-backup|encrypted-backup-restore|import-progress|install|progress-recovery)\.html$/.test(s)).filter(s=>!s.startsWith('repair/')).map(s=>'/'+s.replace('index.html','')).sort()
const extras={daily:'/',review:'/',progress:'/',frenchV:'/study/french/practise/?year=8&mode=y8vocab&topic=all',latinV:'/study/latin/practise/?year=8&mode=y8vocab&topic=all',grammar:'/study/french/practise/?year=8&mode=quick&topic=fr-y8-s01-quick-rules',weak:'/study/physics/practise/?year=8&mode=weak&topic=all',cell:'/study/biology/practise/?year=8&mode=cellstructure&topic=all'}
const routes={home:'/',study:'/study/',french:'/study/french/',biology:'/study/biology/',maths:'/study/maths/',mock:'/study/chemistry/exam-revision/mock/',pet:'/pet/',garden:'/garden/',assessment:'/assessment/',notes:'/notes/',play:'/play/',scholar:'/scholar/',...extras}
for(const s of paths)if(!Object.values(routes).includes(s))routes[s.slice(1).replace(/\/$/,'').replaceAll('/','-')]=s
const {server,origin}=await serve(root)
const browser=await ({chromium,webkit})[engine].launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
const selected=Object.entries(routes).filter(([id])=>!process.env.FILTER||new RegExp(process.env.FILTER).test(id))
const taught=JSON.parse(fs.readFileSync('qa/expansion/taught.json'))
const metric=()=> {
 const norm=s=>(s||'').replace(/\s+/g,' ').trim().slice(0,82)
 const screen=innerWidth
 const seen=e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>=1&&r.height>=1&&s.display!=='none'&&s.visibility==='visible'&&s.opacity!=='0'&&!e.closest('[hidden],[inert]')}
 const pack=e=>{let b=e.getBoundingClientRect();return [e.tagName,norm(e.id||e.className?.toString()),norm(e.getAttribute('aria-label')||e.innerText||e.placeholder||e.title),Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),e.getAttribute('href')||'']}
 const actions=[...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link]')].filter(seen).map(pack)
 const overs=[...document.querySelectorAll('main,section,article,nav,h1,h2,h3,button,a,p,label,textarea,input,select,dialog,[role=dialog],img')].filter(e=>{if(!seen(e))return false;const r=e.getBoundingClientRect();return r.x< -2||r.right>screen+2}).map(pack).slice(0,18)
 return {path:location.pathname+location.search,rootWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,height:document.documentElement.scrollHeight,screen,heading:[...document.querySelectorAll('h1,h2,h3')].filter(seen).slice(0,6).map(pack),actions,tiny:actions.filter(a=>a[5]<33||a[6]<33).length,overs,text:norm(document.body.innerText),ready:!!window.__luxAppReady}
}
async function probe([id,url]){
 const rec={id,url,errors:[],sizes:{}},file=out+'/'+id+'.json'
 if(process.env.RESUME&&fs.existsSync(file))return
 const ctx=await browser.newContext({timezoneId:'Europe/London',hasTouch:true,viewport:{width:820,height:1180},serviceWorkers:'block'})
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin&&r.request().method()==='GET'?r.continue():r.abort())
 await ctx.routeWebSocket('**/*',s=>s.close())
 const p=await ctx.newPage()
 p.on('pageerror',e=>rec.errors.push(e.message.slice(0,144)))
 p.setDefaultTimeout(13000)
 try{
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await p.goto(origin+'/__fixture')
 await p.evaluate(t=>localStorage.setItem('lux-topic-learning-v1',JSON.stringify(t)),taught)
 if(id==='review'){
  await p.goto(origin,{waitUntil:'domcontentloaded'})
  await p.locator('[data-daily-quest]').nth(10).waitFor()
  await p.clock.setFixedTime(new Date('2027-01-06T12:00Z'))
 }
 await p.goto(origin+url,{waitUntil:'domcontentloaded'})
 await p.waitForLoadState('load',{timeout:9000}).catch(()=>{})
 if(url==='/')await p.locator('[data-daily-quest]').nth(10).waitFor()
 if(id==='review')await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
 if(id==='progress')await p.locator('.rpg-import-control-live').first().tap()
 if(id==='daily')await p.locator('[data-daily-quest-id="french-vocab"]').tap()
 if(['grammar','daily','latinV','frenchV'].includes(id))await p.locator('[data-question-id]:visible').first().waitFor()
 await p.waitForTimeout(850)
 for(const [name,[width,height]] of Object.entries(sizes)){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(350)
  rec.sizes[name]=await p.evaluate(metric)
  await p.screenshot({path:out+'/'+id+'-'+name+'.jpg',type:'jpeg',quality:82,animations:'disabled',timeout:8500})
 }
 }catch(e){
 rec.error=e.message.slice(0,180)
 await p.screenshot({path:out+'/'+id+'-error.jpg',type:'jpeg',timeout:2500}).catch(()=>{})
 }finally{fs.writeFileSync(file,JSON.stringify(rec));console.log(id,rec.sizes.portrait?.text,rec.errors.length,rec.error?.slice(0,65)||'');await ctx.close()}
}
try{const batch=Number(process.env.BATCH||2)
for(let i=0;i<selected.length;i+=batch)await Promise.all(selected.slice(i,i+batch).map(probe))
}finally{await browser.close();server.close()}
