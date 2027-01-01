// Run on a private machine only, behind a TLS reverse proxy for this exact
// origin/path. One process, one source, no database, no static file serving.
import {createServer} from 'node:http'
import {createCipheriv,createHash,randomBytes,timingSafeEqual} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
export const origin='https://scholars-garden-study-6b20.vercel.app'
export const route='/__garden/transfer-v1'
const limit=128*1024*1024
export function issue(raw,ttl=30*60*1000){
 if(!Buffer.isBuffer(raw)||raw.length<32||raw.length>limit||!Number.isSafeInteger(ttl)||ttl<1||ttl>1800000)throw Error('Invalid input')
 const key=randomBytes(32),iv=randomBytes(12),secret=createHash('sha256').update(key).digest()
 const code=key.toString('base64url')
 const cipher=createCipheriv('aes-256-gcm',key,iv)
 key.fill(0)
 const compressed=gzipSync(raw)
 let bytes=Buffer.concat([iv,cipher.update(compressed),cipher.final(),cipher.getAuthTag()])
 compressed.fill(0)
 let owner=null
 const expiry=Date.now()+ttl
 function erase(){bytes?.fill(0);bytes=null;secret.fill(0);owner=null}
 const timer=setTimeout(erase,ttl);timer.unref()
 const handler=async(req,res)=>{
  res.setHeader('Cache-Control','no-store, private')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  const reject=()=>res.writeHead(404).end()
  try{
   if(req.url!==route||req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return reject()
   let s=''
   for await(const chunk of req){s+=chunk;if(s.length>512)return reject()}
   const {proof,device,op}=JSON.parse(s)
   if(!bytes||Date.now()>=expiry||typeof proof!=='string'||!/^[a-f0-9]{64}$/.test(proof)||typeof device!=='string'||!/^[a-f0-9]{64}$/.test(device)||!timingSafeEqual(Buffer.from(proof,'hex'),secret)||owner&&owner!==device)return reject()
   if(op==='close'&&owner===device){
    erase();clearTimeout(timer);return res.writeHead(204).end()
   }
   if(op!=='claim')return reject()
   owner=device
   res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':bytes.length})
   res.end(Buffer.from(bytes))
  }catch{return reject()}
 }
 return {code,handler,erase}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 // File via stdin; one-time code via controlling terminal only.
 if(!process.stdout.isTTY||process.stdin.isTTY)throw Error('Use a private terminal with file redirected on stdin')
 const parts=[];let length=0
 for await(const chunk of process.stdin){if((length+=chunk.length)>limit)throw Error('File too large');parts.push(chunk)}
 const buf=Buffer.concat(parts);for(const p of parts)p.fill(0)
 const pack=issue(buf);buf.fill(0)
 const server=createServer(pack.handler)
 server.listen(7319,'127.0.0.1',()=>{process.stdout.write('Single-use code: '+pack.code+'\n');pack.code=null})
 setTimeout(()=>{pack.erase();server.close()},1800000).unref()
}
