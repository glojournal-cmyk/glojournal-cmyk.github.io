import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {createServer} from "node:http";
import {chromium,webkit} from "playwright";
const root=process.cwd();
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer((req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  if(name==="/__qa_recovery_lock__"){
   res.writeHead(200,{"content-type":"text/html","cache-control":"no-store"});
   res.end("<!doctype html><title>Isolated recovery lock fixture</title>");return;
  }
  if(name.endsWith("/"))name+="index.html";
  const file=path.resolve(root,"."+name);
  if(!file.startsWith(root+path.sep))throw Error("outside web root");
  const served=fs.statSync(file).isDirectory()?path.join(file,"index.html"):file;
  const buf=fs.readFileSync(served);
  res.writeHead(200,{"content-type":mime[path.extname(served)]||"application/octet-stream","cache-control":"no-store"});
  res.end(buf);
 }catch{res.writeHead(404);res.end("Not Found");}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const origin="http://127.0.0.1:"+server.address().port;
async function openRecovery(page){
 await page.waitForFunction(()=>window.__luxAppReady===true);
 await page.locator(".rpg-nav-live").getByRole("button",{name:"Recovery"}).click();
 await page.locator("#lux-recovery-date").waitFor({state:"visible",timeout:15000});
}
const expectedIds=["french-vocab","latin-vocab","latin-standard","y8-standard-a","y8-standard-b","y8-mastery-a","y8-mastery-b","weakness-review","due-review","year9-light"];
// App-ready means the shell has mounted, not that the asynchronous
// catalogue has replaced the retired startup cards with the dated V2 plan.
async function waitCanonicalV2(page){
 await page.waitForFunction(ids=>{
   const st=window.__luxStore?.getState();
   const tasks=st?.daily;
   return window.__luxAppReady===true&&st.today==="2026-12-05"&&Array.isArray(tasks)&&
     tasks.length===ids.length&&new Set(tasks.map(t=>t.id)).size===ids.length&&
     tasks.every(t=>ids.includes(t.id)&&t.planDate===st.today&&t.dailyV3!==true);
 },expectedIds,{timeout:45000});
}
async function recoverySnapshot(page,date){
 return page.evaluate(date=>{
   const s=window.__luxStore.getState();
   return {history:s.dailyLog[date],today:s.daily.map(t=>({
     id:t.id,progress:t.progress,target:t.target,done:!!t.done,
     planDate:t.planDate,assignedSubject:t.assignedSubject,assignedTopic:t.assignedTopic,
     assignedYear:t.assignedYear,href:t.href
   })).sort((a,b)=>a.id.localeCompare(b.id)),attemptCount:(s.formalAttemptLog||[]).length};
 },date);
}
// Reproduce the reported failure at the real learner-facing route, with a
// fresh isolated context. No test data is written to the production origin.
async function checkBiologyRetry(browser,engine){
 const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:"Europe/London"});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const date="2026-12-04",topic="bio-y9-b1";
 const href="/study/biology/practise?daily=1&locked=1&year=9&mode=standard&task=year9-light&topic="+topic;
 try{
  await page.clock.setFixedTime(new Date("2026-12-05T12:00:00Z"));
  await page.goto(origin+"/",{waitUntil:"networkidle"});
  await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
  await page.evaluate(({date,topic,href})=>{
   const store=window.__luxStore,state=store.getState();
   const task={id:"year9-light",title:"Biology Recovery QA",target:10,progress:0,done:false,assignedSubject:"biology",assignedYear:9,assignedTopic:topic,href};
   store.setState({dailyLog:{...state.dailyLog,[date]:{date,tasks:[task],done:0,total:1,complete:false}}});
  },{date,topic,href});
  await page.waitForFunction(date=>JSON.parse(localStorage.getItem("lux-scholar-garden-v1")||"{}").state?.dailyLog?.[date]?.tasks?.[0]?.assignedTopic==="bio-y9-b1",date);
  await waitCanonicalV2(page);
  const homeBaseline=await recoverySnapshot(page,date);
  let fail=true,blocked=0,loaded=0;
  await page.route("**/content/topics/bio-y9-b1.json*",async route=>{
   if(fail){blocked++;await route.abort("failed");}
   else {loaded++;await route.continue();}
  });
  await page.goto(origin+href+"&recover="+date,{waitUntil:"domcontentloaded"});
  const retry=page.getByRole("button",{name:"Retry loading questions"});
  await retry.waitFor({state:"visible",timeout:45000});
  assert.ok(blocked>0,"must actually fail the assigned Biology bank request");
  assert.equal(await page.locator(".lux-practice-view [data-question-id]").count(),0,"failed assigned bank cannot mount a substitute quiz");
  await waitCanonicalV2(page);
  const before=await recoverySnapshot(page,date);
  assert.deepEqual(before,homeBaseline,"entering Recovery must preserve the settled Home assignment and history");
  // Restore connectivity but do not click immediately. The Retry control
  // must remain visible and the bank must not reload through unrelated
  // catalogue/store updates before the learner chooses to retry.
  fail=false;
  await page.waitForTimeout(800);
  assert.equal(loaded,0,"restored connectivity alone must not silently restart the failed task");
  assert.equal(await retry.isVisible(),true,"Retry remains visible until the learner clicks");
  const oldUrl=page.url();
  await retry.click();
  await page.locator(".lux-practice-view [data-question-id]").first().waitFor({state:"visible",timeout:45000});
  assert.ok(loaded>0,"Retry must request the assigned topic again");
  assert.equal(page.url(),oldUrl,"no sign-out, page navigation or new task needed");
  assert.equal(await page.getByRole("button",{name:"Start a fresh set"}).count(),0,"untouched recovered set is not a resumed draft");
  await waitCanonicalV2(page);
  const after=await recoverySnapshot(page,date);
  assert.deepEqual(after,before,"loading/retrying alone must not award or erase credit");
  assert.deepEqual(errors,[],"retry must not cause uncaught browser exceptions");
  console.log("BIOLOGY_RECOVERY_RETRY_PASS "+engine.name());
 }finally{await context.close();}
}

