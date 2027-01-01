import {sign,publicEncrypt,createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {host,stage} from './issue.mjs'
import * as g from '../fixed/tools/garden-once/gateway.mjs'
export async function signed(op,id,box,until=Date.now()+120000){
 const body=JSON.stringify({op,id,box,until})
 const signature=sign(null,Buffer.from('pair-v1:'+body),readFileSync(process.env.GARDEN_SIGNER)).toString('base64')
 const r=await fetch(host+'/__garden/pair',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Garden-Signature':signature},body})
 if(!r.ok)throw Error(op+' '+r.status)
 return r.text()
}
export async function bind(id,raw){
 if(!/^[0-9a-f]{24}$/.test(id))throw Error('Fingerprint')
 const info=JSON.parse(await signed('inspect',id))
 if(info.until>Date.now())throw Error('Delivery pending')
 const key=Buffer.from(info.pub,'base64')
 if(createHash('sha256').update(key).digest('hex').slice(0,24)!==id)throw Error('Mismatch')
 const seal=code=>publicEncrypt({key,format:'der',type:'spki',oaepHash:'sha256'},Buffer.from(code)).toString('base64')
 if(seal('test').length!==344)throw Error('recipient')
 const p=await stage(raw,g)
 await signed('deliver',id,seal(p.code),p.expires)
 return p
}
