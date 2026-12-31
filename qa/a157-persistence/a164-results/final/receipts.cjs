const { chromium, webkit } = require('playwright');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const base = '4262c8713fe6d4fd253501912c197bfb0d1c5cc8';
const root = path.resolve(process.env.SITE || '.');
const runtime = fs.readFileSync(path.join(root,'index.html'),'utf8').match(/runtime=(a\d{15})/)[1];
const server = http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),old=url.pathname.startsWith('/old/');
 const file=url.pathname.replace(/^\/(old\/)?/,'');
 if(!file)return res.end('<!doctype html><title>Isolated receipts</title>');
 if(!/^assets\/[\w.-]+\.js$/.test(file))return res.writeHead(404).end();
 try{
  const body=old?fs.readFileSync(path.resolve(process.env.LEGACY||'app',file)):fs.readFileSync(path.join(root,file));
  res.setHeader('Content-Type','text/javascript');res.end(body);
 }catch{res.writeHead(404).end()}
});
const row=(id,option='B')=>({at:'2026-12-31T12:00:00Z',day:'2026-12-31',subject:'maths',
 year:9,questionId:id,dailyTaskId:'maths-daily',bankVersion:'qa',selectedOptionId:option,
 correct:option==='A',formal:true,repair:false,hintUsed:false,scaffolded:false,assisted:false});
const slot=(subject,id)=>({...row(id),subject,slotId:id,dailyTaskId:'weakness-review',topicId:'qa',mode:'standard',
 attemptId:'v3-daily-slot:2026-12-31:weakness-review:'+id});
async function run(engine,origin){
 const browser=await engine.launch();
 try{
  const ctx=await browser.newContext({serviceWorkers:'block'});
  const tab=async(old=false)=>{
   const p=await ctx.newPage();await p.goto(origin);
   await p.evaluate(async({old,runtime})=>{
    window.j=await import((old?'/old':'')+'/assets/durable-study-evidence-20261018.js?runtime='+(old?'a157202612310001':runtime));
   },{old,runtime});return p;
  };
  const legacy=await tab(true),current=await tab(),peer=await tab();
  const save=(p,r)=>p.evaluate(r=>j.saveFirstMathsAnswer(r),r);
  const read=p=>p.evaluate(()=>j.readProtectedFirstAnswers());
  const historical=await save(legacy,row('before-upgrade'));
  // Abort the versionchange transaction after it starts, before data can commit.
  await current.evaluate(()=>{
   const create=IDBDatabase.prototype.createObjectStore;
   IDBDatabase.prototype.createObjectStore=function(name,...opts){
    const store=create.call(this,name,...opts);
    if(name==='first-answers'){IDBDatabase.prototype.createObjectStore=create;store.transaction.abort()}
    return store;
   };
  });
  await assert.rejects(read(current));
  assert.equal((await read(legacy))[0].selectedOptionId,'B');
  assert.deepEqual(await read(current),[historical]);
  assert.deepEqual(await read(peer),[historical]);
  // Even an unchanged old client cannot mint a different conflicting mark.
  const b=await save(current,row('new'));
  await legacy.evaluate(()=>localStorage.setItem('lux-marked-answer-fallback-v1','[]'));
  await assert.rejects(save(legacy,row('new','A')));
  const reloaded=await tab();
  assert.equal((await save(reloaded,row('new','A'))).selectedOptionId,'B');
  assert.equal((await save(reloaded,row('before-upgrade','A'))).selectedOptionId,'B');
  assert.equal(b.selectedOptionId,'B');
  // Legacy exclusive receipt lock and activity-store contention must not
  // serialize independent candidate submissions.
  await legacy.evaluate(async()=>{
   await new Promise(ready=>{navigator.locks.request('lux-maths-first-answer-fallback-v1',()=>new Promise(release=>{window.unlock=release;ready()}))});
  });
  const submit=(p,r)=>p.evaluate(r=>j.saveFirstApprovedDailySlot(r),r);
  const results=await Promise.all([submit(current,slot('latin','s1')),submit(peer,slot('chemistry','s2'))]);
  await legacy.evaluate(()=>unlock());assert.deepEqual(results.map(r=>r.subject),['latin','chemistry']);
  const same=await Promise.all([save(current,row('duel')),save(peer,row('duel','A'))]);
  assert.equal(same[0].selectedOptionId,same[1].selectedOptionId);
  // Suppress a real write-complete acknowledgement. The following read must
  // recover the existing row even when a second proposed answer differs.
  await current.evaluate(()=>{
   const start=IDBDatabase.prototype.transaction;
   IDBDatabase.prototype.transaction=function(name,mode,...rest){
    const tx=start.call(this,name,mode,...rest);
    if([name].flat().includes('first-answers')&&mode==='readwrite'){window.fired=true;
     IDBDatabase.prototype.transaction=start;
     tx.addEventListener('complete',e=>e.stopImmediatePropagation(),{once:true});
    }
    return tx;
   };
  });
  assert.equal((await submit(current,slot('biology','uncertain'))).correct,false);
  assert.equal(await current.evaluate(()=>window.fired),true);assert.equal((await submit(peer,{...slot('biology','uncertain'),correct:true})).correct,false);
  // Logical legacy-format export. A separately built rollback needs its own test.
  const backup=await current.evaluate(async runtime=>{
   const p=await import('/assets/permanent-progress-protection-20261206.js?runtime='+runtime);
   return p.readJournal('lux-scholar-answer-evidence-v1','marked');
  },runtime);
  const all=await read(current);
  assert.equal(all.length,6);assert.equal(backup.rows.length,6);
  assert.equal(new Set(all.map(r=>r.attemptId)).size,6);
  assert.ok(backup.rows.every(r=>r.key===r.value.attemptId));
  await current.evaluate(rows=>j.restoreProtectedFirstAnswers(rows),all);
  assert.deepEqual(await read(reloaded),all);
  await assert.rejects(current.evaluate(r=>j.restoreProtectedFirstAnswers([{...r,correct:true,selectedOptionId:'A'}]),historical));
  assert.deepEqual(await read(reloaded),all);
  console.log(engine.name(),'migration abort/resume, legacy fence, stale array, B/A, same/different attempt, lost acknowledgement, export and repeated restore passed');
 }finally{await browser.close()}
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{for(const e of [chromium,webkit].filter(b=>!process.env.MATRIX_ENGINE||b.name()===process.env.MATRIX_ENGINE))await run(e,'http://127.0.0.1:'+server.address().port)}
 finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
