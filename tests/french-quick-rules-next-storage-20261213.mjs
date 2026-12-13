import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
const script=fs.readFileSync('assets/practice-drafts-20261004.js','utf8');
const server=createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><title>Draft regression</title>')});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  try{
   const page=await browser.newPage({timezoneId:'Europe/London',hasTouch:true});
   await page.goto(origin+'/study/french/practise?daily=1&locked=1&year=8&mode=standard&task=y8-standard-a&topic=fr-y8-s01-quick-rules');
   await page.clock.setFixedTime(new Date('2026-12-13T12:00:00Z'));
   // The first database open never completes, as can happen after iPad
   // backgrounding. Let subsequent opens use REAL browser IndexedDB.
   await page.evaluate(()=>{
    const original=indexedDB.open.bind(indexedDB);
    let opens=0;
    indexedDB.open=(...args)=>++opens===1?{}:original(...args);
    window.__draftOpenCount=()=>opens;
   });
   await page.addScriptTag({content:script});
   const result=await page.evaluate(async()=>{
    const drafts=window.LuxPracticeDrafts;
    await drafts.ready();
    const k=drafts.key('french',8,10,'fr-y8-s01-quick-rules','y8-standard-a','standard');
    const checked={base:[{id:'approved-a'},{id:'approved-b'}],rr:[],j:0,G:{ok:true,given:'answer'},sessionLog:[{questionId:'approved-a',correct:true}],ce:false};
    const first=await drafts.save(k,checked);
    const next={...checked,j:1,G:null};
    const advanced=await drafts.save(k,next);
    const stale=await drafts.save(k,{...checked,sessionLog:[]});
    const read=drafts.read(k);
    return {first,advanced,stale,read,opens:window.__draftOpenCount(),k};
   });
   assert.equal(result.first,true,'recover from the original stalled database open');
   assert.equal(result.advanced,true,'next cursor must be persisted');
   assert.equal(result.stale,false,'reject losing existing checked work');
   assert.equal(result.read.j,1);assert.equal(result.read.sessionLog.length,1);
   assert.ok(result.opens>=2);
   await page.reload();
   await page.addScriptTag({content:script});
   const restored=await page.evaluate(async k=>{await LuxPracticeDrafts.ready();return LuxPracticeDrafts.read(k)},result.k);
   assert.equal(restored.j,1);assert.deepEqual(restored.sessionLog,result.read.sessionLog);
   console.log('FRENCH_NEXT_STORAGE_RECOVERY_PASS '+JSON.stringify({engine:engine.name(),cursor:restored.j,marks:restored.sessionLog.length,staleDenied:true}));
  }finally{await browser.close()}
 }
}finally{await new Promise(r=>server.close(r))}
