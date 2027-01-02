import {chromium,webkit} from 'playwright'
import {serve} from './rail-server.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {server,origin}=await serve(process.env.SITE||'staging/public')
const engine=process.argv[2], browser=await ({chromium,webkit}[engine]).launch()
const all=['y8-standard-a','maths-daily','languages-standard','y8-mastery-a','due-review','french-vocab','y8-standard-b','latin-vocab','weakness-review','y8-mastery-b','year9-light']
const rows=(process.env.ONLY||all.join(',')).split(',')
const day='2027-01-05',out=(process.env.OUT||'../academy')+'/'+engine
fs.mkdirSync(out,{recursive:true})
const fail=[]
async function check(id,mode){
 const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:1180,height:820},timezoneId:'Europe/London',serviceWorkers:'block'})
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort())
 const p=await c.newPage(),issues=[]
 p.setDefaultTimeout(22000);p.on('pageerror',err=>issues.push(err.message))
 try{
 const home=async()=>{await p.goto(origin,{waitUntil:'networkidle'});await p.locator('[data-daily-quest]').nth(10).waitFor()}
 await p.clock.setFixedTime(new Date(day+'T12:00Z'))
 await p.goto(origin+'/__fixture')
 await p.evaluate(t=>localStorage.setItem('lux-topic-learning-v1',JSON.stringify(t)),JSON.parse(fs.readFileSync('qa/expansion/taught.json')))
 await home()
 if(mode==='daily')await p.locator('[data-daily-quest-id="'+id+'"]').tap()
 else{
  await p.clock.setFixedTime(new Date('2027-01-06T12:00Z'));await home()
  const task=await p.evaluate(({day,id})=>__luxStore.getState().dailyLog[day].tasks.find(t=>t.id===id),{day,id})
  await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
  await p.locator('#lux-recovery-date').selectOption(day)
  const row=p.locator('#lux-recovery-quests .lux-recovery-item').filter({has:p.getByText(task.title,{exact:true})}).first()
  if(id.endsWith('-vocab')||id==='maths-daily')await row.getByRole('button',{name:/Prepare or continue/}).tap()
  else{await row.getByRole('button',{name:'Prepare fixed Recovery'}).tap();await row.getByRole('link',{name:/^Continue/}).first().tap()}
 }
 await p.waitForURL(u=>u.pathname!=='/')
 await p.locator('[data-question-id]:visible,article[data-question]:visible,#daily-options button:visible').first().waitFor()
 const selector=mode==='recovery'&&id!=='maths-daily'?'.paper-wash>nav.fixed.inset-x-3.bottom-3':':is(#lux-daily-study-nav,#sg-material-rail)'
 const homeLink=p.locator(selector+' a[href="/"]')
 await homeLink.waitFor()
 for(const [width,height]of [[1180,820],[820,1180]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(430)
   const report=await p.evaluate(selector=>{
    const n=document.querySelector(selector)
    const rails=[...n.querySelectorAll('a')], bad=rails.filter(a=>{const r=a.getBoundingClientRect();return !a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})
    const q=document.querySelector('.sg-fixed,#questions.panel,.sg-question-head')
    const panel=q.matches('.sg-fixed')?q.querySelector('[data-question-id]>h2'):q.id==='questions'?q.querySelector('article:not([hidden]) h2'):q
    const bg=getComputedStyle(panel),src=getComputedStyle(document.querySelector('.paper-wash')||document.body).backgroundImage
    return [rails.length,bad.length,innerHeight-n.getBoundingClientRect().bottom,document.documentElement.scrollWidth-innerWidth,q.className,bg.backgroundColor,bg.backgroundImage.slice(0,78),src.includes('night-academy')]
   },selector)
   console.log('CHECK',mode,id,width,JSON.stringify(report))
   await p.screenshot({path:out+'/'+mode+'-'+id+'-'+width+'.jpg',quality:83})
   assert.ok(report[0]===7&&!report[1]&&report[2]>=0&&report[2]<42&&report[3]===0)
   if(report[4].includes('sg-fixed')){
    assert.ok(report[6].includes('gradient')&&report[7], 'not academy')
    const top=await p.locator('.sg-fixed > div').first().evaluate(el=>getComputedStyle(el).backgroundImage)
    assert.ok(top.includes('gradient'),'no dark heading')
   }
   if(id==='maths-daily'){
     assert.ok(report[6].includes('gradient')&&report[7])
     assert.equal(await p.locator('article[data-question]:visible [data-choice]').count(),6)
     assert.ok(await p.locator('article[data-question]:visible [data-choice]').evaluateAll(xs=>xs.every(a=>{const r=a.getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight-78&&a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})))
     assert.equal(await p.locator('main>a.sg-way').getAttribute('href'),mode==='daily'?'/':'/?recoveryDate='+day)
   }
   const invisible=await p.evaluate(()=>[...document.querySelectorAll('.sg-fixed h1,.sg-fixed h2,.sg-fixed label,.sg-fixed p')].filter(x=>x.offsetWidth&&parseInt(getComputedStyle(x).webkitTextFillColor.match(/\d+/)?.[0])<145).map(x=>x.tagName))
   assert.deepEqual(invisible,[])
 }
 if(id==='maths-daily')await p.locator('main>a.sg-way').tap()
 else await homeLink.tap()
 await p.waitForURL(u=>u.pathname==='/');await p.locator('[data-daily-quest]').nth(10).waitFor()
 if(id==='maths-daily'&&mode==='recovery'){
   await p.locator('#lux-recovery-date:visible').waitFor()
   assert.equal(await p.locator('#lux-recovery-date').inputValue(),day)
 }
 assert.deepEqual(issues,[])
 console.log('PASS',mode,id)
 }catch(err){console.log('FAIL',mode,id,err.message.slice(0,185),p.url().slice(origin.length));fail.push([mode,id]);await p.screenshot({path:out+'/'+mode+'-'+id+'-fail.jpg'}).catch(()=>{})}finally{await c.close()}
}
try{
 for(const id of rows)await Promise.all(['daily','recovery'].map(m=>check(id,m)))
}finally{await browser.close();server.close()}
assert.deepEqual(fail,[])