// Actual app route, production marker and IndexedDB first-mark journal.
// The fixture uses synthetic historical assignments in a fresh context,
// never the student's production profile.
async function checkPinnedV3Recovery(browser,engine){
 const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:"Europe/London"});
 const date="2026-12-06",today="2026-12-07",topic="chem-y9-c7",taskId="y8-standard-b";
 let page=await context.newPage();const errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));
 try{
  await page.goto(origin+"/",{waitUntil:"networkidle"});
  await page.waitForFunction(day=>{
   const st=window.__luxStore?.getState();
   return window.__luxAppReady===true&&st?.today===day&&st.daily?.length===11&&
    st.daily.every(t=>t.planDate===day);
  },today,{timeout:60000});
  await page.evaluate(async({date,today,topic,taskId})=>{
   const {V3_ACADEMIC_WHITELIST}=await import("/assets/daily-v3-approved-content-20261122.js");
   const store=window.__luxStore,live=store.getState(),entry=V3_ACADEMIC_WHITELIST.y9.find(t=>t.topicId===topic);
   const groups=entry.concepts.slice(0,10);
   const task={id:taskId,dailyV3:true,planDate:date,title:"Pinned Recovery QA",target:10,progress:0,done:false,
    assignedSubject:"chemistry",assignedYear:9,assignedTopic:topic,
    href:"/study/chemistry/practise?daily=1&locked=1&year=9&mode=standard&task="+taskId+"&topic="+topic,
    approvedQuestionIds:groups.map(g=>g.ids[0]),approvedConceptByQuestion:Object.fromEntries(groups.map(g=>[g.ids[0],g.conceptId]))};
   store.setState({dailyLog:{...live.dailyLog,[date]:{date,tasks:[task],done:0,total:1,complete:false}}});
  },{date,today,topic,taskId});
  await openRecovery(page);
  await page.locator("#lux-recovery-date").selectOption(date);
  const card=page.locator("#lux-recovery-quests .lux-recovery-item").filter({hasText:"Pinned Recovery QA"});
  await card.getByRole("button",{name:"Prepare fixed Recovery",exact:true}).click();
  const link=card.getByRole("link",{name:/Continue chemistry Recovery/});
  await link.waitFor({state:"visible",timeout:30000});
  const href=await link.getAttribute("href");
  const ids=await page.evaluate(async({date,today,taskId})=>{
   const {readPinnedV3Recovery}=await import("/assets/daily-v3-pinned-recovery-ledger-20261206.js");
   const checked=readPinnedV3Recovery({state:window.__luxStore.getState(),date,today,taskId,storage:localStorage});
   if(!checked.eligible)throw Error(checked.reason);
   return checked.record.allocation.items.map(q=>q.questionId);
  },{date,today,taskId});
  const fixture={href,ids};
  assert.equal(fixture.ids.length,10);
  const raw=JSON.parse(fs.readFileSync(path.join(root,"content/topics/"+topic+".json"),"utf8")).questions;
  const bank=new Map(raw.map(q=>[q.id,q]));
  await page.goto(origin+fixture.href,{waitUntil:"networkidle"});
  const question=()=>page.locator(".pinned-recovery-readable [data-question-id]");
  await question().waitFor({state:"visible",timeout:60000});
  const baseline=await page.evaluate(()=>{
   const st=window.__luxStore.getState();return {daily:st.daily.map(t=>[t.id,t.progress,t.done,t.assignedTopic]),xp:st.xp,mp:st.mp};
  });
  for(let i=0;i<fixture.ids.length;i++){
   const id=fixture.ids[i],q=bank.get(id);
   assert.ok(q?.answer?.accepted?.length,id+" has a real checked answer");
   try{
    await question().waitFor({state:"visible",timeout:30000});
    assert.equal(await question().getAttribute("data-question-id"),id,"exact persisted question order");
    if(q.stimulus?.image){
     const image=question().locator('img');
     assert.equal(await image.getAttribute('src'),q.stimulus.image);
     await page.waitForFunction(()=>{const img=document.querySelector('.pinned-recovery-readable [data-question-id] img');return img?.complete&&img.naturalWidth>0;});
     console.log("RECOVERY_APPROVED_DIAGRAM_PASS",engine.name(),id);
    }
    await page.getByLabel("Your answer",{exact:true}).fill(q.answer.accepted[0]);
   }catch(error){
    console.error('PINNED_V3_CARD_FAILURE',JSON.stringify({engine:engine.name(),index:i,id,stimulus:q.stimulus,url:page.url(),body:(await page.locator('body').innerText().catch(()=> '')).slice(0,4000),errors}));
    throw error;
   }
   await page.getByRole("button",{name:"Check answer",exact:true}).click();
   await page.getByText("Well done!",{exact:true}).waitFor({state:"visible",timeout:30000});
   const credit=await page.evaluate(({date,taskId})=>{
    const s=window.__luxStore.getState();
    return {task:s.dailyLog[date].tasks.find(t=>t.id===taskId),count:s.formalAttemptLog.filter(e=>e.recoveryFor===date&&e.dailyTaskId===taskId).length};
   },{date,taskId});
   assert.equal(credit.count,i+1,"exactly one saved formal answer per item");
   assert.equal(credit.task.done,i===fixture.ids.length-1,"all missing answers required before original-date completion");
   if(i===4){
    await page.close();page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));
    await page.goto(origin+fixture.href,{waitUntil:"networkidle"});
   }else await page.getByRole("button",{name:i===fixture.ids.length-1?"View result":"Continue",exact:true}).click();
  }
  await page.getByText("Recovery completed · credited to "+date,{exact:true}).waitFor({state:"visible",timeout:30000});
  await page.close();page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));
  await page.goto(origin+fixture.href,{waitUntil:"networkidle"});
  await page.getByText("Recovery completed · credited to "+date,{exact:true}).waitFor({state:"visible",timeout:30000});
  const after=await page.evaluate(async({date,taskId})=>{
   const {readMarkedAnswers}=await import("/assets/durable-study-evidence-20261018.js?runtime="+window.__luxPrimaryProgressCodec.release);
   const archived=await readMarkedAnswers(),st=window.__luxStore.getState();
   return {daily:st.daily.map(t=>[t.id,t.progress,t.done,t.assignedTopic]),xp:st.xp,mp:st.mp,
    task:st.dailyLog[date].tasks.find(t=>t.id===taskId),ids:archived.filter(e=>e.recoveryFor===date&&e.dailyTaskId===taskId).map(e=>e.questionId)};
  },{date,taskId});
  assert.deepEqual({daily:after.daily,xp:after.xp,mp:after.mp},baseline,"no current Daily or reward changes");
  assert.equal(after.task.done,true);assert.equal(after.task.progress,10);
  assert.equal(after.task.v3RecoveryExtraSubmitted,0);
  assert.equal(after.ids.length,10);assert.equal(new Set(after.ids).size,10);
  assert.deepEqual(errors,[],"no uncaught browser errors");
  console.log("V3_PINNED_RECOVERY_ROUTE_PASS "+engine.name()+" actual marking, atomic journal, reopen, original date only");
 }finally{await context.close()}
}


