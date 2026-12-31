// Strict, read-only preflight for the existing saved French Standard A.
// Unlike normal resume helpers, failed/partial reads are NEVER "no evidence".
// No production caller; a successful scan is necessary, not sufficient, for
// an atomic dated-vault migration and a cross-tab submission barrier.
const task='y8-standard-a',topic='fr-y8-s01-quick-rules';
const stores=Object.freeze({
 journal:['lux-scholar-answer-evidence-v1','marked'],
 receipts:['lux-daily-completed-sessions-v1','receipts'],
 drafts:['lux-practice-drafts-v2','drafts']
});
const list=(value,label)=>{if(!Array.isArray(value))throw Error('Unverified '+label);return value};
const object=(value,label)=>{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Unverified '+label);return value};
function json(storage,key,empty){
 const raw=storage.getItem(key);
 return raw===null?empty:JSON.parse(raw);
}
export function readFrenchRepairStore(indexedDB,name,table,ms=5000){
 if(name==='lux-scholar-answer-evidence-v1'&&indexedDB===globalThis.indexedDB)return import('./first-answer-store-v2.js').then(async m=>(await m.combined()).map(v=>[v.id,v]))
 // Opening a missing database would mutate storage. Abort that upgrade.
 // Treat an absent database as unverified, not as an empty archive.
 return new Promise((resolve,reject)=>{
  let request,db,tx,done=false;
  const finish=(error,value)=>{
   if(done)return;done=true;clearTimeout(timer);
   try{db?.close()}catch{}
   error?reject(error):resolve(value);
  };
  const timer=setTimeout(()=>{
   try{tx?.abort()}catch{}
   finish(Error('Storage verification timed out: '+name));
  },ms);
  try{
   request=indexedDB.open(name);
   request.onupgradeneeded=()=>{try{request.transaction.abort()}catch{};finish(Error('Archive unavailable: '+name))};
   request.onblocked=()=>finish(Error('Archive blocked: '+name));
   request.onerror=()=>finish(request.error||Error('Archive read failed: '+name));
   request.onsuccess=()=>{
    db=request.result;
    if(done){db.close();return}
    try{
     tx=db.transaction(table,'readonly');
     const keys=tx.objectStore(table).getAllKeys(),values=tx.objectStore(table).getAll();
     tx.oncomplete=()=>finish(null,keys.result.map((key,i)=>[key,values.result[i]]));
     tx.onabort=tx.onerror=()=>finish(tx.error||Error('Archive read failed: '+name));
    }catch(e){finish(e)}
   };
  }catch(e){finish(e)}
 });
}
function draftMatches(key,d,day){
 const parsed=JSON.parse(key);
 if(!Array.isArray(parsed)||parsed.length!==9)throw Error('Unverified draft key');
 object(d,'draft');
 const [y,m,n]=day.split('-'),slash=m+'/'+n+'/'+y;
 const dated=parsed[8]===day||parsed[8]===slash||d.planDate===day;
 if(!dated)return false;
 const route=typeof d.href==='string'?new URL(d.href,'https://scholar.invalid'):null;
 return parsed[4]===task||parsed[6]===task||d.dailyTaskId===task||
  route?.searchParams.get('task')===task||
  (parsed[0]==='french'&&parsed[3]===topic);
}
export async function checkSavedFrenchRepairEvidence({day,local,session,indexedDB,readStore=readFrenchRepairStore}={}){
 try{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day||'')||new Date(day+'T12:00:00Z').toISOString().slice(0,10)!==day)throw Error('Invalid date');
  if(!local||!session||!indexedDB)throw Error('Storage unavailable');
  const capture=()=>({
    journal:list(json(local,'lux-marked-answer-fallback-v1',[]),'answer fallback'),
    receipts:list(json(local,'lux-daily-completed-sessions-safe-v1',[]),'receipt fallback'),
    drafts:object(json(local,'lux-practice-drafts-v1',{}),'legacy drafts'),
    tab:json(session,'lux-practice-draft-tab-v2',null)
  });
  const before=capture();
  const [journal,receipts,drafts]=await Promise.all(Object.values(stores).map(([name,table])=>readStore(indexedDB,name,table)));
  const after=capture();
  if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Storage changed during verification');
  const rows=(pairs,label)=>list(pairs,label).map(pair=>{
   if(!Array.isArray(pair)||pair.length!==2)throw Error('Unverified '+label+' entry');
   return object(pair[1],label+' entry');
  });
  const archived=[...rows(journal,'journal'),...before.journal.map(x=>object(x,'answer fallback row'))];
  const savedReceipts=[...rows(receipts,'receipts'),...before.receipts.map(x=>object(x,'receipt fallback row'))];
  const receiptEvidence=savedReceipts.some(r=>r.day===day&&(r.taskId===task||r.subject==='french'&&r.topicId===topic));
  const allDrafts=[...list(drafts,'drafts'),...Object.entries(before.drafts)];
  if(before.tab!==null){
   const tab=object(before.tab,'tab draft');if(typeof tab.key!=='string'||!tab.record)throw Error('Unverified tab draft');
   allDrafts.push([tab.key,tab.record]);
  }
  const draftEvidence=allDrafts.some(pair=>{
   if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string')throw Error('Unverified draft entry');
   return draftMatches(pair[0],pair[1],day);
  });
  return {verified:true,archive:{verified:true,rows:archived},
   receiptCheck:{verified:true,hasEvidence:receiptEvidence||draftEvidence},receiptEvidence,draftEvidence};
 }catch(error){return {verified:false,reason:String(error?.message||error),archive:{verified:false},receiptCheck:{verified:false}}}
}
