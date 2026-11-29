import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
const root=process.cwd(),out='test-results/maths-v31-ipad-qa';
fs.mkdirSync(out,{recursive:true});
const source=JSON.parse(fs.readFileSync('qa-staging/math-v31-original-sample10.json','utf8'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml',
 '.png':'image/png','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
 try{
  const decoded=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const target=path.resolve(root,'.'+(decoded.endsWith('/')?decoded+'index.html':decoded));
  if(!target.startsWith(root+path.sep)&&target!==root)throw Error('outside project');
  if(!fs.existsSync(target)||!fs.statSync(target).isFile())throw Error('missing '+decoded);
  res.writeHead(200,{'content-type':types[path.extname(target)]||'application/octet-stream',
     'cache-control':'no-store'});res.end(fs.readFileSync(target));
 }catch(error){
  if(!res.headersSent){res.writeHead(404);res.end(String(error.message||'not found'));}
  else res.end();
 }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port,results=[];
async function inspect(name,browserType){
 const browser=await browserType.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1024,height:1366},isMobile:true,hasTouch:true,
   timezoneId:'Europe/London'});
 const page=await context.newPage(),errors=[],externalRequests=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith(base+'/'))externalRequests.push(r.url())});
 page.setDefaultTimeout(20000);
 try{
  await page.goto(base+'/study/maths/daily/',{waitUntil:'domcontentloaded'});
  assert.match(await page.locator('body').innerText(),/ACADEMIC QA HOLD/);
  assert.equal(await page.locator('#qa-preview').isHidden(),true);
  const initial=await page.evaluate(()=>({
   keys:Object.keys(localStorage).sort(),attempts:localStorage.getItem('lux-scholar-garden-v1')
  }));
  await page.goto(base+'/study/maths/daily/?qa=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__mathsQAReviewerState?.().rendered===true,null,{timeout:30000});
  const q=page.locator('#qa-question');
  assert.equal(await q.getAttribute('data-question-id'),source.questions[0].id);
  assert.equal(await page.locator('#qa-choices button.choice').count(),6);
  const renderedChoices=await page.locator('#qa-choices .choice').evaluateAll(buttons=>
   buttons.map(button=>{
    const maths=button.getElementsByTagNameNS('http://www.w3.org/1998/Math/MathML','math');
    if(maths.length!==1)return false;
    const bounds=maths[0].getBoundingClientRect();
    return maths[0].childElementCount>0&&bounds.width>0&&bounds.height>0;
   }));
  assert.deepEqual(renderedChoices,Array(6).fill(true),'Every choice must contain visible native MathML');
  // The renderer must keep working after the browser loses network.
  await context.setOffline(true);
  const option=source.questions[0].correctOptionId;
  await page.locator('#qa-choices button[data-option-id="'+option+'"]').click();
  await page.locator('#qa-worked').waitFor({state:'visible'});
  assert.match(await page.locator('#qa-result').innerText(),/Correct option/);
  assert.ok(await page.locator('#qa-solution li').count()>=2);
  await page.locator('#qa-next').click();
  await page.waitForFunction(()=>window.__mathsQAReviewerState?.().index===1&&
    window.__mathsQAReviewerState?.().rendered===true);
  assert.equal(await q.getAttribute('data-question-id'),source.questions[1].id);
  const final=await page.evaluate(()=>({
   keys:Object.keys(localStorage).sort(),attempts:localStorage.getItem('lux-scholar-garden-v1'),
   reviewer:window.__mathsQAReviewerState()
  }));
  assert.deepEqual(externalRequests,[],'Offline native rendering must make no third-party CDN requests');
  assert.deepEqual(final.keys,initial.keys,'QA must never write learner storage');
  assert.equal(final.attempts,initial.attempts,'QA must not change main learner state');
  assert.equal(final.reviewer.answers.length,1);
  assert.equal(final.reviewer.sourceStatus,'QA_ONLY_NOT_APPROVED');
  await page.screenshot({path:out+'/'+name+'-passed.png',fullPage:true});
  await context.setOffline(false);
  await page.goto(base+'/study/maths/daily/?qa=1&bank=revised');
  await page.waitForFunction(()=>window.__mathsQAReviewerState?.().rendered);
  const revised=JSON.parse(fs.readFileSync('qa-staging/math-v311-reviewed-200.json','utf8'));
  await context.setOffline(true);
  const inspected=await page.evaluate(rows=>{
   let markedCorrect=0;
   for(const [index,row] of rows.entries()){
    const card=document.querySelector('#qa-question');
    const buttons=[...card.querySelectorAll('.choice')];
    if(card.dataset.questionId!==row.revisionId||buttons.length!==6)throw Error(row.sourceId);
    const expectCorrect=index%2===0;
    buttons.find(button=>(button.dataset.optionId===row.correctOptionId)===expectCorrect).click();
    const result=card.querySelector('#qa-result').textContent.startsWith('Correct option');
    if(result!==expectCorrect||!buttons.every(button=>button.disabled)||
       card.querySelectorAll('#qa-solution li').length!==row.workedSolutionSteps.length)
     throw Error('Answer or solution mismatch for '+row.sourceId);
    markedCorrect+=Number(result);
    card.querySelector('#qa-next').click();
   }
   return {markedCorrect,answers:window.__mathsQAReviewerState().answers.length,
    finished:document.querySelector('#qa-question').hidden,storage:Object.keys(localStorage).sort()};
  },revised.questions);
  assert.deepEqual(inspected,{markedCorrect:100,answers:200,finished:true,storage:initial.keys});
  // Exercise the exact upgraded reviewer UI and real SHA guard in both engines.
  // The latest exact 100-item scheduled input is now checked into QA staging.
  await context.setOffline(false);
  await page.goto(base+'/study/maths/daily/?qa=1&bank=upgraded');
  await page.locator('input[type=file]').first().waitFor({state:'visible'});
  assert.equal(await page.locator('input[type=file]').count(),3);
  assert.equal(await page.locator('#formal-maths').isHidden(),true);
  for(let i=0;i<3;i++){
   await page.locator('input[type=file]').nth(i).setInputFiles({
    name:['bank.json','candidate_manifest.json','schedule.json'][i],
    mimeType:'application/json',buffer:Buffer.from('{"runtimeEligibleCount":200,"academicQA":"approved"}')
   });
  }
  await page.getByRole('button',{name:'Load verified QA preview'}).click();
  await page.waitForFunction(()=>document.querySelector('#qa-message').textContent.includes('SHA256 mismatch'));
  assert.equal(await page.locator('#qa-question').isHidden(),true);
  assert.equal(await page.locator('#formal-maths').isHidden(),true);
  const rejected=await page.evaluate(async()=>({
   keys:Object.keys(localStorage).sort(),attempts:localStorage.getItem('lux-scholar-garden-v1'),
   sessionKeys:Object.keys(sessionStorage).sort(),reviewer:window.__mathsQAReviewerState()
  }));
  assert.deepEqual(rejected.keys,initial.keys);
  assert.equal(rejected.attempts,initial.attempts);
  assert.deepEqual(rejected.sessionKeys,[]);
  assert.deepEqual(rejected.reviewer.answers,[]);
  assert.equal(rejected.reviewer.sourceStatus,'QA_ONLY_NOT_APPROVED');
  assert.equal(rejected.reviewer.rendered,false);
  await context.setOffline(false);
  await page.goto(base+'/study/maths/daily/?qa=1&bank=qa24');
  await page.waitForFunction(()=>window.__mathsQAReviewerState?.().rendered===true);
  const qa24=JSON.parse(fs.readFileSync('qa-staging/maths-200-qa24-repaired-20261129.json','utf8'));
  assert.equal(qa24.status,'QA24_REPAIRED_PENDING_FULL_ACADEMIC_APPROVAL');
  assert.equal(qa24.review.formalApproval,0);
  assert.equal(qa24.questions.length,200);
  assert.equal(qa24.questions.every(q=>q.dailyEligible===false),true);
  assert.equal(await page.locator('#formal-maths').isHidden(),true);
  assert.equal(await page.locator('#qa-question').getAttribute('data-question-id'),qa24.questions[0].revisionId);
  assert.equal(await page.locator('#qa-choices button.choice').count(),6);
  const qa24Visible=await page.locator('#qa-choices .choice').evaluateAll(buttons=>
   buttons.map(button=>{
    const maths=button.getElementsByTagNameNS('http://www.w3.org/1998/Math/MathML','math');
    if(maths.length!==1)return false;
    const bounds=maths[0].getBoundingClientRect();
    return maths[0].childElementCount>0&&bounds.width>0&&bounds.height>0;
   }));
  assert.deepEqual(qa24Visible,Array(6).fill(true),'QA24 choices must contain visible native MathML');
  assert.match(await page.locator('#qa-message').innerText(),/no score is recorded/);
  const qa24State=await page.evaluate(()=>({
   keys:Object.keys(localStorage).sort(),
   attempts:localStorage.getItem('lux-scholar-garden-v1'),
   sessionKeys:Object.keys(sessionStorage).sort(),
   reviewer:window.__mathsQAReviewerState()
  }));
  assert.deepEqual(qa24State.keys,initial.keys);
  assert.equal(qa24State.attempts,initial.attempts);
  assert.deepEqual(qa24State.sessionKeys,[]);
  assert.equal(qa24State.reviewer.sourceStatus,'QA24_REPAIRED_PENDING_FULL_ACADEMIC_APPROVAL');
  assert.equal(qa24State.reviewer.answers.length,0);
  // Always test the exact staged academic-gate candidate; never silently skip this path.
  const inputDir=process.env.UPGRADED_MATHS_QA_DIR||'qa-staging/maths-academic-gate-20261129';
  let upgradedPositive=0;
  if(inputDir){
   const paths=['bank.json','candidate_manifest.json','schedule.json'].map(f=>path.join(inputDir,f));
   const bank=JSON.parse(fs.readFileSync(paths[0],'utf8'));
   const schedule=JSON.parse(fs.readFileSync(paths[2],'utf8'));
   const byId=new Map(bank.questions.map(q=>[q.sourceId,q]));
   // Return from the historical QA24 archive before testing the latest bank.
   await page.goto(base+'/study/maths/daily/?qa=1&bank=upgraded');
   await page.getByRole('button',{name:'Load latest staged QA preview'}).waitFor({state:'visible'});
   for(const day of schedule.days){
    await page.locator('select').selectOption(day.day);
    const rows=day.rows.map(r=>byId.get(r.sourceId));
    await page.getByRole('button',{name:'Load latest staged QA preview'}).click();
    await page.waitForFunction(id=>window.__mathsQAReviewerState?.().rendered===true&&document.querySelector('#qa-question').dataset.questionId===id,rows[0].revisionId);
    assert.equal(await page.locator('#formal-maths').isHidden(),true);
    const count=await page.evaluate(rows=>{
     for(const [i,q] of rows.entries()){
      const card=document.querySelector('#qa-question'),buttons=[...card.querySelectorAll('.choice')];
      if(card.dataset.questionId!==q.revisionId||buttons.length!==6)throw Error(q.sourceId);
      const expected=i%2===0;
      for(const b of buttons){
       const math=b.querySelector('math');
       if(!math||math.getBoundingClientRect().width<=0||math.getBoundingClientRect().height<=0)throw Error('Invisible formula '+q.sourceId);
      }
      buttons.find(b=>(b.dataset.optionId===q.correctOptionId)===expected).click();
      if(card.querySelector('#qa-result').textContent.startsWith('Correct option')!==expected||
         card.querySelectorAll('#qa-solution li').length!==q.workedSolutionSteps.length||
         !buttons.every(b=>b.disabled))throw Error('Marking mismatch '+q.sourceId);
      card.querySelector('#qa-next').click();
     }
     if(!document.querySelector('#qa-question').hidden)throw Error('Unfinished preview');
     return window.__mathsQAReviewerState().answers.length;
    },rows);
    assert.equal(count,10);upgradedPositive+=count;
   }
   assert.equal(upgradedPositive,100);
   assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).sort()),initial.keys);
   assert.equal(await page.evaluate(()=>localStorage.getItem('lux-scholar-garden-v1')),initial.attempts);
  }
  assert.equal(upgradedPositive,100,'Latest exact bank must be tested');
  assert.deepEqual(errors,[]);
  results.push({browser:name,pass:true,upgradedTamperRejected:true,upgradedPositive,firstQuestion:source.questions[0].id,
    secondQuestion:source.questions[1].id,nativeOfflineMathML:true,storageUnchanged:true});
 }catch(e){
  await page.screenshot({path:out+'/'+name+'-failed.png',fullPage:true}).catch(()=>{});
  const detail={browser:name,pass:false,message:String(e),pageErrors:errors,
    pageText:(await page.locator('body').innerText().catch(()=>''))?.slice(-1300)};
  results.push(detail);console.error('MATHS_V31_IPAD_QA_FAIL',JSON.stringify(detail));
  throw e;
 }finally{await context.close();await browser.close()}
}
try{
 const engines=(process.env.MATHS_BROWSER_ENGINES||'chromium,webkit').split(',').map(s=>s.trim()).filter(Boolean);
 const types={chromium,webkit};
 for(const name of engines){
  if(!types[name])throw Error('Unknown browser '+name);
  await inspect(name,types[name]);
 }
}finally{
 fs.writeFileSync(out+'/report.json',JSON.stringify(results,null,2));
 await new Promise(resolve=>server.close(resolve));
}
console.log('MATHS_V31_IPAD_QA '+JSON.stringify(results));