async function checkV3VocabularyRecovery(browser,engine,subject){
 const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:"Europe/London"});
 const date="2026-12-06",today="2026-12-07",taskId=subject+"-vocab";
 let page=await context.newPage();const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));
 try{
  await page.goto(origin+"/",{waitUntil:"networkidle"});
  await page.waitForFunction(day=>{
   const st=window.__luxStore?.getState();
   return window.__luxAppReady===true&&st?.today===day&&st.daily?.length===11&&st.daily.every(t=>t.planDate===day);
  },today,{timeout:60000});
  const fixture=await page.evaluate(async({subject,date,taskId})=>{
   const {loadV3VocabRecoveryPool}=await import("/assets/daily-v3-vocab-recovery-pool-20261206.js");
   const pool=await loadV3VocabRecoveryPool(subject,date);
   const unique=year=>[...new Map(pool.filter(p=>p.year===year).map(p=>[p.concept,p])).values()];
   const older=unique(8),newer=unique(9);
   if(older.length<23||newer.length<12)throw Error("Insufficient real vocabulary supply "+subject+" "+older.length+"/"+newer.length);
   const store=window.__luxStore,state=store.getState();
   const earned=[...older.slice(0,15),...newer.slice(0,3)];
   const task={id:taskId,title:"Pinned "+subject+" vocab QA",dailyV3:true,vocabSplit:true,planDate:date,target:30,progress:18,done:false,assignedSubject:subject};
   const splitConcepts=Object.fromEntries(earned.map(p=>[p.concept,true]));
   store.setState({dailyLog:{...state.dailyLog,[date]:{date,tasks:[task],done:0,total:1,complete:false}},
    dailyVocabByDay:{...state.dailyVocabByDay,[date]:{[subject]:{splitConcepts,items:Object.fromEntries(earned.map(p=>[p.questionId,true]))}}}});
   return {older:older.length,newer:newer.length,answers:Object.fromEntries(pool.map(p=>[p.questionId,p.question.answer.accepted[0]]))};
  },{subject,date,taskId});
  await openRecovery(page);await page.locator("#lux-recovery-date").selectOption(date);
  const card=page.locator("#lux-recovery-quests .lux-recovery-item").filter({hasText:"Pinned "+subject+" vocab QA"});
  await card.getByRole("button",{name:"Prepare or continue "+subject+" vocabulary Recovery",exact:true}).click();
  await page.waitForURL(url=>url.searchParams.get("v3recovery")==="1"&&url.searchParams.get("task")===taskId,{timeout:60000});
  const href=await page.evaluate(()=>location.pathname+location.search);
  const question=()=>page.locator(".pinned-recovery-readable [data-question-id]");
  try{await question().waitFor({state:"visible",timeout:60000})}
  catch(error){
   console.error("V3_VOCAB_FIRST_QUESTION_FAILURE",subject,engine.name(),page.url(),await page.locator("body").innerText(),errors);
   throw error;
  }
  const initial=await page.evaluate(({date,subject})=>{
   const state=window.__luxStore.getState();
   const plan=JSON.parse(localStorage.getItem("lux-v3-vocab-recovery-plans-v1"))[date+"|"+subject];
   return {items:plan.items,daily:state.daily.map(t=>[t.id,t.progress,t.done]),todayVocab:state.dailyVocabByDay?.[state.today]||null,xp:state.xp,mp:state.mp};
  },{date,subject});
  assert.equal(initial.items.length,12);
  assert.equal(initial.items.filter(q=>q.year===8&&q.purpose==="missing-credit").length,5);
  assert.equal(initial.items.filter(q=>q.year===9&&q.purpose==="missing-credit").length,7);
  for(let i=0;i<initial.items.length;i++){
   const item=initial.items[i];await question().waitFor({state:"visible",timeout:30000});
   assert.equal(await question().getAttribute("data-question-id"),item.questionId);
   assert.ok(fixture.answers[item.questionId],"actual accepted answer exists");
   await page.getByLabel("Your answer",{exact:true}).fill(fixture.answers[item.questionId]);
   await page.getByRole("button",{name:"Check answer",exact:true}).click();
   await page.getByText("Well done!",{exact:true}).waitFor({state:"visible",timeout:30000});
   if(i===4){
    await page.close();page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));
    await page.goto(origin+href,{waitUntil:"networkidle"});
   }else await page.getByRole("button",{name:i===initial.items.length-1?"View result":"Continue",exact:true}).click();
  }
  await page.getByText("Recovery completed · credited to "+date,{exact:true}).waitFor({state:"visible",timeout:30000});
  await page.close();page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));await page.goto(origin+href,{waitUntil:"networkidle"});
  await page.getByText("Recovery completed · credited to "+date,{exact:true}).waitFor({state:"visible",timeout:30000});
  const after=await page.evaluate(async({date,taskId})=>{
   const {readMarkedAnswers}=await import("/assets/durable-study-evidence-20261018.js?runtime="+window.__luxPrimaryProgressCodec.release);
   const state=window.__luxStore.getState(),journal=await readMarkedAnswers();
   return {daily:state.daily.map(t=>[t.id,t.progress,t.done]),todayVocab:state.dailyVocabByDay?.[state.today]||null,xp:state.xp,mp:state.mp,
    task:state.dailyLog[date].tasks.find(t=>t.id===taskId),marks:journal.filter(e=>e.recoveryFor===date&&e.dailyTaskId===taskId)};
  },{date,taskId});
  assert.deepEqual({daily:after.daily,todayVocab:after.todayVocab,xp:after.xp,mp:after.mp},
    {daily:initial.daily,todayVocab:initial.todayVocab,xp:initial.xp,mp:initial.mp});
  assert.equal(after.task.done,true);assert.equal(after.task.progress,30);assert.equal(after.task.v3RecoveryOlder,20);
  assert.equal(after.task.v3RecoveryNewer,10);assert.equal(after.task.v3RecoveryExtraSubmitted,0);
  assert.equal(after.marks.length,12);assert.equal(new Set(after.marks.map(e=>e.vocabConcept)).size,12);
  assert.ok(after.marks.every(e=>!e.dailyVocab&&e.formal===true&&e.correct===true));
  assert.deepEqual(errors,[]);
  console.log("V3_VOCAB_RECOVERY_ROUTE_PASS "+engine.name()+" "+subject+" real pool "+fixture.older+"/"+fixture.newer+" and reopen, 20+10 without extras, original date only");
 }finally{await context.close()}
}



