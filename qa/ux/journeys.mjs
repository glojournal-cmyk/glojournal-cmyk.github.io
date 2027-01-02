import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from '../continuity/loopback.mjs'
const e=process.argv[2],phase=process.argv[3]||'after',out=(process.env.PROOF||'../proof')+'/'+phase+'/'+e
fs.mkdirSync(out,{recursive:true})
const {server,origin}=await serve(process.env.SITE)
const b=await ({chromium,webkit}[e]).launch(e==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
let failures=0
const taught=JSON.parse(fs.readFileSync('qa/expansion/taught.json'))
const portrait={width:820,height:1180},landscape={width:1180,height:820}
for(const id of ['workbook','paper','chemistry','daily-exit','free','excursion','recovery-close']){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue
 const c=await b.newContext({viewport:portrait,hasTouch:true,isMobile:true,serviceWorkers:'block',timezoneId:'Europe/London'})
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'?r.continue():r.abort())
 const p=await c.newPage(),errors=[]
 p.setDefaultTimeout(15000)
 p.on('pageerror',err=>errors.push(err.message))
 const go=url=>p.goto(origin+url,{waitUntil:'domcontentloaded'})
 const tap=s=>p.locator(s).first().tap()
 const button=name=>p.getByRole('button',{name,exact:true}).first().tap()
 const home=()=>p.locator('[data-daily-quest]').nth(10).waitFor()
 const shot=async suffix=>{
   await p.waitForTimeout(300)
   await p.screenshot({path:out+'/'+id+'-'+suffix+'.jpg',quality:84,type:'jpeg',animations:'disabled'})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'document overflow')
 }
 try{
 await p.clock.setFixedTime(new Date('2027-01-05T12:00Z'))
 await go('/__fixture');await p.evaluate(t=>localStorage.setItem('lux-topic-learning-v1',JSON.stringify(t)),taught)
 if(['workbook','paper'].includes(id)){
  await go('/study/physics/thermal/')
  const mock=id==='paper'
  await tap('a[href="?view='+(mock?'mock':'workbook')+'"]')
  const input=p.locator('article form input, article form textarea').first()
  await input.fill('12');await p.setViewportSize(landscape);assert.equal(await input.inputValue(),'12')
  await p.setViewportSize(portrait)
  if(!mock){
    await button('Save & Continue');await p.waitForURL(/question=/)
    await p.getByRole('link',{name:'Previous question'}).tap()
    await p.waitForURL(/question=1\.1/)
  }
  await p.reload();assert.equal(await input.inputValue(),'12')
  await shot('portrait')
  if(mock){
    const jump=p.locator('main select').first()
    await jump.selectOption({index:await jump.locator('option').count()-1})
    await p.getByRole('button',{name:'Submit Mock Paper'}).waitFor()
    await input.fill('12')
    p.once('dialog',d=>d.dismiss());await button('Submit Mock Paper')
    assert.equal(await input.inputValue(),'12')
    p.once('dialog',d=>d.accept());await button('Submit Mock Paper')
    await p.getByText(/^Mock submitted/).waitFor()
  }else await button('Review mark scheme')
  await shot('review');await p.getByRole('link',{name:'Revision Notes',exact:true}).first().tap()
  await p.getByRole('heading',{name:/Thermal Physics Revision/}).first().waitFor()
 }else if(id==='chemistry'){
  await go('/study/chemistry/exam-revision/mock/');await tap('#start')
  await tap('#next');await tap('#previous');await tap('#back');await tap('#resume')
  for(let i=0;i<12;i++)await tap('#next')
  p.once('dialog',d=>d.dismiss());await tap('#submit')
  await p.locator('#paper:visible').waitFor()
  p.once('dialog',d=>d.accept());await tap('#submit')
  await p.locator('#results:visible').waitFor()
  await shot('results');await tap('#new-paper');await p.locator('#start:visible').waitFor()
 }else if(id==='daily-exit'||id==='free'){
  const daily=id==='daily-exit'
  if(daily){await go('/');await home();await tap('[data-daily-quest-id="french-vocab"]')}
  else{await p.goto(origin+'/study/french/learn?year=8',{waitUntil:'networkidle'});await p.locator('main').first().waitFor();await p.goto(origin+'/study/french/practise/?year=8&mode=y8vocab&topic=all',{waitUntil:'domcontentloaded',referer:origin+'/study/french/learn/?year=8'})}
  const card=p.locator('[data-question-id]:visible').first();await card.waitFor()
  const input=card.locator('input,textarea').first()
  await input.fill('essai');await p.setViewportSize({width:820,height:540});await input.focus()
  await shot('keyboard');await p.setViewportSize(landscape)
  assert.equal(await input.inputValue(),'essai');await input.blur()
  const a=card.locator('a.sg-way')
  assert.equal(await a.getAttribute('href'),daily?'/':'/study/french/learn?year=8')
  await p.waitForTimeout(800);assert.ok((await a.boundingBox()).height>=43)
  await a.tap()
  if(daily)await home();else await p.waitForURL(/french\/learn\/?\?year=8/)
  await p.waitForLoadState('networkidle');console.log('BACK',p.url());await p.goBack();console.log('ARRIVAL',p.url());await card.waitFor();await p.goForward()
  if(daily)await home();else await p.waitForURL(/french\/learn\/?\?year=8/)
 }else if(id==='excursion'){
  await go('/garden/');await p.waitForTimeout(1600);await tap('a[href="/pet/"]:visible');await p.getByText('Choose Pet',{exact:true}).first().waitFor();await p.waitForTimeout(800)
  await tap('a[href^="/scholar"]:visible');await button('Wardrobe');await p.waitForTimeout(500)
  await shot('wardrobe');await tap('a[href="/"]:visible');await home()
 }else{
  await go('/');await home();await p.clock.setFixedTime(new Date('2027-01-06T12:00Z'));await p.reload();await home()
  await p.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).tap()
  const box=p.locator('#lux-recovery-quests');await box.waitFor()
  console.log('controls',await box.locator('button').evaluateAll(els=>els.slice(0,3).map(x=>[x.innerText,x.ariaLabel])))
  await p.locator('#lux-rpg-modal-close').tap();await p.locator('#lux-rpg-modal-close').waitFor({state:'hidden'});await home()
 }
 assert.deepEqual(errors,[]);console.log('PASS',e,id)
 }catch(err){failures++;console.log('FAIL',e,id,err.message.slice(0,660),p.url().slice(20),(await p.locator('body').innerText().catch(()=>'')).slice(0,100));await shot('failure').catch(()=>{})}
 finally{await c.close()}
}
await b.close();server.close();assert.equal(failures,0)
