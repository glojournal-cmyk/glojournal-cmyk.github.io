import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {createServer} from "node:http";
import {chromium,webkit} from "playwright";
import {counterfactualScienceEntries} from "../scripts/science-standard-b-preview-manifest-20261206.mjs";
import {SCIENCE_STANDARD_B_PAYLOADS as payloads} from "../assets/science-standard-b-candidate-payloads-20261206.js";
import {buildDailyV3,V3_APPROVED} from "../assets/daily-tasks-v3-20261122.js";
import {buildApprovedDailySlots} from "../assets/daily-approved-slot-evidence-20261206.js";
const entries=counterfactualScienceEntries().filter(e=>e.topicId==="bio-y9-b1");
const fixture=JSON.stringify(entries);
let useCounterfactual=true;
const day="2026-12-07";
const plan=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{},reviews:{}},[],{...V3_APPROVED,year9Standard:entries});
const assignment=plan.find(t=>t.id==="y8-standard-b");
assert.ok(assignment?.scienceStandardB&&!assignment.supplyBlocked);
const root=process.cwd();
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer((req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  if(name==="/__science_fixture_seed__"){
   res.writeHead(200,{"content-type":"text/html","cache-control":"no-store"});
   res.end("<!doctype html><title>Isolated browser fixture seed</title>");return;
  }
  // Test-only HTTP response on localhost. Repository release switch is untouched.
  if(useCounterfactual&&name==="/assets/science-standard-b-release-20261206.js"){
   res.writeHead(200,{"content-type":"text/javascript","cache-control":"no-store"});
   res.end("export const RELEASED_SCIENCE_STANDARD_B="+fixture+";");
   return;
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

async function snapshot(page){
 return page.evaluate(({day,ids})=>{
  const s=window.__luxStore.getState();
  const rows=(s.formalAttemptLog||[]).filter(x=>x.day===day&&x.dailyTaskId==="y8-standard-b"&&ids.includes(String(x.questionId).split("@")[0]));
  const task=s.daily.find(t=>t.id==="y8-standard-b");
  return {rows,task:{progress:task?.progress,done:task?.done,approvedQuestionIds:task?.approvedQuestionIds,scienceReleaseId:task?.scienceReleaseId}};
 },{day,ids:assignment.approvedQuestionIds});
}
async function waitCount(page,n){
 await page.waitForFunction(({day,ids,n})=>{
  const s=window.__luxStore?.getState();
  return s?.formalAttemptLog?.filter(x=>x.day===day&&x.dailyTaskId==="y8-standard-b"&&ids.includes(String(x.questionId).split("@")[0])&&x.correct&&x.formal).length===n;
 },{day,ids:assignment.approvedQuestionIds,n},{timeout:20000});
}
async function nextQuestion(page){
 const selector=".lux-practice-view [data-question-id]";
 const previous=await page.locator(selector).first().getAttribute("data-question-id");
 try{
  const next=page.getByRole("button",{name:"Next question",exact:true});
  await next.scrollIntoViewIfNeeded();
  // The iPad layout reacts to editor blur and scrolling on the next frame.
  // Wait for the same real button to remain positioned before a native click.
  await next.evaluate(async el=>{
    const rect=()=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].join('|')};
    let last=rect(),stable=0;
    for(let i=0;i<60&&stable<3;i++){
      await new Promise(requestAnimationFrame);
      const now=rect();stable=now===last?stable+1:0;last=now;
    }
    window.__scienceNextEvents=[];
    for(const type of ['pointerdown','pointerup','mousedown','mouseup','click']){
      document.addEventListener(type,e=>{window.__scienceNextEvents.push({type,target:e.target.closest?.('button')?.textContent?.trim(),x:e.clientX,y:e.clientY})},{capture:true,once:true});
    }
  });
  await next.click();
  await page.waitForFunction(({selector,previous})=>{
    const el=document.querySelector(selector);
    return el&&el.getAttribute("data-question-id")!==previous;
  },{selector,previous},{timeout:15000});
 }catch(error){
  const evidence=await page.evaluate(()=>({body:document.body.innerText.slice(0,4000),activation:window.__scienceNextEvents,drafts:globalThis.LuxPracticeDrafts?.entries().map(([key,draft])=>({key,cursor:draft.j,checked:!!draft.G,answers:draft.sessionLog?.length})),buttons:[...document.querySelectorAll("button")].filter(b=>/Next question|Saving your place/.test(b.textContent)).map(b=>({text:b.textContent,disabled:b.disabled}))})).catch(()=>null);
  console.error("SCIENCE_NEXT_FAILURE "+JSON.stringify({previous,evidence}));
  throw error;
 }
}
async function answer(page,answered){
 const item=page.locator(".lux-practice-view [data-question-id]").first();
 await item.waitFor({state:"visible",timeout:30000});
 const id=await item.getAttribute("data-question-id");
 assert.ok(assignment.approvedQuestionIds.includes(id),"unexpected question "+id);
 assert.ok(!answered.has(id),"unexpected replay "+id);
 const q=payloads[id];assert.ok(q.answer.accepted?.length,id);
 if(q.stimulus?.image){
  const img=item.locator("img").first();await img.waitFor({state:"visible"});
  await img.evaluate(el=>el.decode());assert.ok(await img.evaluate(el=>el.naturalWidth>0));
 }
 await item.locator("input:not([type=hidden]), textarea").first().fill(q.answer.accepted[0]);
 await item.getByRole("button",{name:"Submit",exact:true}).click();
 await item.getByText("Well done!",{exact:true}).waitFor({state:"visible",timeout:15000});
 answered.add(id);await waitCount(page,answered.size);
}
try{
 if(process.env.SCIENCE_BROWSER_SUITE!=='slots') for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:"Europe/London",serviceWorkers:"block"});
  const errors=[],answered=new Set();
  let page=await context.newPage();
  const configure=async p=>{p.on("pageerror",e=>errors.push(e.message));await p.clock.setFixedTime(new Date(day+"T12:00:00Z"));};
  try{
   await configure(page);await page.goto(origin+"/",{waitUntil:"networkidle"});
   await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
   await page.evaluate(({day,plan})=>{
    const st=window.__luxStore,s=st.getState();
    st.setState({today:day,daily:plan,dailyLog:{...s.dailyLog,[day]:{date:day,tasks:plan,done:0,total:plan.length,complete:false}}});
   },{day,plan});
   await page.waitForFunction(id=>JSON.parse(localStorage.getItem("lux-scholar-garden-v1")||"{}").state?.daily?.some(t=>t.id==="y8-standard-b"&&t.scienceReleaseId===id),assignment.scienceReleaseId);
   await page.goto(origin+assignment.href,{waitUntil:"networkidle"});
   for(let i=0;i<5;i++){
    await answer(page,answered);
    if(i<4)await nextQuestion(page);
   }
   // Close the page, not the entire browser context (storage belongs to context).
   const savedId=await page.locator(".lux-practice-view [data-question-id]").first().getAttribute("data-question-id");
   await page.waitForTimeout(1200);
   await page.close();page=await context.newPage();await configure(page);
   await page.goto(origin+assignment.href,{waitUntil:"networkidle"});
   await page.locator(".lux-practice-view [data-question-id]").first().waitFor({state:"visible",timeout:30000});
   const restored=await snapshot(page);assert.equal(restored.rows.length,5,"five attempts persist");
   assert.equal(restored.task.progress,5,"five Daily credits persist");
   assert.deepEqual(restored.task.approvedQuestionIds,assignment.approvedQuestionIds);
   assert.equal(await page.locator(".lux-practice-view [data-question-id]").first().getAttribute("data-question-id"),savedId);
   await page.getByText("Well done!",{exact:true}).waitFor({state:"visible",timeout:10000});
   await nextQuestion(page);
   for(let i=5;i<10;i++){
    await answer(page,answered);
    if(i<9)await nextQuestion(page);
   }
   const finalButton=page.getByRole("button",{name:/^(Finish|Save & continue Daily)$/});
   await finalButton.click();
   await page.waitForFunction(()=>window.__luxStore.getState().daily.find(t=>t.id==="y8-standard-b")?.done===true,{}, {timeout:20000});
   await page.waitForTimeout(1200);await page.close();page=await context.newPage();await configure(page);
   await page.goto(origin+"/",{waitUntil:"networkidle"});
   await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
   await waitCount(page,10);
   const final=await snapshot(page);assert.equal(final.rows.length,10);assert.equal(final.task.progress,10);assert.equal(final.task.done,true);
   assert.equal(answered.size,10);assert.deepEqual(errors,[]);
   console.log("SCIENCE_STANDARD_B_UI_PASS "+JSON.stringify({engine:engine.name(),answers:10,firstReopen:5,secondReopen:10,duplicateCredits:0,physicalIpad:false,fixture:"local HTTP only"}));
  }finally{await context.close();await browser.close();}
 }
 // Unlike the existing counterfactual rotation test, the slot test below
 // serves the actual published release module and uses its real payload.
 if(process.env.SCIENCE_BROWSER_SUITE!=='rotation'){
 useCounterfactual=false;
 const released=V3_APPROVED.year9Standard.find(e=>e.scienceStandardB&&e.topicId==='phys-y9-p5');
 assert.ok(released);
 const chosen=released.concepts.find(g=>g.ids.some(id=>id.startsWith('phys-y9-p5-infrared-emission-'))&&released.concepts.filter(x=>(x.sessionFamily||x.conceptId)===(g.sessionFamily||g.conceptId)).length===1);
 assert.ok(chosen,'released isolated emission family');
 const slots=buildApprovedDailySlots({entry:released,target:10,reservedIds:released.concepts.filter(g=>g!==chosen).flatMap(g=>g.ids)});
 assert.equal(slots.length,10);assert.equal(new Set(slots.map(q=>q.questionId)).size,1);
 const id=slots[0].questionId;
 const fixed={...assignment,title:'Standard B · Year 9 · '+(released.title||released.topicId),detail:'Approved repeated practice',progress:0,done:false,assignedSubject:released.subject,assignedTopic:released.topicId,assignedLabel:released.title||released.topicId,scienceReleaseId:released.releaseId,approvedReuse:true,approvedSlotVersion:1,approvedSlots:slots,approvedQuestionIds:[id],approvedConceptByQuestion:{[id]:slots[0].conceptId},href:'/study/'+released.subject+'/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+encodeURIComponent(released.topicId)+'&v3slots=1'};
 const fixedPlan=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{},reviews:{}}).map(t=>t.id===fixed.id?fixed:t);
 const question=payloads[id];assert.ok(question.answer.accepted?.length);
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1024,height:1366},hasTouch:true,timezoneId:"Europe/London",serviceWorkers:"block"});
  const errors=[];let page=await context.newPage();
  const setup=async(p,minute=0)=>{p.on("pageerror",e=>errors.push(e.message));await p.clock.setFixedTime(new Date(Date.parse(day+'T12:00:00Z')+minute*60000))};
  const stats=async p=>p.evaluate(({day,id})=>{
    const s=window.__luxStore.getState(),task=s.daily.find(t=>t.id==='y8-standard-b');
    const marks=(s.formalAttemptLog||[]).filter(e=>e.day===day&&e.dailyTaskId==='y8-standard-b'&&e.questionId===id);
    return {marks,progress:task.progress,done:task.done===true,xp:s.xp,mp:s.mp,other:s.daily.filter(t=>t.id!=='y8-standard-b').map(t=>[t.id,t.progress,t.done===true])};
  },{day,id});
  try{
   // Initialise the browser on a previous date, not the test date.
   // Otherwise the genuine dated-record vault already owns a different
   // same-day assignment before this test attempts to install its fixture.
   await setup(page);await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
   await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
   await page.waitForFunction(()=>window.__luxStore.getState().today==='2026-12-05');
   assert.equal(await page.evaluate(day=>Boolean(window.__luxStore.getState().dailyLog?.[day]),day),false,'test date must never have an earlier assignment');
   // Stop the running app BEFORE advancing the clock; otherwise its day
   // rollover can create a real assignment between two Playwright commands.
   // Only this fresh localhost context receives the synthetic fixture.
   await page.goto(origin+'/__science_fixture_seed__',{waitUntil:'load'});
   await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
   await page.evaluate(({day,fixedPlan})=>{
     const key='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(key)||'null');
     if(!saved?.state||saved.state.dailyLog?.[day])throw Error('Test date already assigned; do not overwrite it');
     const s=saved.state;
     const fixture={...saved,state:{...s,today:day,daily:fixedPlan,formalAttemptLog:[],dailyLog:{...s.dailyLog,[day]:{date:day,tasks:fixedPlan,done:0,total:11,complete:false}}}};
     localStorage.setItem(key,JSON.stringify(fixture));
   },{day,fixedPlan});
   await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'{}').state?.daily?.some(t=>t.approvedSlotVersion===1));
   await page.waitForFunction(({day,slots})=>{
     const state=window.__luxStore.getState();
     const live=state.daily.find(t=>t.id==='y8-standard-b'),saved=state.dailyLog?.[day]?.tasks?.find(t=>t.id==='y8-standard-b');
     return live?.approvedSlotVersion===1&&saved?.approvedSlotVersion===1&&JSON.stringify(live.approvedSlots)===JSON.stringify(slots)&&JSON.stringify(saved.approvedSlots)===JSON.stringify(slots);
   },{day,slots},{timeout:15000});
   await page.waitForTimeout(600);
   const dated=await page.evaluate(day=>window.__luxStore.getState().dailyLog?.[day]?.tasks?.find(t=>t.id==='y8-standard-b'),day);
   assert.equal(dated?.approvedSlotVersion,1);
   assert.equal(dated?.scienceStandardB,true);
   assert.equal(dated?.scienceReleaseId,fixed.scienceReleaseId);
   assert.deepEqual(dated?.approvedSlots,fixed.approvedSlots);
   const before=await stats(page);
   assert.equal(before.marks.length,0);assert.equal(before.progress,0);assert.equal(before.done,false);
   await page.goto(origin+fixed.href,{waitUntil:'networkidle'});
   const item=()=>page.locator('.lux-practice-view [data-slot-id]').first();
   for(let i=0;i<11;i++){
    const slot=i===0?id:id+'#'+(i+1);
    await item().waitFor({state:'visible',timeout:30000});
    assert.equal(await item().getAttribute('data-slot-id'),slot);
    await page.clock.setFixedTime(new Date(Date.parse(day+'T12:00:00Z')+(i+1)*60000));
    await item().locator('textarea').fill(i===0?'deliberately incorrect test answer':question.answer.accepted[0]);
    await item().getByRole('button',{name:'Check answer',exact:true}).click();
    await page.getByText(i===0?'Not quite.':'Well done!',{exact:true}).waitFor({timeout:20000});
    const saved=await stats(page);assert.equal(saved.marks.length,i+1);assert.equal(saved.progress,i);assert.equal(saved.done,i===10);
    await page.getByRole('button',{name:'Continue',exact:true}).click();
    if(i===4){
     await page.close();page=await context.newPage();await setup(page,5);
     await page.goto(origin+fixed.href,{waitUntil:'networkidle'});
     await item().waitFor({state:'visible',timeout:30000});
     const resumed=await stats(page);assert.equal(resumed.marks.length,5);assert.equal(resumed.progress,4);assert.equal(resumed.done,false);
    }
   }
   await page.getByText('Daily task completed.',{exact:true}).waitFor();
   await page.close();page=await context.newPage();await setup(page,12);
   await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>window.__luxStore?.getState().daily.find(t=>t.id==='y8-standard-b')?.done===true);
   const final=await stats(page);assert.equal(final.marks.length,11);assert.equal(new Set(final.marks.map(e=>e.attemptId)).size,11);assert.equal(final.progress,10);assert.equal(final.xp,before.xp);assert.equal(final.mp,before.mp);assert.deepEqual(final.other,before.other);assert.deepEqual(errors,[]);
   console.log('SCIENCE_DAILY_SLOT_UI_PASS '+JSON.stringify({engine:engine.name(),publishedPayload:true,correct:10,wrong:1,distinctSlots:11,reopened:true,xpUnchanged:true,mpUnchanged:true}));
  }catch(error){
   const diagnostic=await page.evaluate(()=>{const s=window.__luxStore?.getState();return {url:location.href,body:document.body.innerText.slice(0,4500),task:s?.daily?.find(t=>t.id==='y8-standard-b'),datedTask:s?.dailyLog?.[s.today]?.tasks?.find(t=>t.id==='y8-standard-b'),marks:(s?.formalAttemptLog||[]).filter(e=>e.dailyTaskId==='y8-standard-b'),pageErrors:[]}}).catch(()=>null);
   console.error('SCIENCE_DAILY_SLOT_UI_FAIL '+JSON.stringify({engine:engine.name(),diagnostic,errors}));
   throw error;
  }finally{await context.close();await browser.close()}
 }
 }
 // End-to-end planner acceptance: no fixed task is injected. Seed only
 // isolated synthetic exposure/reservation evidence, then let Home issue
 // its own dated assignment through the actual production planner.
 if(process.env.SCIENCE_BROWSER_SUITE!=='rotation'){
  useCounterfactual=false;
  const entries=V3_APPROVED.year9Standard;
  const keep=new Set(entries.filter(e=>!e.scienceStandardB).flatMap(e=>e.concepts.slice(0,2).flatMap(g=>g.ids)));
  const seenCorrect=Object.fromEntries(entries.flatMap(e=>e.concepts.flatMap(g=>g.ids.map(id=>[id,1]))));
  const formalAttemptLog=entries.flatMap(e=>e.concepts.flatMap(g=>g.ids.filter(id=>e.scienceStandardB||!keep.has(id)).map((id,i)=>({
   at:day+'T08:00:00Z',day,dailyTaskId:'test-other-task',attemptId:'planner-fixture:'+e.topicId+':'+id,questionId:id,conceptId:g.conceptId,subject:e.subject,year:9,topicId:e.topicId,mode:'standard',formal:true,correct:true,repair:false
  }))));
  for(const engine of [chromium,webkit]){
   const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1024,height:1366},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
   try{
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
    await page.goto(origin+'/',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false&&window.__luxStore.getState().today==='2026-12-05');
    assert.equal(await page.evaluate(day=>Boolean(window.__luxStore.getState().dailyLog?.[day]),day),false);
    // Seed the synthetic reservation evidence BEFORE advancing the clock.
    // WebKit may run Home's real midnight reconciliation between Playwright
    // calls. It must see the fixture before generating the new date, rather
    // than having the test overwrite a legitimately frozen assignment.
    await page.evaluate(({day,seenCorrect,formalAttemptLog})=>{
     const store=window.__luxStore,state=store.getState();
     if(state.today!=='2026-12-05'||state.dailyLog?.[day])throw Error('Unexpected existing date before evidence setup');
     store.setState({seenCorrect,formalAttemptLog});
    },{day,seenCorrect,formalAttemptLog});
    await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
    await page.evaluate(()=>window.__luxStore.getState().hydrateDay());
    await page.waitForFunction(day=>{
     const s=window.__luxStore.getState(),t=s.daily.find(t=>t.id==='y8-standard-b'),saved=s.dailyLog?.[day]?.tasks?.find(t=>t.id==='y8-standard-b');
     return t?.approvedSlotVersion===1&&saved?.approvedSlotVersion===1&&JSON.stringify(t.approvedSlots)===JSON.stringify(saved.approvedSlots);
    },day,{timeout:30000});
    const generated=await page.evaluate(()=>window.__luxStore.getState().daily);
    const task=generated.find(t=>t.id==='y8-standard-b');
    assert.equal(generated.length,11);assert.equal(generated.reduce((n,t)=>n+t.target,0),175);
    assert.equal(task.progress,0);assert.equal(task.approvedSlots.length,10);
    assert.ok(task.approvedSlots.every(q=>keep.has(q.questionId)));
    assert.ok(new Set(task.approvedSlots.map(q=>q.questionId)).size<10);
    await page.goto(origin+task.href,{waitUntil:'networkidle'});
    const item=page.locator('.lux-practice-view [data-slot-id]').first();
    await item.waitFor({state:'visible',timeout:30000});
    assert.equal(await item.getAttribute('data-slot-id'),task.approvedSlots[0].slotId);
    console.log('PRODUCTION_SHORT_POOL_PLANNER_PASS '+JSON.stringify({engine:engine.name(),task:task.id,topic:task.assignedTopic,slots:10,quota:175,generatedByHome:true}));
   }finally{await context.close();await browser.close()}
  }
 }
}finally{await new Promise(resolve=>server.close(resolve))}