async function checkPortableRecoveryBackup(browser,engine){
 const date="2026-12-06",today="2026-12-07";
 const options={viewport:{width:1194,height:834},hasTouch:true,timezoneId:"Europe/London"};
 const source=await browser.newContext(options),target=await browser.newContext(options);
 const open=async context=>{
  const p=await context.newPage();await p.clock.setFixedTime(new Date(today+"T12:00:00Z"));
  await p.goto(origin+"/",{waitUntil:"networkidle"});
  await p.waitForFunction(day=>window.__luxAppReady===true&&window.__luxStore?.getState().today===day&&
   window.__luxStore.getState().daily?.length===11&&window.__luxStore.getState().daily.every(t=>t.planDate===day),today,{timeout:60000});
  return p;
 };
 try{
  const from=await open(source);
  const exported=await from.evaluate(async({date,today})=>{
   const {releasedMathsTask}=await import("/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206");
   const {prepareMathsRecovery,scoreMathsRecovery,mathsRecoveryAnswer}=await import("/assets/math-study/higher-recovery-20261206.js");
   const {saveFirstMathsRecoveryAnswer}=await import("/assets/durable-study-evidence-20261018.js?runtime="+window.__luxPrimaryProgressCodec.release);
   const {prepareLatest30DayExport}=await import("/assets/latest-30-day-export-20261023.js?v=1");
   const store=window.__luxStore,live=store.getState(),task=releasedMathsTask(date,[]);
   store.setState({dailyLog:{...live.dailyLog,[date]:{date,tasks:[task],done:0,total:1,complete:false}}});
   const input={state:store.getState(),date,today,storage:localStorage};
   const prepared=prepareMathsRecovery({...input,now:new Date().toISOString()});
   if(!prepared.eligible)throw Error(prepared.reason);
   const first=scoreMathsRecovery(input).remainingItems[0];
   const wrong=first.key==="A"?"B":"A",mark=mathsRecoveryAnswer(input,first.questionId,wrong,new Date().toISOString());
   await saveFirstMathsRecoveryAnswer(mark);
   const data=await prepareLatest30DayExport(()=>store.getState(),()=>store.getState().exportProgress(),{isHydrated:()=>true});
   return {data,mark,first,assignment:prepared.record.assignment};
  },{date,today});
  const payload=JSON.parse(exported.data);
  assert.ok(payload.firstAnswerBackup.answers.some(e=>e.attemptId===exported.mark.attemptId&&e.correct===false));
  assert.ok(payload.v3RecoveryPlans.plans["lux-v3-maths-recovery-plans-v1"][date]);
  await from.close();
  const to=await open(target);
  to.on("dialog",dialog=>dialog.accept());
  // Use the actual Import from Files UI and existing safety-copy flow.
  await to.locator("#daily-backup-file").setInputFiles({name:"portable-recovery.json",mimeType:"application/json",buffer:Buffer.from(exported.data)});
  await to.locator("#daily-restore-apply").waitFor({state:"attached",timeout:30000});
  await to.waitForFunction(()=>document.getElementById("daily-restore-preview")?.hidden===false);
  // Import itself reloads Home after verifying both stores. Wait for that
  // navigation before inspecting evidence or forcing a second reload.
  await Promise.all([to.waitForNavigation({waitUntil:"load",timeout:60000}),to.evaluate(()=>document.getElementById("daily-restore-apply").click())]);
  await to.waitForFunction(async({date,attemptId})=>{
   const {readProtectedFirstAnswers}=await import("/assets/durable-study-evidence-20261018.js?runtime="+window.__luxPrimaryProgressCodec.release);
   return window.__luxAppReady===true&&!!window.__luxStore?.getState().dailyLog?.[date]&&
    (await readProtectedFirstAnswers()).some(e=>e.attemptId===attemptId&&e.correct===false);
  },{date,attemptId:exported.mark.attemptId},{timeout:60000});
  // Close the imported document and open a new one, as a learner would.
  // This avoids racing a second reload against the import navigation in WebKit.
  await to.close();
  const reopened=await open(target);
  const restored=await reopened.evaluate(async({date,today,mark})=>{
   const {readProtectedFirstAnswers,restoreProtectedFirstAnswers}=await import("/assets/durable-study-evidence-20261018.js?runtime="+window.__luxPrimaryProgressCodec.release);
   const {scoreMathsRecovery}=await import("/assets/math-study/higher-recovery-20261206.js");
   const rows=await readProtectedFirstAnswers(),state=window.__luxStore.getState();
   const score=scoreMathsRecovery({state,date,today,storage:localStorage});
   const before=JSON.stringify(rows);
   let conflict=false;try{await restoreProtectedFirstAnswers([{...mark,correct:true,selectedOptionId:mark.selectedOptionId==="A"?"B":"A"}])}
   catch{conflict=true}
   return {eligible:score.eligible,reason:score.reason,submitted:score.submitted,correct:score.correct,remaining:score.remainingItems?.map(q=>q.questionId),
    originalTask:state.dailyLog?.[date]?.tasks?.find(t=>t.id==='maths-daily'),
    savedPlan:JSON.parse(localStorage.getItem('lux-v3-maths-recovery-plans-v1')||'{}')[date]||null,
    mainEvidence:state.formalAttemptLog?.filter(e=>e.attemptId===mark.attemptId),
    complete:score.complete,first:rows.find(e=>e.attemptId===mark.attemptId),conflict,unchanged:before===JSON.stringify(await readProtectedFirstAnswers())};
  },{date,today,mark:exported.mark});
  assert.equal(restored.eligible,true,'Restored Maths Recovery eligibility: '+JSON.stringify(restored));assert.equal(restored.submitted,1);assert.equal(restored.correct,0);
  assert.equal(restored.complete,false);assert.equal(restored.first.correct,false);assert.ok(!restored.remaining.includes(exported.first.questionId));
  assert.equal(restored.conflict,true);assert.equal(restored.unchanged,true);
  console.log("V3_PORTABLE_RECOVERY_BACKUP_PASS "+engine.name()+" real JSON import, independent IndexedDB, first wrong retained and conflict refused");
 }finally{await source.close();await target.close()}
}

