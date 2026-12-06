import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {assignment} from '../assets/math-study/higher-daily-20261125.js';
import {wordPaperQuestions} from '../assets/math-study/y9-word-papers-bank-20261205.js';
import {release} from '../assets/math-study/y9-word-papers-daily-20261216.js';
const {chromium,webkit}=createRequire(import.meta.url)('playwright');
const day=process.env.WORD_PAPER_DAY||'2026-12-16';
const keys=assignment(day);
const bank=new Map(wordPaperQuestions.map(q=>[q.id,q]));
assert.equal(keys.length,10);assert.ok(keys.every(([id])=>bank.has(id)));
const url=process.env.BASE_URL||'http://127.0.0.1:8765';
async function session(browser,name,goal){
  const context=await browser.newContext({timezoneId:'Europe/London',viewport:{width:1024,height:1366},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  async function newPage(){const page=await context.newPage();await page.clock.setFixedTime(new Date(day+'T17:00:00Z'));page.setDefaultTimeout(20000);return page;}
  try{
    let page=await newPage();
    await page.goto(url+'/');
    await page.waitForFunction(()=>window.__luxStore?.getState().daily?.length>0);
    await page.waitForFunction(()=>window.__luxAppReady===true);
    await page.waitForLoadState('networkidle');
    const homeTask=await page.evaluate(()=>window.__luxStore.getState().daily.find(t=>t.id==='maths-daily'));
    assert.ok(homeTask,'Home has a maths-daily task');
    assert.deepEqual(homeTask.approvedQuestionIds,keys.map(([id])=>id));
    await page.goto(url+'/study/maths/higher-practice/?daily=1');
    let sixSeen=0,imagesSeen=0,mathSeen=0;
    for(const [i,[id,key]] of keys.entries()){
      const card=page.locator('article:visible');
      await card.waitFor();
      assert.equal(await card.getAttribute('data-question'),id);
      const q=bank.get(id);
      assert.equal(await card.locator('[data-choice]').count(),6);
      if(q.image){
        const img=card.locator('figure img');
        await img.waitFor();
        await page.waitForFunction(el=>el.complete&&el.naturalWidth>0,await img.elementHandle());
        const box=await img.boundingBox();assert.ok(box.width>300&&box.height>150,id+' diagram visible '+JSON.stringify(box));
        imagesSeen++;
      }
      if(/\$/.test(q.stem+q.options.map(o=>o.text).join(''))){assert.ok(await card.locator('math').count()>0,id+' MathML');mathSeen++;}
      if(q.options[0].text==='Graph A'){
        assert.deepEqual(await card.locator('[data-choice] > span').allInnerTexts(),['Graph A','Graph B','Graph C','Graph D','Graph E','Graph F']);sixSeen++;
        if(goal===10)await card.screenshot({path:'/tmp/word-paper-six-'+name+'.png'});
      }
      if(i===0&&goal===10)await page.screenshot({path:'/tmp/word-paper-first-'+name+'.png',fullPage:true});
      const selected=i<10-goal?(key==='A'?'B':'A'):key;
      await card.locator('[data-choice="'+selected+'"]').click();
      await card.locator('.solution').waitFor();
      assert.match(await card.locator('.result').innerText(),selected===key?/Correct/:new RegExp('correct answer is '+key));
      assert.ok(await card.locator('.solution li').count()>=3);
      if(i===4){const href=page.url();await page.close();page=await newPage();await page.goto(href);}
      else await page.locator('#next').click();
    }
    assert.equal(sixSeen,1);
    await page.getByText(goal+'/10 correct ·',{exact:false}).waitFor();
    assert.equal((await page.locator('#progress').innerText()).includes('Counted into'),goal>=9);
    // The link starts a full navigation. Wait for Home hydration before
    // reloading; WebKit can interrupt an unfinished navigation otherwise.
    await Promise.all([page.waitForURL(u=>u.pathname==='/'&&u.origin===new URL(url).origin,{waitUntil:'load'}),page.locator('#switch-mode').click()]);
    await page.waitForFunction(r=>window.__luxAppReady===true&&window.__luxStore?.getState().formalAttemptLog?.filter(a=>a.dailyTaskId==='maths-daily'&&a.bankVersion===r).length===10,release);
    await page.waitForLoadState('networkidle');
    await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>window.__luxAppReady===true);

    await page.waitForFunction(({day,goal})=>{
      const s=window.__luxStore?.getState(),log=s?.dailyLog?.[day];
      return log?.tasks?.length>0&&s.formalAttemptLog?.filter(a=>a.dailyTaskId==='maths-daily').length===10&&
        s.daily.filter(t=>t.id==='maths-daily'&&t.done===true).length===Number(goal>=9)&&
        log.tasks.filter(t=>t.id==='maths-daily'&&t.done===true).length===Number(goal>=9);
    },{day,goal},{timeout:25000});
    console.log(name+' '+day+': '+goal+'/10 → '+(goal>=9?'counted':'not counted')+'; diagrams '+imagesSeen+', MathML cards '+mathSeen+', six-panel '+sixSeen+'; Home and dated record agree after reload.');
  } finally {await context.close();}
}
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await engine.launch({headless:true});
  try{for(const goal of [8,9,10])await session(browser,name,goal);}finally{await browser.close();}
}
