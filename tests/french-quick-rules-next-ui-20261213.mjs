import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium,webkit} from 'playwright';
const base=process.env.QA_BASE_URL||'http://127.0.0.1:8777';
const qid='fr-y8-src-frv3-01-0307-passe-compose-with-avoir-identify';
const bank=JSON.parse(fs.readFileSync('content/topics/fr-y8-s01-quick-rules.json','utf8')).questions;
const exact=bank.find(q=>q.id===qid);
assert.equal(exact.answer.accepted[0],'passé composé with avoir');
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  const url=base+'/study/french/practise?year=8&mode=quick&topic=fr-y8-s01-quick-rules';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('.lux-practice-view [data-question-id]',{timeout:45000});
  await page.waitForFunction(()=>window.LuxPracticeDrafts?.entries().some(([key,d])=>key.includes('fr-y8-s01-quick-rules')&&d.base?.length>=2),null,{timeout:20000});
  // Synthetic test profile only: resume the exact MCQ visible in the user
  // screenshot with no pre-awarded marks. No learner backup enters GitHub.
  const key=await page.evaluate(async exact=>{
   const drafts=window.LuxPracticeDrafts;
   const [k,old]=drafts.entries().find(([key,d])=>key.includes('fr-y8-s01-quick-rules')&&d.base?.length>=2);
   const next=[exact,...old.base.filter(q=>q.id!==exact.id)].slice(0,old.base.length);
   if(!(await drafts.save(k,{...old,base:next,rr:[],j:0,N:'',F:{},R:null,H:[],oe:[],G:null,q:0,ce:false,sessionLog:[]})))throw Error('Cannot seed exact screenshot question');
   return k;
  },exact);
  await page.reload();
  await page.locator('[data-question-id="'+qid+'"]').waitFor({timeout:45000});
  await page.getByRole('button',{name:'passé composé with avoir',exact:true}).tap();
  await page.getByText('Well done!',{exact:true}).waitFor({timeout:20000});
  const next=page.getByRole('button',{name:'Next question',exact:true});
  await next.waitFor();
  assert.equal(await next.getAttribute('data-lux-quiz-next'),'true');
  await next.tap();
  await page.waitForFunction(id=>{const q=document.querySelector('.lux-practice-view [data-question-id]');return !!q&&q.dataset.questionId!==id},qid,{timeout:30000});
  await page.waitForFunction(k=>{const d=window.LuxPracticeDrafts.read(k);return d?.j===1&&d.sessionLog?.length===1},key,{timeout:30000});
  const following=await page.locator('.lux-practice-view [data-question-id]').getAttribute('data-question-id');
  await page.reload();
  await page.locator('[data-question-id="'+following+'"]').waitFor({timeout:30000});
  const saved=await page.evaluate(k=>window.LuxPracticeDrafts.read(k),key);
  assert.equal(saved.j,1);assert.equal(saved.sessionLog.length,1);
  assert.equal(saved.sessionLog[0].questionId,qid);
  console.log('FRENCH_SCREENSHOT_NEXT_PASS '+JSON.stringify({engine:engine.name(),qid,following,checked:1,reloaded:true}));
 }finally{await browser.close()}
}
