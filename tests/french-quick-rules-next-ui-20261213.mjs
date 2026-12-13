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
  const fixture=await page.evaluate(exact=>{
   const [key,old]=window.LuxPracticeDrafts.entries().find(([key,d])=>key.includes('fr-y8-s01-quick-rules')&&d.base?.length>=2);
   const next=[{...exact,topicId:'fr-y8-s01-quick-rules'},...old.base.filter(q=>q.id!==exact.id)].slice(0,old.base.length);
   return {key,draft:{...old,base:next,rr:[],j:0,N:'',F:{},R:null,H:[],oe:[],G:null,q:0,ce:false,sessionLog:[],version:1,savedAt:Date.now()+1000}};
  },exact);
  // Leave the active quiz FIRST: its pagehide saves the original cursor.
  // Seed on a neutral same-origin page so that save cannot overwrite the fixture.
  await page.route(base+'/__french_next_fixture__',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated fixture</title>'}));
  await page.goto(base+'/__french_next_fixture__');
  await page.evaluate(async ({key,draft})=>{
   const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('lux-practice-drafts-v2',1);
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   });
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(draft,key);
    tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error);
   });
   db.close();
   sessionStorage.setItem('lux-practice-draft-tab-v2',JSON.stringify({key,record:draft}));
  },fixture);
  const key=fixture.key;
  await page.goto(url,{waitUntil:'domcontentloaded'});
  try{await page.locator('[data-question-id="'+qid+'"]').waitFor({timeout:45000})}
  catch(error){
   console.error('FRENCH_SCREENSHOT_FIXTURE_DIAGNOSTIC '+JSON.stringify(await page.evaluate(key=>({url:location.href,visible:document.querySelector('.lux-practice-view [data-question-id]')?.dataset.questionId,expectedKey:key,entries:window.LuxPracticeDrafts?.entries().map(([k,d])=>({key:k,first:d.base?.[0]?.id,j:d.j,marks:d.sessionLog?.length})),body:document.body.innerText.slice(0,1500)}),key)));
   throw error;
  }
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
