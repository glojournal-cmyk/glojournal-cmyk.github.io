import {issue,origin,route} from '../../tools/garden-once/gateway.mjs'
import {createServer} from 'node:http'
import {randomBytes,createHash,createDecipheriv} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const original=randomBytes(26*1024*1024),pack=issue(original),s=createServer(pack.handler)
await new Promise(r=>s.listen(0,'127.0.0.1',r));s.unref()
const addr='http://127.0.0.1:'+s.address().port+route
const key=Buffer.from(pack.code,'base64url'),proof=createHash('sha256').update(key).digest('hex')
const request=(device,op='claim',auth=proof,site=origin)=>fetch(addr,{method:'POST',headers:{'Content-Type':'application/json',origin:site},body:JSON.stringify({device,op,proof:auth})})
try{
 const devices=['a'.repeat(64),'b'.repeat(64)]
 assert.equal((await fetch(addr)).status,404)
 assert.equal((await request(devices[0],'close')).status,404)
 assert.equal((await request(devices[0],'claim','c'.repeat(64))).status,404)
 assert.equal((await request(devices[0],'claim',proof,'https://example.invalid')).status,404)
 const a=await Promise.all(devices.map(d=>request(d))),won=a.findIndex(x=>x.status===200)
 assert.equal(a[1-won].status,404)
 const body=Buffer.from(await a[won].arrayBuffer())
 assert(body.length>25*1024*1024)
 const decode=()=>{
  const c=createDecipheriv('aes-256-gcm',key,body.subarray(0,12));c.setAuthTag(body.subarray(-16))
  return gunzipSync(Buffer.concat([c.update(body.subarray(12,-16)),c.final()]))
 }
 assert(original.equals(decode()))
 body[27]^=1;assert.throws(decode)
 assert.equal((await request(devices[1-won],'close')).status,404)
 assert.equal((await request(devices[won],'close')).status,204)
 assert.equal((await request(devices[won])).status,404)
 console.log('PASS private POST, competing devices, lossless bytes',original.length,'wire',body.length,'tamper rejected, closed, repeat refused')
}finally{pack.erase();s.close()}
