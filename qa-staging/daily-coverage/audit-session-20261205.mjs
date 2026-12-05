// Audit-only app-session bridge. No production state, score, or credit API.
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const enc=new TextEncoder();
const clone=x=>structuredClone(x);
const result=status=>({status,final:null,score:null,dailyEligible:false,masteryEligible:false,mpEligible:false,xpEligible:false,recoveryEligible:false});
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,150}$/.test(x);
const validHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const validResponse=x=>{try{return typeof JSON.stringify(x)==='string'&&JSON.stringify(x).length<=16384&&(typeof x==='string'||Array.isArray(x)||(x!==null&&typeof x==='object'));}catch{return false;}};
export function createAuditBridge({rules,payloads,packageSHA256,loadAsset,recognizeBound}){
 if(!validHash(packageSHA256)||!Array.isArray(rules)||!payloads||typeof loadAsset!=='function'||typeof recognizeBound!=='function')throw Error('Invalid audit package');
 const index=new Map();for(const r of rules){if(!validId(r.id)||index.has(r.id)||r.final!==null||r.daily_eligible!==false||!validHash(r.source_payload_sha256))throw Error('Invalid audit rule');index.set(r.id,clone(r));}
 const raw=new Map(Object.entries(payloads));if(raw.size!==index.size||[...index.keys()].some(id=>!raw.has(id)))throw Error('Payload index mismatch');
 async function verify(id){const r=index.get(id),s=raw.get(id);if(!r||typeof s!=='string'||await sha(enc.encode(s))!==r.source_payload_sha256)throw Error('Payload not verified');const q=JSON.parse(s);
  if(q.item_id!==id||q.daily_eligible!==false||q.mastery_eligible!==false||q.mp_eligible!==false||(q.asset_id||'')!==(r.asset_id||'')||!!(q.stimulus||q.stimulus_family)!==!!r.requires_stimulus||!q.question||q.source_hold===true)throw Error('Source policy or context mismatch');
  let asset=null,assetSHA256;if(q.asset_id){if(!validId(q.asset_id)||!validHash(r.asset_sha256))throw Error('Invalid figure binding');asset=await loadAsset(q.asset_id);if(!(asset instanceof Uint8Array)&&!(asset instanceof ArrayBuffer))throw Error('Missing figure');assetSHA256=await sha(asset);if(assetSHA256!==r.asset_sha256)throw Error('Figure not verified');}
  return {r,q,asset,assetSHA256};
 }
 async function present(id){const {r,q,asset}=await verify(id);return {id,subject:q.subject,topic:q.topic,question:q.question,stimulus:q.stimulus||'',asset,kind:r.kind,labels:r.labels||null,fieldCount:r.kind==='any_distinct'?r.need:r.groups?.length||0,guided:q.guided===true};}
 async function evaluate(id,response){if(!validResponse(response))return result('REVIEW');try{const {r,assetSHA256}=await verify(id);const v=recognizeBound(clone(r),clone(response),{id,sourcePayloadSHA256:r.source_payload_sha256,assetSHA256,stimulusVerified:true});return result(v?.status==='PROVISIONAL_MATCH'?'PROVISIONAL_MATCH':'REVIEW');}catch{return result('REVIEW');}}
 async function start(ids){if(!Array.isArray(ids)||ids.length<1||ids.length>10||new Set(ids).size!==ids.length)throw Error('Audit session requires 1–10 distinct IDs');const questions=[];for(const id of ids)questions.push(await present(id));if(new Set(questions.map(q=>q.subject)).size!==1)throw Error('Mixed subject session');return session([...ids],[]);}
 function session(ids,entries){let busy=false;return Object.freeze({
  current:()=>entries.length<ids.length?ids[entries.length]:null,
  progress:()=>({attempted:entries.length,total:ids.length,complete:entries.length===ids.length,credit:0}),
  async submit(id,response){if(busy||entries.length>=ids.length||id!==ids[entries.length]||!validResponse(response))throw Error('Invalid audit attempt');busy=true;try{const captured=clone(response);await verify(id);const v=await evaluate(id,captured);entries.push({id,response:captured,status:v.status});return {...v};}finally{busy=false;}},
  checkpoint:()=>{if(busy)throw Error('Attempt in progress');return JSON.stringify({schema:'lux-audit-session-v1',packageSHA256,ids,entries:clone(entries)});}
 });}
 async function restore(checkpoint){if(typeof checkpoint!=='string'||checkpoint.length>200000)throw Error('Invalid checkpoint');const c=JSON.parse(checkpoint);if(c.schema!=='lux-audit-session-v1'||c.packageSHA256!==packageSHA256||!Array.isArray(c.entries)||!Array.isArray(c.ids)||c.entries.length>c.ids.length)throw Error('Checkpoint scope mismatch');const s=await start(c.ids);for(const e of c.entries){const v=await s.submit(e.id,e.response);if(v.status!==e.status)throw Error('Checkpoint result mismatch');}return s;}
 return Object.freeze({ids:()=>[...index.keys()],present,evaluate,start,restore});
}
