import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {assignment,dailyAnswer,dailyScore} from '../dist-164/assets/math-study/higher-daily-20261125.js';
const {webkit:chromium}=createRequire(import.meta.url)('playwright');
const day='2026-12-10';
const keys=assignment(day);
assert.equal(new Set(keys.map(([id])=>id)).size,10);
assert.equal(assignment('2026-12-11').filter(([id])=>keys.some(([previous])=>previous===id)).length,0);
assert.throws(()=>dailyAnswer(day,keys[0][0],'A',new Date('2026-12-11T00:00Z')));
assert.equal(dailyScore(keys.map(([questionId])=>({day,questionId,correct:true})),day).submitted,0);
const browser=await chromium.launch({headless:true,...(process.env.SG_BROWSER_EXECUTABLE?{executablePath:process.env.SG_BROWSER_EXECUTABLE}:{})});
const url='http://127.0.0.1:9118';
async function session(goal){
  const context=await browser.newContext({timezoneId:'Europe/London'});
  if(goal===10){
    // Safari may resume the UI while its main-thread IndexedDB writes stay pending.
    // The worker must commit the first choice to the original shared journal.
    await context.addInitScript(()=>{
      const transaction=IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction=function(names,mode,...options){
        if(this.name==='lux-scholar-answer-evidence-v1'&&mode==='readwrite')
          return {objectStore:()=>({get:()=>({})}),abort(){}};
        return transaction.call(this,names,mode,...options);
      };
    });
  }
  async function newPage(){
    const page=await context.newPage()
    page.on('pageerror',e=>console.log('error',e.stack?.slice(0,220)))
    page.on('console',m=>{if(m.type()==='warning')console.log('warning',m.text().slice(0,105))})
    await page.clock.setFixedTime(new Date(day+'T17:00:00Z'));
    page.setDefaultTimeout(16000);
    return page;
  }
  try {
    let page=await newPage();
    await page.goto(url+'/');
    await page.waitForFunction(()=>window.__luxStore?.getState().daily?.length>0);
    await page.getByRole('link',{name:/Year 9 Higher Maths MCQ/}).waitFor();
    await page.waitForFunction(day=>window.__luxStore.getState().dailyLog?.[day]?.total===11,day);
    assert.deepEqual(await page.evaluate(day=>{
      const s=window.__luxStore.getState(), tasks=s.daily;
      return [tasks.length,tasks.reduce((n,t)=>n+t.target,0),s.dailyLog[day].tasks.length];
    },day),[11,175,11]);
    await page.getByRole('link',{name:/Year 9 Higher Maths MCQ/}).click();
    await page.waitForURL('**/higher-practice/**');
    for(const [i,[id,key]] of keys.entries()){
      const card=page.locator('article:visible');
      await card.waitFor();
      assert.equal(await card.getAttribute('data-question'),id);
      const selected=i<10-goal?(key==='A'?'B':'A'):key;
      let stale;
      if(i===0&&goal===9){
        stale=await newPage();await stale.goto(page.url());
        await stale.locator('article:visible button').first().waitFor();
      }
      await card.locator('[data-choice="'+selected+'"]').click();
      await card.locator('.solution').waitFor();
      if(stale){
        await stale.locator('article:visible [data-choice="'+key+'"]').click();
        await stale.locator('article:visible .solution').waitFor();
        assert.match(await stale.locator('article:visible .result').innerText(),new RegExp('first choice was '+selected));
        await stale.close();
      }
      if(i===2){
        const href=page.url();await page.close();page=await newPage();await page.goto(href);
      }else await page.locator('#next').click();
    }
    await page.getByText(goal+'/10 correct ·',{exact:false}).waitFor();
    assert.equal((await page.locator('#progress').innerText()).includes('Counted into'),goal>=9);
    await page.locator('#switch-mode').click();
    await page.waitForFunction(()=>window.__luxStore?.getState().formalAttemptLog?.filter(a=>a.dailyTaskId==='maths-daily').length===10);
    // Reopen Home and verify both the visible task list and the persisted dated record.
    await page.reload();
    await page.waitForFunction(({day,goal})=>{
      const s=window.__luxStore?.getState(), log=s?.dailyLog?.[day];
      return log?.tasks?.length>0 && s.formalAttemptLog?.filter(a=>a.dailyTaskId==='maths-daily').length===10 &&
        s.daily.filter(t=>t.id==='maths-daily'&&t.done===true).length===Number(goal>=9) &&
        log.tasks.filter(t=>t.id==='maths-daily'&&t.done===true).length===Number(goal>=9);
    },{day,goal},{timeout:25000}).catch(async e=>{
   console.log('failure',goal,await page.evaluate(day=>{
    const s=window.__luxStore?.getState(),disk=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
    const item=t=>[t?.id,t?.progress,t?.done,t?.supplyBlocked]
    const state=x=>[x?.today,x?.formalAttemptLog?.filter(a=>a.dailyTaskId==='maths-daily').map(a=>a.correct),x?.daily?.length,item(x?.daily?.find(t=>t.id==='maths-daily')),item(x?.dailyLog?.[day]?.tasks?.find(t=>t.id==='maths-daily'))]
    return [location.pathname,state(s),state(disk),window.__luxHistoryArchiveError?.message]
   },day));throw e
  });
    console.log(goal+'/10 confirmed in the student player, Home tasks and dated Daily Record after reload.');
  } finally {await context.close();}
}
async function retryOriginalChoice(blockLocal){
 const context=await browser.newContext({timezoneId:'Europe/London'});
 try{
   const page=await context.newPage()
    page.on('pageerror',e=>console.log('error',e.stack?.slice(0,220)))
    page.on('console',m=>{if(m.type()==='warning')console.log('warning',m.text().slice(0,105))})
   await page.clock.setFixedTime(new Date(day+'T17:00:00Z'));
   await page.goto(url+'/study/maths/higher-practice/?daily=1');
   const card=page.locator('article:visible');
   await card.waitFor({timeout:30000});
   // Block IDB and Worker. Exercise the independent local receipt separately.
   await page.evaluate(blockLocal=>{
     const transaction=IDBDatabase.prototype.transaction,NativeWorker=window.Worker;
     const set=Storage.prototype.setItem;
     if(blockLocal)Storage.prototype.setItem=function(k,v){
       if(k==='lux-marked-answer-fallback-v1'||k.startsWith('lux-first-answer-v2:'))throw new DOMException('Injected quota refusal','QuotaExceededError');
       return set.call(this,k,v);
     };
     window.__testRestoreJournal=()=>{Storage.prototype.setItem=set;IDBDatabase.prototype.transaction=transaction;window.Worker=NativeWorker};
     IDBDatabase.prototype.transaction=function(names,mode,...opts){
       if(this.name==='lux-scholar-answer-evidence-v1'&&mode==='readwrite')throw Error('Injected journal write failure');
       return transaction.call(this,names,mode,...opts);
     };
     window.Worker=class {constructor(){throw Error('Injected worker unavailable')}};
   },blockLocal);
   const [id,key]=keys[0],wrong=key==='A'?'B':'A';
   await card.locator('[data-choice="'+wrong+'"]').click();
   const retry=page.getByRole('button',{name:'Retry saving the same answer'});
   if(blockLocal){
   await retry.waitFor({timeout:15000});
   assert.equal(await card.locator('[data-choice]:disabled').count(),6);
   assert.equal(await card.locator('.solution').isVisible(),false);
   await page.evaluate(()=>window.__testRestoreJournal());
   await retry.click();
   }else{
     await card.locator('.solution').waitFor({timeout:15000});
     assert.equal(await retry.isVisible(),false);
     const first=await page.evaluate(([id,day])=>[...JSON.parse(localStorage.getItem('lux-marked-answer-fallback-v1')||'[]'),...Object.keys(localStorage).filter(k=>k.startsWith('lux-first-answer-v2:')).map(k=>JSON.parse(localStorage.getItem(k)))].filter(e=>e.attemptId==='maths-daily:'+day+':'+id),[id,day]);
     assert.equal(first.length,1);
     assert.equal(first[0].selectedOptionId,wrong);
     assert.equal(first[0].correct,false);
     await page.evaluate(()=>window.__testRestoreJournal());
   }
   await card.locator('.solution').waitFor({timeout:30000});
   assert.match(await card.locator('.result').innerText(),new RegExp('first choice was '+wrong));
   await page.reload();
   await page.getByText('Question 2 of 10 · 0 correct',{exact:true}).waitFor({timeout:30000});
   assert.notEqual(await page.locator('article:visible').getAttribute('data-question'),id);
   const proof=await page.evaluate(async day=>{
    const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+window.__luxPrimaryProgressCodec.release);
    const m=await import('/assets/math-study/higher-daily-20261125.js?runtime='+window.__luxPrimaryProgressCodec.release);
    const rows=await j.readMathsMarkedAnswers(day);
    const score=m.dailyScore([...rows,...rows],day);
    return [score.submitted,score.correct,rows.filter(e=>e.dailyTaskId==='maths-daily').length];
   },day);
   assert.deepEqual(proof,[1,0,1]);
   console.log(blockLocal?'MATHS_ORIGINAL_CHOICE_RETRY_PASS':'MATHS_LOCAL_FIRST_PASS');
 }finally{await context.close()}
}
try {for(const goal of [8,9,10]) await session(goal);await retryOriginalChoice(false);await retryOriginalChoice(true);}
finally {await browser.close();}