async function checkV3MathsRecovery(browser,engine){
 const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:"Europe/London"});
 const date="2026-12-06",today="2026-12-07";
 let page=await context.newPage();const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));
 try{
  await page.goto(origin+"/",{waitUntil:"networkidle"});
  await page.waitForFunction(day=>{
   const st=window.__luxStore?.getState();
   return window.__luxAppReady===true&&st?.today===day&&st.daily?.length===11&&st.daily.every(t=>t.planDate===day);
  },today,{timeout:60000});
  // Hydration can materialise an omitted done flag as false. Compare the
  // semantic completion state, keeping exact task IDs, progress, XP and MP.
  const initial=await page.evaluate(async({date,today})=>{
   const {assignment,releaseForDay,releasedMathsTask}=await import("/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206");
   const store=window.__luxStore,state=store.getState(),keys=assignment(date);
   const marks=keys.slice(0,5).map(([questionId,key],i)=>({
    questionId,selectedOptionId:i===0?(key==='A'?'B':'A'):key,correct:i!==0,day:date,at:date+"T12:00:00Z",
    attemptId:"maths-daily:"+date+":"+questionId,subject:"maths",year:9,dailyTaskId:"maths-daily",bankVersion:releaseForDay(date),
    formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,recoveryFor:null
   }));
   const task=releasedMathsTask(date,marks);
   store.setState({formalAttemptLog:[...(state.formalAttemptLog||[]),...marks],dailyLog:{...state.dailyLog,[date]:{date,tasks:[task],done:0,total:1,complete:false}}});
   return {keys,daily:state.daily.map(t=>[t.id,t.progress,t.done===true]),xp:state.xp,mp:state.mp};
  },{date,today});
  await openRecovery(page);await page.locator("#lux-recovery-date").selectOption(date);
  await page.getByRole("button",{name:"Prepare or continue Maths Recovery",exact:true}).click();
  await page.waitForURL(url=>url.pathname.includes("/maths/higher-practice")&&url.searchParams.get("v3recovery")==="1",{timeout:60000});
  const href=await page.evaluate(()=>location.pathname+location.search);
  const card=()=>page.locator("#questions article:visible");
  try{await card().waitFor({state:"visible",timeout:60000})}
  catch(error){console.error("V3_MATHS_FIRST_QUESTION_FAILURE",engine.name(),page.url(),await page.locator("body").innerText(),errors);throw error}
  const plan=await page.evaluate(date=>JSON.parse(localStorage.getItem("lux-v3-maths-recovery-plans-v1"))[date],date);
  const items=[...initial.keys.slice(5).map(([questionId,key])=>({questionId,key})),...plan.extra];
  assert.equal(items.length,5);assert.equal(plan.extra.length,0);
  for(let i=0;i<items.length;i++){
   const q=items[i];await card().waitFor({state:"visible",timeout:30000});
   assert.equal(await card().getAttribute("data-question"),q.questionId);
   assert.equal(await card().locator("[data-choice]").count(),6);
   await card().locator('[data-choice="'+q.key+'"]').click();
   await card().getByText("Correct. First answer saved.",{exact:true}).waitFor({state:"visible",timeout:30000});
   await card().getByRole("heading",{name:"Worked solution"}).waitFor({state:"visible"});
   if(i===3){
    await page.close();page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));await page.goto(origin+href,{waitUntil:"networkidle"});
   }else await page.getByRole("button",{name:"Continue",exact:true}).click();
  }
  await page.getByText("Recovery completed · credited to "+date,{exact:true}).waitFor({state:"visible",timeout:30000});
  await page.close();page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date(today+"T12:00:00Z"));await page.goto(origin+href,{waitUntil:"networkidle"});
  await page.getByText("Recovery completed · credited to "+date,{exact:true}).waitFor({state:"visible",timeout:30000});
  // Verify persisted credit by returning to the real Home, not importing
  // a router entry on the standalone Maths document.
  await page.goto(origin+"/",{waitUntil:"networkidle"});
  try{
    await page.waitForFunction(date=>{
     const task=window.__luxStore?.getState().dailyLog?.[date]?.tasks?.find(t=>t.id==="maths-daily");
     const persisted=JSON.parse(localStorage.getItem("lux-scholar-garden-v1")||"null")?.state?.dailyLog?.[date]?.tasks?.find(t=>t.id==="maths-daily");
     return window.__luxAppReady===true&&task?.v3RecoveryCompleted===true&&persisted?.v3RecoveryCompleted===true;
    },date,{timeout:60000});
   }catch(error){
    console.error("V3_MATHS_HOME_RECONCILIATION_FAILURE",engine.name(),await page.evaluate(async({date,today})=>{
     const {readMarkedAnswers,mergeMarkedEvidence}=await import("/assets/durable-study-evidence-20261018.js?runtime="+window.__luxPrimaryProgressCodec.release);
     const {scoreMathsRecovery}=await import("/assets/math-study/higher-recovery-20261206.js");
     const state=window.__luxStore?.getState()||{},archive=await readMarkedAnswers();
     const merged=mergeMarkedEvidence(state.formalAttemptLog,archive);
     return {ready:window.__luxAppReady,today:state.today,task:state.dailyLog?.[date]?.tasks?.find(t=>t.id==="maths-daily"),
      durableTask:JSON.parse(localStorage.getItem("lux-scholar-garden-v1")||"null")?.state?.dailyLog?.[date]?.tasks?.find(t=>t.id==="maths-daily"),
      journalCount:archive.filter(e=>e.recoveryFor===date&&e.dailyTaskId==="maths-daily").length,
      liveCount:state.formalAttemptLog?.filter(e=>e.recoveryFor===date&&e.dailyTaskId==="maths-daily").length,
      score:scoreMathsRecovery({state:{...state,formalAttemptLog:merged},date,today,storage:localStorage})};
    },{date,today}),errors);throw error;
   }
  const after=await page.evaluate(async date=>{
   const store=window.__luxStore;
   const {readMarkedAnswers}=await import("/assets/durable-study-evidence-20261018.js?runtime="+window.__luxPrimaryProgressCodec.release);
   const state=store.getState(),journal=await readMarkedAnswers();
   return {daily:state.daily.map(t=>[t.id,t.progress,t.done===true]),xp:state.xp,mp:state.mp,
    task:state.dailyLog[date].tasks.find(t=>t.id==="maths-daily"),marks:journal.filter(e=>e.recoveryFor===date&&e.dailyTaskId==="maths-daily")};
  },date);
  assert.deepEqual({daily:after.daily,xp:after.xp,mp:after.mp},{daily:initial.daily,xp:initial.xp,mp:initial.mp});
  assert.equal(after.task.done,true);assert.equal(after.task.v3RecoveryMathsCorrect,9);assert.equal(after.task.v3RecoveryExtraSubmitted,0);
  assert.equal(after.marks.length,5);assert.equal(new Set(after.marks.map(e=>e.attemptId)).size,5);
  assert.deepEqual(errors,[]);
  console.log("V3_MATHS_RECOVERY_ROUTE_PASS "+engine.name()+" released A-F first answers, worked solution, reopen and 9/10 without extras");
 }finally{await context.close()}
}

