import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=p=>readFileSync(p,'utf8');
const handlerSource=read('assets/scholar-plain-import-entry-20261023.js');
function makeHarness(pathname='/scholar'){
 const listeners=[];
 let url=null,prevented=false,stopped=false;
 const global={__gloriaPlainImportEntryInstalled:false};
 const context={
  globalThis:global,
  document:{addEventListener:(type,fn,capture)=>listeners.push({type,fn,capture})},
  location:{pathname},
  window:{location:{assign:next=>{url=next}}},
 };
 runInNewContext(handlerSource,context);
 const fire=(label='Import progress')=>{
  const evt={
   target:{closest:selector=>selector==='button'?{textContent:label}:null},
   preventDefault:()=>{prevented=true},
   stopImmediatePropagation:()=>{stopped=true}
  };
  listeners.find(l=>l.type==='click')?.fn(evt);
  return {url,prevented,stopped};
 };
 return {fire,listeners,global};
}
test('Scholar Import progress intercepts its own button before React redirects encrypted-only',()=>{
 const h=makeHarness();
 assert.equal(h.listeners[0].capture,true);
 assert.deepEqual(h.fire(),{url:'/import-progress.html',prevented:true,stopped:true});
});
test('Other Scholar buttons and all buttons on Home are not intercepted',()=>{
 assert.deepEqual(makeHarness().fire('Export progress'),{url:null,prevented:false,stopped:false});
 assert.deepEqual(makeHarness('/').fire(),{url:null,prevented:false,stopped:false});
});
test('Both SPA entry shells install the safe import route fix',()=>{
 for(const file of ['index.html','404.html','scholar/index.html']){
  assert.ok(read(file).includes('/assets/scholar-plain-import-entry-20261023.js?v=20261206-inapp-level1'),file);
 }
});
test('Plain JSON Import is user-triggered and appears above the RPG Home on iPad',()=>{
 const source=read('assets/daily-progress-save.js');
 assert.match(source,/new URLSearchParams\(location.search\).get\("import"\)==="1"/);
 assert.match(source,/z-index:2147483600/);
 assert.match(source,/panel\.querySelector\('#daily-recovery-options'\)\.open=true/);
 assert.match(source,/daily-import-file-button/);
 assert.match(source,/Import & keep existing progress/);
 assert.match(source,/encrypted-backup-restore\.html/);
});
test('Existing encrypted restore remains a separate path',()=>{
 const source=read('encrypted-backup-restore.html');
 assert.match(source,/gloria-encrypted-v1/);
 assert.ok(!handlerSource.includes('localStorage.setItem'));
});

test('Private level repair writes only the XP floor and keeps normal import available',async()=>{
 const {webcrypto,createHash}=await import('node:crypto');
 const rows=[1,2].map(n=>({attemptId:'fixture-'+n,at:'fixture-time-'+n,questionId:'fixture-question-'+n}));
 const hash=e=>createHash('sha256').update(JSON.stringify([e.attemptId,e.at,e.questionId])).digest('hex').slice(0,24);
 let state={xp:100,formalAttemptLog:rows,daily:[{id:'task',progress:4}],other:{keep:true}};
 const original=JSON.stringify(state), alerts=[], writes=[];
 let raw=JSON.stringify({state,version:10}),handler,route;
 let code='LUX1:900:'+rows.map(hash).join(':'),confirm=true;
 const window={
  confirm:()=>confirm,prompt:()=>code,alert:m=>alerts.push(m),location:{assign:v=>route=v},
  __luxStore:{getState:()=>state,setState:p=>{writes.push(p);state={...state,...p};raw=JSON.stringify({state,version:10})},persist:{hasHydrated:()=>true}}
 };
 runInNewContext(handlerSource,{globalThis:{},window,document:{addEventListener:(_,fn)=>handler=fn},location:{pathname:'/scholar'},localStorage:{getItem:()=>raw},crypto:webcrypto,TextEncoder,setTimeout});
 const fire=()=>handler({target:{closest:()=>({textContent:'Import progress'})},preventDefault(){},stopImmediatePropagation(){}});
 const until=async count=>{for(let i=0;i<100&&alerts.length<count;i++)await new Promise(r=>setTimeout(r,10));assert.equal(alerts.length,count)};
 fire();await until(1);assert.equal(state.xp,900);assert.equal(JSON.stringify({...state,xp:100}),original);assert.equal(writes.length,1);assert.deepEqual(Object.keys(writes[0]),['xp']);assert.match(alerts[0],/restored and saved/);
 fire();await until(2);assert.equal(writes.length,1);
 code='LUX1:1500:'+'03'.repeat(12)+':'+'04'.repeat(12);fire();await until(3);assert.equal(writes.length,1);assert.match(alerts[2],/does not match/);
 confirm=false;fire();assert.equal(route,'/import-progress.html');
});
