'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const file=p=>fs.readFileSync(path.join(root,p),'utf8');
const TODAY='2026-10-10', YESTERDAY='2026-10-09';
class StorageMock {
 constructor(initial={},max=Infinity){this.items=new Map(Object.entries(initial));this.max=max;this.writes=[];}
 getItem(key){return this.items.has(String(key))?this.items.get(String(key)):null;}
 setItem(key,value){
  key=String(key);value=String(value);
  const entries=[...this.items.entries()].filter(([k])=>k!==key);
  const bytes=entries.reduce((n,[k,v])=>n+k.length+v.length,0)+key.length+value.length;
  if(bytes>this.max){const err=new Error('The quota has been exceeded');err.name='QuotaExceededError';throw err;}
  this.items.set(key,value);this.writes.push(key);
 }
 removeItem(key){this.items.delete(String(key));}
}
const state=(done=0,day=TODAY)=>({today:day,xp:40,daily:[
 {id:'study-session',target:10,progress:done?10:0,href:'/study'},
 {id:'french-vocab',target:30,progress:done>1?30:0,href:'/study/french/practise?daily=1&task=french-vocab'},
 {id:'latin-vocab',target:30,progress:0,href:'/study/latin/practise?daily=1&task=latin-vocab'}]});
// Real ten-task fixtures for the strict, lossless progress-backup guard.
const fullState=(done=0,day=TODAY)=>({...state(done,day),
  daily:[...state(done,day).daily,...Array.from({length:7},(_,i)=>({
    id:'year8-extra-'+i,target:10,progress:0,href:'/study'}))],
  dailyLog:{},dailyCompleteAwarded:{},dailyVocabByDay:{},formalAttemptLog:[]
});
const payload=s=>JSON.stringify({app:'lux-scholar-garden',version:10,exportedAt:new Date().toISOString(),state:s});
const snapshot=s=>JSON.stringify({savedAt:'2026-10-09T08:00:00Z',day:s.today,
 done:s.daily.filter(t=>t.progress>=t.target).length,total:s.daily.length,data:payload(s)});
