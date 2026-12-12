import assert from 'node:assert/strict';
import {webkit} from 'playwright';
const origin='https://glojournal-cmyk.github.io',day='2026-12-12';
const browser=await webkit.launch();
const context=await browser.newContext({viewport:process.env.ORIENTATION==='portrait'?{width:834,height:1194}:{width:1194,height:834},hasTouch:true,isMobile:true,timezoneId:'Europe/London',serviceWorkers:'block'});
await context.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
let page;
async function reopen(url){
 if(page)await page.close();
 page=await context.newPage();
 await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
 await page.goto(origin+url,{waitUntil:'domcontentloaded'});
}
async function ready(){
 await page.waitForFunction(d=>window.__luxAppReady===true&&window.__luxStore?.getState().today===d&&window.__luxStore.getState().daily?.length===11&&window.__luxStore.getState().daily.every(t=>t.planDate===d),day,{timeout:60000});
}
async function task(id){
 return page.evaluate(id=>{const s=window.__luxStore.getState();return {current:s.daily.find(t=>t.id===id),dated:s.dailyLog?.[s.today]?.tasks?.find(t=>t.id===id),marks:s.formalAttemptLog?.filter(e=>e.day===s.today&&e.dailyTaskId===id&&!e.recoveryFor).length}},id);
}
try{
 await reopen('/');await ready();
 for(const subject of ['french','latin']){
  const id=subject+'-vocab',initial=await task(id);
  assert.equal(initial.current.target,30);assert.equal(initial.current.progress,0);
  const href=initial.current.href;assert.ok(href?.includes('daily=1'));
  await reopen(href);await ready();
  const bank=await page.evaluate(async({subject,day})=>{
   const {loadV3VocabRecoveryPool}=await import('/assets/daily-v3-vocab-recovery-pool-20261206.js');
   return Object.fromEntries((await loadV3VocabRecoveryPool(subject,day)).map(p=>[p.questionId,p.question]));
  },{subject,day});
  const seen=new Set();
  for(let i=0;i<60;i++){
   const before=await task(id);if(before.current.done)break;
   const item=page.locator('.lux-practice-view [data-question-id]').first();
   await item.waitFor({state:'visible',timeout:60000});
   const qid=await item.getAttribute('data-question-id'),q=bank[qid];
   assert.ok(q,'No exact source answer in shared vocabulary pool for '+qid);
   const value=q.answer?.accepted?.[0]??q.answer?.modelAnswer;
   assert.ok(typeof value==='string'&&value.trim(),'No source answer for '+qid);
   const format=await item.getAttribute('data-question-format')||q.format;
   if(format==='mc_single')await item.getByRole('button',{name:value,exact:true}).tap();
   else if(['typed_exact','typed_equivalent','typed_short','controlled_translation','spelling_restore'].includes(format)){
    await item.locator('input:visible,textarea:visible').first().fill(value);
    await item.getByRole('button',{name:/^(Submit|Check answer|Check)$/}).tap();
   }else throw Error('Unsupported actual vocabulary format '+format+' '+qid);
   const advance=page.getByRole('button',{name:/^(Next question|Finish|Save & continue Daily|Continue)$/}).last();
   await advance.waitFor({state:'visible',timeout:45000});
   seen.add(qid);
   await advance.tap();
   await page.waitForFunction(old=>{const e=document.querySelector('.lux-practice-view [data-question-id]');return !e||e.dataset.questionId!==old||!!window.__luxStore?.getState().daily?.some(t=>t.id===new URLSearchParams(location.search).get('task')&&t.done)},qid,{timeout:60000});
   const saved=await task(id);
   console.log('LIVE_VOCAB_STEP',JSON.stringify({subject,i:i+1,qid,progress:saved.current.progress,done:saved.current.done}));
   if(saved.current.done)break;
   if(i===9){
    await reopen(href);await ready();
    const resume=page.getByRole('button',{name:'Continue practice',exact:true});
    if(await resume.isVisible())await resume.tap();
    assert.equal((await task(id)).current.progress,saved.current.progress);
   }
  }
  await reopen('/');await ready();
  const final=await task(id);
  assert.equal(final.current.progress,30);assert.equal(final.current.done,true);
  assert.equal(final.dated.progress,30);assert.equal(final.dated.done,true);
  console.log('LIVE_VOCAB_COMPLETE',JSON.stringify({subject,progress:30,distinctQuestionIds:seen.size,reopened:true}));
 }
}catch(e){console.error('LIVE_VOCAB_QA_FAIL',page?.url(),(await page?.locator('body').innerText().catch(()=>''))?.slice(0,4000));throw e}
finally{await context.close();await browser.close()}
