import {measureFit} from './measure-fit.mjs'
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
 const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:1345,height:695},timezoneId:'Europe/London',serviceWorkers:'block'})
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort())
 const p=await c.newPage(),issues=[]
 p.setDefaultTimeout(30000);p.on('pageerror',err=>issues.push(err.message))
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

 await p.waitForLoadState('networkidle')
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('main img')).filter(e=>e.offsetWidth).every(x=>x.complete))
 if(process.env.CSS)await p.addStyleTag({path:process.env.CSS})
 for(const [width,height]of [[1345,695],[1280,640],[1024,768],[820,1180]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(250)
  const report=await p.evaluate(measureFit)
  console.log('FIT',mode,id,width,JSON.stringify(report))
  if(!report.pass||width===1345)await p.screenshot({path:out+'/'+mode+'-'+id+'-'+width+'.jpg',quality:78})
  if(!report.pass)fail.push([mode,id,width])
 }
 assert.deepEqual(issues,[])
 }catch(err){console.log('FAIL',mode,id,err.message.slice(0,185),p.url().slice(origin.length));fail.push([mode,id]);await p.screenshot({path:out+'/'+mode+'-'+id+'-fail.jpg'}).catch(()=>{})}finally{await c.close()}
}
try{
 for(let i=0;i<rows.length;i+=2)await Promise.all(rows.slice(i,i+2).flatMap(id=>['daily','recovery'].map(m=>check(id,m))))
}finally{await browser.close();server.close()}
assert.deepEqual(fail,[])
