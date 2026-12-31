import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
const srv=http.createServer((req,res)=>{const file=new URL(req.url,'http://localhost').pathname.split('/').pop();if(/^[a-z0-9.-]+\.js$/i.test(file)&&fs.existsSync('assets/'+file)){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('assets/'+file))}res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Isolated</title>')});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+srv.address().port;
const path='assets/practice-drafts-20261004.js';
const code=fs.readFileSync(path,'utf8');
try{
 for(const engine of [chromium,webkit]){
 const b=await engine.launch(engine===chromium&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{});
 try{
 const c=await b.newContext({serviceWorkers:'block'});
 await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
 const page=await c.newPage();await page.goto(url);
 await page.addScriptTag({content:code});
 const result=await page.evaluate(async()=>{
  const d=LuxPracticeDrafts;await d.ready();
  const key=JSON.stringify(['latin',8,'locked-task','','latin-vocab','y8vocab','latin-vocab','','2027-01-01']);
  const base=[{id:'q1'},{id:'q2'}],log=[{questionId:'q1',correct:false}];
  const checked={dailyTaskId:'latin-vocab',planDate:'2027-01-01',base,j:0,sessionLog:log,G:{given:'wrong',ok:false},rr:[],ce:false};
  const next={...checked,j:1,G:null};
  const receipt={attemptId:'first',slot:0,day:'2027-01-01',dailyTaskId:'latin-vocab',questionId:'q1',correct:false};
  const original=IDBDatabase.prototype.transaction;let mode='lost',puts=0;
  IDBDatabase.prototype.transaction=function(...args){
   if(this.name!=='lux-checked-sittings-v1'||args[1]!=='readwrite')return original.apply(this,args);
   if(mode==='blocked')throw Error('Cursor unavailable');
   const tx=original.apply(this,args);
   if(mode==='lost')tx.addEventListener('complete',event=>event.stopImmediatePropagation());
   return tx;
  };
  const put=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(...a){if(this.name==='positions')puts++;return put.apply(this,a)};
  const saved=await d.checkpoint(key,checked,receipt);
  mode='normal';
  const replacement=await d.checkpoint(key,{...checked,G:{given:'changed',ok:true}},{...receipt,correct:true});
  mode='blocked';
  const failed=await d.checkpoint(key,next,null,true);
  const held=d.read(key)?.G?.given;
  mode='lost';
  const advanced=await d.checkpoint(key,next,null,true);
  mode='normal';
  const again=await d.checkpoint(key,next,null,true);
  const db=await new Promise((ok,no)=>{const q=indexedDB.open('lux-checked-sittings-v1');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
  const tx=db.transaction(['answers','positions']),a=tx.objectStore('answers').getAll(),p=tx.objectStore('positions').get(key);
  await new Promise(ok=>tx.oncomplete=ok);db.close();
  return {saved,replacement,failed,held,advanced,again,puts,rows:a.result,cursor:p.result.draft.j};
 });
 console.log(engine.name(),JSON.stringify(result));
 assert.deepEqual(result,{saved:true,replacement:false,failed:false,held:'wrong',advanced:true,again:true,puts:2,rows:[{attemptId:'first',slot:0,day:'2027-01-01',dailyTaskId:'latin-vocab',questionId:'q1',correct:false}],cursor:1});
 await page.reload();await page.addScriptTag({content:code});
 assert.equal(await page.evaluate(async()=>{await LuxPracticeDrafts.ready();return LuxPracticeDrafts.entries()[0]?.[1]?.j}),1);
 const peer=await c.newPage();await peer.goto(url);
 await peer.addScriptTag({content:code});
 const conflict=await peer.evaluate(async()=>{
  const d=LuxPracticeDrafts;await d.ready();
  const [key,cursor]=d.entries()[0];
  const stale={...cursor,j:0,G:{given:'changed',ok:true},sessionLog:[{questionId:'q1',correct:true}]};
  const accepted=await d.checkpoint(key,stale,{attemptId:'other-tab',slot:0,day:'2027-01-01',dailyTaskId:'latin-vocab',questionId:'q1',correct:true});
  return [accepted,d.read(key)?.j,d.read(key)?.sessionLog[0].correct]
 });
 assert.deepEqual(conflict,[false,1,false]);
 await peer.close();
 // Same codec used by the app and Maths. Only the test clock is accelerated.
 const codec=fs.readFileSync('assets/primary-progress-compact-20261226.js','utf8');
 const probe=await b.newPage({serviceWorkers:"block"});await probe.route("**/*",r=>r.request().url().startsWith(url+"/")?r.continue():r.abort());await probe.goto(url);
 await probe.addScriptTag({content:codec});
 await probe.evaluate(()=>{
   const prefix='LUX-PROGRESS-LZW1:',record={state:{xp:400,formalAttemptLog:[]},version:10};
   const encoded=prefix+'H1:'+__luxPrimaryProgressCodec.pack(JSON.stringify({archiveId:'test',record})).slice(prefix.length);
   sessionStorage.setItem('probe',encoded);
 });
 await probe.reload();
 await probe.evaluate(()=>{
   const k='lux-scholar-garden-v1',value=sessionStorage.getItem('probe');
   localStorage.setItem(k,value);localStorage.setItem(k+'-compact-safety-v1',value);
   const normal=setTimeout;
   window.setTimeout=(fn,t,...rest)=>normal(fn,t===30000?900:t===1200?50:t,...rest);
   Object.defineProperty(window,'indexedDB',{value:{open(){
    const req={result:{close(){},transaction(){
      return window.stalled={abort(){throw Error('injected abort')},objectStore(){return {get(){return {}},getAll(){return {}}}}}
    }}};
    queueMicrotask(()=>req.onsuccess());return req
   }}})
 });
 await probe.addScriptTag({content:codec});
 await probe.locator('#lux-history-pending').waitFor({timeout:2500});
 await probe.locator('#lux-history-retry button').waitFor({timeout:3000});
 assert.equal(await probe.locator('#lux-history-pending').count(),0);
 assert.ok(await probe.evaluate(()=>{
  stalled.oncomplete();
  return __luxHistoryArchiveError?.message.includes('timed out')&&__luxPrimaryProgressCodec.rawArchiveStillCurrent(
   {primary:sessionStorage.getItem('probe'),safety:sessionStorage.getItem('probe')})
 }));
 console.log(engine.name(),'H1_PENDING_THEN_RETRY');
 await probe.close();
 }finally{await b.close()}
 }
}finally{srv.close()}
