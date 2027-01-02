import {chromium,webkit} from 'playwright'
import {serve} from './rail-server.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {server,origin}=await serve(process.env.SITE||'staging/public'), e=process.argv[2]
const b=await ({chromium,webkit}[e]).launch()
const cases={grammar:'/study/french/practise/?year=8&mode=quick&topic=fr-y8-s01-quick-rules',latin:'/study/latin/practise/?year=8&mode=y8vocab&topic=all',french:'/study/french/practise/?year=8&mode=y8vocab&topic=all',workbook:'/study/physics/thermal/?view=workbook',mock:'/study/physics/thermal/?view=mock',daily:'/',standard:'/',maths:'/study/maths/higher-practice/',mathdaily:'/study/maths/daily/',bio:'/study/biology/school-notes/',latinNotes:'/notes/year9-latin-key-revision-20261120/',physics:'/study/physics/mastery/',latinExam:'/study/latin/november-2026/',exam:'/study/exam-practice/',short:'/scholar-marking-v8/'}
const out=process.env.OUT||'../rail'
fs.mkdirSync(out,{recursive:true})
let fails=0
for(const [id,url]of Object.entries(cases)){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:1180,height:820},serviceWorkers:'block'})
 p.setDefaultTimeout(18000)
 await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 const problems=[];p.on('pageerror',x=>problems.push(x.message))
 try{
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await p.goto(origin+'/__fixture')
 await p.evaluate(t=>localStorage.setItem('lux-topic-learning-v1',JSON.stringify(t)),JSON.parse(fs.readFileSync('qa/expansion/taught.json')))
 await p.goto(origin+url,{waitUntil:'networkidle'})
 if(url==='/')await p.locator('[data-daily-quest-id="'+(id==='daily'?'french-vocab':'y8-standard-a')+'"]').tap()
 if(['grammar','latin','french','workbook','mock','daily','standard'].includes(id))await p.locator('[data-question-id]:visible').first().waitFor()
 else await p.locator('#sg-material-rail').waitFor()
 const rail=p.locator('#lux-daily-study-nav,#sg-material-rail')
 const inspect=async()=>p.evaluate(()=>{
  const n=document.querySelector('#lux-daily-study-nav,#sg-material-rail')
  if(!n)return {missing:true,others:[...document.querySelectorAll('a[href="/"]')].map(a=>[a.parentElement.className,a.getBoundingClientRect().y])}
  let r=n.getBoundingClientRect(),s=getComputedStyle(n),a=[...n.querySelectorAll('a')],miss=a.filter(x=>{let t=x.getBoundingClientRect();return !x.contains(document.elementFromPoint(t.x+t.width/2,t.y+t.height/2))})
  return {pos:s.position,y:Math.round(r.y),bottom:Math.round(innerHeight-r.bottom),count:a.length,miss:miss.length,height:r.height,scroll:scrollY,wide:document.documentElement.scrollWidth-innerWidth}
 })
 for(let [width,height]of [[1180,820],[820,1180],[1024,768],[768,1024]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(450)
  let r=await inspect();console.log(id,width,JSON.stringify(r))
  if(width===1180||width===820)await p.screenshot({path:out+'/'+id+'-'+e+'-'+width+'.jpg',quality:82})
  if(process.env.BEFORE)continue
  assert.ok(r.count===7&&r.bottom>=0&&r.bottom<45&&r.height>=44&&!r.miss&&r.wide<=0)
  await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(330)
  r=await inspect();assert.ok(r.bottom>=0&&r.bottom<45&&!r.miss)
  await p.evaluate(()=>window.scrollTo(0,0))
 }
 if(process.env.BEFORE)continue
 const input=p.locator('[data-question-id] input:visible,[data-question-id] textarea:visible').first()
 if(['grammar','latin','french','workbook','mock','daily','standard'].includes(id)&&await input.isVisible()){
  await input.fill('12');await p.setViewportSize({width:768,height:530});await p.waitForTimeout(300)
  await input.blur();await p.setViewportSize({width:768,height:1024});await p.waitForTimeout(500)
  assert.equal(await input.inputValue(),'12');assert.equal((await inspect()).miss,0)
 }
 const a=rail.locator('a[href="/"]');await a.tap()
 await p.waitForURL(u=>u.pathname==='/')
 await p.locator('[data-daily-quest]').nth(10).waitFor()
 assert.deepEqual(problems,[])
 console.log('HOME_PASS',e,id)
 }catch(x){console.log('FAIL',id,x.message.slice(0,161),problems);fails++}finally{await p.close()}
}
await b.close();server.close();assert.equal(fails,0)
