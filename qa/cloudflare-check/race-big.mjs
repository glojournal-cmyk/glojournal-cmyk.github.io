import {stage,post,host} from './issue.mjs'
import * as g from '../fixed/tools/garden-once/gateway.mjs'
import {randomBytes,createDecipheriv} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const resp=await fetch(host+'/source.json')
console.log('Source',resp.status)
assert.equal((await resp.json()).source,'cc83b388a1763c130a757e55402a19432dee6cdb')
const d=['a'.repeat(64),'b'.repeat(64)]
const unauth=await fetch(host+'/__garden/issue',{method:'POST',body:'synthetic-invalid'})
const no=await post('3'.repeat(64),d[0])
console.log('unsigned,unknown',unauth.status,no.status)
assert.equal(unauth.status,404);assert.equal(no.status,404)
const sample=randomBytes(26*1024*1024)
const p=await stage(sample,g)
console.log('issued',p.size)
const results=await Promise.all(d.map(x=>post(p.proof,x)))
console.log('claim',results.map(r=>r.status))
assert.equal(results.filter(r=>r.ok).length,1)
const i=results.findIndex(x=>x.ok)
const box=Buffer.from(await results[i].arrayBuffer())
const cipher=createDecipheriv('aes-256-gcm',Buffer.from(p.code,'base64url'),box.subarray(0,12))
cipher.setAuthTag(box.subarray(-16))
assert(sample.equals(gunzipSync(Buffer.concat([cipher.update(box.subarray(12,-16)),cipher.final()]))))
assert.equal((await post(p.proof,d[1-i],'close')).status,404)
assert.equal((await post(p.proof,d[i],'close')).status,204)
assert.equal((await post(p.proof,d[i])).status,404)
console.log('PASS decrypt, exclusive claim, foreign close rejected, closed replay refused')
