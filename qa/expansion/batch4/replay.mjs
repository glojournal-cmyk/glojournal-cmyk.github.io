// From an empty working directory. SITE is the isolated checkout, no external requests.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const file=n=>fileURLToPath(new URL(n,import.meta.url))
const load=n=>JSON.parse(fs.readFileSync(n))
const run=(name,...args)=>execFileSync(process.execPath,[file('../'+name+'.mjs'),...args],{stdio:'inherit'})
run('claim-pins')
const examples=load('examples.json'),keys=new Set()
for(let i=0;i<3;i++){
 const probes=load(file('answers'+i+'.json'))
 const shard={}
 for(const id in probes){
  assert(examples[id]&&!keys.has(id))
  keys.add(id);shard[id]=examples[id]
 }
 fs.writeFileSync('examples.json',JSON.stringify(shard))
 fs.writeFileSync('probes.json',JSON.stringify(probes))
 for(const e of ['chromium','webkit']){
  run('claim-routes',e)
  fs.renameSync('recovered-'+e+'.json',e+'-'+i+'.json')
 }
 assert.deepEqual(load('chromium-'+i+'.json'),load('webkit-'+i+'.json'))
}
assert.equal(keys.size,1618)
for(const e of ['chromium','webkit'])run('math-finals',e)