function preflight(storage){
 const ctx=vm.createContext({localStorage:storage,sessionStorage:new StorageMock(),window:{Storage:StorageMock},Storage:StorageMock});
 vm.runInContext(file('assets/progress-preflight-20261007.js'),ctx,{timeout:4000});
}
function planner(){
 const source=file('assets/index-BLVOhKhN.js'),i=source.indexOf('function buildAdaptiveDaily(state) {'),j=source.indexOf('\nlet normalizing =',i);
 assert.ok(i>=0&&j>i,'canonical daily planner present');
 const definitions=[
 "const todayKey=()=> '2026-10-10',DAILY_SUBJECTS=['latin','french','biology','chemistry','physics'],SUBJECT_LABELS={latin:'Latin'},YEAR8_MASTERY_SUBJECTS=['latin','french'],FRENCH_DAILY_HREF='/study/french/practise';",
 "const curriculumFocusAllowed=()=>true,topicMatchesYear=()=>true,adaptiveFocus=()=>({subject:'latin',topicId:'la-y8-x',reason:'foundation'}),topicTitle=()=>'Basics',errorLabel=()=>'',topicAttemptsToday=()=>0,focusAttemptsToday=()=>0;",
 "const year8ReviewPlan=()=>({subject:'latin',topicId:'la-y8-x',label:'Latin',topicLabel:'Basics',href:'/study/latin/practise?mode=standard',ready:true}),completedYear8ReviewEvidence=()=>null,vocabGateState=()=>({correct:0,progress:0,attempts:0});",
 "const mistakeTopicAvailable=()=>true,firstUnmastered=()=>({subject:'latin',topicId:'la-y8-x'}),year8AssignedPool=()=>[],year8TopicRank=()=>0,year8AssignedTitle=()=>'Year 8 topic',year8AssignedHref=()=>'/study/latin/practise?mode=standard';",
 "const assignedCurriculumPick=()=>({subject:'latin',topicId:'la-y8-x',year:8,position:1,total:2,topicLabel:'Basics'}),mistakeReviewTask=()=>({id:'mistake-review',title:'Previous mistakes',target:1,progress:1,href:'/study',planDate:'2026-10-10'}),focusHref=()=>'/study/latin/practise?mode=standard';"
 ].join('\n');
 const ctx=vm.createContext({});
 vm.runInContext(definitions+'\n'+source.slice(i,j)+'\nthis.plan=buildAdaptiveDaily',ctx,{timeout:4000});
 return ctx.plan;
}
function navigation(storage){
 const ctx=vm.createContext({localStorage:storage,URL,URLSearchParams,Intl,Date});
 vm.runInContext(file('assets/journey-navigation-20261004.js'),ctx,{timeout:4000});
 return ctx.LuxJourney;
}
async function backupHarness(initial,live){
 const source=file('assets/daily-progress-save.js'),i=source.indexOf('const SNAPSHOT_KEY'),j=source.indexOf('store.subscribe(',i);
 const a=source.indexOf('function summary('),b=source.indexOf('function savedCopy(',a);
 assert.ok(i>=0&&j>i&&a>=0&&b>a);
 const copies=new Map(Object.entries(initial));const statuses=[];
 const ctx=vm.createContext({store:{getState:()=>live},clearTimeout:()=>{},
  readBackup:async key=>copies.get(key)||null,
  putBackup:async(key,value)=>{copies.set(key,JSON.parse(JSON.stringify(value)));return true},
  migrateOldBackups:async()=>({moved:0,failed:0}),
  PREVIOUS_KEY:'lux-progress-auto-v1-previous',
  document:{getElementById:()=>({set textContent(x){statuses.push(x)}})},Date,JSON,
  setTimeout:()=>{},window:{}});
 // Mirror the real imported production guard, rather than bypassing it.
 Object.assign(ctx,await import('../assets/full-progress-backup-guard-20261023.js'));
 // Inject verified fresh Export in the isolated harness. The real 30-day
 // journal builder has dedicated tests; this harness verifies quota/backup
 // scheduling and must not attempt browser IndexedDB inside Node vm.
 ctx.prepareLatest30DayExport=async(getState,getBase)=>{
   const parsed=JSON.parse(getBase());
   ctx.assertFullProgressBackup(parsed,getState());
   return JSON.stringify({...parsed,exportedAt:new Date().toISOString()});
 };
 vm.runInContext(source.slice(i,j)+'\n'+source.slice(a,b)+'\nfunction refreshCopies(){}',ctx,{timeout:4000});
 return {save:()=>ctx.autoSave(true),copies,statuses};
}
test('all ten daily tasks remain; yesterday game/garden/focus credits reset',()=>{
 const run=planner();
 const s={...state(),year:8,wateredOn:YESTERDAY,daily:[
  {id:'adaptive-focus',planDate:YESTERDAY,progress:4},
  {id:'tend-garden',planDate:YESTERDAY,progress:1,target:1,title:'Water',href:'/garden'},
  {id:'play-game',planDate:YESTERDAY,progress:1,target:1,title:'Game',href:'/play'}]};
 const rows=run(s);
 const ids=['mistake-review','study-session','french-vocab','latin-vocab','adaptive-focus',
   'year8-long-review','y8-practise','y8-mastery','tend-garden','play-game'];
 assert.deepEqual(Array.from(rows.map(x=>x.id)),ids);
 for(const id of ['adaptive-focus','tend-garden','play-game']){
  assert.equal(rows.find(t=>t.id===id).progress,0,id);
  assert.equal(rows.find(t=>t.id===id).planDate,TODAY);
 }
 s.daily=rows;s.wateredOn=TODAY;s.dailyGamePlayedByDay={[TODAY]:true};
 const next=run(s);
 assert.equal(next.find(t=>t.id==='tend-garden').progress,1);
 assert.equal(next.find(t=>t.id==='play-game').progress,1);
});
test('opening a healthy App does not erase previous backups or history',()=>{
 const original={
  'lux-scholar-garden-v1':JSON.stringify({state:state(2),version:10}),
  'lux-progress-auto-v1':snapshot(state(2)),
  'lux-progress-auto-v1-previous':snapshot(state(1,YESTERDAY)),
  'lux-progress-before-restore-v1':snapshot(state(1,YESTERDAY)),
  'lux-daily-manual-backup-v1':snapshot(state(1,YESTERDAY)),
  'lux-day-log-v1':'{"records":7}',
  'lux-assessment-v1-recovery':'{"results":[1]}'
 };
 const storage=new StorageMock(original);preflight(storage);
 for(const [key,value] of Object.entries(original))assert.equal(storage.getItem(key),value,key);
});
test('quota failure is observable and last good backups survive',()=>{
 const raw=JSON.stringify({state:state(1),version:10});
 const storage=new StorageMock({'lux-scholar-garden-v1':raw,'lux-progress-auto-v1':snapshot(state(1))});
 preflight(storage);
 storage.max=[...storage.items].reduce((n,[k,v])=>n+k.length+v.length,0);
 assert.throws(()=>storage.setItem('lux-scholar-garden-v1','x'.repeat(raw.length+100)),/quota/i);
 assert.equal(storage.getItem('lux-scholar-garden-v1'),raw);
 assert.ok(storage.getItem('lux-progress-auto-v1'));
});
test('corrupt main remains untouched until explicit verified restore',()=>{
 const original='{broken',automatic=snapshot(state(2));
 const storage=new StorageMock({'lux-scholar-garden-v1':original,'lux-progress-auto-v1':automatic});
 preflight(storage);
 assert.equal(storage.getItem('lux-scholar-garden-v1'),original,'startup must not silently overwrite an unreadable original');
 assert.equal(storage.getItem('lux-progress-auto-v1'),automatic,'usable recovery copy is retained');
 assert.equal(JSON.parse(automatic).data.includes('lux-scholar-garden'),true);
});
test('assessment review completion counts saved reviewCompletedIds after reload',()=>{
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const row={id:'mistake-review',reviewSource:'assessment',planDate:day,target:3,progress:1,
  reviewQuestionIds:['a','b','c'],reviewCompletedIds:['a']};
 const s={today:day,daily:[row]};
 const storage=new StorageMock({
  'lux-scholar-garden-v1':JSON.stringify({state:s,version:10}),
  'lux-assessment-v1':JSON.stringify({dailyReviewCredits:{[day]:{b:true,c:true}}})
 });
 const J=navigation(storage);
 assert.equal(J.garden().daily[0].progress,3);
 assert.equal(J.withReviewCredits(s).daily[0].progress,3);
});
test('Continue skips completed and expired daily drafts',()=>{
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const key=JSON.stringify(['latin',8,10,'','y8-practise','standard','y8-practise','',day]);
 const draft={version:1,j:1,base:[{id:'a'},{id:'b'}],savedAt:Date.now(),daily:true,dailyTaskId:'y8-practise',planDate:day};
 const storage=new StorageMock({'lux-practice-drafts-v1':JSON.stringify({[key]:draft})});
 const J=navigation(storage);
 const current={today:day,daily:[{id:'y8-practise',target:10,progress:5,
  href:'/study/latin/practise?daily=1&locked=1&year=8&mode=standard&task=y8-practise'}]};
 assert.equal(J.resumeCandidates(current).length,1);
 assert.equal(J.resumeCandidates({...current,daily:[{...current.daily[0],progress:10}]}).length,0);
 storage.setItem('lux-practice-drafts-v1',JSON.stringify({[key]:{...draft,planDate:YESTERDAY}}));
 assert.equal(J.resumeCandidates(current).length,0);
});
test('partial legacy Daily snapshot cannot replace a full automatic recovery copy',async()=>{
 const complete=JSON.parse(snapshot(fullState(2,YESTERDAY)));
 const partial={...state(1,TODAY),exportProgress(){return payload(this)}};
 const h=await backupHarness({'lux-progress-auto-v1':complete},partial);
 await h.save();
 assert.deepEqual(h.copies.get('lux-progress-auto-v1'),complete);
 assert.ok(h.statuses.some(message=>/Incomplete export/.test(message)),
   'the operator must see that an incomplete snapshot was refused');
});
test('auto backup deduplicates unchanged progress and protects stronger same-day state',async()=>{
 const live={...fullState(1),exportProgress(){return payload(this)}};
 const h=await backupHarness({},live);
 await h.save();
 const first=h.copies.get('lux-progress-auto-v1');
 assert.equal(first.day,TODAY);
 await h.save();
 assert.deepEqual(h.copies.get('lux-progress-auto-v1'),first);
 live.daily[0].progress=0;
 await h.save();
 assert.deepEqual(h.copies.get('lux-progress-auto-v1'),first);
});
test('auto backup preserves a prior-day restore point in IndexedDB vault',async()=>{
 const old=JSON.parse(snapshot(fullState(2,YESTERDAY)));
 const live={...fullState(1,TODAY),exportProgress(){return payload(this)}};
 const h=await backupHarness({'lux-progress-auto-v1':old},live);
 await h.save();
 assert.equal(h.copies.get('lux-progress-auto-v1').day,TODAY,'AutoSave statuses: '+JSON.stringify(h.statuses));
 assert.deepEqual(h.copies.get('lux-progress-auto-v1-previous'),old);
 live.daily[1].progress=30;
 await h.save();
 assert.deepEqual(h.copies.get('lux-progress-auto-v1-previous'),old);
});
test('restore requires durable safeguard and verified primary persistence',async()=>{
 const source=file('assets/daily-progress-save.js'),i=source.indexOf('async function restore('),j=source.indexOf('function mount(',i);
 assert.ok(i>=0&&j>i);
 let imported=false,reloaded=false,protectedCopy=null;
 const live={...state(2),exportProgress(){return payload(this)},
  importProgress(){imported=true;return {ok:true}}};
 const disk=new StorageMock();
 const ctx=vm.createContext({store:{getState:()=>live},localStorage:disk,
  document:{getElementById:()=>null},
  putBackup:async(k,value)=>{protectedCopy=value},
  BEFORE_RESTORE_KEY:'lux-progress-before-restore-v1',
  summary:x=>({day:x.today,done:x.daily.filter(t=>t.progress>=t.target).length,total:x.daily.length}),
  confirm:()=>true,status:()=>{},location:{reload:()=>{reloaded=true}},Date,JSON});
 // Use the real ESM backup dependencies. The VM executes the actual
 // restore function with a deliberately empty simulated answer journal.
 Object.assign(ctx,await import('../assets/backup-import-safety-20261023.js'),
   await import('../assets/full-progress-backup-guard-20261023.js'),
   await import('../assets/recovery-first-answer-backup-20261206.js'));
 const {prepareLatest30DayExport}=await import('../assets/latest-30-day-export-20261023.js');
 ctx.mergeDailyHistory=(a={},b={})=>({...a,...b});
 ctx.readProtectedFirstAnswers=async()=>[];
 ctx.restoreProtectedFirstAnswers=async rows=>{assert.equal(rows.length,0);return []};
 ctx.prepareLatest30DayExport=(getState,getExport,options)=>prepareLatest30DayExport(getState,getExport,{
  ...options,storage:disk,readJournal:async()=>[],readFirstAnswers:async()=>[]
 });
 vm.runInContext(source.slice(i,j)+'\nthis.restoreTest=restore',ctx,{timeout:4000});
 await ctx.restoreTest(payload(state(0)),'Backup');
 assert.equal(protectedCopy.done,2);
 assert.equal(imported,true);
 assert.equal(reloaded,false,'do not reload without durable primary data');
 imported=false;reloaded=false;protectedCopy=null;
 ctx.putBackup=async()=>{throw Error('vault full')};
 await ctx.restoreTest(payload(state(0)),'Backup');
 assert.equal(imported,false);
 assert.equal(reloaded,false);
});

