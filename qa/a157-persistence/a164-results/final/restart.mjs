process.chdir(process.env.SITE)
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const origin=process.env.QA_BASE_URL;
assert.equal(new URL(origin).hostname,'127.0.0.1');
const fixture=origin+'/restore-probe';
const KEY='lux-scholar-garden-v1',PET='lux-pet-companion-v1',MARK='lux-restore-undo-v1';
const paths=['lux-marked-answer-fallback-v1','lux-practice-drafts-v1','scholar-biology-cell-practice-v1','lux-topic-learning-v1','lux-maths-study-v1',
 'lux-maths-draft-v1','lux-assessment-v1',PET,'lux-v3-pinned-recovery-plans-v1','lux-v3-practice-recovery-plans-v1',
 'lux-v3-vocab-recovery-plans-v1','lux-v3-maths-recovery-plans-v1','lux-french-separate-reassessment-v1'];
const first={attemptId:'maths-recovery:2026-12-31:qID',questionId:'qID',day:'2027-01-01',at:'2027-01-01T12:00:00.000Z',bankVersion:'test',recoveryFor:'2026-12-31',dailyTaskId:'maths-daily',year:9,subject:'maths',selectedOptionId:'B',correct:false,repair:false,formal:true,hintUsed:false,assisted:false,scaffolded:false};
const base={xp:7902,formalAttemptLog:[first],unlockedOutfits:['day','rose'],equippedOutfit:'rose',medals:['first-steps'],collectibles:['rose'],unlockedScenes:['garden']};
const payload=restored=>JSON.stringify({state:restored?{...base,xp:8234,formalAttemptLog:[first,{attemptId:'new',correct:true}],equippedOutfit:'day',medals:[...base.medals,'second']}:base,version:10});
const links=restored=>paths.map(k=>[k,JSON.stringify(k==='lux-marked-answer-fallback-v1'?(restored?[first]:[]):k===PET?{species:restored?'moon-puff':'inkling',masteryPoints:restored?67:31,petLevels:{inkling:2},equipment:restored?'hat':'scarf'}:{restored})]);
const old=Object.fromEntries([[KEY,payload(false)],...links(false)]);
const fresh=Object.fromEntries([[KEY,payload(true)],...links(true)]);
async function restrict(c){
 await c.route('**/*',r=>r.request().url()===fixture?r.fulfill({contentType:'text/html',body:'<title>QA</title>'}):r.request().url().startsWith(origin+'/')?r.continue():r.abort());
}
async function prepare(p,image){
 await p.goto(fixture);
 if(image)await p.evaluate(image=>{for(const [k,v] of Object.entries(image))localStorage.setItem(k,v)},image);
 await p.evaluate(()=>{
  const proto=Storage.prototype,g=proto.getItem,s=proto.setItem,d=proto.removeItem;
  window.physical=()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,g.call(localStorage,k)]));
  window.arm=(at,phase)=>{window.fault={at,phase,n:0,states:[]}};
  for(const [name,fn] of [['setItem',s],['removeItem',d]])proto[name]=function(...args){
   const f=window.fault;
   if(!f||this!==localStorage)return fn.apply(this,args);
   const n=++f.n;
   const check=phase=>{if((n===f.at&&f.phase===phase)||(n>=f.at&&f.phase==='persistent'))throw new DOMException('Synthetic quota','QuotaExceededError')};
   check('before');
   const ret=fn.apply(this,args);
   f.states.push({key:args[0],image:physical()});
   check('after');return ret;
  }
 });
 await p.addScriptTag({path:'assets/primary-progress-compact-20261226.js'});
 await p.evaluate(()=>window.__luxPrimaryProgressCodec.ready);
}
async function view(p){
 return p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),[KEY,...paths]);
}
async function attempt(p,n,phase){
 return p.evaluate(async({n,phase,payload,links})=>{
  arm(n,phase);
  let ok=false,error;
  try{ok=await __luxPrimaryProgressCodec.commitRestore(payload,links,async data=>{
   if(phase==='vault')throw Error('vault refused');
   if(phase==='race')localStorage.setItem('lux-pet-companion-v1',JSON.stringify({masteryPoints:99}));
   if(phase==='answer'){
    const k='lux-scholar-garden-v1',v=JSON.parse(localStorage.getItem(k));v.state.formalAttemptLog.push({attemptId:'later'});localStorage.setItem(k,JSON.stringify(v))
   }
  },()=>true)}catch(e){error=e.message}
  const result={ok,error,states:fault.states};window.fault=null;return result;
 },{n,phase,payload:payload(true),links:links(true)});
}
for(const engine of [webkit]){
 const opt={headless:true,...(engine===chromium&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})};
 const b=await engine.launch(opt);
 const create=async(image=old)=>{
  const c=await b.newContext({serviceWorkers:'block'});await restrict(c);
  const p=await c.newPage();await prepare(p,image);return p;
 };
 let cut;
 try{
  // Real standalone importer, interrupted after granting a secret but
  // before the primary. Refuse all later writes including the first undo.
  {
   const c=await b.newContext({serviceWorkers:'block'});await restrict(c)
   const tab=await c.newPage()
   await tab.goto(fixture)
   await tab.evaluate(({KEY,PET})=>{
    const daily=Array.from({length:10},(_,i)=>({id:'new'+i,target:20,progress:0,done:false}))
    localStorage.setItem(KEY,JSON.stringify({version:10,state:{xp:7902,today:'2026-10-23',daily,studyDays:['2026-10-19'],unlockedOutfits:['day']}}))
    localStorage.setItem(PET,JSON.stringify({species:'inkling',masteryPoints:31}))
   },{KEY,PET})
   await tab.addInitScript(()=>{
    const s=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
     if(window.armed&&k==='lux-scholar-garden-v1')window.failing=true
     if(window.failing)throw Error('simulated interruption')
     return s.apply(this,arguments)
    }
   })
   await tab.goto(origin+'/import-progress.html')
   const run=armed=>tab.evaluate(async({armed,KEY})=>{
    const src=document.querySelector('script[src*="standalone-progress-import"]').src
    const m=await import(src),raw=localStorage.getItem(KEY)
    const file={...JSON.parse(raw),app:'lux-scholar-garden',exportedAt:'2026-10-23T10:59:46.800Z',petCompanion:{unlockedSecrets:{'snow-owl':true}}}
    file.state.xp=8234;window.armed=armed
    try{await m.commitToStorage(file,raw,localStorage);return true}catch(e){if(!window.failing)throw e;return false}
   },{armed,KEY})
   for(const armed of [true,false]){
    assert.equal(await run(armed),!armed)
    await tab.reload()
    assert.deepEqual(await tab.evaluate(async({KEY,PET})=>{
     await __luxPrimaryProgressCodec.ready
     const pet=JSON.parse(localStorage.getItem(PET))
     return [JSON.parse(localStorage.getItem(KEY)).state.xp,pet.masteryPoints,!!pet.unlockedSecrets?.['snow-owl']]
    },{KEY,PET}),armed?[7902,31,false]:[8234,31,true])
   }
   await c.close();console.log(engine.name(),'standalone linked restore verified')
  }
  const p=await create(),normal=await attempt(p,0,'none');
  assert.ok(normal.ok,normal.error);assert.deepEqual(await view(p),fresh);
  assert.equal(normal.states.length,paths.length+5);
  assert.equal(normal.states[0].key,MARK);assert.equal(normal.states.at(-1).key,MARK);
  await p.context().close();
  // Each physical cut point is a fresh browser storage image, not an exception caught by the writer.
  for(const [i,{image}] of normal.states.entries()){
   const q=await create(image);assert.deepEqual(await view(q),i===normal.states.length-1?fresh:old);
   assert.equal(await q.evaluate(k=>localStorage.getItem(k),MARK),null);await q.context().close();
  }
  cut=normal.states.find(x=>x.key===KEY).image;
  for(const phase of ['before','after'])for(let i=1;i<=normal.states.length;i++){
   const q=await create(),result=await attempt(q,i,phase);
   const published=i===normal.states.length&&phase==='after';
   assert.equal(result.ok,published,phase+' '+i+' '+result.error);
   assert.deepEqual(await view(q),published?fresh:old);
   await prepare(q);assert.deepEqual(await view(q),published?fresh:old);
   assert.equal((await attempt(q,0,'retry')).ok,true);assert.deepEqual(await view(q),fresh);
   await q.context().close();
  }
  for(const phase of ['vault','race','answer']){
   const q=await create();assert.equal((await attempt(q,0,phase)).ok,false);
   const seen=await view(q);
   if(phase==='race')assert.equal(JSON.parse(seen[PET]).masteryPoints,99);
   else if(phase==='answer')assert.equal(JSON.parse(seen[KEY]).state.formalAttemptLog.at(-1).attemptId,'later');
   else assert.deepEqual(seen,old);
   await q.context().close();
  }
  // Open another document before commit. Once an import is published, a
  // stale page must not be allowed to write its old wallet over that import.
  const staleTab=await create()
  const peer=await staleTab.context().newPage()
  await prepare(peer)
  assert.ok((await attempt(staleTab,0,'none')).ok)
  const denied=await peer.evaluate(({PET,KEY,old})=>[PET,KEY].map(k=>{
   try{localStorage.setItem(k,old[k]);return false}catch{return true}
  }),{PET,KEY,old})
  assert.deepEqual(denied,[true,true])
  assert.deepEqual(await view(staleTab),fresh)
  await staleTab.context().close()
  const before=await create();
  const reimport=await before.evaluate(async first=>{
   const j=await import('/assets/durable-study-evidence-20261018.js?runtime='+__luxPrimaryProgressCodec.release)
   const rows=j.stageRestoreReceipts([],[[first]])
   for(const [k,v] of rows)localStorage.setItem(k,JSON.stringify(v))
   const recovered=await j.readProtectedFirstAnswers()
   const retry=await j.saveFirstMathsRecoveryAnswer({...first,selectedOptionId:'A',correct:true})
   const second=j.stageRestoreReceipts(recovered,[[first]])
   let rejected=false
   try{j.stageRestoreReceipts(recovered,[[{...first,selectedOptionId:'A',correct:true}]])}catch{rejected=true}
   return [recovered.length,retry.selectedOptionId,retry.correct,second.length,rejected]
  },first)
  assert.deepEqual(reimport,[1,'B',false,0,true]);await before.context().close()
  // Interrupt the rollback itself, leaving the recovery barrier for another document.
  const q=await create()
  const interrupted=await q.evaluate(async({value,entries})=>{
   const fn=Storage.prototype.setItem
   arm(0,'before')
   // Native methods were captured by the codec during boot.
   fault.phase='persistent';fault.at=entries.length+3
   try{await __luxPrimaryProgressCodec.commitRestore(value,entries,async()=>{},()=>true)}catch{}
   window.fault=null;return physical()
  },{value:payload(true),entries:links(true)})
  assert.ok(interrupted[MARK]);assert.deepEqual(await view(q),old)
  await prepare(q);assert.deepEqual(await view(q),old)
  await q.context().close()
  console.log(engine.name(),'cuts',normal.states.length,'faults+retry',normal.states.length*2,'vault and concurrent progress protected');
 }finally{await b.close()}
 const profile=await mkdtemp(join(tmpdir(),'sg-restore-'));
 // Restart the browser process with an interrupted synthetic image. No user profile is opened.
 for(const restart of [false,true]){
  const c=await engine.launchPersistentContext(profile,{...opt,executablePath:process.env.QA_WEBKIT,serviceWorkers:'block'});
  try{
   await restrict(c);const p=await c.newPage();
   if(!restart){
    await p.goto(fixture);await p.evaluate(image=>{for(const [k,v] of Object.entries(image))localStorage.setItem(k,v)},cut);
    await p.waitForTimeout(600);
   }else{
    await p.goto(fixture);assert.ok(await p.evaluate(k=>localStorage.getItem(k),MARK));
    await prepare(p);assert.deepEqual(await view(p),old);
    console.log(engine.name(),'persistent restart verified');
   }
  }finally{await c.close()}
 }
}
