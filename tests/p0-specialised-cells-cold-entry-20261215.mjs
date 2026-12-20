import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js';
import {RELEASED_SCIENCE_STANDARD_B} from '../assets/science-standard-b-release-20261206.js';
import {SCIENCE_STANDARD_B_PAYLOADS as payloads} from '../assets/science-standard-b-candidate-payloads-20261206.js';
import {loadScienceStandardBOverlay} from '../assets/science-standard-b-runtime-20261206.js';
import {pinnedV3DailyPractice} from '../assets/daily-v3-pinned-practice-20261122.js';
// Synthetic fixture constructed solely from released public content; no learner data.
const day='2026-12-14',entry=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId==='bio-y9-school-20260927-04');
assert.ok(entry);
const groups=entry.concepts.slice(0,10),ids=groups.map(g=>g.ids[0]);
assert.equal(new Set(groups.map(g=>g.sessionFamily)).size,10);
const task={id:'y8-standard-b',title:'Standard B · Year 9 · Specialised cells',progress:0,target:10,done:false,dailyV3:true,planVersion:3,supplyBlocked:false,planDate:day,scienceStandardB:true,scienceReleaseId:entry.releaseId,approvedQuestionIds:ids,approvedConceptByQuestion:Object.fromEntries(groups.map(g=>[g.ids[0],g.conceptId])),href:'/study/biology/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+entry.topicId,assignedSubject:'biology',assignedTopic:entry.topicId,assignedYear:9};
const opts={dailyLocked:true,taskId:task.id,assignment:task,subject:'biology',year:9,topicId:entry.topicId,day};
const overlay=await loadScienceStandardBOverlay(opts);
assert.equal(overlay.issue,null);assert.deepEqual(overlay.items.map(q=>q.id),ids);
assert.equal(pinnedV3DailyPractice({...opts,questions:overlay.items}).issue,null);
assert.equal(pinnedV3DailyPractice({...opts,day:'2026-12-15',questions:overlay.items}).issue,'missing-or-invalid-v3-assignment');
const plan=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[],seenCorrect:{},reviews:{},year:9}).map(t=>t.id===task.id?task:t);
assert.equal(plan.filter(t=>t.id===task.id).length,1);
const root=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer((req,res)=>{try{
 let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(name==='/__seed__'){res.writeHead(200,{'content-type':'text/html'});return res.end('<!doctype html><title>QA fixture</title>')}
 if(name.endsWith('/'))name+='index.html';
 let file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+path.sep))throw Error('invalid path');
 if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(file));
}catch{res.writeHead(404);res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
try{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
 let page=await ctx.newPage();const errors=[];
 const configure=async(p,date=day)=>{p.on('pageerror',e=>errors.push(e.message));await p.clock.setFixedTime(new Date(date+'T21:30:00Z'))};
 const snapshot=async p=>p.evaluate(({day,ids})=>{
  const s=window.__luxStore.getState(),t=s.daily.find(t=>t.id==='y8-standard-b');
  const marks=(s.formalAttemptLog||[]).filter(e=>e.day===day&&e.dailyTaskId==='y8-standard-b'&&e.formal===true&&ids.includes(String(e.questionId).split('@')[0]));
  return {progress:t?.progress,done:t?.done===true,ids:t?.approvedQuestionIds,marks:marks.map(e=>[e.questionId,e.correct]),other:s.daily.filter(t=>t.id!=='y8-standard-b').map(t=>[t.id,t.progress,t.done===true])};
 },{day,ids});
 try{
  await configure(page,'2026-12-13');await page.goto(origin+'/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
  await page.waitForFunction(()=>window.__luxStore.getState().today==='2026-12-13');
  await page.goto(origin+'/__seed__');await page.clock.setFixedTime(new Date(day+'T21:30:00Z'));
  await page.evaluate(({day,plan})=>{
   const key='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(key)||'null');
   if(!saved?.state||saved.state.dailyLog?.[day])throw Error('Fixture date already assigned');
   const s=saved.state;
   localStorage.setItem(key,JSON.stringify({...saved,state:{...s,today:day,daily:plan,dailyLog:{...s.dailyLog,[day]:{date:day,tasks:plan,done:0,total:plan.length,complete:false}}}}));
  },{day,plan});
  // Direct route entry, matching a cold resume, without first visiting Home.
  await page.goto(origin+task.href,{waitUntil:'networkidle'});
  const selector='.lux-practice-view [data-question-id]';
  await page.locator(selector).first().waitFor({state:'visible',timeout:30000});
  const initial=await snapshot(page);assert.deepEqual(initial.ids,ids);assert.equal(initial.progress,0);
  const answered=new Set();
  for(let i=0;i<10;i++){
   const item=page.locator(selector).first();await item.waitFor({state:'visible',timeout:20000});
   const id=await item.getAttribute('data-question-id');assert.ok(ids.includes(id),id);assert.ok(!answered.has(id),'repeat '+id);
   await item.locator('input:not([type=hidden]), textarea').first().fill(payloads[id].answer.accepted[0]);
   await item.getByRole('button',{name:'Submit',exact:true}).click();
   await item.getByText('Well done!',{exact:true}).waitFor({state:'visible',timeout:20000});
   answered.add(id);
   await page.waitForFunction(({n})=>window.__luxStore.getState().daily.find(t=>t.id==='y8-standard-b')?.progress===n,{n:i+1},{timeout:20000});
   if(i===4){
    await page.waitForTimeout(1200);await page.close();page=await ctx.newPage();await configure(page);
    await page.goto(origin+task.href,{waitUntil:'networkidle'});
    await page.locator(selector).first().waitFor({state:'visible',timeout:30000});
    assert.equal((await snapshot(page)).progress,5);
    assert.equal(await page.locator(selector).first().getAttribute('data-question-id'),id);
    await page.getByText('Well done!',{exact:true}).waitFor({state:'visible',timeout:20000});
   }
   if(i<9){
    await page.getByRole('button',{name:'Next question',exact:true}).click();
    await page.waitForFunction(({selector,id})=>{const e=document.querySelector(selector);return e&&e.dataset.questionId!==id},{selector,id},{timeout:20000});
   }else await page.getByRole('button',{name:/^(Finish|Save & continue Daily)$/}).click();
  }
  await page.waitForFunction(()=>window.__luxStore.getState().daily.find(t=>t.id==='y8-standard-b')?.done===true,{},{timeout:20000});
  await page.waitForTimeout(1200);await page.close();page=await ctx.newPage();await configure(page);await page.goto(origin+'/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
  const result=await snapshot(page);assert.equal(result.progress,10);assert.equal(result.done,true);assert.equal(result.marks.length,10);assert.ok(result.marks.every(x=>x[1]===true));assert.deepEqual(result.ids,ids);assert.deepEqual(result.other,initial.other);assert.deepEqual(errors,[]);
  console.log('SPECIALISED_CELLS_COLD_RESUME_PASS '+JSON.stringify({engine:engine.name(),answers:10,reopen:5,duplicateMarks:0,physicalIpad:false}));
 }catch(e){console.error('SPECIALISED_CELLS_FAIL '+engine.name(),await page.locator('body').innerText().catch(()=>''));throw e}
 finally{await ctx.close();await browser.close()}
}}finally{await new Promise(r=>server.close(r))}