try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  try{
   const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:engine===webkit,timezoneId:"Europe/London"});
   const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
   // Historical V2 test: never derive a V3 replacement from wall-clock time.
   await page.clock.setFixedTime(new Date("2026-12-06T12:00:00Z"));
   await page.goto(origin+"/",{waitUntil:"networkidle"});
   await openRecovery(page);
   const date=await page.evaluate(async()=>{
    const {C:store,Ut:todayKey}=await import("/assets/index-BLVOhKhN.js");
    const today=todayKey(),yesterday=new Date(Date.parse(today+"T12:00:00Z")-86400000).toISOString().slice(0,10);
    const log={...(store.getState().dailyLog||{})};delete log[yesterday];
    store.setState({dailyLog:log,recoveryTaskByDay:{},recoveryVocabByDay:{}});
    return yesterday;
   });
   await page.locator("#lux-recovery-date").selectOption(date);
   const initial=await page.evaluate(()=>Object.fromEntries((window.__luxStore.getState().daily||[]).map(t=>[t.id,Number(t.progress)||0])));
   await page.getByRole("button",{name:"Prepare ten recovery tasks"}).click();
   await page.waitForFunction(date=>window.__luxStore?.getState().dailyLog?.[date]?.tasks?.length===10,date);
   const prepared=await page.evaluate(date=>{
    const state=window.__luxStore.getState(),row=state.dailyLog[date];
    return {row,today:Object.fromEntries((state.daily||[]).map(t=>[t.id,Number(t.progress)||0]))};
   },date);
   assert.equal(prepared.row.recoveryFallback,true);
   assert.equal(prepared.row.done,0);
   assert.equal(prepared.row.total,10);
   assert.deepEqual([...prepared.row.tasks.map(t=>t.id)].sort(),[...expectedIds].sort(),"Recovery fallback follows current 10-task syllabus");
   assert.deepEqual(prepared.today,initial,"Preparing yesterday's tasks may not rewrite today's assignment");
   await page.locator("#lux-recovery-date").selectOption(date);
   const link=page.locator('#lux-recovery-quests a[href*="task=latin-standard"]').first();
   await link.waitFor({state:"visible",timeout:15000});
   const href=await link.getAttribute("href");
   assert.ok(href.includes("recover="+date));
   assert.ok(href.includes("task=latin-standard"));
   await page.goto(origin+href,{waitUntil:"networkidle"});
   await page.waitForFunction(()=>typeof window.__luxStore?.getState()?.recordAttempt==="function");
   const result=await page.evaluate(async date=>{
    const store=window.__luxStore,first=store.getState(),
      before=Object.fromEntries((first.daily||[]).map(t=>[t.id,Number(t.progress)||0])),
      assigned=first.dailyLog[date].tasks.find(t=>t.id==="latin-standard");
    for(let i=0;i<10;i++){
      await store.getState().recordAttempt("qa-recover-latin-"+i,true,"latin",{
       formal:true,progressionTask:"latin-standard",dailyTaskId:"latin-standard",
       topicId:assigned.assignedTopic,yearOverride:8
      });
    }
    const updated=store.getState(),row=updated.dailyLog[date];
    return {done:row.tasks.find(t=>t.id==="latin-standard")?.done,completed:row.done,
      before,after:Object.fromEntries((updated.daily||[]).map(t=>[t.id,Number(t.progress)||0]))};
   },date);
   assert.equal(result.done,true,"Ten formal answers must complete the missed Latin Standard task");
   assert.equal(result.completed,1,"Only the genuinely completed Recovery task is credited");
   assert.deepEqual(result.after,result.before,"Recovery must not credit today's Daily Task");
   await page.goto(origin+"/",{waitUntil:"networkidle"});
   await openRecovery(page);
   await page.locator("#lux-recovery-date").selectOption(date);
   const content=await page.locator("#lux-recovery-quests").innerText();
   assert.match(content,new RegExp("Completed ✓ · credited to "+date),"Home Recovery must show the original date credit");
   assert.deepEqual(errors,[],"No browser exceptions");
   console.log("RECOVERY_TEN_TASKS_IPAD_PASS "+engine.name()+" current assignments and date-specific credit");
   await context.close();
   await checkRecoveryWriteLock(browser,engine);
   await checkDailyDraftCollision(browser,engine);
   await checkBiologyRetry(browser,engine);
   await checkPinnedV3Recovery(browser,engine);
   await checkV3VocabularyRecovery(browser,engine,'french');
   await checkV3VocabularyRecovery(browser,engine,'latin');
   await checkPortableRecoveryBackup(browser,engine);
   await checkV3MathsRecovery(browser,engine);
  }finally{await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}

