import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import {prepareMasteryDailyPracticeCandidate,prepareReviewedRetentionCandidate} from '../assets/v3-mastery-practice-family-candidate-20261212.js';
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
const e={topicId:'la-y8-core-verbs',subject:'latin',title:'Core verbs'},taskId='y8-mastery-a';
const prepared=prepareMasteryDailyPracticeCandidate({state:{today:day},day,heldLatinPilot:true,reservations:{ready:true,ids:new Set(),concepts:new Set()},task:{id:taskId,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:e.topicId,target:20,progress:0,done:false}});
assert.equal(prepared.eligible,true,prepared.reason);
const task={...prepared.task,title:'Mastery A · Latin',detail:'Held approved mastery fixture',xp:20,assignedLabel:e.title,supplyBlocked:false};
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
  const stat=()=>page.evaluate(({day,taskId})=>{const s=window.__luxStore.getState();return {task:s.dailyLog?.[day]?.tasks?.find(t=>t.id===taskId),xp:s.xp,mp:s.mp,topicStats:s.topicStats,daily:s.daily.map(t=>[t.id,t.progress,t.done===true,t.href,t.assignedTopic]),marks:s.formalAttemptLog.filter(e=>e.dailyTaskId===taskId&&(e.day===day&&!e.recoveryFor||e.recoveryFor===day))}},{day,taskId});
  const answer=async(date,i)=>{
   const item=page.locator('.lux-practice-view [data-slot-id]').first();await item.waitFor({state:'visible',timeout:30000});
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
   const initial=await stat();assert.equal(initial.task.approvedMasteryPracticeVersion,1);
   await page.evaluate(id=>window.__luxStore.getState().bumpDaily(id,1),taskId);
   assert.equal((await stat()).task.progress,0);
   await page.goto(origin+task.href,{waitUntil:'networkidle'});
   const slots=new Set();
   for(let i=0;i<12;i++){
    const slot=await answer(day,i);assert.ok(!slots.has(slot));slots.add(slot);
    const saved=await stat();assert.equal(saved.task.progress,i+1);assert.equal(saved.xp,initial.xp);assert.equal(saved.mp,initial.mp);
    await page.getByRole('button',{name:'Continue',exact:true}).tap();
    if(i===2){await page.close();page=await context.newPage();await setup(page,day,i+2);await page.goto(origin+task.href,{waitUntil:'networkidle'});}
   }
   await page.close();page=await context.newPage();await setup(page,next);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.waitForFunction(d=>window.__luxStore.getState().today===d,next,{timeout:60000});
   assert.equal((await stat()).task.progress,12);
   await page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click();
   await page.locator('#lux-recovery-date').selectOption(day);
   const card=page.locator('#lux-recovery-quests .lux-recovery-item').filter({has:page.locator('strong',{hasText:'Mastery A'})});
   await card.getByRole('button',{name:'Prepare fixed Recovery'}).tap();
   const link=card.getByRole('link',{name:/^Continue .+ Recovery/});await link.waitFor({state:'visible',timeout:30000});
   const href=await link.getAttribute('href');await page.goto(new URL(href,origin).href,{waitUntil:'networkidle'});
   const before=(await stat()).daily;
   for(let i=0;i<13;i++){await answer(next,i);await page.getByRole('button',{name:i===12?'View result':'Continue',exact:true}).tap()}
   await page.getByText('Recovery completed · credited to '+day,{exact:true}).waitFor();
   await page.close();page=await context.newPage();await setup(page,next,20);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const final=await stat();assert.equal(final.task.progress,20);assert.equal(final.task.done,true);assert.equal(final.task.v3RecoveryOriginalCorrect,12);assert.equal(final.task.v3RecoveryExtraSubmitted,5);
   assert.deepEqual(final.daily,before);assert.equal(final.xp,initial.xp);assert.equal(final.mp,initial.mp);assert.deepEqual(final.topicStats,initial.topicStats);
   console.log('MASTERY_UI_RECOVERY_PASS',engine.name(),JSON.stringify({original:12,recovered:8,extras:5,reopened:true}));
  }catch(err){console.error('MASTERY_BROWSER_FAIL',engine.name(),page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
 // Separate real first-assessment acceptance. A failed first round may
 // still finish Daily by retrying, but must not start retention.
 for(const engine of [chromium,webkit])for(const wrongCount of [3,4]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage();
  const setup=async(p,minute=0)=>p.clock.setFixedTime(new Date(Date.parse(day+'T12:00:00Z')+minute*60000));
  const ready=async p=>p.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
  const status=()=>page.evaluate(({day,taskId,topic})=>{const s=window.__luxStore.getState();return {task:s.dailyLog?.[day]?.tasks?.find(t=>t.id===taskId),mastery:s.topicStats?.[topic]?.masteryV2,xp:s.xp,mp:s.mp}}, {day,taskId,topic:e.topicId});
  try{
   await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.goto(origin+'/__ordinary_fixture_seed__');await setup(page);
   await page.evaluate(({day,fixture,topic})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');if(!saved?.state)throw Error('Missing fixture baseline');
    saved.state={...saved.state,today:day,daily:fixture,formalAttemptLog:[],topicStats:{...saved.state.topicStats,[topic]:{state:'practising',attempted:23,correct:15,masteryV2:{stage:'learning',attempts:[]}}},dailyLog:{...saved.state.dailyLog,[day]:{date:day,tasks:fixture,done:0,total:11,complete:false}}};
    localStorage.setItem(k,JSON.stringify(saved));
   },{day,fixture,topic:e.topicId});
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const initial=await status();assert.equal(initial.mastery.stage,'learning');
   await page.goto(origin+task.href,{waitUntil:'networkidle'});
   const marked=new Set();
   for(let i=0;i<20+wrongCount;i++){
    const item=page.locator('.lux-practice-view [data-slot-id]').first();await item.waitFor({state:'visible',timeout:30000});
    const id=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),a=answers.get(id);
    assert.ok(a&&a.format==='typed_exact');assert.ok(!marked.has(slot));marked.add(slot);
    const wrong=i<wrongCount;
    await setup(page,i+1);
    await item.locator('textarea').fill(wrong?'not a valid answer':a.correct);
    await item.getByRole('button',{name:'Check answer',exact:true}).tap();
    await page.getByText(wrong?'Not quite.':'Well done!',{exact:true}).waitFor({state:'visible',timeout:30000});
    const saved=await status();assert.equal(saved.task.progress,Math.max(0,i+1-wrongCount));
    assert.equal(saved.mastery.stage,i>=19&&wrongCount===3?'check2':'learning');
    assert.equal(saved.xp,initial.xp);assert.equal(saved.mp,initial.mp);
    await page.getByRole('button',{name:'Continue',exact:true}).tap();
    if(i===19){
     await page.close();page=await context.newPage();await setup(page,i+2);await page.goto(origin+task.href,{waitUntil:'networkidle'});await ready(page);
     assert.equal((await status()).mastery.stage,wrongCount===3?'check2':'learning');
    }
   }
   await page.close();page=await context.newPage();await setup(page,30);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const final=await status();assert.equal(final.task.progress,20);assert.equal(final.task.done,true);
   assert.equal(final.mastery.stage,wrongCount===3?'check2':'learning');
   if(wrongCount===3){assert.equal(final.mastery.due,'2026-12-14');assert.equal(final.mastery.passedMasteryAt,day);assert.equal(final.mastery.passedMasteryTarget,20);}
   assert.equal(final.xp,initial.xp);assert.equal(final.mp,initial.mp);
   console.log('MASTERY_UI_FIRST_ASSESSMENT_PASS',engine.name(),JSON.stringify({firstCorrect:20-wrongCount,daily:20,stage:final.mastery.stage,reopened:true}));
  }catch(err){console.error('MASTERY_ASSESSMENT_BROWSER_FAIL',engine.name(),wrongCount,page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
 // Actual browser acceptance for both reviewed recall stages.
 // Keep the first-five academic result independent of the ten-credit Daily.
 for(const engine of [chromium,webkit])for(const stage of ['check2','check7'])for(const wrongCount of [1,2]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage();
  const id='due-review',topic=e.topicId;
  const mastery={stage,sourceFamilyVersion:1,due:day,passedMasteryAt:'2026-12-05',checks:[]};
  const prior={state:'practising',attempted:23,correct:15,masteryV2:mastery};
  const p=prepareReviewedRetentionCandidate({state:{today:day,topicStats:{[topic]:prior}},day,task:{id,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:10,progress:0,done:false,masteryCheck:true},reservations:{ready:true,ids:new Set(),concepts:new Set()}});
  assert.equal(p.eligible,true,p.reason);
  const recall={...p.task,title:'Due Review · Latin recall',xp:15,assignedLabel:e.title};
  const receipt=plan.map(t=>t.id===id?recall:t);
  const setup=async(p,minute=0)=>p.clock.setFixedTime(new Date(Date.parse(day+'T12:00:00Z')+minute*60000));
  const ready=async p=>p.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
  const status=()=>page.evaluate(({day,id,topic})=>{const s=window.__luxStore.getState();return {task:s.dailyLog?.[day]?.tasks?.find(t=>t.id===id),mastery:s.topicStats?.[topic]?.masteryV2,xp:s.xp,mp:s.mp}}, {day,id,topic});
  const expected=wrongCount===2?'needs-reinforcement':stage==='check2'?'check7':'mastered';
  try{
   await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.goto(origin+'/__ordinary_fixture_seed__');await setup(page);
   await page.evaluate(({day,receipt,topic,prior})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');if(!saved?.state)throw Error('Missing fixture baseline');
    saved.state={...saved.state,today:day,daily:receipt,formalAttemptLog:[],topicStats:{...saved.state.topicStats,[topic]:prior},dailyLog:{...saved.state.dailyLog,[day]:{date:day,tasks:receipt,done:0,total:11,complete:false}}};
    localStorage.setItem(k,JSON.stringify(saved));
   },{day,receipt,topic,prior});
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const initial=await status();assert.equal(initial.mastery.stage,stage);
   assert.equal(initial.task.approvedRetentionSlotVersion,1);
   await page.evaluate(id=>window.__luxStore.getState().bumpDaily(id,1),id);
   assert.equal((await status()).task.progress,0);
   await page.goto(origin+recall.href,{waitUntil:'networkidle'});
   const marked=new Set();
   for(let i=0;i<10+wrongCount;i++){
    const item=page.locator('.lux-practice-view [data-slot-id]').first();await item.waitFor({state:'visible',timeout:30000});
    const qid=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),a=answers.get(qid);
    assert.ok(a&&a.format==='typed_exact');assert.ok(!marked.has(slot));marked.add(slot);
    const wrong=i<wrongCount;await setup(page,i+1);
    await item.locator('textarea').fill(wrong?'not a valid answer':a.correct);
    await item.getByRole('button',{name:'Check answer',exact:true}).tap();
    await page.getByText(wrong?'Not quite.':'Well done!',{exact:true}).waitFor({state:'visible',timeout:30000});
    const saved=await status();assert.equal(saved.task.progress,Math.max(0,i+1-wrongCount));
    assert.equal(saved.mastery.stage,i<4?stage:expected);
    assert.equal(saved.xp,initial.xp);assert.equal(saved.mp,initial.mp);
    await page.getByRole('button',{name:'Continue',exact:true}).tap();
    if(i===4){await page.close();page=await context.newPage();await setup(page,i+2);await page.goto(origin+recall.href,{waitUntil:'networkidle'});await ready(page);assert.equal((await status()).mastery.stage,expected);}
   }
   await page.close();page=await context.newPage();await setup(page,20);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const final=await status();assert.equal(final.task.progress,10);assert.equal(final.task.done,true);assert.equal(final.mastery.stage,expected);
   if(expected==='check7')assert.equal(final.mastery.due,'2026-12-17');
   if(expected==='mastered')assert.equal(final.mastery.masteredAt,day);
   assert.equal(final.xp,initial.xp);assert.equal(final.mp,initial.mp);
   console.log('REVIEWED_RETENTION_UI_PASS',engine.name(),JSON.stringify({stage,firstCorrect:5-wrongCount,daily:10,result:expected,reopened:true}));
  }catch(err){console.error('REVIEWED_RETENTION_BROWSER_FAIL',engine.name(),stage,wrongCount,page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
 // Browser Recovery acceptance from an incomplete first-five recall.
 // Seed the following date with a separate, non-conflicting synthetic plan;
 // this tests the player/storage path, not live Home issuance.
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage();
  const id='due-review',topic=e.topicId,prior={state:'practising',attempted:23,correct:15,masteryV2:{stage:'check2',sourceFamilyVersion:1,due:day,passedMasteryAt:'2026-12-10',checks:[]}};
  const prepared=prepareReviewedRetentionCandidate({state:{today:day,topicStats:{[topic]:prior}},day,task:{id,dailyV3:true,planDate:day,assignedSubject:'latin',assignedYear:8,assignedTopic:topic,target:10,progress:0,done:false,masteryCheck:true},reservations:{ready:true,ids:new Set(),concepts:new Set()}});
  assert.equal(prepared.eligible,true,prepared.reason);
  const recall={...prepared.task,title:'Due Review · Latin recall',xp:15,assignedLabel:e.title};
  const receipt=plan.map(t=>t.id===id?recall:t);
  const nextPlan=buildDailyV3({today:next,daily:[],dailyLog:{},formalAttemptLog:[]},[],V3_APPROVED,{}); 
  const setup=async(p,date,minute=0)=>p.clock.setFixedTime(new Date(Date.parse(date+'T12:00:00Z')+minute*60000));
  const ready=async p=>p.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
  const status=()=>page.evaluate(({day,id,topic})=>{const s=window.__luxStore.getState();return {task:s.dailyLog?.[day]?.tasks?.find(t=>t.id===id),mastery:s.topicStats?.[topic]?.masteryV2,xp:s.xp,mp:s.mp,daily:s.daily.map(t=>[t.id,t.progress,t.done===true,t.href,t.assignedTopic])}}, {day,id,topic});
  const answer=async(date,i)=>{
   const item=page.locator('.lux-practice-view [data-slot-id]').first();await item.waitFor({state:'visible',timeout:30000});
   const qid=await item.getAttribute('data-question-id'),a=answers.get(qid);assert.ok(a&&a.format==='typed_exact');
   await setup(page,date,i+1);await item.locator('textarea').fill(a.correct);await item.getByRole('button',{name:'Check answer',exact:true}).tap();
   await page.getByText('Well done!',{exact:true}).waitFor({state:'visible',timeout:30000});
  };
  try{
   await setup(page,'2026-12-05');await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.goto(origin+'/__ordinary_fixture_seed__');await setup(page,day);
   await page.evaluate(({day,receipt,topic,prior})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');if(!saved?.state)throw Error('Missing fixture baseline');
    saved.state={...saved.state,today:day,daily:receipt,formalAttemptLog:[],topicStats:{...saved.state.topicStats,[topic]:prior},dailyLog:{...saved.state.dailyLog,[day]:{date:day,tasks:receipt,done:0,total:11,complete:false}}};
    localStorage.setItem(k,JSON.stringify(saved));
   },{day,receipt,topic,prior});
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);const initial=await status();
   await page.goto(origin+recall.href,{waitUntil:'networkidle'});
   for(let i=0;i<3;i++){await answer(day,i);await page.getByRole('button',{name:'Continue',exact:true}).tap();}
   const original=await status();assert.equal(original.task.progress,3);assert.deepEqual(original.mastery,initial.mastery);
   await page.goto(origin+'/__ordinary_fixture_seed__');await setup(page,next);
   await page.evaluate(({next,nextPlan})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');if(!saved?.state)throw Error('Missing fixture baseline');
    saved.state={...saved.state,today:next,daily:nextPlan,dailyLog:{...saved.state.dailyLog,[next]:{date:next,tasks:nextPlan,done:0,total:11,complete:false}}};localStorage.setItem(k,JSON.stringify(saved));
   },{next,nextPlan});
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   assert.equal((await status()).task.progress,3);
   await page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click();
   await page.locator('#lux-recovery-date').selectOption(day);
   const card=page.locator('#lux-recovery-quests .lux-recovery-item').filter({has:page.locator('strong',{hasText:'Due Review'})});
   await card.getByRole('button',{name:'Prepare fixed Recovery'}).tap();
   const link=card.getByRole('link',{name:/^Continue .+ Recovery/});await link.waitFor({state:'visible',timeout:30000});
   const href=await link.getAttribute('href');await page.goto(new URL(href,origin).href,{waitUntil:'networkidle'});
   const before=(await status()).daily;
   for(let i=0;i<12;i++){await answer(next,i);await page.getByRole('button',{name:i===11?'View result':'Continue',exact:true}).tap();}
   await page.getByText('Recovery completed · credited to '+day,{exact:true}).waitFor();
   await page.close();page=await context.newPage();await setup(page,next,20);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const final=await status();assert.equal(final.task.progress,10);assert.equal(final.task.done,true);assert.equal(final.task.v3RecoveryOriginalCorrect,3);assert.equal(final.task.v3RecoveryExtraSubmitted,5);
   assert.deepEqual(final.mastery,initial.mastery);assert.deepEqual(final.daily,before);assert.equal(final.xp,initial.xp);assert.equal(final.mp,initial.mp);
   console.log('REVIEWED_RETENTION_UI_RECOVERY_PASS',engine.name(),JSON.stringify({original:3,recovered:7,extras:5,stage:final.mastery.stage,reopened:true}));
  }catch(err){console.error('REVIEWED_RETENTION_RECOVERY_BROWSER_FAIL',engine.name(),page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
 // Genuine Home-issued assignment. Only synthetic prior topic coverage is
 // seeded; neither today's tasks nor its receipt is injected.
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage();
  const topic=e.topicId,other='la-y8-nouns-and-dictionary-entries';
  const setup=async(p,date)=>p.clock.setFixedTime(new Date(date+'T12:00:00Z'));
  const ready=async(p,date)=>p.waitForFunction(d=>{const s=window.__luxStore?.getState();return window.__luxAppReady===true&&s?.today===d&&s.daily?.length===11&&s.dailyLog?.[d]?.tasks?.length===11&&s.daily.every(t=>t.planDate===d)},date,{timeout:60000});
  const snapshot=(date)=>page.evaluate(d=>{const s=window.__luxStore.getState();return {daily:s.daily,dated:s.dailyLog[d].tasks,topicStats:s.topicStats,xp:s.xp,mp:s.mp}},date);
  try{
   await setup(page,'2026-12-05');await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
   await page.goto(origin+'/__ordinary_fixture_seed__');
   await page.evaluate(({day,topic,other})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');if(!saved?.state||saved.state.dailyLog?.[day])throw Error('Expected unissued date');
    const covered={coveredAt:'2026-12-05',state:'practising',attempted:12,correct:10,masteryV2:{stage:'learning',attempts:[]}};
    saved.state={...saved.state,topicStats:{[topic]:covered,[other]:covered}};localStorage.setItem(k,JSON.stringify(saved));
   },{day,topic,other});
   await setup(page,day);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page,day);
   const state=await snapshot(day);
   assert.equal(state.daily.reduce((n,t)=>n+t.target,0),175);
   const issued=state.daily.filter(t=>t.approvedMasteryPracticeVersion===1);
   assert.ok(issued.length>=1,'No reviewed Home Mastery: '+JSON.stringify(state.daily.map(t=>[t.id,t.assignedTopic,t.detail])));
   for(const t of issued){
    assert.equal(t.assignedSubject,'latin');assert.equal(t.target,20);assert.equal(t.progress,0);
    assert.deepEqual(state.dated.find(x=>x.id===t.id).approvedSlots,t.approvedSlots);
    await page.goto(origin+t.href,{waitUntil:'networkidle'});
    const first=page.locator('.lux-practice-view [data-slot-id]').first();await first.waitFor({state:'visible',timeout:30000});
    assert.equal(await first.getAttribute('data-slot-id'),t.approvedSlots[0].slotId);
   }
   console.log('REVIEWED_MASTERY_HOME_PASS',engine.name(),JSON.stringify({topics:issued.map(t=>t.assignedTopic),quota:175,generatedByHome:true}));
   // Start a separate fresh day with a synthetic academic due marker
   // (not a synthetic issued task) to verify actual Home recall allocation.
   const dueDay='2026-12-16';
   await page.goto(origin+'/__ordinary_fixture_seed__');
   await page.evaluate(({dueDay,topic})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');
    if(saved.state.dailyLog?.[dueDay])throw Error('Due date already issued');
    const prior=saved.state.topicStats?.[topic]||{};
    saved.state.topicStats={...saved.state.topicStats,[topic]:{...prior,masteryV2:{stage:'check2',sourceFamilyVersion:1,due:dueDay,passedMasteryAt:'2026-12-14',checks:[]}}};
    localStorage.setItem(k,JSON.stringify(saved));
   },{dueDay,topic});
   await setup(page,dueDay);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page,dueDay);
   const due=await snapshot(dueDay),t=due.daily.find(t=>t.id==='due-review');
   assert.equal(t.approvedRetentionSlotVersion,1,JSON.stringify(t));assert.equal(t.assignedTopic,topic);
   assert.equal(due.daily.reduce((n,t)=>n+t.target,0),175);
   assert.deepEqual(due.dated.find(x=>x.id===t.id).approvedSlots,t.approvedSlots);
   await page.goto(origin+t.href,{waitUntil:'networkidle'});
   const first=page.locator('.lux-practice-view [data-slot-id]').first();await first.waitFor({state:'visible',timeout:30000});
   assert.equal(await first.getAttribute('data-slot-id'),t.approvedSlots[0].slotId);
   console.log('REVIEWED_RETENTION_HOME_PASS',engine.name(),JSON.stringify({topic,stage:t.retentionStage,quota:175,generatedByHome:true}));
  }catch(err){console.error('REVIEWED_MASTERY_HOME_FAIL',engine.name(),page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
}finally{await new Promise(r=>server.close(r))}
