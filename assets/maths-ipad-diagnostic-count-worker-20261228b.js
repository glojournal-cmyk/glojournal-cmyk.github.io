// Diagnostic only. Independent connection, no storage writes or answer reads.
// Opening a missing database is aborted before a schema can be created.
const BUILD='maths-ipad-20261228b';
const send=(stage,extra={})=>self.postMessage({build:BUILD,stage,...extra});
let db;
function fail(stage,error){
 try{db?.close()}catch{}
 send('failed',{operation:stage,error:{name:String(error?.name||'Error'),message:String(error?.message||error||'Unavailable')}});
}
self.onmessage=()=>{
 send('open start');
 let req,absent=false;
 try{req=indexedDB.open('lux-scholar-answer-evidence-v1')}catch(error){fail('open',error);return}
 req.onupgradeneeded=event=>{
   absent=true;
   try{event.target.transaction.abort()}catch(error){fail('abort absent database',error)}
 };
 req.onblocked=()=>send('open blocked');
 req.onerror=()=>fail('open',absent?Error('No existing answer journal; no database created'):req.error);
 req.onsuccess=()=>{
   db=req.result;send('open complete');
   try{
     if(!db.objectStoreNames.contains('marked'))throw Error('Existing answer journal has no marked store');
     const tx=db.transaction('marked','readonly'),store=tx.objectStore('marked');
     const total=store.count(),maths=store.count(IDBKeyRange.bound('maths-daily:','maths-daily:\uffff'));
     send('count transaction start');
     tx.oncomplete=()=>{const rows=total.result,mathsRows=maths.result;db.close();send('complete',{rows,mathsRows})};
     tx.onerror=tx.onabort=()=>fail('count transaction',tx.error||Error('Readonly count aborted'));
   }catch(error){fail('count transaction',error)}
 };
};
send('ready');
