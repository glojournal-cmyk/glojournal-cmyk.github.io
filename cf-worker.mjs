import { DurableObject } from 'cloudflare:workers'
const origin='https://garden-study-cc83b38-6b20.glo-journal.workers.dev'
const signer='2wJjkSMvOkYjSIPDpKveDeKRztQyKSJAzpUrapHrMZ0='
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}
const reply=(status=404,body=null)=>new Response(body,{status,headers})
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')
const sha=async b=>hex(await crypto.subtle.digest('SHA-256',b))
const valid=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x)
const enc=s=>new TextEncoder().encode(s)
const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const block=768*1024
export default {async fetch(req,env){
 try{
  const u=new URL(req.url)
  if(u.pathname==='/content/notes/french/French_Future_Tense_Image_Notes.pdf'&&['GET','HEAD'].includes(req.method)){
   const h={'Content-Type':'application/pdf','Content-Length':'33207787','X-Content-Type-Options':'nosniff'}
   if(req.method==='HEAD')return new Response(null,{headers:h})
   const stream=new ReadableStream({async start(c){try{
    for(const n of [0,1]){
      const part=await env.ASSETS.fetch(new URL('/pdf-piece-'+n+'.bin',u).href)
      if(!part.ok)throw Error('asset missing')
      const reader=part.body.getReader()
      for(;;){const {done,value}=await reader.read();if(done)break;c.enqueue(value)}
    }
    c.close()
   }catch{c.error(Error('document unavailable'))}}})
   return new Response(stream,{headers:h})
  }
  if(req.method!=='POST'||u.origin!==origin||u.search)return reply()
  if(u.pathname==='/__garden/pair'){
   if(Number(req.headers.get('Content-Length'))>1600)return reply()
   const raw=await req.text()
   if(raw.length>1600)return reply()
   const {op,id,pub,box,until}=JSON.parse(raw)
   if(!/^[a-f0-9]{24}$/.test(id)&&!(valid(id)&&op==='retire'))return reply()
   if(op==='poll'){
    if(req.headers.get('Origin')!==origin||typeof pub!=='string'||pub.length!==392||!/^([A-Za-z0-9+/]+={0,2})$/.test(pub)||id!==(await sha(from64(pub))).slice(0,24))return reply()
   }else{
    if(!['inspect','deliver','retire'].includes(op)||!Number.isSafeInteger(until)||until<=Date.now()||until>Date.now()+1800000)return reply()
    const pubkey=await crypto.subtle.importKey('raw',from64(signer),'Ed25519',false,['verify'])
    if(!await crypto.subtle.verify('Ed25519',pubkey,from64(req.headers.get('X-Garden-Signature')||''),enc('pair-v1:'+raw)))return reply()
    if(op==='deliver'&&(typeof box!=='string'||box.length!==344))return reply()
   }
   const dest=op==='retire'?id:'pair-v1:'+id
   return await env.VAULT.get(env.VAULT.idFromName(dest)).fetch(new Request('https://vault/pair',{method:'POST',body:raw}))
  }
  const upload=u.pathname==='/__garden/issue'
  if(!upload&&u.pathname!=='/__garden/transfer-v1')return reply()
  let key,inner
  if(upload){
   const grant=req.headers.get('X-Garden-Grant')||'',sig=req.headers.get('X-Garden-Signature')||''
   if(grant.length>250||!sig||sig.length>120||Number(req.headers.get('Content-Length'))>block)return reply()
   const pub=await crypto.subtle.importKey('raw',from64(signer),'Ed25519',false,['verify'])
   if(!await crypto.subtle.verify('Ed25519',pub,from64(sig),enc(grant)))return reply()
   const [id,expires,index,size,digest]=JSON.parse(grant)
   const n=Math.ceil(size/block)
   if(!valid(id)||!Number.isSafeInteger(expires)||expires<=Date.now()||expires>Date.now()+1800000||
    !Number.isSafeInteger(size)||size<28||size>130*1024*1024||!Number.isSafeInteger(index)||index<0||index>=n)return reply()
   const body=await req.arrayBuffer()
   if(body.byteLength!==Math.min(block,size-index*block)||await sha(body)!==digest)return reply()
   key=id;inner=new Request('https://vault/write',{method:'POST',headers:{grant},body})
  }else{
   if(req.headers.get('Origin')!==origin||req.headers.get('Content-Type')!=='application/json'||Number(req.headers.get('Content-Length'))>512)return reply()
   const text=await req.text()
   if(text.length>512)return reply()
   const {proof,device,op}=JSON.parse(text)
   if(!valid(proof)||!valid(device)||!['claim','close'].includes(op))return reply()
   key=await sha(enc('garden1:'+proof))
   inner=new Request('https://vault/'+op,{method:'POST',headers:{owner:await sha(enc('device:'+device))}})
  }
  return await env.VAULT.get(env.VAULT.idFromName(key)).fetch(inner)
 }catch{return reply()}
}}
export class Vault extends DurableObject {
 constructor(ctx,env){
  super(ctx,env)
  this.sql=ctx.storage.sql
  this.sql.exec('CREATE TABLE IF NOT EXISTS parts (id INTEGER PRIMARY KEY, body BLOB NOT NULL)')
  this.sql.exec('CREATE TABLE IF NOT EXISTS lease (id INTEGER PRIMARY KEY, expires INTEGER, size INTEGER, owner TEXT, closed INTEGER)')
 }
 async alarm(){await this.ctx.storage.deleteAll()}
 async fetch(req){
  const path=new URL(req.url).pathname
  return this.ctx.blockConcurrencyWhile(async()=>{
   const sql=this.sql
   let m=sql.exec('SELECT * FROM lease WHERE id=1').toArray()[0]
   if(path==='/pair'){
    const {op,pub,box,until}=await req.json()
    if(op==='retire'){
     if(!m)return reply(200,'absent')
     if(m.closed)return reply(200,'closed')
     if(m.owner)return reply(200,'claimed')
     this.ctx.storage.transactionSync(()=>{
      sql.exec('UPDATE lease SET closed=1 WHERE id=1')
      sql.exec('DELETE FROM parts')
     })
     return reply(200,'retired')
    }
    let p=await this.ctx.storage.get('pair')
    if(op==='poll'){
     if(!p){
      await this.ctx.storage.setAlarm(Date.now()+3600000)
      await this.ctx.storage.put('pair',{pub})
      return reply(204)
     }
     if(p.pub!==pub)return reply()
     return p.box&&p.until>Date.now()?reply(200,p.box):reply(204)
    }
    if(!p)return reply()
    if(op==='inspect')return reply(200,JSON.stringify({pub:p.pub,until:p.until||0}))
    if(op!=='deliver'||p.until>Date.now()&&p.box!==box)return reply()
    await this.ctx.storage.setAlarm(until)
    await this.ctx.storage.put('pair',{pub:p.pub,box,until})
    return reply(204)
   }
   if(m&&(m.closed||m.expires<=Date.now()))return reply()
   if(path==='/write'){
    const [id,expires,index,size]=JSON.parse(req.headers.get('grant'))
    if(expires<=Date.now())return reply()
    const bytes=await req.arrayBuffer()
    if(!m){
     if(index!==0)return reply()
     await this.ctx.storage.setAlarm(expires)
     sql.exec('INSERT INTO lease VALUES(1,?,?,NULL,0)',expires,size)
    }else if(m.owner||m.expires!==expires||m.size!==size)return reply()
    sql.exec('INSERT OR IGNORE INTO parts VALUES(?,?)',index,bytes)
    return reply(204)
   }
   const owner=req.headers.get('owner')
   if(!m||!valid(owner)||m.owner&&m.owner!==owner)return reply()
   if(path==='/close'){
    if(m.owner!==owner)return reply()
    this.ctx.storage.transactionSync(()=>{
     sql.exec('UPDATE lease SET closed=1,owner=NULL WHERE id=1')
     sql.exec('DELETE FROM parts')
    })
    return reply(204)
   }
   const n=Math.ceil(m.size/block)
   if(sql.exec('SELECT count(*) AS n FROM parts').one().n!==n)return reply()
   if(!m.owner)sql.exec('UPDATE lease SET owner=? WHERE id=1',owner)
   let i=0
   const stream=new ReadableStream({pull(c){
    if(i===n){c.close();return}
    if(Date.now()>=m.expires){c.error(Error('expired'));return}
    c.enqueue(new Uint8Array(sql.exec('SELECT body FROM parts WHERE id=?',i++).one().body))
   }})
   return new Response(stream,{headers:{...headers,'Content-Type':'application/octet-stream'}})
  })
 }
}
