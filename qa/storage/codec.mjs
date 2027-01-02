import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const file='assets/primary-progress-compact-20261226.js'
function load(s){
 const part=s.slice(s.indexOf('  const PREFIX='),s.indexOf('\n  }',s.indexOf('return new TextDecoder'))+4)
 return Function(part+';return {pack,unpack}')()
}
const base=load(execFileSync('git',['show','2f775a2771d8be6078d8e6fa00e8fc3079f97550:'+file],{encoding:'utf8'})),trial=load(fs.readFileSync(file,'utf8'))
let seed=945
for(const n of [0,1,31,4096,32767,32768,32769,64000,135000,1024000]){
 for(const alphabet of ['x','abcdef0123456789','é詞𡃁🙂abc',Array.from({length:255},(_,i)=>String.fromCharCode(i+1)).join('')]){
  const chars=Array.from(alphabet),v=Array.from({length:n},()=>chars[(seed=Math.imul(seed,1664525)+1013904223>>>0)%chars.length]).join('')
  const a=base.pack(v),b=trial.pack(v)
  assert.ok(a===b);assert.ok(base.unpack(b)===v&&trial.unpack(a)===v)
 }
}
console.log('WIRE_COMPATIBLE',40)
