// Read-only projection of the existing topic reader's vocabulary rows.
// No learner data, rankings, seeds, reservations or submission receipts in the cache.
import {readVocabularyBanks} from './vocabulary-bank-read.js';
const digest={'latin': 'ab07c3836c0f2a6256c0c6dd753f7fadc220b0c28ab5eb0a00983b1b34f2cee6', 'french': '614d106e834501ddb2b44112782202a5cef493dd26472dd633b41ac92cf0520a'};
const packs=new Map();
async function load(subject){
 const signature=digest[subject];
 if(!signature||!globalThis.crypto?.subtle)return null;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),8000);
 try{
  const res=await fetch('/assets/vocab-'+subject+'-20261231.json?v='+signature.slice(0,16),{signal:controller.signal});
  if(!res.ok)throw Error('Index unavailable');
  const bytes=await res.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  if(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')!==signature)throw Error('Index version mismatch');
  return JSON.parse(new TextDecoder().decode(bytes));
 }finally{clearTimeout(timer)}
}
export async function readVocabularyRows(subject,topics,readTopic,questionsForTopic){
 const ids=[...new Set(topics.map(t=>t?.topicId).filter(Boolean))];
 if(!topics.length)return [];
 if(!ids.length)throw Error('Vocabulary catalogue is not ready');
 if(!packs.has(subject))packs.set(subject,load(subject).catch(()=>{packs.delete(subject);return null}));
 const data=await packs.get(subject);
 // Keep the caller's exact topic order and learned-topic exclusions.
 if(data&&ids.every(id=>Object.hasOwn(data,id)&&Array.isArray(data[id])))return ids.flatMap(id=>data[id]);
 // Old/unavailable pack or a new catalogue: never return partial supply.
 return (await readVocabularyBanks(topics,readTopic)).flatMap(bank=>{
  const rows=questionsForTopic(bank,{includePreview:true});
  if(!Array.isArray(rows))throw Error('Invalid vocabulary bank');
  return rows;
 });
}
