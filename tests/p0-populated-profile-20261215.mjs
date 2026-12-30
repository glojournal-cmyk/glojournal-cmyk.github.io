import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js';
// Public question bank and synthetic dated assignment only.
const day='2026-12-15',topic='la-y8-stage-1-vocabulary';
const bank=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8')).questions;
const answers=new Map(bank.map(q=>[q.id,q]));
const task={id:'due-review',title:'Due Review · Stage 1 vocabulary',progress:0,target:10,done:false,dailyV3:true,planVersion:3,supplyBlocked:false,planDate:day,assignedSubject:'latin',assignedTopic:topic,assignedYear:8,href:'/study/latin/practise?daily=1&locked=1&year=8&mode=due&task=due-review&topic='+topic};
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
 const page=await ctx.newPage();
 try{
  await page.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'));
  await page.goto(origin+'/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false);
  await page.goto(origin+'/__seed__');
  await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
  await page.evaluate(({day,plan})=>{
   const key='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(key)||'null');
   if(!saved?.state||saved.state.dailyLog?.[day])throw Error('Fixture date already assigned');
   const s=saved.state;
   localStorage.setItem(key,JSON.stringify({...saved,state:{...s,today:day,daily:plan,dailyLog:{...s.dailyLog,[day]:{date:day,tasks:plan,done:0,total:plan.length,complete:false}}}}));
  },{day,plan});
  await page.goto(origin+task.href,{waitUntil:'networkidle'});
  const selector='.lux-practice-view [data-question-id]',card=page.locator(selector).first();
  await card.waitFor({state:'visible',timeout:45000});
  const initialId=await card.getAttribute('data-question-id'),initialSource=answers.get(initialId);
  assert.ok(initialSource?.answer?.accepted?.length,'source question must be Stage 1: '+initialId);
  // Due/weak mode intentionally omits the topic argument in the legacy
  // player key. Identify its actual protected sitting by date, route task,
  // subject and source question rather than assuming the topic key field.
  const sitting=await page.waitForFunction(({id,day,topic})=>{
   const matches=(window.LuxPracticeDrafts?.entries()||[]).filter(([key,d])=>{
    const k=JSON.parse(key);
    return k[0]==='latin'&&k[2]==='locked-task'&&k[6]==='due-review'&&k[8]===day&&d.j===0&&d.base?.[0]?.id===id&&d.base.every(q=>q.topicId===topic);
   });
   return matches.length===1?matches[0][0]:false;
  },{id:initialId,day,topic},{timeout:30000});
  const sittingKey=await sitting.jsonValue();
  // Reuse the real route's untouched sitting; explicitly choose the published
  // typed question as its first question, on a neutral page. No marks seeded.
  const id='la-y8-src-s1-07-l2e',source=answers.get(id);
  assert.equal(source.format,'typed_exact');assert.deepEqual(source.answer.accepted,['works']);
  const fixture=await page.evaluate(({key,source})=>{
   const old=LuxPracticeDrafts.read(key);
   if(old.j!==0||old.G||old.sessionLog.length)throw Error('Fixture not untouched');
   return {...old,base:[source,...old.base.filter(q=>q.id!==source.id)].slice(0,old.base.length),N:'',savedAt:Date.now()+1000};
  },{key:sittingKey,source});
  await page.goto(origin+'/__seed__');
  await page.evaluate(async({key,fixture})=>{
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('lux-practice-drafts-v2',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   await new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(fixture,key);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error)});
   db.close();
   sessionStorage.setItem('lux-practice-draft-tab-v2',JSON.stringify({key,record:fixture}));
  },{key:sittingKey,fixture});
  // Add synthetic long-lived records only after the initial sitting is frozen.
  // No actual learner backup, answers or identifying data enter the repository.
  const profile=await page.evaluate(({day,topic,bank})=>{
   const key='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(key));
   const s=saved.state;
   const rows=Array.from({length:2605},(_,i)=>{
    const date=new Date(Date.parse('2026-10-01T12:00:00Z')+(i%60)*86400000).toISOString().slice(0,10);
    return {attemptId:'qa-populated-'+i,questionId:bank[i%bank.length].id,day:date,at:date+'T12:00:00Z',subject:'latin',topicId:topic,year:8,mode:'standard',formal:true,repair:false,correct:false,qaSyntheticPayload:''};
   });
   saved.state={...s,formalAttemptLog:rows};
   // Approximate the size of a large real-world core save with inert synthetic
   // metadata; this is a size stressor, not a reconstruction of a learner.
   const target=2170000;
   let n=Math.max(0,Math.floor((target-JSON.stringify(saved).length)/rows.length));
   for(const row of rows)row.qaSyntheticPayload='x'.repeat(n);
   const raw=JSON.stringify(saved);
   localStorage.setItem(key,raw);
   return {units:raw.length,attempts:rows.length};
  },{day,topic,bank});
  assert.equal(profile.attempts,2605);assert.ok(profile.units>=2100000);
  console.log('SYNTHETIC_POPULATED_PROFILE '+engine.name()+' '+JSON.stringify(profile));
  await page.goto(origin+task.href,{waitUntil:'networkidle'});
  await page.locator('[data-question-id="'+id+'"]').waitFor({timeout:45000});
  await page.evaluate(()=>{
   const original=IDBDatabase.prototype.transaction;
   window.__qaFault={aborted:0,latePuts:0,intercepted:0};
   IDBDatabase.prototype.transaction=function(name,mode,...rest){
    if(this.name==='lux-practice-drafts-v2'&&mode==='readwrite'&&!window.__qaFault.intercepted){
     window.__qaFault.intercepted++;
     const held={};window.__qaLate=()=>held.onsuccess?.();
     return {abort(){window.__qaFault.aborted++;this.onabort?.()},objectStore(){return {get(){return held},put(){window.__qaFault.latePuts++}}}};
    }
    return original.call(this,name,mode,...rest);
   };
  });
  if(source.format==='mc_single')await card.getByRole('button',{name:source.answer.accepted[0],exact:true}).tap();
  else{
   const field=card.locator('input:not([type=hidden]),textarea').first();
   await field.pressSequentially(source.answer.accepted[0],{delay:40});
   await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap();
  }
  await page.getByText('Well done!',{exact:true}).waitFor({timeout:30000});
  const next=page.getByRole('button',{name:'Next question',exact:true});
  await next.tap();
  await page.waitForFunction(({selector,id})=>{const q=document.querySelector(selector);return q&&q.dataset.questionId!==id},{selector,id},{timeout:35000});
  const following=await card.getAttribute('data-question-id');
  const proof=await page.evaluate(key=>{
   window.__qaLate?.();
   const row=window.LuxPracticeDrafts.read(key);
   return {fault:window.__qaFault,key,cursor:row?.j,marks:row?.sessionLog};
  },sittingKey);
  assert.equal(proof.cursor,1);
  assert.equal(proof.fault.intercepted,1);assert.equal(proof.fault.aborted,1);assert.equal(proof.fault.latePuts,0);
  assert.equal(proof.marks.length,1);assert.equal(proof.marks[0].questionId,id);assert.equal(proof.marks[0].correct,true);
  await page.reload();
  await page.locator('[data-question-id="'+following+'"]').waitFor({timeout:45000});
  const saved=await page.evaluate(k=>window.LuxPracticeDrafts.read(k),proof.key);
  assert.equal(saved.j,1);assert.deepEqual(saved.sessionLog,proof.marks);
  const retained=await page.evaluate(({day,id})=>{
   const state=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state;
   const rows=state.formalAttemptLog||[];
   return {historical:rows.filter(r=>r.attemptId?.startsWith('qa-populated-')).length,current:rows.filter(r=>r.day===day&&r.questionId===id&&r.correct===true&&r.formal===true).length,units:JSON.stringify(state).length,quota:window.__luxStoreQuotaFailed===true};
  },{day,id});
  assert.equal(retained.historical,2605,'historic synthetic rows remain intact');
  assert.equal(retained.current,1,'exactly one new durable formal answer');
  assert.equal(retained.quota,false);
  console.log('POPULATED_PROFILE_DURABLE_PASS '+engine.name()+' '+JSON.stringify(retained));
  console.log('POPULATED_LATIN_NEXT_STALL_PASS '+JSON.stringify({engine:engine.name(),first:id,following,marks:saved.sessionLog.length,reloaded:true,physicalIpad:false}));
 }catch(error){console.error('POPULATED_LATIN_NEXT_STALL_FAIL',engine.name(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw error}
 finally{await ctx.close();await browser.close()}
}}finally{await new Promise(r=>server.close(r))}
