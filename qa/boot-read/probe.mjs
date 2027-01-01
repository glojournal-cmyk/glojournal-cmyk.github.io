import fs from 'node:fs'
import assert from 'node:assert/strict'
// Synthetic fault injection at the startup ledger read boundary, NOT real IDB or a device run.
const probe=async (name,failures,code)=>{
let reads=0,writes=0,settles=0
const storage=new Map([['sg-v2-active','gen']])
class Storage{getItem(k){return storage.get(k)??null}setItem(){writes++;throw Error('unexpected write')}removeItem(){writes++;throw Error('unexpected remove')}clear(){throw Error('unexpected clear')}}
let root={Storage,localStorage:new Storage(),navigator:{locks:{request:(k,o,f)=>f()}},location:{pathname:'/'}}
let src=code.replace(/await import\('\/assets\/first-answer-store-v2.js(\?boot=1)?'\)/g,'await mockImport()').replace('const gen=api.admitted(),db=await api.openEvidence()', 'return mockRead();const gen=api.admitted(),db=await api.openEvidence()').replace('async function settlePublisher(head){','async function settlePublisher(head){mockSettle();')
const read=()=>{reads++;if(reads<=failures)throw Error(name);return {head:null}}
let fn=new Function('globalThis','localStorage','Storage','navigator','mockImport','mockRead','mockSettle','AbortSignal','setTimeout',src)
try{fn(root,root.localStorage,Storage,root.navigator,async()=>({ensure:async()=>{}}),read,()=>{settles++},{timeout:()=>null},(f)=>f());await root.__luxPrimaryProgressCodec.ready;return ({name,reads,settles,writes,ok:true})}catch(e){return ({name,reads,settles,writes,error:e.message})}
}
const original=fs.readFileSync(process.argv[2],'utf8')
const trial=fs.readFileSync(new URL('./trial.js',import.meta.url),'utf8')
for(const [error,count,success,reads] of [
 ['unknown commit',1,true,2],['Reward decision unknown',1,true,2],['open timeout',2,true,3],
 ['unknown commit',4,false,3],['inactive',1,false,1],['busy',1,false,1],['Receiver not admitted',1,false,1],['normal',0,true,1]
]){
 const r=await probe(error,count,trial)
 assert.equal(!!r.ok,success);assert.equal(r.reads,reads);assert.equal(r.writes,0);assert.equal(r.settles,success?1:0)
 console.log(error,count,'PASS')
}
assert.equal((await probe('unknown commit',1,original)).error,'unknown commit')
const stop=await probe('normal',0,trial.replace('if(!head||head.done){','throw Error("unknown commit");if(!head||head.done){'))
assert.equal(stop.settles,1);assert.equal(stop.error,'unknown commit')
console.log('Baseline reproduced. Settlement not retried.')
