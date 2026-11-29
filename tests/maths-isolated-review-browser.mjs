import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
const root=process.cwd(), dir='qa-staging/maths-academic-gate-20261129/';
const bank=JSON.parse(fs.readFileSync(dir+'bank-revised40-review.json','utf8')), schedule=JSON.parse(fs.readFileSync(dir+'schedule-revised40.json','utf8'));
const byId=new Map(bank.questions.map(q=>[q.sourceId,q]));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const f=path.resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
  if(!f.startsWith(root+path.sep))throw Error('outside');
  res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});
  res.end(fs.readFileSync(f));
 }catch{res.writeHead(404);res.end('not found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port, results=[];

// Formal player rehearsal only: replace the approval configuration in a fresh,
// isolated browser context. Never persist fixture approval or production credit.
import {DAYS,BANK_SHA256,RELEASE_VERSION} from '../assets/math-study/academic-daily-release-config.js';
const fixtureStart='2026-12-01';
const fixtureDay=n=>new Date(Date.parse(fixtureStart+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const fixtureRows=DAYS.flatMap(d=>d.rows.map(r=>({
 id:r.id,sha256:r.sha256,correctOptionId:r.correctOptionId,gradeBand:'G8',conceptFamily:r.family,
 status:'APPROVED',independent:true,taughtVerified:true,answerVerified:true,distractorsVerified:true,workedSolutionVerified:true,
 reviewer:'SYNTHETIC TEST FIXTURE — NOT APPROVAL',evidence:'Browser rehearsal only',reviewDate:'2026-11-30'
})));
const source=fs.readFileSync('assets/math-study/academic-daily-release-config.js','utf8');
const fixtureSource=source.split('export const RELEASE_APPROVAL=')[0]+'export const RELEASE_APPROVAL='+JSON.stringify({startDate:fixtureStart,bankSHA256:BANK_SHA256,records:fixtureRows})+';';
async function rehearse(browser,name){
 const context=await browser.newContext({viewport:{width:1024,height:1366},isMobile:true,hasTouch:true,timezoneId:'Europe/London'});
 try{
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/assets/math-study/academic-daily-release-config.js',route=>route.fulfill({contentType:'text/javascript',body:fixtureSource}));
  const url=base+'/study/maths/higher-practice/?daily=1';
  const visible=page.locator('#questions article[data-question]:visible');
  const advance=page.locator('#next');
  let total=0,passedDays=0;
  for(const [n,d] of DAYS.entries()){
   const day=fixtureDay(n),target=[0,8,9,10][n%4];
   await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
   await page.goto(url);
   for(const [i,r] of d.rows.entries()){
    await page.waitForFunction(id=>[...document.querySelectorAll('#questions article')].some(a=>!a.hidden&&a.dataset.question===id),r.id);
    assert.equal(await visible.getAttribute('data-question'),r.id);
    assert.equal(await visible.locator('[data-choice]').count(),6);
    assert.equal(await visible.locator('[data-choice] math').count(),6);
    const chosen=i<target?r.correctOptionId:r.correctOptionId==='A'?'B':'A';
    await visible.locator('[data-choice="'+chosen+'"]').click();
    await advance.waitFor({state:'visible'});
    assert.equal(await visible.locator('.result').innerText(),i<target?'Correct. First answer saved.':'Your first choice was '+chosen+'. The correct answer is '+r.correctOptionId+'.');
    assert.equal(await visible.locator('[data-choice]:disabled').count(),6);
    total++;
    if(i===4)await page.reload();else await advance.click();
   }
   await page.waitForFunction(t=>document.getElementById('progress').textContent.includes(t+'/10 correct'),target);
   const result=await page.locator('#progress').innerText();
   assert.equal(result.includes('Counted into today'),target>=9);
   if(target>=9)passedDays++;
   await page.reload();
   await page.waitForFunction(t=>document.getElementById('progress').textContent.includes(t+'/10 correct'),target);
   const verified=await page.evaluate(async({day,version})=>{
    const {readMarkedAnswers}=await import('/assets/durable-study-evidence-20261018.js?maths=20261125');
    const {dailyScore,includeEarnedMaths}=await import('/assets/math-study/higher-daily-20261125.js');
    const receipts=(await readMarkedAnswers()).filter(r=>r.day===day&&r.bankVersion===version);
    const result=dailyScore(receipts,day);
    return {saved:receipts.length,correct:result.correct,credited:includeEarnedMaths([],receipts,day).length,hashes:receipts.every(r=>/^[a-f0-9]{64}$/.test(r.questionSHA256))};
   },{day,version:RELEASE_VERSION});
   assert.deepEqual(verified,{saved:10,correct:target,credited:Number(target>=9),hashes:true});
  }
  // Altered candidate bytes must block the formal player before any question is rendered.
  await page.clock.setFixedTime(new Date(fixtureStart+'T12:00:00Z'));
  await page.route('**/qa-staging/maths-academic-gate-20261129/bank-revised40-review.json',route=>route.fulfill({contentType:'application/json',body:'{}'}));
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelector('#progress').textContent.includes('SHA256 mismatch'));
  assert.equal(await page.locator('#questions').isHidden(),true);
  assert.deepEqual(errors,[]);
  assert.equal(total,150);
  return {browser:name,scoredQuestions:total,passedDays,alteredBankBlocked:true,syntheticApproval:true};
 }finally{await context.close()}
}

try{
 for(const [name,engine] of Object.entries({chromium,webkit})){
  const browser=await engine.launch({headless:true});
  try{
   const context=await browser.newContext({viewport:{width:1024,height:1366},isMobile:true,hasTouch:true,timezoneId:'Europe/London'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const route=base+'/study/maths/academic-review/';
   await page.goto(route);assert.equal(await page.locator('#qa-preview').isHidden(),true);
   await page.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1','QA-PRESERVE-SENTINEL'));
   await page.goto(route+'?qa=1&bank=revised40');
   await page.getByRole('button',{name:'Load latest staged QA preview'}).waitFor();
   let total=0;
   for(const d of schedule.days){
    const rows=d.rows.map(r=>byId.get(r.sourceId));
    await page.locator('select').selectOption(d.day);
    await page.getByRole('button',{name:'Load latest staged QA preview'}).click();
    await page.waitForFunction(id=>window.__mathsQAReviewerState?.().rendered&&document.querySelector('#qa-question').dataset.questionId===id,rows[0].revisionId);
    await context.setOffline(true);
    const inspected=await page.evaluate(rows=>{
     for(const [i,q] of rows.entries()){
      const card=document.querySelector('#qa-question'),buttons=[...card.querySelectorAll('.choice')];
      if(card.dataset.questionId!==q.revisionId||buttons.length!==6)throw Error(q.sourceId);
      for(const b of buttons){const m=b.querySelector('math');if(!m||m.getBoundingClientRect().width<=0||m.getBoundingClientRect().height<=0)throw Error('Invisible '+q.sourceId);}
      const expect=i%2===0;
      buttons.find(b=>(b.dataset.optionId===q.correctOptionId)===expect).click();
      if(card.querySelector('#qa-result').textContent.startsWith('Correct option')!==expect||!buttons.every(b=>b.disabled)||card.querySelectorAll('#qa-solution li').length!==q.workedSolutionSteps.length)throw Error('Bad marking '+q.sourceId);
      card.querySelector('#qa-next').click();
     }
     if(!document.querySelector('#qa-question').hidden)throw Error('Incomplete QA set');
     return window.__mathsQAReviewerState().answers.length;
    },rows);
    assert.equal(inspected,10);total+=inspected;
    await context.setOffline(false);
   }
   assert.equal(total,150);
   await page.route('**/qa-staging/maths-academic-gate-20261129/bank-revised40-review.json',route=>route.fulfill({contentType:'application/json',body:'{"runtimeEligibleCount":200}'}));
   await page.getByRole('button',{name:'Load latest staged QA preview'}).click();
   await page.waitForFunction(()=>document.querySelector('#qa-message').textContent.includes('SHA256 mismatch'));
   assert.equal(await page.locator('#qa-question').isHidden(),true);
   assert.equal(await page.locator('#formal-maths').count(),0);
   assert.deepEqual(await page.evaluate(()=>({value:localStorage.getItem('lux-scholar-garden-v1'),keys:Object.keys(localStorage),session:Object.keys(sessionStorage)})),{value:'QA-PRESERVE-SENTINEL',keys:['lux-scholar-garden-v1'],session:[]});
   assert.deepEqual(errors,[]);
   results.push({browser:name,questions:total,tamperRejected:true,storageUnchanged:true});
   await context.close();
   console.log('MATHS_FORMAL_PLAYER_REHEARSAL '+JSON.stringify(await rehearse(browser,name)));
  }finally{await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve));}
console.log('MATHS_ISOLATED_REVIEW '+JSON.stringify(results));
