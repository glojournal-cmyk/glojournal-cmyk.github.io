import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {legacyFinalCredit,dailyVocabTotal} from '../assets/daily-vocab-total-20261020.js';
import {publishProgress} from '../assets/recovery-core.js';
const code=fs.readFileSync('assets/ipad-vocab-final-receipt-20261023.js','utf8');
const day='2026-10-23';
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function setup({correct=true,already=false,path='/study/french/practise',progress=29,storage}={}){
 const listeners=new Map(),kv=storage||new Map();
 const sess={getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v),removeItem:k=>kv.delete(k)};
 let state={today:day,xp:333,daily:[{id:'french-vocab',target:30,progress,done:false,planDate:day}],
   dailyLog:{[day]:{date:day,tasks:[{id:'french-vocab',target:30,progress,done:false}],done:0,total:1,complete:false}},
   dailyVocabByDay:{},formalAttemptLog:already?[{questionId:'last-word',day,correct:true,dailyVocab:'french',formal:true}]:[]};
 const store={publishProgress,legacyFinalCredit,getState:()=>state,setState:patch=>{state={...state,...patch}},persist:{hasHydrated:()=>true}};
 const ctx={globalThis:null,URLSearchParams,console,Date,setTimeout,clearTimeout,setInterval,clearInterval,
   sessionStorage:sess,__luxStore:store,location:{pathname:path,search:'?daily=1&locked=1&mode=y8vocab&task=french-vocab'},
   addEventListener:(name,fn)=>{listeners.set(name,[...(listeners.get(name)||[]),fn])},
   dispatchEvent:e=>(listeners.get(e.type)||[]).forEach(fn=>fn(e))};
 ctx.globalThis=ctx;
 vm.runInNewContext(code,ctx,{filename:'ipad-vocab-final-receipt-20261023.js'});
 return {ctx,store,kv,marked:()=>ctx.dispatchEvent({type:'scholar:question-answered',
   detail:{subject:'french',dailyVocab:'french',correct,questionId:'last-word'}})};
}
test('iPad marked final correct French word is credited exactly once and reflected on Home',async()=>{
 const item=setup();item.marked();await delay(300);
 const st=item.store.getState();
 assert.equal(st.daily[0].progress,30);assert.equal(st.dailyLog[day].tasks[0].progress,30);
 assert.equal(st.dailyVocabByDay[day].french.additionalCorrectIds['last-word'],true);
 assert.equal(st.xp,333);
 item.marked();await delay(200);assert.equal(item.store.getState().daily[0].progress,30);
});
test('wrong answer, already-credited word and free practice never invent final credit',async()=>{
 for(const opts of [{correct:false},{already:true},{path:'/study/french/practise-free'}]){
   const item=setup(opts);item.marked();await delay(160);
   assert.equal(item.store.getState().daily[0].progress,29);
 }
});
test('verified receipt survives iPad same-tab reload even when large progress store is stale',async()=>{
 const storage=new Map(),first=setup({storage});
 first.marked();await delay(170);
 const recovered=setup({storage});await delay(400);
 assert.equal(recovered.store.getState().daily[0].progress,30);
 assert.equal(recovered.store.getState().xp,333);
});
test('no fabricated completion from 28/30 or new day',async()=>{
 const item=setup({progress:28});item.marked();await delay(150);
 assert.equal(item.store.getState().daily[0].progress,28);
});

test('Stale iPad final receipt cannot replace V3 evidence or leak into its ledger',async()=>{
 const storage=new Map(),legacy=setup({storage});legacy.marked();await delay(180);
 const item=setup({storage,progress:0}),s=item.store.getState();
 s.daily[0].dailyV3=true;
 const before=JSON.stringify([...storage]);
 await item.ctx.LuxIpadVocabFinalReceipt.check();
 assert.equal(item.store.getState().daily[0].progress,0);
 assert.equal(item.store.getState().dailyLog[day].tasks[0].progress,0);
 assert.equal(item.store.getState().dailyVocabByDay[day],undefined);
 assert.equal(JSON.stringify([...storage]),before);assert(storage.size>0);
});

test('29 is not inherited from the receipt, and alias repeats cannot fill a missing slot',async()=>{
 const storage=new Map(),first=setup({storage});first.marked();await delay(180);
 for(const progress of [0,28,29]){
   const item=setup({storage,progress}),s=item.store.getState();
   if(progress===29)s.dailyVocabByDay[day]={french:{items:{same:true},conceptByQuestion:{same:'word','last-word':'word'}}};
   await item.ctx.LuxIpadVocabFinalReceipt.check();
   assert.equal(item.store.getState().daily[0].progress,progress);
 }
});
test('V3 20+9 uses only the missing independent concept and never counts the same evidence twice',()=>{
 const s=setup().store.getState();
 Object.assign(s.daily[0],{dailyV3:true,vocabSplit:true});
 const row=s.dailyVocabByDay[day]={french:{baselineProgress:29,additionalCorrectIds:{legacy:true}}};
 const a={day,subject:'french',dailyTaskId:'french-vocab',dailyVocab:'french',formal:true,correct:true};
 s.formalAttemptLog=Array.from({length:29},(_,i)=>({...a,questionId:'q'+i,vocabConcept:'french-y'+(i<20?8:9)+'-vocab-'+i}));
 const last={...a,questionId:'last-word',vocabConcept:'french-y9-vocab-29'};
 for(const bad of [{assisted:true},{repair:true},{recoveryFor:day},{hintUsed:true},{correct:false},{vocabConcept:'french-y8-vocab-30'}])
   s.formalAttemptLog.push({...last,...bad});
 assert.equal(legacyFinalCredit(s,'french','last-word'),null);
 assert.equal(dailyVocabTotal(s,'french',day).progress,29);
 s.formalAttemptLog.push(last,{...last,questionId:'alias'});
 row.french.splitConcepts={[last.vocabConcept]:true};
 assert.equal(dailyVocabTotal(s,'french',day).progress,30);
 assert.equal(dailyVocabTotal(s,'french',day).correct,30);
});
