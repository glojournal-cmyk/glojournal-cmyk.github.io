import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const script=fs.readFileSync(new URL('../assets/primary-progress-compact-20261226.js',import.meta.url),'utf8');
const KEY='lux-scholar-garden-v1',SAFETY=KEY+'-compact-safety-v1';
const state=(n=20)=>JSON.stringify({version:10,state:{today:'2026-12-26',xp:7902,
  unlockedOutfits:['day','winter'],unlockedScenes:['garden'],collectibles:['rose'],
  formalAttemptLog:Array.from({length:n},(_,i)=>({attemptId:'practice-answer-'+i,questionId:'approved-topic-q-'+i,subject:'latin',correct:!!(i%2),at:'2026-12-26T15:31:45.000Z',response:'字形 é 🦉'}))}});
function env(){
 const values=new Map();let fail=null;
 class Storage{
  getItem(k){return values.has(k)?values.get(k):null}
  setItem(k,v){if(k===fail)throw new DOMException('Quota exceeded','QuotaExceededError');values.set(k,String(v))}
 }
 const localStorage=new Storage(),oldWrite=localStorage.setItem.bind(localStorage);
 const context=vm.createContext({Storage,localStorage,TextEncoder,TextDecoder,DOMException});
 vm.runInContext(script,context);
 return {values,localStorage,oldWrite,codec:context.__luxPrimaryProgressCodec,fail:k=>fail=k};
}
test('lossless exact roundtrip, UTF-8, dictionary rollover and long history',()=>{
 const {codec}=env();
 for(const raw of ['', 'Latin français 漢字 🦉',state(10000)]){
   const zipped=codec.pack(raw);
   assert.equal(codec.unpack(zipped),raw);
   if(raw.length>1000)assert.ok(zipped.length<raw.length/3);
 }
 assert.throws(()=>codec.unpack('LUX-PROGRESS-LZW1:10:bad'),/compact primary/i);
});
test('ordinary save stays plain until explicit enable, compact writes preserve logical API',()=>{
 const {localStorage,values,codec}=env(),raw=state();
 localStorage.setItem(KEY,raw);assert.equal(values.get(KEY),raw);
 codec.enable();localStorage.setItem(KEY,raw);codec.disable();
 assert.equal(localStorage.getItem(KEY),raw);
 assert.equal(values.get(KEY),values.get(SAFETY));
 assert.ok(values.get(KEY).startsWith('LUX-PROGRESS-LZW1:'));
 localStorage.setItem(KEY,state(21));
 assert.equal(localStorage.getItem(KEY),state(21));
 localStorage.setItem('lux-assessment-v1','ordinary');
 assert.equal(values.get('lux-assessment-v1'),'ordinary');
});
test('old cached tab cannot erase safety copy; mixed versions fail closed',()=>{
 const {localStorage,values,codec,oldWrite}=env();
 localStorage.setItem(KEY,state());codec.enable();localStorage.setItem(KEY,state());
 const durable=values.get(SAFETY);
 oldWrite(KEY,state(1));
 assert.throws(()=>localStorage.getItem(KEY),/Concurrent legacy/);
 assert.throws(()=>localStorage.setItem(KEY,state(22)),/Concurrent legacy/);
 assert.equal(values.get(KEY),state(1));assert.equal(values.get(SAFETY),durable);
});
test('compact stale current-runtime writer cannot discard first answers or permanent rewards',()=>{
 const {localStorage,values,codec}=env();
 localStorage.setItem(KEY,state(21));codec.enable();localStorage.setItem(KEY,state(21));
 const before=values.get(KEY);
 assert.throws(()=>localStorage.setItem(KEY,state(20)),/Concurrent legacy/);
 const changed=JSON.parse(state(21));changed.state.formalAttemptLog[0].correct=true;
 assert.throws(()=>localStorage.setItem(KEY,JSON.stringify(changed)),/Concurrent legacy/);
 assert.equal(values.get(KEY),before);
});
test('safety-copy failure leaves old primary and reports failure',()=>{
 const {localStorage,values,codec,fail}=env();
 localStorage.setItem(KEY,state());codec.enable();fail(SAFETY);
 assert.throws(()=>localStorage.setItem(KEY,state(21)),/Quota exceeded/);
 assert.equal(values.get(KEY),state());assert.equal(values.has(SAFETY),false);
});
