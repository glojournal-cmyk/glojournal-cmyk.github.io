import {chromium} from 'playwright'
import {serve} from './rail-server.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {server,origin}=await serve(process.env.SITE||'staging/public')
const b=await chromium.launch()
const p=await b.newPage({viewport:{width:1345,height:695},hasTouch:true})
p.setDefaultTimeout(30000)
try{
 await p.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort())
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await p.goto(origin,{waitUntil:'domcontentloaded'})
 await p.locator('[data-daily-quest-id="weakness-review"]').tap()
 const pane=p.locator('.sg-fixed [data-question-id]').first()
 await pane.waitFor();await p.waitForLoadState('networkidle')
 console.log('route',new URL(p.url()).pathname,await pane.locator('.space-y-2>button').count())
 // Recreate the reported text lengths in the rendered MC layout, not the question bank.
 // Reload the real synthetic assignment before testing any marking.
 const specimen=JSON.parse(fs.readFileSync('content/topics/chem-y8-chemical-analysis.json')).questions.find(q=>q.id==='chem-y8-chemical-analysis-chromatography-baseline-mc')
 assert.ok(specimen)
 await pane.evaluate((el,q)=>{
   if(!el.querySelector('.space-y-2'))throw Error('need multiple choice fixture')
   el.querySelector('h2').textContent=q.prompt
   const opts=q.options
   const instructions=el.querySelector('h2 + p')
   if(instructions)instructions.textContent=q.task.instruction
   const btns=el.querySelectorAll('.space-y-2>button')
   if(btns.length!==4)throw Error('expected four choices')
   btns.forEach((x,i)=>x.textContent=opts[i])
 },specimen)
 if(process.env.PATCH)await p.addStyleTag({path:process.env.PATCH})
 for(const [width,height] of [[1345,695],[1280,720],[1180,820],[1024,768],[1366,640],[1024,600],[820,1180],[1440,900]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(300)
   const data=await p.evaluate(()=>{
     const panel=document.querySelector('.sg-fixed')
     const links=[...panel.querySelectorAll('.space-y-2>button')]
     const bar=document.querySelector('#lux-daily-study-nav').getBoundingClientRect()
     const r=links.at(-1).getBoundingClientRect()
     const hit=el=>{const v=el.getBoundingClientRect();return v.top>=0&&v.bottom<=bar.top&&el.contains(document.elementFromPoint(v.x+v.width/2,v.y+v.height/2))&&v.height>=44&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1}
     return {offset:document.querySelector('.paper-wash').scrollTop,visible:links.filter(hit).length,gap:Math.round(bar.top-r.bottom),exit:hit(panel.querySelector('a[href="/"]')),columns:getComputedStyle(links[0].parentElement).gridTemplateColumns}
   })
   console.log(width,height,JSON.stringify(data))
   if(width===1345||height===600)await p.screenshot({path:'../'+(process.env.TAG||'fit')+width+'.jpg',quality:90})
   if(!process.env.BEFORE){assert.equal(data.visible,4);assert.equal(data.offset,0);assert.equal(data.exit,true)}
 }
 if(!process.env.BEFORE){
  await p.setViewportSize({width:1345,height:695});await p.reload({waitUntil:'domcontentloaded'});await pane.waitFor()
  if(process.env.PATCH)await p.addStyleTag({path:process.env.PATCH})
  const q=await pane.getAttribute('data-question-id')
  await pane.locator('.space-y-2>button').last().tap()
  await p.getByRole('button',{name:'Continue',exact:true}).tap()
  await p.waitForFunction(q=>{const x=document.querySelector('[data-question-id]');return x&&x.dataset.questionId!==q},q)
  assert.equal(new URL(p.url()).searchParams.get('task'),'weakness-review')
  console.log('NEXT_OK')
 }
}finally{await b.close();server?.close()}
