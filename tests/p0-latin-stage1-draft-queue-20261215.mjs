import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
const script=fs.readFileSync('assets/practice-drafts-20261004.js','utf8');
const topic='la-y8-stage-1-vocabulary';
const bank=JSON.parse(fs.readFileSync('content/topics/'+topic+'.json','utf8')).questions;
const first=bank.find(q=>q.id==='la-y8-src-s1-07-l2e');
const second=bank.find(q=>q.id==='la-y8-src-s1-01-l2e');
assert.deepEqual(first.answer.accepted,['works']);
const server=createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><title>Isolated Latin queue fixture</title>')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
try{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{
  const page=await browser.newPage({hasTouch:true,timezoneId:'Europe/London'});
  await page.goto(origin+'/study/latin/practise?daily=1&locked=1&year=8&mode=due&task=due-review&topic='+topic);
  await page.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'));
  await page.addScriptTag({content:script});
  const result=await page.evaluate(async({first,second,topic})=>{
   const d=LuxPracticeDrafts;
   await d.ready();
   const k=d.key('latin',8,9,topic,'due-review','due');
   const initial={base:[first,second],rr:[],j:0,G:null,N:'',sessionLog:[],ce:false};
   if(!await d.save(k,initial))throw Error('seed failed');
   const original=IDBDatabase.prototype.transaction;
   let held=null,aborts=0,attempts=0,latePuts=0;
   IDBDatabase.prototype.transaction=function(name,mode,...rest){
    if(this.name==='lux-practice-drafts-v2'&&mode==='readwrite'){
     attempts++;
     if(!held){
      held={result:{...initial,version:1,savedAt:Date.now()}};
      return {abort(){aborts++;this.onabort?.()},objectStore(){return {get(){return held},put(){latePuts++}}}};
     }
    }
    return original.call(this,name,mode,...rest);
   };
   try{
    const active=d.save(k,{...initial,N:'w'},{background:true});
    const until=Date.now();
    for(let i=0;!held&&i<100;i++)await new Promise(r=>setTimeout(r,20));
    if(!held)throw Error('Did not intercept first transaction');
    const queued=Array.from({length:30},(_,i)=>d.save(k,{...initial,N:'works'.slice(0,i%6)},{background:true}));
    const checked={...initial,N:'works',G:{ok:true,given:'works'},sessionLog:[{questionId:first.id,correct:true}]};
    const marked=d.save(k,checked,{background:true});
    const next=d.save(k,{...checked,j:1,G:null,N:''});
    const results=await Promise.all([active,...queued,marked,next]);
    held.onsuccess?.();
    const saved=d.read(k);
    return {k,attempts,aborts,latePuts,skipped:results.filter(v=>v===null).length,next:results.at(-1),cursor:saved?.j,marks:saved?.sessionLog};
   }finally{IDBDatabase.prototype.transaction=original}
  },{first,second,topic});
  assert.equal(result.next,true);
  assert.equal(result.cursor,1);
  assert.deepEqual(result.marks,[{questionId:first.id,correct:true}]);
  assert.equal(result.aborts,1);
  assert.equal(result.latePuts,0);
  assert.equal(result.skipped,31);
  assert.equal(result.attempts,3,'one stalled active write, its retry, then explicit Next');
  await page.reload();await page.addScriptTag({content:script});
  const saved=await page.evaluate(async k=>{await LuxPracticeDrafts.ready();return LuxPracticeDrafts.read(k)},result.k);
  assert.equal(saved.j,1);assert.deepEqual(saved.sessionLog,result.marks);
  console.log('LATIN_STAGE1_DRAFT_QUEUE_PASS '+JSON.stringify({engine:engine.name(),skipped:result.skipped,attempts:result.attempts,cursor:saved.j,marks:saved.sessionLog.length,physicalIpad:false}));
 }finally{await browser.close()}
}}finally{await new Promise(r=>server.close(r))}
