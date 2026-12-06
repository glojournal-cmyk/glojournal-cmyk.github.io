import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {assignment,dailyAnswer,dailyScore} from '../assets/math-study/higher-daily-20261125.js';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const day='2026-12-01';
const keys=assignment(day,day);
assert.equal(new Set(keys.map(([id])=>id)).size,10);
assert.equal(assignment('2026-12-02',day).filter(([id])=>keys.some(([previous])=>previous===id)).length,0);
assert.throws(()=>dailyAnswer(day,keys[0][0],'A',new Date('2026-12-02T00:00Z'),day));
assert.equal(dailyScore(keys.map(([questionId])=>({day,questionId,correct:true})),day,day).submitted,0);
const url='http://127.0.0.1:8765';
async function session(browser,goal,testDay=day,viewport={width:1024,height:1366}){
  const day=testDay;
  const keys=assignment(day);
  const context=await browser.newContext({timezoneId:'Europe/London',viewport,hasTouch:true,isMobile:true,serviceWorkers:'block'});
  async function newPage(){
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date(day+'T17:00:00Z'));
    page.setDefaultTimeout(16000);
    return page;
  }
  try {
    let page=await newPage();
    await page.goto(url+'/');
    await page.waitForFunction(()=>window.__luxStore?.getState().daily?.length>0);
    // Home finishes its own client-side route update (~0.6 s after the plan appears; seen in
    // WebKit). Navigating away before it settles intermittently aborts the next goto.
    await page.waitForFunction(()=>window.__luxAppReady===true);
    await page.waitForLoadState('networkidle');
    await page.goto(url+'/study/maths/higher-practice/?topic=math-y9-indices');
    await page.locator('article[data-question="'+keys[0][0]+'"]').waitFor({state:'attached'});
    assert.equal(await page.locator('article').count(),200);
    assert.equal(await page.locator('article[data-question="'+keys[0][0]+'"] [data-choice]').count(),6);
    await page.locator('#jump').selectOption(keys[0][0]);
    assert.equal(await page.locator('article:visible [data-choice]:disabled').count(),6);
    await page.locator('#switch-mode').click();
    for(const [i,[id,key]] of keys.entries()){
      const card=page.locator('article:visible');
      await card.waitFor();
      assert.equal(await card.getAttribute('data-question'),id);
      assert.equal(await page.locator('#questions article').count(),1);
      assert.equal(await page.locator('#questions [data-choice]').count(),6);
      const selected=i<10-goal?(key==='A'?'B':'A'):key;
      let stale;
      if(i===0&&goal===9){
        stale=await newPage();await stale.goto(page.url());
        await stale.locator('article:visible button').first().waitFor();
      }
      await card.locator('[data-choice="'+selected+'"] b').tap();
      await card.locator('.solution').waitFor();
      assert.match(await page.locator('#progress').innerText(), /Answer saved/);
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
    await Promise.all([page.waitForURL(u=>u.pathname==='/'&&u.origin===url,{waitUntil:'load'}),page.locator('#switch-mode').click()]);
    await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.getState().formalAttemptLog?.filter(a=>a.dailyTaskId==='maths-daily'&&a.bankVersion==='higher-150-20261129').length===10);
    // Reopen Home only after navigation and hydration are settled. Retain
    // all first-answer, visible task and persisted dated record assertions.
    await page.waitForLoadState('networkidle');
    await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>window.__luxAppReady===true);

    await page.waitForFunction(({day,goal})=>{
      const s=window.__luxStore?.getState(), log=s?.dailyLog?.[day];
      return log?.tasks?.length>0 && s.formalAttemptLog?.filter(a=>a.dailyTaskId==='maths-daily').length===10 &&
        s.daily.filter(t=>t.id==='maths-daily'&&t.done===true).length===Number(goal>=9) &&
        log.tasks.filter(t=>t.id==='maths-daily'&&t.done===true).length===Number(goal>=9);
    },{day,goal},{timeout:25000});
    console.log(goal+'/10 confirmed in the student player, Home tasks and dated Daily Record after reload.');
  } finally {await context.close();}
}
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try {
   for(const goal of [8,9,10]) await session(browser,goal);
   for(const viewport of [{width:1024,height:1366},{width:1366,height:1024}]) await session(browser,10,'2026-12-06',viewport);
 }
 finally {await browser.close();}
}
