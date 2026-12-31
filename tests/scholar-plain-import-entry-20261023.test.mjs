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

test('Automatic verified XP restoration preserves all other fields and fails closed',async()=>{
 const {createHash}=await import('node:crypto');
 const {restoreVerifiedLevel}=await import('../assets/verified-level-recovery-20261206.js');
 const rows=[1,2].map(n=>({attemptId:'auto-fixture-'+n,at:'time-'+n,questionId:'q-'+n}));
 const digest=async e=>createHash('sha256').update(JSON.stringify([e.attemptId,e.at,e.questionId])).digest('hex').slice(0,24);
 const proof=await Promise.all(rows.map(digest));
 const initial={xp:2650,formalAttemptLog:rows,daily:[{id:'task',progress:4}],studyDays:['2026-12-05'],reviews:{q:{correct:3}},mp:47};
 let state=structuredClone(initial),raw=JSON.stringify({state,version:10}),writes=[],fail=false,retries=0;
 const store={getState:()=>state,persist:{hasHydrated:()=>true},setState:p=>{writes.push(p);state={...state,...p};if(!fail)raw=JSON.stringify({state,version:10})}};
 const opts={store,storage:{getItem:()=>raw},proof,digest,floor:7902,retry:async()=>{retries++;raw=JSON.stringify({state,version:10})},wait:async()=>{}};
 assert.equal(await restoreVerifiedLevel({...opts,proof:['wrong','wrong2']}),'not-matched');assert.equal(writes.length,0);
 assert.equal(await restoreVerifiedLevel(opts),'restored');assert.equal(state.xp,7902);
 assert.deepEqual({...state,xp:2650},initial);assert.deepEqual(writes,[{xp:7902}]);
 assert.equal(await restoreVerifiedLevel(opts),'already-restored');assert.equal(writes.length,1);
 state={...state,xp:8500};raw=JSON.stringify({state,version:10});assert.equal(await restoreVerifiedLevel(opts),'already-restored');assert.equal(state.xp,8500);
 state=structuredClone(initial);raw=JSON.stringify({state,version:10});fail=true;
 assert.equal(await restoreVerifiedLevel(opts),'restored');assert.equal(retries,1);assert.equal(JSON.parse(raw).state.xp,7902);
 state=structuredClone(initial);raw=JSON.stringify({state,version:10});
 assert.equal(await restoreVerifiedLevel({...opts,retry:async()=>{}}),'not-saved');assert.equal(JSON.parse(raw).state.xp,2650);
 for(const shell of ['index.html','404.html','scholar/index.html'])assert.ok(read(shell).includes('/assets/verified-level-recovery-20261206.js?v=2'),shell);
});

test('Single learner startup restores XP before hydration without requiring October answer IDs',async()=>{
 const initial={xp:2650,daily:[{id:'task',progress:4}],studyDays:['2026-12-06'],formalAttemptLog:[],mp:47};
 for(const shell of ['index.html','404.html','scholar/index.html']){
  const markup=read(shell),script=markup.match(/<script id="lux-level14-owner-recovery-20261206">([\s\S]*?)<\/script>/);
  assert.ok(script,shell);assert.ok(script.index<markup.indexOf('progress-preflight-20261007.js'),shell);
  let raw=JSON.stringify({state:initial,version:10}),writes=0;
  const run=()=>runInNewContext(script[1],{window:{},localStorage:{getItem:()=>raw,setItem:(k,v)=>{writes++;raw=v}}});
  run();assert.deepEqual(JSON.parse(raw),{state:{...initial,xp:7902},version:10});run();assert.equal(writes,1);
  raw=JSON.stringify({state:{xp:0,daily:[],studyDays:[]},version:10});run();assert.equal(writes,1);
  raw=JSON.stringify({state:{...initial,xp:9000},version:10});run();assert.equal(writes,1);
 }
 const {restoreVerifiedLevel}=await import('../assets/verified-level-recovery-20261206.js');
 let state=structuredClone(initial),raw=JSON.stringify({state,version:10});
 const store={getState:()=>state,setState:p=>{state={...state,...p};raw=JSON.stringify({state,version:10})},persist:{hasHydrated:()=>true}};
 assert.equal(await restoreVerifiedLevel({store,storage:{getItem:()=>raw},singleLearner:true}),'restored');
 assert.deepEqual(state,{...initial,xp:7902});
});

