// Private operator library. No browser or unauthenticated upload endpoint.
// Supply the original verified gateway implementation from cc83b38.
import {readFileSync} from 'node:fs'
import {sign} from 'node:crypto'
export const host='https://garden-study-cc83b38-6b20.glo-journal.workers.dev'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
const hex=x=>createHash('sha256').update(x).digest('hex')
export async function stage(raw,gateway,ttl=1800000){
 const packet=gateway.issue(raw,ttl)
 const expires=Date.now()+ttl
 const proof=hex(Buffer.from(packet.code,'base64url'))
 const prefix='handoff/'+hex('garden1:'+proof)
 const id=prefix.split('/')[1]
 const operator=createServer(packet.handler)
 await new Promise(ok=>operator.listen(0,'127.0.0.1',ok))
 let bytes
 try{
  const res=await fetch('http://127.0.0.1:'+operator.address().port+gateway.route,{method:'POST',headers:{origin:gateway.origin,'content-type':'application/json'},body:JSON.stringify({op:'claim',proof,device:hex('local:'+proof)})})
  if(!res.ok)throw Error('Local encryption failed')
  bytes=Buffer.from(await res.arrayBuffer())
 }finally{operator.close();packet.erase()}
 const block=768*1024
 const key=readFileSync(process.env.GARDEN_SIGNER)
 async function send(i){
  const part=bytes.subarray(i*block,(i+1)*block)
  const grant=JSON.stringify([id,expires,i,bytes.length,hex(part)])
  const sig=sign(null,Buffer.from(grant),key).toString('base64')
  const res=await fetch(host+'/__garden/issue',{method:'POST',redirect:'error',headers:{'X-Garden-Grant':grant,'X-Garden-Signature':sig,'Content-Type':'application/octet-stream'},body:part})
  if(res.status!==204)throw Error('Encrypted segment '+i+' rejected '+res.status)
 }
 await send(0)
 for(let i=1;i*block<bytes.length;i+=4)await Promise.all(Array.from({length:Math.min(4,Math.ceil(bytes.length/block)-i)},(_,j)=>send(i+j)))
 key.fill(0)
 return {code:packet.code,size:bytes.length,proof,expires}
}
export const post=(proof,device,op='claim')=>fetch(host+'/__garden/transfer-v1',{method:'POST',redirect:'error',headers:{origin:host,'content-type':'application/json'},body:JSON.stringify({op,device,proof})})