async function checkRecoveryWriteLock(browser,engine){
 const context=await browser.newContext();
 try{
  // Navigate to a static same-origin document with no learner store.
  const first=await context.newPage(),second=await context.newPage();
  await Promise.all([first.goto(origin+"/__qa_recovery_lock__"),second.goto(origin+"/__qa_recovery_lock__")]);
  await first.evaluate(async()=>{
   const {withV3RecoveryWriteLock}=await import("/assets/recovery-cross-plan-reservations-20261206.js");
   window.qaLockResult=withV3RecoveryWriteLock(async()=>{
    localStorage.setItem("qa-lock-owner","first");
    await new Promise(resolve=>{window.qaReleaseLock=resolve});
    return {eligible:true};
   });
  });
  await first.waitForFunction(()=>typeof window.qaReleaseLock==="function");
  const blocked=await second.evaluate(async()=>{
   const {withV3RecoveryWriteLock}=await import("/assets/recovery-cross-plan-reservations-20261206.js");
   return withV3RecoveryWriteLock(()=>{localStorage.setItem("qa-lock-owner","second");return {eligible:true}});
  });
  assert.equal(blocked.eligible,false);assert.equal(blocked.reason,"recovery-write-busy");
  assert.equal(await second.evaluate(()=>localStorage.getItem("qa-lock-owner")),"first");
  assert.equal((await first.evaluate(async()=>{window.qaReleaseLock();return await window.qaLockResult})).eligible,true);
  const next=await second.evaluate(async()=>{
   const {withV3RecoveryWriteLock}=await import("/assets/recovery-cross-plan-reservations-20261206.js");
   return withV3RecoveryWriteLock(()=>{localStorage.setItem("qa-lock-owner","second");return {eligible:true}});
  });
  assert.equal(next.eligible,true);
  assert.equal(await second.evaluate(()=>localStorage.getItem("qa-lock-owner")),"second");
  // Cross-document storage visibility can lag the releasing Web Lock.
  // Still require the other tab to observe the exact new owner.
  await first.waitForFunction(()=>localStorage.getItem("qa-lock-owner")==="second",undefined,{timeout:5000});
  assert.equal(await first.evaluate(()=>localStorage.getItem("qa-lock-owner")),"second");
  console.log("V3_RECOVERY_TWO_TAB_LOCK_PASS "+engine.name());
 }finally{await context.close()}
}

