/* Per-practice drafts: persistent IndexedDB, never share localStorage quota with Scholar progress.
   Previous localStorage drafts are migrated only after the IndexedDB copy is verified. */
(function(root){
 "use strict";
 const source=root.document?.currentScript?.src;
 if(source&&new URL(source).searchParams.get('runtime')!=='a168202701010001')
  throw Error('Reload the current Scholar Garden version before opening saved practice.');
 if(root.LuxPracticeDrafts?.revision==="20270101-first-input")return;
 const LEGACY_KEY="lux-practice-drafts-v1";
 const SESSION_KEY="lux-practice-draft-tab-v2";
 const INPUT_KEY="lux-checked-input-v1:";
 const DB_NAME="lux-practice-drafts-v2", STORE="drafts";
 const LIFE_MS=7*86400000;
 const cache=new Map(), writes=new Map(), completedKeys=new Set(), pendingBackground=new Map();
 let dbPromise=null, readyPromise=null, loaded=false, idbTimedOut=false;
 // Safari/iPad IndexedDB requests can remain pending without firing an error.
 // Never let this optional draft store indefinitely block practice or saving.
 const DRAFT_WAIT_MS=5000;
 function withDeadline(promise,label){
   return new Promise((resolve,reject)=>{
     const timer=typeof setTimeout==='function'?setTimeout(()=>{idbTimedOut=true;reject(Error(label+" timed out"));},DRAFT_WAIT_MS):null;
     Promise.resolve(promise).then(
       result=>{if(timer!=null)clearTimeout(timer);resolve(result)},
       error=>{if(timer!=null)clearTimeout(timer);reject(error)}
     );
   });
 }

 function oldMap(){
   try{
     const value=JSON.parse(localStorage.getItem(LEGACY_KEY)||"{}");
     return value&&typeof value==="object"&&!Array.isArray(value)?value:{};
   }catch{return {};}
 }
 function inTab(){
   try{const row=JSON.parse(sessionStorage.getItem(SESSION_KEY)||"null");
     return row&&typeof row.key==="string"&&row.record?row:null;
   }catch{return null;}
 }
 function tabSave(k,d){
   try{sessionStorage.setItem(SESSION_KEY,JSON.stringify({key:k,record:d}));return true;}
   catch{return false;}
 }
 function newer(a,b){return Number(a?.savedAt||0)>=Number(b?.savedAt||0)?a:b;}
 function valid(d){return d?.version===1&&Date.now()-Number(d.savedAt)<LIFE_MS&&
   Array.isArray(d.base)&&d.base.length&&Number.isInteger(d.j)&&d.j>=0&&
   d.j<d.base.length+(d.rr?.length||0)&&!d.ce;}

 // For locked V3 sittings, an older tab must never replace already checked
 // work. The check is performed inside the same IndexedDB write transaction.
 function protectedDailyKey(k){
   try{const id=JSON.parse(k);return Array.isArray(id)&&id[2]==="locked-task"&&
     /^\d{4}-\d{2}-\d{2}$/.test(id[8])&&id[8]>="2026-12-06"}catch{return false}
 }
 function advancesCheckedDraft(previous,next){
   if(!valid(previous))return true;
   if(!Array.isArray(previous.sessionLog)||!Array.isArray(next.sessionLog))return false;
   const old=previous.sessionLog,log=next.sessionLog;
   if(log.length<old.length||old.some((entry,i)=>JSON.stringify(entry)!==JSON.stringify(log[i])))return false;
   if(Number(next.j)<Number(previous.j))return false;
   // A checked card at the same cursor cannot become unchecked or acquire
   // different feedback. An unchecked slot may still be safely replaced.
   if(next.j===previous.j&&previous.G&&JSON.stringify(next.G)!==JSON.stringify(previous.G))return false;
   const checked=new Set(old.map(e=>e?.questionId).filter(Boolean));
   const oldBase=(previous.base||[]).filter(q=>checked.has(q.id)).map(q=>q.id);
   const newBase=(next.base||[]).filter(q=>checked.has(q.id)).map(q=>q.id);
   return JSON.stringify(oldBase)===JSON.stringify(newBase);
 }
 function draftConflict(){const e=Error("A newer Daily draft contains different checked work");e.name="DraftConflictError";return e;}
 function openDB(){
   if(dbPromise)return dbPromise;
   let pending;
   pending=new Promise((resolve,reject)=>{
     if(!root.indexedDB)return reject(Error("IndexedDB unavailable"));
     let req,settled=false;
     const timer=typeof setTimeout==='function'?setTimeout(()=>finish(Error("Draft storage open timed out")),DRAFT_WAIT_MS):null;
     function finish(error,db){
       if(settled){if(db)try{db.close()}catch{};return}
       settled=true;if(timer!=null)clearTimeout(timer);
       if(error)reject(error);else resolve(db);
     }
     try{
       req=root.indexedDB.open(DB_NAME,1);
       req.onupgradeneeded=()=>{
         if(settled){try{req.transaction.abort()}catch{};return}
         if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);
       };
       req.onsuccess=()=>{
         const db=req.result;
         if(!settled)db.onversionchange=()=>{if(dbPromise===pending)dbPromise=null;db.close()};
         finish(null,db);
       };
       req.onerror=()=>finish(req.error||Error("Cannot open draft storage"));
       req.onblocked=()=>finish(Error("Draft storage blocked"));
     }catch(error){finish(error)}
   }).catch(error=>{if(dbPromise===pending)dbPromise=null;throw error});
   dbPromise=pending;return pending;
 }
 // Bound the actual transaction, not just the caller's wait. A timed-out
 // transaction must not write a stale snapshot after a retry starts.
 async function transaction(mode,action,label){
   const connection=openDB(),db=await connection;
   return new Promise((resolve,reject)=>{
     let tx,settled=false,conflict=false,result;
     const timer=typeof setTimeout==='function'?setTimeout(()=>{
       finish(Error(label+" timed out"));
       try{tx?.abort()}catch{}
       if(dbPromise===connection)dbPromise=null;
       try{db.close()}catch{}
     },DRAFT_WAIT_MS):null;
     function finish(error,value){
       if(settled)return;
       settled=true;if(timer!=null)clearTimeout(timer);
       if(error)reject(error);else resolve(value);
     }
     try{
       tx=db.transaction(STORE,mode);
       const st=tx.objectStore(STORE);
       tx.oncomplete=()=>finish(null,typeof result==='function'?result():result);
       tx.onerror=()=>finish(conflict?draftConflict():tx.error||Error(label+" failed"));
       tx.onabort=()=>finish(conflict?draftConflict():tx.error||Error(label+" aborted"));
       result=action(st,()=>settled,()=>{conflict=true;tx.abort()});
     }catch(error){
       finish(error);try{tx?.abort()}catch{}
       if(dbPromise===connection)dbPromise=null;
       try{db.close()}catch{}
     }
   });
 }
 function dbRead(k){
   return transaction("readonly",st=>{const req=st.get(k);return ()=>req.result??null},"Draft read");
 }
 function dbAll(){
   return transaction("readonly",st=>{
     const keys=st.getAllKeys(),values=st.getAll();
     return ()=>keys.result.map((k,i)=>[k,values.result[i]]);
   },"Draft list");
 }
 async function dbWrite(k,d){
   await transaction("readwrite",(st,finished,conflict)=>{
     if(protectedDailyKey(k)){
       const req=st.get(k);
       req.onsuccess=()=>{
         if(finished())return;
         if(!advancesCheckedDraft(req.result,d)){conflict();return}
         st.put(d,k);
       };
     }else st.put(d,k);
   },"Draft save");
   const verified=await dbRead(k);
   if(!verified||JSON.stringify(verified)!==JSON.stringify(d))
     throw Error("Draft save could not be verified");
   return true;
 }
 async function dbDelete(k){
   await transaction("readwrite",st=>{st.delete(k)},"Draft removal");
   return (await dbRead(k))==null;
 }
 // One atomic checked answer and cursor per locked sitting. The older draft
 // store is a compatibility mirror, never the authority for a checked card.
 const checkpoints=new Map();
 function journal(run,readOnly=false,deadline=15000){
   return new Promise((resolve,reject)=>{
     let db,tx,done=false,value,proofTimer;
     function finish(error){
       if(done)return;done=true;clearTimeout(timer);clearTimeout(proofTimer);
       try{db?.close()}catch{}
       error?reject(error):resolve(value);
     }
     const timer=setTimeout(()=>{root.__sgPulse?.('idbLimit');try{tx?.abort()}catch{}finish(Error('Checkpoint deadline'))},deadline);
     try{
       root.__sgPulse?.('idbOpen');const request=indexedDB.open('lux-checked-sittings-v1',2);
       request.onupgradeneeded=event=>{
         // Migration is owned by the receiver; never recreate a lost active DB.
         if(done||event.oldVersion!==0||localStorage.getItem('sg-v2-active')!==null){
           request.transaction.abort();return;
         }
         request.result.createObjectStore('positions');request.result.createObjectStore('answers')
       };
       request.onerror=request.onblocked=()=>finish(Error('Checkpoint unavailable'));
       request.onsuccess=()=>{
         db=request.result;if(done){db.close();return}
         try{
           tx=db.transaction(['positions','answers'],readOnly?'readonly':'readwrite');
           root.__sgPulse?.(readOnly?'idbRead':'idbWrite');
           tx.onabort=tx.onerror=()=>{root.__sgPulse?.('idbAbort',tx.error);finish(Error('Checkpoint rejected'))};
           tx.oncomplete=()=>finish();
           run(tx.objectStore('positions'),tx.objectStore('answers'),v=>{if(!done)value=v},tx,()=>done,(key,expected,proof)=>{
             if(done||readOnly||(!proof&&!expected?.pendingInput))return;
             // A slow or missing completion event is ambiguous on WebKit.
             // Read in a separate transaction, never on the writing transaction.
             proofTimer=setTimeout(()=>{
               if(done)return;
               try{
                 const probe=db.transaction(proof?['positions','answers']:'positions','readonly');
                 const receipt=proof&&probe.objectStore('answers').get(proof.id);
                 const reread=probe.objectStore('positions').get(key);
                 probe.oncomplete=()=>{
                   if(done)return;
                   try{
                     const saved=reread.result;
                     if(proof){
                       if(saved?.key!==key||!valid(saved.draft)||JSON.stringify(saved.draft)!==JSON.stringify(expected)||
                          JSON.stringify(receipt.result)!==JSON.stringify(proof.receipt))return;
                       if(proof.advance?(saved.id!=null||saved.previousId!==proof.id||saved.draft.G||saved.draft.pendingInput):
                          (saved.id!==proof.id||!saved.draft.G))return;
                       value=saved.draft;
                       root.__sgPulse?.(proof.advance?'cursorReadback':'checkedReadback');
                       finish();return;
                     }
                     if(saved?.key!==key||saved.id!=null||!valid(saved.draft)||saved.draft.G||
                        JSON.stringify(saved.draft)!==JSON.stringify(expected))return;
                     value=saved.draft;
                     root.__sgPulse?.('inputReadback');
                     finish();
                   }catch{} // the original transaction still owns the deadline
                 };
               }catch{} // no substitute success on unavailable storage
             },200);
           });
         }catch(err){finish(err)}
       }
     }catch(err){finish(err)}
   });
 }
 async function checkedEvidence(){
   if(!root.indexedDB)return [];
   // Compatibility API for callers with a saved practice session.
   return (await import('./durable-study-evidence-20261018.js?runtime=a168202701010001')).readCheckedEvidence();
 }
 async function recoverPositions(){
   if(!root.indexedDB)return;
   try{
     const rows=await journal((positions,answers,set)=>{
       const req=positions.getAll();req.onsuccess=()=>set(req.result);
     },true);
     for(const {key,draft} of rows)if(valid(draft))checkpoints.set(key,draft);
   }catch{} // Never remove older copies after a failed read.
 }
 function matchesQueue(old,d){
   return old.planDate===d.planDate&&old.dailyTaskId===d.dailyTaskId&&
     JSON.stringify(old.base)===JSON.stringify(d.base)&&JSON.stringify(old.rr||[])===JSON.stringify(d.rr||[])&&
     JSON.stringify(old.sessionLog)===JSON.stringify(d.sessionLog)
 }
 function matchesAdvanceQueue(old,next){
   if(!old.pendingRepair)return matchesQueue(old,next);
   return matchesQueue({...old,rr:[...(old.rr||[]),old.pendingRepair]},next);
 }
 // Keep the unmarked input and its exact queue in the existing checked
 // position. The transaction picks one input across tabs without giving
 // it a marked-answer record or publishing any credit.
 async function stageInput(key,draft,input){
   if(!protectedDailyKey(key))throw Error('Unprotected practice position');
   const proposed={...structuredClone(draft),version:1,savedAt:Date.now()};
   const pending=structuredClone(input);
   if(!navigator.locks?.request)return stageCheckedInput(key,proposed,pending);
   return navigator.locks.request('sg-original-input:'+key,{signal:AbortSignal.timeout(2500)},async()=>{
     const storageKey=INPUT_KEY+key;
     const previous=localStorage.getItem(storageKey);
     const held=previous===null?null:decodeHeldInput(previous);
     if(held&&held.j>=proposed.j&&(!matchesQueue(held,proposed)||held.pendingInput.position!==pending.position))
       throw Error('An original answer belongs to a different question in this sitting');
     const snapshot=held?.j===proposed.j?held:proposed;
     const original=held?.j===proposed.j?held.pendingInput:pending;
     let serialized=previous;
     if(!held||held.j<proposed.j){
       // Keep an origin-wide draft while the checked store is pending.
       // If this copy cannot be written, the checked store must still
       // commit before the player can mark anything.
       serialized=JSON.stringify({...proposed,pendingInput:pending});
       try{
         localStorage.setItem(storageKey,serialized);
         if(localStorage.getItem(storageKey)!==serialized)throw Error('Original input did not verify');
       }catch{}
     }
     const staged=await stageCheckedInput(key,snapshot,original);
     // If retirement fails, the checked position still owns the response.
     if(serialized!==null)try{
       if(localStorage.getItem(storageKey)===serialized)localStorage.removeItem(storageKey);
     }catch{}
     return staged;
   });
 }
 function decodeHeldInput(raw){
   const value=JSON.parse(raw);
   if(!value?.pendingInput||typeof value.pendingInput.position!=='string'||
       typeof value.pendingInput.id!=='string'||typeof value.pendingInput.given!=='string'||
       !valid({...value,savedAt:Date.now()}))throw Error('Original input is unreadable');
   return value;
 }
 async function stageCheckedInput(key,proposed,pending){
   const module=await import('./first-answer-store-v2.js');
   await module.ensure();
   await module.verifyActive();
   proposed={...proposed,savedAt:Date.now()};
   const stored=await journal((positions,answers,set,tx,settled,confirm)=>{
     const read=positions.get(key);
     read.onsuccess=()=>{
       if(settled())return;
       const row=read.result,old=row?.draft;
       if(row&&(!valid(old)||old.G||old.j!==proposed.j||!matchesQueue(old,proposed))){
         tx.abort();return;
       }
       if(old?.pendingInput){set(old);confirm(key,old);return;}
       const staged={...proposed,pendingInput:pending};
       const put=positions.put({...row,key,draft:staged},key);
       set(staged);
       put.onsuccess=()=>confirm(key,staged);
       if(typeof tx.commit==='function')tx.commit();
     };
   },false,3500);
   if(stored?.pendingInput?.position!==pending.position)throw Error('Original input position differs');
   root.__sgPulse?.('inputOK');checkpoints.set(key,stored);
   return stored.pendingInput;
 }
 async function checkpoint(key,draft,attempt,advance=false){
   if(!protectedDailyKey(key))return false
   const snapshot=structuredClone(draft),pinned=attempt?structuredClone(attempt):null
   const module=await import('./first-answer-store-v2.js')
   await module.ensure()
   for(const delay of [0,100,400]){
     if(delay)await new Promise(r=>setTimeout(r,delay))
     await module.verifyActive()
     if(await checkedCommit(key,snapshot,pinned,advance))return true
   }
   return false
 }
 async function checkedCommit(key,draft,attempt,advance=false){
   if(!protectedDailyKey(key))return false;
   const d={...draft,version:1,savedAt:Date.now()};
   let result;
   try{
     result=await journal((positions,answers,set,tx,settled,confirm)=>{
       const req=positions.get(key);
       req.onsuccess=()=>{
         if(settled())return;
         const old=req.result?.draft||(!checkpoints.has(key)&&advance?read(key):null);
         if((req.result&&!valid(old))||(old&&valid(old)&&!advancesCheckedDraft(old,d))){tx.abort();return}
         if(attempt){
           const mark=d.sessionLog?.at(-1)
           if(attempt.slot!==d.j||attempt.questionId!==mark?.questionId||attempt.correct!==mark?.correct||
              attempt.day!==d.planDate||attempt.dailyTaskId!==d.dailyTaskId||d.G?.ok!==attempt.correct||
              (old&&req.result&&(old.j!==d.j||JSON.stringify(old.base)!==JSON.stringify(d.base)||JSON.stringify(old.rr||[])!==JSON.stringify(d.rr||[])))||
              (old?.G&&req.result?.id!==attempt.attemptId)||
              (old?.pendingInput&&(old.pendingInput.id!==attempt.attemptId||
                old.pendingInput.given!==attempt.awardIntent?.signature?.[3]))){tx.abort();return}
           const id=attempt.attemptId,prior=answers.get(id);
           prior.onsuccess=()=>{
             if(settled())return;
             if(prior.result){
               if(JSON.stringify(prior.result)!==JSON.stringify(attempt)){tx.abort();return}
             }else answers.add(attempt,id);
             const write=positions.put({key,draft:d,id},key);set(d);
             write.onsuccess=()=>confirm(key,d,{id,receipt:attempt,advance:false});
           }
         }else if(advance&&req.result&&!d.G&&old&&matchesAdvanceQueue(old,d)){
           const pre=!!old.G&&d.j===old.j+1,post=!old.G&&d.j===old.j
           const id=pre?req.result.id:req.result.previousId
           if(!id||(!pre&&!post)){set(false);return}
           const verified=answers.get(id)
           verified.onsuccess=()=>{
             const r=verified.result,mark=d.sessionLog.at(-1)
             if(!r||r.attemptId!==id||(mark?.attemptId&&mark.attemptId!==id)||r.slot!==d.j-1||r.questionId!==mark?.questionId||
                r.correct!==mark.correct||r.day!==d.planDate||r.dailyTaskId!==d.dailyTaskId||
                (pre&&old.G.ok!==r.correct)){set(false);return}
             if(pre){
               const write=positions.put({key,draft:d,previousId:id},key)
               write.onsuccess=()=>confirm(key,d,{id,receipt:r,advance:true})
             }else confirm(key,old,{id,receipt:r,advance:true})
             set(pre?d:old)
           }
         }else set(false);
       }
     },false,advance?2500:3500);
   }catch{
     // An abort/timeout does not establish that the transaction lost.
     // Accept only the exact checked answer AND its position, or the exact
     // post-feedback cursor. Never save a different choice on uncertainty.
     try{
       const mark=d.sessionLog?.at(-1);
       const proofId=attempt?.attemptId||mark?.attemptId;
       if(!proofId)return false;
       const refs=await journal((positions,answers,set)=>{
         set({position:positions.get(key),answer:answers.get(proofId)});
       },true,2500);
       const saved=refs.position.result,old=saved?.draft;
       if(!valid(old)||saved.key!==key||(!attempt&&!advance))return false;
       if(advance){
         const r=refs.answer.result;
         if(!r||saved.previousId!==proofId||r.attemptId!==proofId||r.slot!==d.j-1||
           r.questionId!==mark.questionId||r.correct!==mark.correct||r.day!==d.planDate||
           r.dailyTaskId!==d.dailyTaskId||!matchesQueue(old,d))return false;
       }
       if(attempt?(saved.id!==attempt.attemptId||JSON.stringify(refs.answer.result)!==JSON.stringify(attempt)):
           (saved.id!=null||old.G||d.G))return false;
       if(JSON.stringify({...old,savedAt:0})!==JSON.stringify({...d,savedAt:0}))return false;
       result=old;
     }catch{return false}
   }
   if(result){checkpoints.set(key,result);tabSave(key,result);cache.set(key,result)}
   return !!result;
 }
 async function releasePosition(key){
   if(!protectedDailyKey(key)||!checkpoints.has(key))return true;
   try{
     const expected=checkpoints.get(key);
     await journal((positions,answers,set,tx)=>{
       const req=positions.get(key);
       req.onsuccess=()=>{
         if(JSON.stringify(req.result?.draft)!==JSON.stringify(expected)){tx.abort();return}
         positions.delete(key);
       }
     });
     checkpoints.delete(key);return true;
   }catch{return false}
 }
 function enqueue(k,fn){
   const previous=writes.get(k)||Promise.resolve();
   const next=previous.catch(()=>{}).then(fn);
   writes.set(k,next);
   next.then(()=>{if(writes.get(k)===next)writes.delete(k)},
             ()=>{if(writes.get(k)===next)writes.delete(k)});
   return next;
 }
 async function hydrate(){
   const raw=(()=>{try{return localStorage.getItem(LEGACY_KEY)}catch{return null}})();
   const legacy=oldMap(),tab=inTab();
   for(const [k,d] of Object.entries(legacy))if(d&&typeof d==="object")
     cache.set(k,newer(cache.get(k),d));
   if(tab)cache.set(tab.key,newer(cache.get(tab.key),tab.record));
   // No IndexedDB (Safari private/restricted context): keep legacy storage intact.
   if(!root.indexedDB)return;
   try{
     const rows=await dbAll();
     for(const [k,d] of rows)if(d&&typeof d==="object")
       cache.set(k,newer(cache.get(k),d));
     // Verify ALL older local drafts are present in IndexedDB before removing
     // only their redundant localStorage container. Do not touch main progress.
     for(const [k,d] of Object.entries(legacy)){
       if(!d||typeof d!=="object")continue;
       const stored=await dbRead(k);
       if(!stored||Number(stored.savedAt||0)<Number(d.savedAt||0))
         await dbWrite(k,d);
     }
     if(raw&&Object.keys(legacy).length){
       let complete=true;
       for(const [k,d] of Object.entries(legacy)){
         if(!d||typeof d!=="object")continue;
         const saved=await dbRead(k);
         if(!saved||Number(saved.savedAt||0)<Number(d.savedAt||0)){complete=false;break;}
       }
       if(complete&&localStorage.getItem(LEGACY_KEY)===raw)
         localStorage.removeItem(LEGACY_KEY);
     }
   }catch{
     // Keep old data untouched if IDB is unavailable or blocked.
   }
 }
 function ready(){
   if(!readyPromise)readyPromise=withDeadline(Promise.all([hydrate(),recoverPositions()]),"Draft loading")
     .catch(()=>{}) // Keep IDB/legacy records untouched if this device stalls.
     .then(()=>{loaded=true;return true;});
   return readyPromise;
 }
 function londonDay(at){
   const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',
     year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at));
   return ['year','month','day'].map(type=>parts.find(part=>part.type===type).value).join('-');
 }
 function key(subject,year,size,topic,daily,mode){
   const u=new URL(location.href);
   // A locked Daily assignment is one continuous sitting. Its remaining
   // question count changes after every correct answer and must NOT change
   // the draft identity (e.g. Biology 15 -> 10 on re-entry).
   const locked=!!daily&&u.searchParams.get("daily")==="1"&&
     u.searchParams.get("locked")==="1";
   const today=londonDay(Date.now());
   const taskDay=locked?(u.searchParams.get("recover")||today):(daily?today:"");
   return JSON.stringify([subject,year,locked?"locked-task":size,topic||"",daily||"",
     mode||u.searchParams.get("mode")||"standard",u.searchParams.get("task")||"",
     u.searchParams.get("scope")||"",taskDay]);
 }
 function oldDailyDraftKeys(k,legacy=oldMap(),tab=inTab()){
   let identity;
   try{identity=JSON.parse(k)}catch{return []}
   if(!Array.isArray(identity)||identity.length!==9||identity[2]!=="locked-task")
     return [];
   const [year,month,day]=String(identity[8]).split('-');
   const oldSlashDate=month+'/'+day+'/'+year;
   const candidates=new Set([...cache.keys(),...Object.keys(legacy),...(tab?[tab.key]:[])]);
   return [...candidates].filter(previousKey=>{
     if(previousKey===k)return false;
     let prior;
     try{prior=JSON.parse(previousKey)}catch{return false}
     return Array.isArray(prior)&&prior.length===9&&
       (prior[2]==='locked-task'||(Number.isInteger(prior[2])&&prior[2]>=1))&&
       prior.every((value,index)=>index===2||value===identity[index]||
         (index===8&&value===oldSlashDate));
   });
 }
 function read(k){
   // A completed quiz must not become resumable between the UI completion
   // event and the asynchronous IndexedDB delete transaction.
   if(completedKeys.has(k))return null;
   const legacy=oldMap(),tab=inTab();
   const exact=newer(newer(cache.get(k),legacy[k]),tab?.key===k?tab.record:null);
   let best=valid(exact)?exact:null;
   // Recover already-started Daily sittings previously saved using their
   // changing remaining-count key, but never borrow a different assignment.
   for(const previousKey of oldDailyDraftKeys(k,legacy,tab)){
     if(completedKeys.has(previousKey))continue;
     const draft=newer(newer(cache.get(previousKey),legacy[previousKey]),
       tab?.key===previousKey?tab.record:null);
     if(valid(draft)&&(!best||Number(draft.savedAt)>Number(best.savedAt)))
       best=draft;
   }
   const acknowledged=checkpoints.get(k);
   if(protectedDailyKey(k))try{
     const raw=localStorage.getItem(INPUT_KEY+k);
     const held=raw===null?null:decodeHeldInput(raw);
     if(held&&(!valid(acknowledged)||(acknowledged.j===held.j&&!acknowledged.G&&!acknowledged.pendingInput)))
       return held;
   }catch{} // The write path still checks this record before it can mark.
   return valid(acknowledged)&&(!valid(best)||!advancesCheckedDraft(acknowledged,best)||best.j<=acknowledged.j)?acknowledged:best;
 }
 function recoveryReceipt(d){
   try{
     const href=String(d.href||""),today=londonDay(Date.now());
     const date=(href.match(/[?&]recover=(\d{4}-\d{2}-\d{2})/)||[])[1]||
       (d.planDate&&d.planDate!==today?d.planDate:null);
     const task=decodeURIComponent((href.match(/[?&]task=([^&]+)/)||[])[1]||d.dailyTaskId||"");
     const ids=(d.sessionLog||[]).filter(a=>a&&a.questionId&&a.formal!==false&&!a.repair).map(a=>a.questionId);
     if(date&&task&&ids.length&&task!=="french-vocab"&&task!=="latin-vocab")
       root.LuxRecoveryReceipt?.saveRecoveryReceipt?.({date,taskId:task,questionIds:ids});
   }catch{}
 }
 async function clear(k){
   if(!await releasePosition(k))return false;
   // Mark expired synchronously; preserve all Scholar progress separately.
   completedKeys.add(k);
   await ready();
   return enqueue(k,async()=>{
     try{
       // Once the original sitting finishes, remove numeric-key drafts too.
       // Otherwise an older 15-question snapshot could resurrect after
       // a 10-question remainder completes and the browser reloads.
       const legacy=oldMap(),tab=inTab();
       const keys=[k,...oldDailyDraftKeys(k,legacy,tab)];
       for(const item of keys)completedKeys.add(item);
       // In no-IDB contexts there is no database to delete; clear only the
       // matching local/session drafts, never the Scholar progress journal.
       if(root.indexedDB)for(const item of keys)
         if(!(await dbDelete(item)))return false;
       let changed=false;
       for(const item of keys)if(Object.prototype.hasOwnProperty.call(legacy,item)){
         delete legacy[item];changed=true;
       }
       if(changed){
         try{localStorage.setItem(LEGACY_KEY,JSON.stringify(legacy));}
         catch{return false;}
       }
       if(keys.includes(tab?.key)){try{sessionStorage.removeItem(SESSION_KEY)}catch{}}
       for(const item of keys)cache.delete(item);
       return true;
     }catch{return false;}
   });
 }
 function save(k,d,{background=false}={}){
   if(d.ce){recoveryReceipt(d);return clear(k);}
   completedKeys.delete(k);
   const snapshot={...d,version:1,savedAt:Date.now()};
   const protectedDaily=protectedDailyKey(k);
   // Do not make a rejected competing snapshot appear newer on the next
   // read. Protected drafts become resumable only after a shared save ACK.
   if(!protectedDaily){cache.set(k,snapshot);tabSave(k,snapshot);}
   // React autosaves may be queued for each keystroke. A newer snapshot
   // can replace only WAITING background snapshots whose checked-answer
   // prefix it preserves. Never cancel an active transaction or a Next ACK.
   const ticket={snapshot,background,started:false,superseded:false};
   let pending;
   if(protectedDaily){
     pending=pendingBackground.get(k)||new Set();
     pendingBackground.set(k,pending);
     for(const old of pending){
       if(old.background&&!old.started&&advancesCheckedDraft(old.snapshot,snapshot))
         old.superseded=true;
     }
     if(background)pending.add(ticket);
   }
   return enqueue(k,async()=>{
     ticket.started=true;
     if(pending){
       pending.delete(ticket);
       if(!pending.size&&pendingBackground.get(k)===pending)pendingBackground.delete(k);
     }
     // null means no write was attempted: a newer queued snapshot covers
     // this background request. Never report it as a verified save.
     if(ticket.superseded)return null;
     await ready();
     try{
       if(!root.indexedDB)throw Error("Draft storage unavailable");
       // A previous timed-out request is not proof that storage is still
       // unavailable. Retry the exact checked snapshot, never a new mark.
       // Keep the same per-key queue and transactional conflict check.
       let ok=false;
       for(let attempt=0;attempt<2;attempt++){
         if(idbTimedOut){
           const previous=dbPromise;dbPromise=null;idbTimedOut=false;
           // Closing a connection does not discard a pending transaction.
           // A new transaction on the same store still observes its result.
           if(previous)void previous.then(db=>db.close()).catch(()=>{});
         }
         try{ok=await dbWrite(k,snapshot);break}
         catch(error){
           if(error?.name==="DraftConflictError"||attempt===1)throw error;
           idbTimedOut=true;
         }
       }
       if(ok&&protectedDaily){cache.set(k,snapshot);tabSave(k,snapshot);}
       return ok;
     }
     catch{
       // A conflicting or uncertain protected Daily write must not bypass
       // its transaction via the uncoordinated legacy localStorage map.
       // The open quiz keeps its current answer in memory and shows failure.
       if(protectedDaily)return false;
       // Fallback must be a VERIFIED persistent write, not only sessionStorage.
       try{
         const legacy=oldMap();legacy[k]=snapshot;
         const serialized=JSON.stringify(legacy);
         localStorage.setItem(LEGACY_KEY,serialized);
         return localStorage.getItem(LEGACY_KEY)===serialized;
       }catch{return false;}
     }
   });
 }
 function entries(){
   const rows=new Map(cache);
   for(const [key,draft] of Object.entries(oldMap()))rows.set(key,newer(rows.get(key),draft));
   const tab=inTab();
   if(tab)rows.set(tab.key,newer(rows.get(tab.key),tab.record));
   for(const [key,d] of checkpoints)if(valid(d))rows.set(key,d);
   return [...rows].filter(([key,draft])=>!completedKeys.has(key)&&valid(draft));
 }
 root.LuxPracticeDrafts={checkedEvidence,checkpoint,stageInput,protectedDailyKey,revision:"20270101-first-input",key,read,save,clear,ready,entries,isReady:()=>loaded};
 // Avoid an orphaned background IndexedDB probe on browsers that lack IDB.
 // Read-only legacy/tab rescue still works; an explicit save invokes ready().
 if(root.indexedDB)void ready().catch(()=>{});
})(globalThis);
