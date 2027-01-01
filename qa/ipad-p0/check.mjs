import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const prior='14249c4e9014d4cb64a15974a14e1c780af3f5cf'
const read=(name,old)=>old?execFileSync('git',['show',prior+':assets/'+name+'.js'],{encoding:'utf8'}):fs.readFileSync('assets/'+name+'.js','utf8')
function race(old){
 let q=[],loading=true,redirects=0,notice
 const node=()=>({style:{},append(){},remove(){},setAttribute(){}})
 const body={...node(),querySelector(){return loading?null:{}},textContent:'Opening saved practice',append(n){notice=n}}
 const ctx={location:{href:'https://test.invalid/study/latin/practise?daily=1',search:'?daily=1',pathname:'/study/latin/practise',replace(){redirects++}},history:{state:{}},URL,URLSearchParams,document:{readyState:'complete',body,createElement:node,addEventListener(){}},window:{addEventListener(){}},clearTimeout(){},setTimeout(f,t){q.push([f,t]);return q.length}}
 vm.runInNewContext(read('gloria-practice-loading-guard-20261025',old),ctx)
 assert.equal(q[0][1],4000);q.shift()[0]();assert.ok(notice)
 loading=false
 for(const [cb]of q)cb()
 return redirects
}
assert.equal(race(true),1);assert.equal(race(false),0)
console.log('Late hydration race: old 1 redirect, candidate 0')
function codec(old){
 const context={TextEncoder,TextDecoder};vm.runInNewContext(read('primary-progress-compact-20261226',old),context);return context.__luxPrimaryProgressCodec
}
const a=codec(true),b=codec(false)
let seed=127
const corpus=['','abc','字é🌿'.repeat(4097),JSON.stringify({state:{formalAttemptLog:Array.from({length:20001},(_,i)=>({attemptId:'synthetic-'+i,correct:i%3===0}))}})]
for(const n of [4095,4096,4097,8193,65535,234567,1000000]){
 let bytes=Buffer.alloc(n);for(let i=0;i<n;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;bytes[i]=seed>>>24}corpus.push(bytes.toString('base64'))
}
for(const s of corpus){const x=a.pack(s),y=b.pack(s);assert.equal(x,y);assert.equal(a.unpack(y),s);assert.equal(b.unpack(x),s)}
console.log('Byte-identical and bidirectional codec checks',corpus.length)