async function checkDailyDraftCollision(browser,engine){
 const context=await browser.newContext();
 const key=JSON.stringify(["biology",9,"locked-task","qa-topic","year9-light","standard","year9-light","","2026-12-07"]);
 try{
  const first=await context.newPage(),second=await context.newPage();
  const open=async page=>{
   await page.goto(origin+"/__qa_recovery_lock__");
   const runtime=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/runtime=(a[0-9]{15})/)[1];
   await page.addScriptTag({url:origin+"/assets/practice-drafts-20261004.js?runtime="+runtime});
   await page.evaluate(()=>globalThis.LuxPracticeDrafts.ready());
  };
  await Promise.all([open(first),open(second)]);
  const base=[{id:"qa1"},{id:"qa2"},{id:"qa3"}],one={questionId:"qa1",correct:true},two={questionId:"qa2",correct:false};
  const older={base,j:0,G:{ok:true},sessionLog:[one],daily:true,planDate:"2026-12-07"};
  const newer={...older,j:1,G:{ok:false},sessionLog:[one,two]};
  const save=(page,draft)=>page.evaluate(({key,draft})=>globalThis.LuxPracticeDrafts.save(key,draft),{key,draft});
  assert.equal(await save(first,older),true);
  assert.equal(await save(first,newer),true);
  assert.equal(await save(second,older),false,"stale second tab must not overwrite two checked answers");
  assert.equal(await save(second,{...newer,sessionLog:[one,{...two,correct:true}]}),false,"conflicting second answer must not overwrite");
  assert.equal(await save(second,{...newer,G:null}),false,"checked feedback cannot disappear at the same cursor");
  const third=await context.newPage();await open(third);
  const saved=await third.evaluate(key=>globalThis.LuxPracticeDrafts.read(key),key);
  assert.deepEqual(saved.sessionLog,[one,two]);assert.equal(saved.j,1);assert.deepEqual(saved.G,{ok:false});
  assert.equal(await save(third,{...newer,j:2,G:null,base:[...base.slice(0,2),{id:"qa4"}]}),true,"safe unchecked replacement can advance");
  console.log("V3_DAILY_DRAFT_COLLISION_PASS "+engine.name());
 }finally{await context.close()}
}
