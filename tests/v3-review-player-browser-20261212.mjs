import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
const root=process.cwd(),day='2026-12-12',next='2026-12-13';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(name==='/__ordinary_fixture_seed__'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><title>Isolated synthetic fixture</title>');return}
  if(name.endsWith('/'))name+='index.html';
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep))throw Error('outside root');
  const served=fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
  res.writeHead(200,{'content-type':mime[path.extname(served)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(served));
 }catch{res.writeHead(404);res.end('Not Found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
import {prepareReviewSlotCandidate} from '../assets/v3-review-practice-slot-candidate-20261212.js';
const e=V3_ACADEMIC_WHITELIST.y9.find(e=>e.topicId==='fr-y9-u1-perfect-tense');
const qid=e.concepts[0].ids[0],taskId='due-review';
const prepared=prepareReviewSlotCandidate({state:{today:day,reviews:{[qid]:{due:day}}},day,taskId,subject:e.subject,topicId:e.topicId,reservations:{ready:true,ids:new Set(),concepts:new Set()}});
assert.equal(prepared.eligible,true,prepared.reason);
const task={...prepared.task,title:'Due Review · Year 9',detail:'Approved review fixture',xp:15,assignedLabel:e.title,supplyBlocked:false};
const plan=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[]},[],V3_APPROVED,{});
const fixture=plan.map(t=>t.id===taskId?task:t);
const bank=JSON.parse(fs.readFileSync(path.join(root,'content/topics',e.topicId+'.json'),'utf8'));
const answers=new Map(bank.questions.filter(q=>q.answer?.accepted?.length).map(q=>[q.id,{format:q.format,correct:q.answer.accepted[0]}]));
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage();
  const setup=async(p,date,minute=0)=>p.clock.setFixedTime(new Date(Date.parse(date+'T12:00:00Z')+minute*60000));
  const ready=async p=>p.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
  const stat=()=>page.evaluate(({day,taskId})=>{const s=window.__luxStore.getState();return {task:s.dailyLog?.[day]?.tasks?.find(t=>t.id===taskId),xp:s.xp,mp:JSON.parse(localStorage.getItem("lux-pet-companion-v1")||"{}").masteryPoints??0,daily:s.daily.map(t=>[t.id,t.progress,t.done]),marks:s.formalAttemptLog.filter(e=>e.dailyTaskId===taskId&&(e.day===day&&!e.recoveryFor||e.recoveryFor===day))}},{day,taskId});
  const answer=async(date,i)=>{
   const item=page.locator(date===next?'.pinned-recovery-readable [data-slot-id]':'.lux-practice-view [data-slot-id]').first();await item.waitFor({state:'visible',timeout:30000});
   const q=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),a=answers.get(q);
   assert.ok(a,'Actual bank answer missing '+q);
   await setup(page,date,i+1);
   if(a.format==='mc_single')await item.getByRole('button',{name:a.correct,exact:true}).tap();
   else{await item.locator('textarea').fill(a.correct);await item.getByRole('button',{name:'Check answer',exact:true}).tap()}
   await page.getByText('Well done!',{exact:true}).waitFor({state:'visible',timeout:30000});
   return slot;
  };
  try{
   await setup(page,'2026-12-05');await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.goto(origin+'/__ordinary_fixture_seed__');await setup(page,day);
   await page.evaluate(({day,fixture})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');if(!saved?.state)throw Error('Missing fixture baseline');
    saved.state={...saved.state,today:day,daily:fixture,formalAttemptLog:[],dailyLog:{...saved.state.dailyLog,[day]:{date:day,tasks:fixture,done:0,total:11,complete:false}}};localStorage.setItem(k,JSON.stringify(saved));
   },{day,fixture});
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const initial=await stat();assert.equal(initial.task.approvedReviewSlotVersion,1);
   await page.evaluate(id=>window.__luxStore.getState().bumpDaily(id,1),taskId);
   assert.equal((await stat()).task.progress,0);
   await page.goto(origin+task.href,{waitUntil:'networkidle'});
   const slots=new Set();
   for(let i=0;i<6;i++){
    const slot=await answer(day,i);assert.ok(!slots.has(slot));slots.add(slot);
    const saved=await stat();assert.equal(saved.task.progress,i+1);assert.equal(saved.xp,initial.xp);assert.equal(saved.mp,initial.mp);
    await page.getByRole('button',{name:'Continue',exact:true}).tap();
    if(i===2){await page.close();page=await context.newPage();await setup(page,day,i+2);await page.goto(origin+task.href,{waitUntil:'networkidle'});}
   }
   await page.close();page=await context.newPage();await setup(page,next);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.waitForFunction(d=>window.__luxStore.getState().today===d,next,{timeout:60000});
   assert.equal((await stat()).task.progress,6);
   await page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click();
   await page.locator('#lux-recovery-date').selectOption(day);
   const card=page.locator('#lux-recovery-quests .lux-recovery-item').filter({has:page.locator('strong',{hasText:'Due Review'})});
   await card.getByRole('button',{name:'Prepare fixed Recovery'}).tap();
   const link=card.getByRole('link',{name:/^Continue .+ Recovery/});await link.waitFor({state:'visible',timeout:30000});
   const href=await link.getAttribute('href');await page.goto(new URL(href,origin).href,{waitUntil:'networkidle'});
   const before=(await stat()).daily;
   const recoverySlots=new Set();for(let i=0;i<4;i++){recoverySlots.add(await answer(next,i));await page.getByRole('button',{name:i===3?'View result':'Continue',exact:true}).tap()}
   assert.equal(recoverySlots.size,4);
   await page.getByText('Recovery completed · credited to '+day,{exact:true}).waitFor();
   await page.close();page=await context.newPage();await setup(page,next,20);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const final=await stat();assert.equal(final.task.progress,10);assert.equal(final.task.done,true);assert.equal(final.task.v3RecoveryOriginalCorrect,6);assert.equal(final.task.v3RecoveryExtraSubmitted,0);
   assert.deepEqual(final.daily,before);assert.equal(final.xp,initial.xp);assert.equal(final.mp,initial.mp);
   console.log('REVIEW_UI_RECOVERY_PASS',engine.name(),JSON.stringify({original:6,recovered:4,extras:0,reopened:true}));
  }catch(err){console.error('REVIEW_BROWSER_FAIL',engine.name(),page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
 // Acceptance through the actual Home call site: seed historical evidence,
 // NOT a ready-made task. Verify new dated assignments and actual opening.
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  try{
   const page=await context.newPage();
   const prior='2026-12-11';
   await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
   await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
   await page.goto(origin+'/__ordinary_fixture_seed__');
   const history=V3_ACADEMIC_WHITELIST.y9.filter(e=>e.concepts.length&&e.academicQA==='approved'&&e.taughtVerified===true).map(e=>({id:e.concepts[0].ids[0],subject:e.subject,topicId:e.topicId}));
   await page.evaluate(({history,prior,day})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');
    if(!saved?.state||saved.state.dailyLog?.[day])throw Error('Not an unissued date');
    const journal=history.map((q,i)=>({at:prior+'T10:00:00Z',day:prior,attemptId:'fixture-prior-'+i,questionId:q.id,subject:q.subject,topicId:q.topicId,year:9,mode:'standard',formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,correct:false}));
    saved.state={...saved.state,formalAttemptLog:journal,reviews:Object.fromEntries(history.map(q=>[q.id,{due:day,last:prior,wrong:true,subject:q.subject,topicId:q.topicId}]))};
    localStorage.setItem(k,JSON.stringify(saved));
   },{history,prior,day});
   await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
   await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(d=>{const s=window.__luxStore?.getState();return window.__luxAppReady===true&&s?.today===d&&s.daily?.length===11&&s.dailyLog?.[d]?.tasks?.length===11&&s.daily.every(t=>t.planDate===d)},day,{timeout:60000});
   const result=await page.evaluate(d=>{const s=window.__luxStore.getState();return {daily:s.daily,saved:s.dailyLog[d].tasks}},day);
   assert.equal(result.daily.reduce((n,t)=>n+t.target,0),175);
   for(const id of ['due-review','weakness-review']){
    const task=result.daily.find(t=>t.id===id),saved=result.saved.find(t=>t.id===id);
    if(task.eligibilityVersion!==1){
     const diagnostic=await page.evaluate(async({day,id})=>{
      const {prepareReviewSlotCandidate}=await import('/assets/v3-review-practice-slot-candidate-20261212.js');
      const {V3_ACADEMIC_WHITELIST}=await import('/assets/daily-v3-approved-content-20261122.js');
      const {currentDailyRecoveryReservations}=await import('/assets/recovery-cross-plan-reservations-20261206.js');
      const live=window.__luxStore.getState(),history={...live.dailyLog};
      delete history[day];
      const state={...live,daily:live.daily.filter(t=>t.planDate!==day),dailyLog:history};
      const reservations=currentDailyRecoveryReservations(localStorage,day);
      return {reviewCount:Object.keys(live.reviews||{}).length,priorErrors:(live.formalAttemptLog||[]).filter(e=>e.day<day&&e.correct===false).length,otherTasks:live.daily.map(t=>({id:t.id,topic:t.assignedTopic,year:t.assignedYear})),reservations:{ready:reservations.ready,ids:reservations.ids?.size,concepts:reservations.concepts?.size},candidates:V3_ACADEMIC_WHITELIST.y9.map(e=>({topic:e.topicId,result:prepareReviewSlotCandidate({state,day,taskId:id,subject:e.subject,topicId:e.topicId,reservations,otherTasks:live.daily.filter(t=>t.id!==id)}).reason||'eligible'}))};
     },{day,id});
     console.error('REVIEW_HOME_DIAGNOSTIC',engine.name(),id,JSON.stringify(diagnostic));
    }
    assert.equal(task.eligibilityVersion,1,'Actual Home did not issue '+id+' '+JSON.stringify(task));
    assert.equal(task.progress,0);assert.equal(task.target,10);assert.equal(task.assignedYear,9);
    assert.deepEqual(saved.mixedDailySections,task.mixedDailySections);
    assert.equal(task.mixedDailySections.length,1);
    const part=task.mixedDailySections[0];
    assert.equal(part.subject,task.assignedSubject);
    assert.equal(part.year,9);
    assert.equal(part.target,10);
    assert.equal(part.slots.length,10);
    assert.equal(new Set(part.slots.map(slot=>slot.slotId)).size,10);
    assert.equal(saved.href,task.href);
    await page.goto(origin+task.href,{waitUntil:'networkidle'});
    const first=page.locator('.lux-practice-view [data-slot-id]').first();
    await first.waitFor({state:'visible',timeout:30000});
    assert.equal(await first.getAttribute('data-slot-id'),part.slots[0].slotId);
    console.log('REVIEW_HOME_PASS',engine.name(),JSON.stringify({id,topic:task.assignedTopic,target:task.target,generatedByHome:true}));
   }
  }finally{await context.close();await browser.close()}
 }
}finally{await new Promise(r=>server.close(r))}
