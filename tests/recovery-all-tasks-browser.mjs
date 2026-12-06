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
   const result=await page.evaluate(date=>{
    const store=window.__luxStore,first=store.getState(),
      before=Object.fromEntries((first.daily||[]).map(t=>[t.id,Number(t.progress)||0])),
      assigned=first.dailyLog[date].tasks.find(t=>t.id==="latin-standard");
    for(let i=0;i<10;i++){
      store.getState().recordAttempt("qa-recover-latin-"+i,true,"latin",{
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
   await checkBiologyRetry(browser,engine);
  }finally{await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
