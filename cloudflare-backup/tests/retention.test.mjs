import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
if(!globalThis.crypto) globalThis.crypto=webcrypto;
import {pruneOldBackups} from '../worker.mjs';

const sha=async value=>Array.from(new Uint8Array(
  await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),
  v=>v.toString(16).padStart(2,'0')).join('');

async function fixture(count=8){
  const objects=new Map(), deleted=[];
  for(let i=1;i<=count;i++){
    const day=String(i).padStart(2,'0');
    const when=`2026-10-${day}T12:00:00.000Z`;
    const key=`backups/2026-10-${day}/${when}-00000000-0000-4000-8000-${String(i).padStart(12,'0')}.json`;
    const ciphertext=('A'.repeat(36)+i), digest=await sha(ciphertext);
    const data=JSON.stringify({format:'gloria-encrypted-v1',version:1,compression:'none',
      iv:'A'.repeat(16),ciphertext,keyId:'a'.repeat(16),savedAt:when,contentSha256:digest});
    objects.set(key,{data,digest});
    if(i===count)objects.set('meta/latest.json',{data:JSON.stringify({key,digest,uploadedAt:when})});
  }
  objects.set('static-site/old/site.tar.gz',{data:'do not delete'});
  objects.set('meta/last-emailed.json',{data:'do not delete'});
  objects.set('other/learning-note.pdf',{data:'do not delete'});
  const BACKUPS={
    get:async key=>{
      const o=objects.get(key);
      return o?{size:new TextEncoder().encode(o.data).length,
        customMetadata:o.digest?{digest:o.digest}:undefined,
        text:async()=>o.data}:null;
    },
    list:async ({prefix,cursor})=>{
      const keys=[...objects.keys()].filter(k=>k.startsWith(prefix)).sort();
      const start=cursor?Number(cursor):0, page=keys.slice(start,start+3);
      return {objects:page.map(key=>({key})),truncated:start+3<keys.length,
        cursor:String(start+3)};
    },
    delete:async key=>{deleted.push(key);objects.delete(key);}
  };
  return {env:{BACKUPS},objects,deleted};
}
test('permanent retention never deletes encrypted learner history or unrelated objects',async()=>{
 const x=await fixture(8),before=[...x.objects.keys()];
 assert.deepEqual(await pruneOldBackups(x.env),{status:'permanent-retention',deleted:0});
 assert.deepEqual([...x.objects.keys()],before);assert.deepEqual(x.deleted,[]);
});
test('missing metadata, damaged records and unavailable listings cannot trigger deletion',async()=>{
 const x=await fixture(8);x.objects.delete('meta/latest.json');
 x.env.BACKUPS.list=async()=>{throw Error('unavailable')};
 assert.deepEqual(await pruneOldBackups(x.env),{status:'permanent-retention',deleted:0});
 assert.equal(x.deleted.length,0);
});
