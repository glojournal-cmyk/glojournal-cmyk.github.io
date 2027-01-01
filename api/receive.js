import {get,put,del} from '@vercel/blob'
import {createHash} from 'node:crypto'
const host='scholars-garden-study-6b20.vercel.app'
const sha='cc83b388a1763c130a757e55402a19432dee6cdb'
const headers={'Cache-Control':'private, no-store, max-age=0','Vercel-CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','X-Garden-Source':sha}
const fail=(status=404)=>new Response(null,{status,headers})
const digest=s=>createHash('sha256').update(s).digest('hex')
const valid=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
const read=path=>get(path,{access:'private',useCache:false})
// No upload or listing endpoint. Only the private operator can issue. The
// receiver sends a proof, never its decryption key. Every isolate uses the
// same conditional state object, not a process-local lease.
export default {async fetch(req){
 if(req.method!=='POST'||req.headers.get('host')!==host||req.headers.get('origin')!=='https://'+host||
   req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>512)return fail()
 try{
  const text=await req.text()
  if(text.length>512)return fail()
  const {op,proof,device}=JSON.parse(text)
  if(!valid(proof)||!valid(device)||!['claim','close'].includes(op))return fail()
  const base='handoff/'+digest('garden1:'+proof)
  const state=base+'/lease.json',body=base+'/sealed.bin'
  const r=await read(state)
  if(!r?.stream||!r.blob?.etag)return fail()
  const m=await new Response(r.stream).json(),owner=digest('device:'+device)
  if(m.closed||!Number.isSafeInteger(m.expires)||m.expires<=Date.now()||m.expires>Date.now()+1800000||m.owner&&m.owner!==owner)return fail()
  const cas=changes=>put(state,JSON.stringify({...m,...changes}),{access:'private',addRandomSuffix:false,allowOverwrite:true,ifMatch:r.blob.etag,contentType:'application/json'})
  if(op==='close'){
   if(m.owner!==owner)return fail()
   await cas({closed:true})
   await del([body,state])
   return fail(204)
  }
  if(!m.owner)await cas({owner})
  const file=await read(body)
  if(!file?.stream||!Number.isSafeInteger(m.size)||m.size>130*1024*1024||m.size<28)return fail()
  const cipher=await new Response(file.stream).blob()
  if(cipher.size!==m.size||digest(new Uint8Array(await cipher.arrayBuffer()))!==m.hash||Date.now()>=m.expires)return fail()
  return new Response(cipher.stream(),{status:200,headers:{...headers,'Content-Type':'application/octet-stream'}})
 }catch(e){
  // Never echo or log request bodies, device IDs, blob handles or credentials.
  if(e?.constructor?.name==='BlobPreconditionFailedError'||e?.name==='BlobNotFoundError')return fail()
  return fail(503)
 }
}}
