import {chromium,webkit} from 'playwright'
import {serve} from '../continuity/loopback.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {server,origin}=await serve(process.env.SITE||'staging/public'),e=process.argv[2]
const b=await ({chromium,webkit}[e]).launch(),out=process.env.OUT||'../quests'
fs.mkdirSync(out,{recursive:true})
const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:1180,height:820}})
const errs=[]
p.on('pageerror',err=>errs.push(err.message))
await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
try{
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await p.goto(origin+'/__fixture')
 await p.evaluate(t=>localStorage.setItem('lux-topic-learning-v1',JSON.stringify(t)),JSON.parse(fs.readFileSync('qa/expansion/taught.json')))
 await p.goto(origin,{waitUntil:'networkidle'})
 await p.locator('[data-daily-quest]').nth(10).waitFor()
 for(const [width,height] of [[1180,820],[820,1180],[1024,768],[768,1024],[1194,834],[1366,1024],[1024,700],[1440,940],[1024,650],[820,1100]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(420)
  assert.equal(await p.locator('.rpg-quests-live .rpg-task-live:not([data-daily-quest])').count(),0)
  assert.equal(await p.locator('.rpg-nav-live a[href^="/assessment"]').count(),1)
  const v=await p.evaluate(()=>{
   const panel=document.querySelector('.rpg-quests-live'),box=panel.getBoundingClientRect()
   const rows=[...panel.querySelectorAll('[data-daily-quest]')]
   const miss=rows.filter(el=>{const r=el.getBoundingClientRect();return r.bottom>box.bottom||r.top<box.top||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})
   const wrapped=rows.filter(el=>{let t=el.querySelector('strong');return t.clientHeight>22||t.scrollWidth>t.clientWidth+1})
   return [rows.length,miss.length,wrapped.map(el=>el.dataset.dailyQuestId),Math.round(box.height),Math.round(rows.at(-1).getBoundingClientRect().bottom-box.bottom),panel.scrollTop]
  })
  console.log(e,width,height,JSON.stringify(v))
  if(v[0]!==11||v[1]||v[2].length||v[5])errs.push([width,height,v])
  await p.screenshot({path:out+'/'+e+'-'+width+'-'+height+'.jpg',quality:86})
 }
 await p.locator('[data-daily-quest]').last().tap()
 await p.waitForURL(u=>u.pathname!=='/')
 console.log('LAST_TASK_OPEN',p.url().split('?')[0].split(origin)[1])
 assert.deepEqual(errs,[])
}finally{await b.close();server.close()}