test('Recovered wardrobe, scenes and pet evolutions preserve later records and never unlock unearned secret pets',()=>{
 const initial={xp:7902,daily:[{id:'task',progress:8}],studyDays:['2026-12-06'],unlockedOutfits:['day','later-outfit'],unlockedScenes:['dusk','later-scene'],collectibles:['herb'],medals:['first-mastery'],equippedOutfit:'later-outfit',equippedScene:'later-scene',look:{top:'jumper'}};
 const pet={species:'moon-puff',masteryPoints:67,petLevels:{'moon-puff':4,'snow-owl':1},unlockedSecrets:{},careByPet:{'moon-puff':{bond:70}},mpLedger:{keep:{amount:10}},mpTransactions:[{amount:-10}]};
 const m=new Map([['lux-scholar-garden-v1',JSON.stringify({state:initial,version:10})],['lux-pet-companion-v1',JSON.stringify(pet)]]);
 let writes=0;const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>{writes++;m.set(k,v)}};
 const sandbox={module:{exports:{}}};runInNewContext(read('assets/restore-earned-rewards-20261206.js'),sandbox);
 const {restore}=sandbox.module.exports;assert.equal(restore(storage).main,'restored');assert.equal(restore(storage).pet,'restored');
 const s=JSON.parse(m.get('lux-scholar-garden-v1')).state,p=JSON.parse(m.get('lux-pet-companion-v1'));
 assert.equal(s.unlockedOutfits.length,20);assert.equal(s.unlockedScenes.length,9);assert.equal(s.collectibles.length,9);assert.equal(s.medals.length,6);
 assert.deepEqual({...s,unlockedOutfits:initial.unlockedOutfits,unlockedScenes:initial.unlockedScenes,collectibles:initial.collectibles,medals:initial.medals},initial);
 assert.equal(p.unlockedSecrets['snow-owl'],true);assert.equal(p.unlockedSecrets['night-spider'],undefined);assert.equal(p.petLevels['snow-owl'],2);assert.equal(p.petLevels['pebble-wisp'],2);
 assert.deepEqual({...p,unlockedSecrets:pet.unlockedSecrets,petLevels:pet.petLevels},pet);assert.equal(writes,2);restore(storage);assert.equal(writes,2);
 m.set('lux-scholar-garden-v1',JSON.stringify({state:{xp:0,daily:[]}}));restore(storage);assert.equal(writes,2);
 for(const shell of ['index.html','404.html','scholar/index.html','pet/index.html'])assert.ok(read(shell).includes('/assets/restore-earned-rewards-20261206.js?v=1'),shell);
});

test('v2 shells never apply historical single-owner floors to an unrelated activated profile',()=>{
 for(const shell of ['index.html','404.html','scholar/index.html']){
  const text=read(shell),script=text.match(/<script id="lux-level14-owner-recovery-20261206">([\s\S]*?)<\/script>/)[1]
  assert.ok(text.indexOf('__luxArchiveReleaseGate')<text.indexOf(script))
  let writes=0
  const localStorage={getItem:k=>JSON.stringify(k==='lux-scholar-garden-v1'?{state:{xp:2650,daily:[],studyDays:['2026-12-06']}}:{masteryPoints:37}),setItem:()=>{writes++}}
  const ctx={window:{__luxArchiveReleaseGate:{},localStorage},localStorage}
  runInNewContext(script,ctx)
  runInNewContext(read('assets/restore-earned-rewards-20261206.js'),ctx)
  assert.equal(writes,0)
 }
})