test('linked progress restore is atomic when one secondary save fails',async()=>{
 const source=file('assets/index-BLVOhKhN.js');
 const i=source.indexOf('async function patchedImportProgress(text) {');
 const j=source.indexOf('\nfunction patchedResetAll()',i);
 assert.ok(i>=0&&j>i);
 const originalDraft='{"keep":"original"}',originalAssessment='{"passedPapers":["latin"]}';
 let blockAssessment=true,coreImports=0,quotaHits=0;
 class LinkedStorage extends StorageMock{
  setItem(key,value){
   if(blockAssessment&&key==='lux-assessment-v1'){
    quotaHits++;
    throw Object.assign(new Error('The quota has been exceeded'),{name:'QuotaExceededError'});
   }
   super.setItem(key,value);
  }
 }
 const main='lux-scholar-garden-v1',undo='lux-restore-undo-v1';
 const storage=new LinkedStorage({
  [main]:JSON.stringify({version:10,state:state(1)}),
  'lux-practice-drafts-v1':originalDraft,
  'lux-assessment-v1':originalAssessment
 });
 const old=storage.getItem(main);
 let current={...state(1),hydrateDay(){}};
 const ctx=vm.createContext({Storage:LinkedStorage,localStorage:storage,TextEncoder,TextDecoder,DOMException,
  crypto:require('node:crypto').webcrypto,navigator:{locks:{request:async(key,options,fn)=>fn({name:key})}},
  window:{dispatchEvent:()=>{}},withRestoreReceiptLock:fn=>fn(),readProtectedFirstAnswers:async()=>[],
  stageRestoreReceipts:()=>[],prepareRestoreState:s=>s,
  store:{getState:()=>current,setState:s=>{coreImports++;current={...current,...s}},
   persist:{hasHydrated:()=>true,getOptions:()=>({partialize:s=>s,version:10})}},
  PET_REWARD_KEY:'lux-pet-companion-v1',CustomEvent:class{},Date,JSON});
 Object.assign(ctx,await import('../assets/daily-v3-recovery-backup-20261206.js'),
  await import('../assets/recovery-first-answer-backup-20261206.js'));
 // Run the real browser codec and importer; substitute only the asynchronous
 // vault transport. Publication must now follow, never precede, verification.
 vm.runInContext(file('assets/primary-progress-compact-20261226.js'),ctx,{timeout:4000});
 await ctx.__luxPrimaryProgressCodec.ready;
 ctx.stageRestoreImage=async()=>{};
 const code=source.slice(i,j).replace(/const \{stageRestoreImage\}=await import\("\.\/backup-vault-20261011\.js\?runtime=[a-f0-9]{16}"\);/,'const stageRestoreImage=globalThis.stageRestoreImage;');
 vm.runInContext(code+'\nthis.importTest=patchedImportProgress',ctx,{timeout:4000});
 const backup=JSON.stringify({
  app:'lux-scholar-garden',version:10,state:state(2),
  practiceDrafts:{newDraft:true},assessmentProgress:{newResult:true}
 });
 const failed=await ctx.importTest(backup);
 assert.equal(failed.ok,false);assert.equal(quotaHits,1,failed.error);
 assert.equal(coreImports,0,'main progress unchanged');
 assert.equal(storage.getItem(main),old);assert.equal(storage.getItem(undo),null);
 assert.equal(storage.getItem('lux-practice-drafts-v1'),originalDraft);
 assert.equal(storage.getItem('lux-assessment-v1'),originalAssessment);
 blockAssessment=false;
 let responded=false,finishDurable,entered;
 const waiting=new Promise(resolve=>{entered=resolve});
 ctx.stageRestoreImage=()=>new Promise(resolve=>{finishDurable=resolve;entered()});
 const pending=ctx.importTest(backup).then(result=>{responded=true;return result;});
 await waiting;
 assert.equal(coreImports,0);assert.equal(responded,false,'never report success prior to verified vault save');
 await Promise.resolve();assert.equal(responded,false);
 assert.equal(storage.getItem(main),old);assert.equal(storage.getItem('lux-practice-drafts-v1'),originalDraft);
 assert.equal(storage.getItem('lux-assessment-v1'),originalAssessment);
 finishDurable();const passed=await pending;
 assert.equal(passed.ok,true,passed.error);assert.equal(coreImports,1);
 assert.equal(JSON.parse(storage.getItem(main)).state.daily[1].progress,30);
 assert.equal(JSON.parse(storage.getItem('lux-practice-drafts-v1')).newDraft,true);
 assert.equal(JSON.parse(storage.getItem('lux-assessment-v1')).newResult,true);
 const prior=Object.fromEntries(storage.items);
 ctx.stageRestoreImage=async()=>{throw Error('vault failure')};
 const unsaved=await ctx.importTest(backup);
 assert.equal(unsaved.ok,false);assert.match(unsaved.error,/Restore stopped.*Keep the backup.*vault failure/);
 assert.equal(coreImports,1);assert.deepEqual(Object.fromEntries(storage.items),prior);
});
