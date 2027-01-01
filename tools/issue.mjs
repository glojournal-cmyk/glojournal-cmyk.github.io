// Private operator library. No browser or unauthenticated upload endpoint.
// Supply the original verified gateway implementation from cc83b38.
import {get,put,del} from '@vercel/blob'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
const hex=x=>createHash('sha256').update(x).digest('hex')
export async function stage(raw,gateway,ttl=1800000){
 const packet=gateway.issue(raw,ttl)
 const expires=Date.now()+ttl
 const proof=hex(Buffer.from(packet.code,'base64url'))
 const prefix='handoff/'+hex('garden1:'+proof)
 const path=prefix+'/sealed.bin',meta=prefix+'/lease.json'
 const operator=createServer(packet.handler)
 await new Promise(ok=>operator.listen(0,'127.0.0.1',ok))
 let bytes
 try{
  const res=await fetch('http://127.0.0.1:'+operator.address().port+gateway.route,{method:'POST',headers:{origin:gateway.origin,'content-type':'application/json'},body:JSON.stringify({op:'claim',proof,device:hex('local:'+proof)})})
  if(!res.ok)throw Error('Local encryption failed')
  bytes=Buffer.from(await res.arrayBuffer())
 }finally{operator.close();packet.erase()}
 const opts={access:'private',addRandomSuffix:false,allowOverwrite:false}
 const file=await put(path,bytes,{...opts,contentType:'application/octet-stream',multipart:bytes.length>4*1024*1024})
 try{
  const m={expires,size:bytes.length,hash:hex(bytes),owner:null,closed:false}
  await put(meta,JSON.stringify(m),{...opts,contentType:'application/json'})
  return {code:packet.code,expires,size:m.size,privateUrl:file.url,paths:[path,meta]}
 }catch(e){await del(path);throw e}
}
export async function remove(paths){await del(paths)}
export async function absent(paths){for(const p of paths)if(await get(p,{access:'private',useCache:false}))return false;return true}
