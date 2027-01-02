// Lossless, versioned storage representation for the existing Scholar primary.
// Installed before any primary reader. Ordinary JSON remains unchanged until
// verified recovery explicitly enables compaction after a real quota failure.
// Archived rows are omitted only from physical storage after verified durable readback.
// The synchronous logical API always returns all original evidence.
(function(root){
  "use strict";
  // On-device diagnostics only. Never record content, route strings, identifiers or exception text.
  if(root.__luxPrimaryProgressCodec)return;
  const pulse=(()=>{
    const noop=()=>{};
    if(root.__luxPrimaryProgressCodec||!root.document||!root.addEventListener||!root.performance)return noop;
    try{
     const key='garden-health-v1',clock=()=>Math.round(root.performance.now()),n=root.performance.getEntriesByType?.('navigation')?.[0];
     const names='boot ready archive loading submit input idbOpen idbWrite idbRead idbAbort idbLimit inputOK inputReadback peer mark checkpoint checked compute preflight encoded marker decision apply committed feedback next end reject hidden visible hide cached restore navigation fault rejection stalled retry proofReadback archiveDeferred decisionWait applyWait readWait checkedReadback cursorReadback cursorStart cursorOK cursorBlocked evidenceClosed projectionCompute projectionCommit publisherFailed archiveFailed historyGrowth'.split(' ');
     const seq=[],id=(Math.random()*0xffffffff>>>0),source=root.document.querySelector?.('meta[name="garden-build"]')?.content;
     const info={schema:1,id,at:Date.now(),src:/^[a-f0-9]{40}$/.test(source)?source:'unlabelled',runtime:'a168202701010001',
       nav:['navigate','back_forward','reload'].includes(n?.type)?n.type:'other',discarded:root.document.wasDiscarded===true,
       controlled:!!root.navigator?.serviceWorker?.controller,standalone:!!root.navigator?.standalone||!!root.matchMedia?.('(display-mode: standalone)').matches,seq};
     let previous=null,disabled=false;
     try{const raw=root.localStorage.getItem(key);if(raw&&raw.length<2600){const pair=JSON.parse(raw)
      const last=pair?.current,prior=pair?.previous
      // Home, a browser restore or opening the parent panel should not
      // evict the most recent submit trace before a parent can read it.
      const participated=d=>d?.schema===1&&Array.isArray(d.seq)&&d.seq.some(e=>Array.isArray(e)&&[4,5,10,11,12,15,16,18,20,23,24,27].includes(e[1]))
      if(last?.schema===1)previous=participated(last)||!participated(prior)?last:prior}}catch{}
     const save=()=>{
       if(disabled)return;
       // Never compete with a live atomic marker or a restore for remaining quota.
       try{if(!root.localStorage.getItem('sg-v2-active')||root.localStorage.getItem('sg-v2-frozen')!==null||root.localStorage.getItem('sg-v2-publishing')!==null||root.localStorage.getItem('lux-restore-undo-v1')!==null)return}catch{return}
       try{const data=JSON.stringify({previous,current:info});if(data.length<=2500)root.localStorage.setItem(key,data)}
       catch{disabled=true}
     };
     const trace=(label,error)=>{
       try{
        const k=names.indexOf(label);if(k<0)return;
        const kind=['QuotaExceededError','AbortError','TimeoutError','VersionError','InvalidStateError','UnknownError','DataCloneError','SecurityError','TypeError','Error'].indexOf(error?.name);
        seq.push([clock(),k,kind]);if(seq.length>24)seq.shift();
        if(!['idbOpen','idbRead','compute','apply','archive','mark','encoded'].includes(label))save()
       }catch{}
     };
     trace.read=()=>({current:info,previous,names,disabled});
     // A short local-only failure label: lifecycle and numeric stages only.
     trace.code=(prior=false)=>{
       const d=prior?previous:info
       if(!Array.isArray(d?.seq))return '–'
       const tail=d.seq.filter(x=>Array.isArray(x)&&x.length===3&&x.every(Number.isInteger)).slice(-4)
       return (d.standalone?'P':'B')+(d.nav==='reload'?'R':'N')+' '+tail.map(([,k,err])=>k+(err>=0?'e'+err:'')).join('.')
     }
     root.__sgPulse=trace;
     root.addEventListener('pagehide',e=>trace(e.persisted?'cached':'hide'));
     root.addEventListener('pageshow',e=>{if(e.persisted)trace('restore')});
     root.document.addEventListener?.('visibilitychange',()=>trace(root.document.hidden?'hidden':'visible'));
     root.addEventListener('error',e=>trace('fault',e.error));
     root.addEventListener('unhandledrejection',e=>trace('rejection',e.reason));
     root.addEventListener('lux:app-ready',()=>trace('ready'),{once:true});
     root.navigation?.addEventListener('navigate',e=>{if(!e.hashChange&&!e.destination.sameDocument)trace('navigation')});
     try{const obs=new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.duration>=500)trace('stalled')});obs.observe({type:'longtask'})}catch{}
     // Parent can inspect just the bounded stage trace offline, without opening the backup.
     root.document.addEventListener?.('toggle',event=>{
       const host=event.target;
       if(host?.id!=='daily-save-panel'||!host.open||host.querySelector('[data-sg-health]'))return;
       const details=root.document.createElement('details'),title=root.document.createElement('summary'),body=root.document.createElement('pre');
       details.dataset.sgHealth='1';title.textContent='Device diagnostics';
       body.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;font:12px monospace';
       details.addEventListener('toggle',()=>{
         if(!details.open)return;
         body.textContent=[info,previous].filter(Boolean).map((d,i)=>{
           if(!Array.isArray(d.seq)||!Number.isFinite(d.at))return 'Unavailable';
           const src=/^[a-f0-9]{40}$/.test(d.src)?d.src:'unknown'
           return (i?'Previous':'Current')+' • '+new Date(d.at).toISOString()+' '+src+' '+(d.runtime===info.runtime?info.runtime:'unknown')+
            ' • SW '+(d.controlled?'controlled':'none')+' • '+(['reload','navigate','back_forward'].includes(d.nav)?d.nav:'other')+
            (d.discarded?' discarded':'')+'\n'+d.seq.filter(x=>Array.isArray(x)&&x.length===3&&x.every(Number.isInteger)).map(([t,k,e])=>t+' '+(names[k]||'?')+(e>=0?' E'+e:'')).join(' / ')
         }).join('\n')
       })
       details.append(title,body);host.append(details)
     },true)
     trace('boot');return trace
    }catch{return noop}
  })();


  const KEY="lux-scholar-garden-v1",SAFETY=KEY+"-compact-safety-v1";
  const PREFIX="LUX-PROGRESS-LZW1:",MAX=32736,MAX_BYTES=64*1024*1024;
  // Fixed-size scratch for large LZW streams. At most MAX-256 live pairs.
  // One synchronous encoder per realm; always reset lookup tags per stream.
  // Preserve the code order, reset boundary, byte length and wire format.
  let scratch;
  function pack(raw){
    const bytes=new TextEncoder().encode(raw);
    if(bytes.length>MAX_BYTES)throw Error("Primary progress exceeds compact codec limit");
    // Stream the same LZW code points with bounded scratch space.
    const fast=bytes.length>=32768;
    const dict=fast?null:new Map(),codes=new Uint16Array(4096);
    const table=fast?(scratch??={keys:new Int32Array(65536),values:new Uint16Array(65536)}):null;
    if(table)table.keys.fill(-1);
    let next=256,prefix=bytes[0],length=0,encoded='';
    function emit(c){
      codes[length++]=c+32;
      if(length===codes.length){encoded+=String.fromCharCode(...codes);length=0}
    }
    for(let i=1;i<bytes.length;i++){
      const ch=bytes[i],key=prefix*256+ch;
      let index,seen;
      if(table){
        index=Math.imul(key,0x9e3779b1)>>>16;
        while(table.keys[index]!==-1&&table.keys[index]!==key)index=(index+1)&65535;
        if(table.keys[index]===key)seen=table.values[index];
      }else seen=dict.get(key);
      if(seen!==undefined){prefix=seen;continue}
      emit(prefix);
      if(next<MAX){
        if(table){table.keys[index]=key;table.values[index]=next++}
        else dict.set(key,next++);
      }else{if(table)table.keys.fill(-1);else dict.clear();next=256}
      prefix=ch;
    }
    if(bytes.length)emit(prefix);
    if(length)encoded+=String.fromCharCode(...codes.subarray(0,length));
    return PREFIX+bytes.length+":"+encoded;
  }
  function unpack(encoded){
    if(!encoded?.startsWith(PREFIX))return encoded;
    const split=encoded.indexOf(":",PREFIX.length),size=Number(encoded.slice(PREFIX.length,split));
    if(split<0||!Number.isSafeInteger(size)||size<0||size>MAX_BYTES)throw Error("Invalid compact primary size");
    const prefixes=new Int32Array(MAX),tails=new Uint8Array(MAX),stack=new Uint8Array(MAX),out=new Uint8Array(size);
    let next=256,n=0,prev=-1,first=0;
    function add(ch){if(n>=size)throw Error("Invalid compact primary length");out[n++]=ch}
    function expand(code){
      let count=0;
      while(code>=256){
        if(code>=next||count>=stack.length)throw Error("Invalid compact primary reference");
        stack[count++]=tails[code];code=prefixes[code];
      }
      if(code<0||count>=stack.length)throw Error("Invalid compact primary literal");
      stack[count++]=code;first=code;
      while(count)add(stack[--count]);
    }
    for(let i=split+1;i<encoded.length;i++){
      const code=encoded.charCodeAt(i)-32;
      if(prev>=0&&next===MAX){next=256;prev=-1}
      if(code===next&&prev>=0){expand(prev);add(first)}
      else{if(code<0||code>=next)throw Error("Invalid compact primary code");expand(code)}
      if(prev>=0){prefixes[next]=prev;tails[next]=first;next++}
      prev=code;
    }
    if(n!==size)throw Error("Incomplete compact primary");
    return new TextDecoder("utf-8",{fatal:true}).decode(out);
  }
  // Pure codec exported to browser tests; no dependency on an actual store.
  if(!root.Storage||!root.localStorage){root.__luxPrimaryProgressCodec={pack,unpack};return}
  const release="a168202701010001",gate=root.__luxArchiveReleaseGate;
  const script=root.document?.currentScript;
  // Explicit inline execution is used only by isolated codec probes.
  const compatible=!script?.src || (gate?.token===release && new URL(script.src).searchParams.get("runtime")===release);
  // Retry transport belongs to the shell, never to a dated assignment.
  // Only consume our own paired metadata, before the router captures search.
  if(compatible&&gate&&script?.src&&!root.__luxReleaseWatch){
    root.__luxReleaseWatch=release;
    const u=new URL(root.location.href);
    const values=k=>u.searchParams.getAll(k);
    if(values('luxRelease').length===1&&/^a[0-9]{15}$/.test(u.searchParams.get('luxRelease'))&&
       values('luxRetry').length===1&&/^[0-9]+$/.test(u.searchParams.get('luxRetry'))){
      u.searchParams.delete('luxRelease');u.searchParams.delete('luxRetry');
      root.history.replaceState(root.history.state,'',u.href);
    }
    // Never auto-reload an active player or discard a pending first answer.
    // The HTML gate only covered codec failures, not a broken module graph.
    let failed=false;
    const show=()=>{
      if(failed||root.__luxAppReady)return;
      failed=true;
      const offer=()=>{if(!root.__luxAppReady)gate.show?.()};
      if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',offer,{once:true});
      else offer();
      // One tick after the shell removes its temporary codec warning.
      root.setTimeout(offer,350);
    };
    gate.moduleFailed=show;
    root.addEventListener('error',event=>{
      if(String(event.message||'').includes('Incompatible Scholar release'))show();
      const tag=event.target;
      if(tag?.tagName==='SCRIPT'&&tag.type==='module'&&tag.src&&
         tag===root.document.querySelector('script[type="module"][src^="/assets/index-BLVOhKhN"]')&&
         new URL(tag.src).searchParams.get('runtime')===release)show();
    },true);
    root.addEventListener('pageshow',()=>{if(failed&&!root.__luxAppReady)gate.show?.()});
  }
  const nativeGet=gate?.get||Storage.prototype.getItem,nativeSet=gate?.set||Storage.prototype.setItem;
  const main=()=>nativeGet.call(localStorage,KEY),safety=()=>nativeGet.call(localStorage,SAFETY);
  const H1=PREFIX+"H1:",DB="lux-scholar-formal-history-v1",ROWS="rows",ORDERS="orders";
  const TAIL=1000,BATCH=500,DAY=86400000;
  const isArchive=raw=>typeof raw==="string"&&raw.startsWith(H1);
  const rescue=/\/emergency-backup\.html$/.test(root.location?.pathname||"");
  let displayImage=null,displaySnapshot=null;
  function dailyPresentation(raw){
    if(!raw||raw!==cachedRaw||cachedEncoded!==displayImage||!displaySnapshot||pendingBatch)return null;
    return structuredClone(displaySnapshot);
  }
  let enabled=false,cachedEncoded=null,cachedRaw=null,archive=null,migrating=null,timer=null;
  const exact=(a,b)=>a===b || (a!==null&&b!==null&&typeof a==="object"&&typeof b==="object"&&JSON.stringify(a)===JSON.stringify(b));
  let parsedRaw=null,parsedState=null;
  function parsePrior(raw){if(raw===parsedRaw)return parsedState;parsedState=JSON.parse(raw);parsedRaw=raw;return parsedState}
  const physical=raw=>JSON.parse(unpack(PREFIX+raw.slice(H1.length)));
  function fail(message){
    root.__luxStoreQuotaFailed=true;root.__luxUnsavedStudyChanges=true;
    throw new DOMException(message,"QuotaExceededError");
  }
  const conflict=()=>fail("Concurrent legacy Scholar write; compact progress preserved. Reopen after reconciliation.");
  const historyError=()=>fail("Permanent answer history is not ready. Reopen Scholar to retry; no saved history was removed.");
  function hydrate(raw){
    if(!isArchive(raw))return unpack(raw);
    const envelope=physical(raw);
    if(!archive||archive.id!==envelope.archiveId)return historyError();
    if(!envelope.record?.state||!Array.isArray(envelope.record.state.formalAttemptLog))return historyError();
    const working=envelope.record.state.formalAttemptLog,ids=archive.ids;
    const positions=envelope.positions||ids.map((_,i)=>i);
    if(positions.length!==ids.length)return historyError();
    const total=working.length+ids.length,slots=new Array(total);
    for(let i=0;i<ids.length;i++){
      const position=positions[i],row=archive.rows.get(ids[i]);
      if(!Number.isInteger(position)||position<0||position>=total||slots[position]!==undefined||!row)return historyError();
      slots[position]=row;
    }
    let at=0;
    for(let i=0;i<total;i++)if(slots[i]===undefined)slots[i]=working[at++];
    if(at!==working.length)return historyError();
    envelope.record.state.formalAttemptLog=slots;
    return JSON.stringify(envelope.record);
  }
  function decoded(raw){
    if(raw===cachedEncoded)return cachedRaw;
    if(raw!==displayImage)displayImage=displaySnapshot=null;
    const result=hydrate(raw);cachedEncoded=raw;cachedRaw=result;return result;
  }
  function read(){
    const raw=main(),copy=safety();
    if(isArchive(copy)&&!isArchive(raw))return conflict();
    if(copy?.startsWith(PREFIX)&&!raw?.startsWith(PREFIX)&&raw!==decoded(copy))return conflict();
    return decoded(raw);
  }
  function preserves(previous,next){
    const a=parsePrior(previous)?.state,b=next?.state;
    if(!a||!b)return false;
    const ids=new Map((b.formalAttemptLog||[]).map(e=>[e.attemptId,e]));
    if((a.formalAttemptLog||[]).some(e=>e.attemptId&&(!ids.has(e.attemptId)||
      Object.keys(e).some(k=>!exact(e[k],ids.get(e.attemptId)[k])))))return false;
    if(Number(b.xp)<Number(a.xp))return false;
    for(const k of ["unlockedOutfits","unlockedScenes","collectibles","medals"])
      if((a[k]||[]).some(v=>!(b[k]||[]).includes(v)))return false;
    return true;
  }
  function projected(value,manifest=archive,parsed=null){
    if(!manifest?.ids.length)return pack(value);
    const source=parsed||JSON.parse(value),full=source?.state?.formalAttemptLog;
    if(!Array.isArray(full))return historyError();
    const index=manifest.index??=new Map(manifest.ids.map((id,i)=>[id,i])),positions=new Array(index.size),working=[];
    for(let i=0;i<full.length;i++){
      const row=full[i],j=index.get(row?.attemptId);
      if(j===undefined){working.push(row);continue}
      if(positions[j]!==undefined||!exact(manifest.rows.get(row.attemptId),row))return conflict();
      positions[j]=i;
    }
    if(positions.filter(Number.isInteger).length!==index.size)return conflict();
    const record={...source,state:{...source.state,formalAttemptLog:working}};
    const body={archiveId:manifest.id,record};
    if(positions.some((p,i)=>p!==i))body.positions=positions;
    return H1+pack(JSON.stringify(body)).slice(PREFIX.length);
  }
  function persistPhysical(encoded,value,old){
    nativeSet.call(localStorage,KEY,encoded);
    if(main()!==encoded)throw Error("Compact primary write verification failed");
    try{
      nativeSet.call(localStorage,SAFETY,encoded);
      if(safety()!==encoded)throw Error("Compact safety verification failed");
    }catch(error){
      if(old!==null)try{nativeSet.call(localStorage,KEY,old)}catch{}
      throw error;
    }
    cachedEncoded=encoded;cachedRaw=value;
  }
  // H1 already holds immutable rows verified on load. Only reuse a contiguous
  // archive prefix with identical serialized bytes. Noncanonical input,
  // reordered history and older layouts still use the general validator.
  const prefixCache=new WeakMap();
  function compactPrefixWrite(old,prior,value,stageOnly=false){
    if(!archive?.ids.length||!isArchive(old)||!prior)return false;
    const previous=physical(old);
    if(previous.archiveId!==archive.id||previous.positions!==undefined)return false;
    let cache=prefixCache.get(archive);
    if(!cache){
      cache={text:archive.ids.map(id=>JSON.stringify(archive.rows.get(id))).join(','),ids:new Set(archive.ids)};
      prefixCache.set(archive,cache);
    }
    const tag='"formalAttemptLog":[';
    const trim=raw=>{
      const i=raw.indexOf(tag),start=i+tag.length,end=start+cache.text.length;
      if(i<0||!raw.startsWith(cache.text,start)||raw.indexOf(tag,end)!==-1)return null;
      if(raw[end]!==']'&&raw[end]!==',')return null;
      return raw.slice(0,start)+raw.slice(end+(raw[end]===','?1:0));
    };
    const before=trim(prior),short=trim(value);
    if(!before||!short||before!==JSON.stringify(previous.record))return false;
    const record=JSON.parse(short),working=record?.state?.formalAttemptLog;
    if(!Array.isArray(working)||JSON.stringify(record)!==short||short.indexOf(tag)!==short.lastIndexOf(tag))return false;
    if(working.some(row=>cache.ids.has(row?.attemptId))||!preserves(before,record))return conflict();
    const encoded=H1+pack(JSON.stringify({archiveId:archive.id,record})).slice(PREFIX.length);
    const check=physical(encoded),verified=JSON.stringify(check.record);
    const i=verified.indexOf(tag)+tag.length;
    if(check.archiveId!==archive.id||check.positions!==undefined||verified!==short||
       verified.slice(0,i)+cache.text+(working.length?',':'')+verified.slice(i)!==value)
      throw Error("Compact primary prefix round-trip mismatch");
    if(stageOnly)return {encoded,record};
    persistPhysical(encoded,value,old);
    parsedRaw=short;parsedState=record;
    schedule();return true;
  }
  function write(value){
    const old=main(),oldCopy=safety();
    let candidate,prior
    if(old&&get('sg-v2-active')){
     prior=read()
     const prev=parsePrior(prior).state
     candidate=JSON.parse(value)
     const next=candidate.state
     requireEqual(!projectionFailed&&prev.publisherRev===next.publisherRev&&prev.publisherLast===next.publisherLast)
     if(prev.publisherRev){
      const wallet=get(PET)
      requireEqual(JSON.stringify(effects(prior,wallet,prev))===JSON.stringify(effects(value,wallet,next)))
     }
    }
    if(!enabled&&!old?.startsWith(PREFIX)&&!oldCopy?.startsWith(PREFIX)){
      // A small plan update can widen a large ASCII primary to UTF-16.
      // The first projection can precede both the first award and archival.
      // Use the existing lossless representation before that raw quota cliff.
      // No expansion of authority: require an uncontested, preserved source.
      if(!rescue&&!restoring&&compatible&&old&&value!==old&&value.length>=1536*1024&&
         !get(inflightKey)&&!get(PROJECTION)&&!get(UNDO)&&!projectionFailed&&
         (oldCopy===null||oldCopy===old)){
        const encoded=pack(value);
        if(2*encoded.length<value.length){
          requireEqual(unpack(encoded)===value);
          if(!preserves(old,candidate??JSON.parse(value)))return conflict();
          barrier(KEY);barrier(SAFETY);
          requireEqual(main()===old&&safety()===oldCopy);
          persistPhysical(encoded,value,old);
          schedule();return;
        }
      }
      nativeSet.call(localStorage,KEY,value);schedule();return;
    }
    prior??=read();
    if(prior===value&&old?.startsWith(PREFIX)&&oldCopy===old)return;
    if(compactPrefixWrite(old,prior,value))return;
    const parsed=candidate??JSON.parse(value);
    if(prior&&prior!==value&&!preserves(prior,parsed))return conflict();
    const encoded=projected(value,archive,parsed);
    if(hydrate(encoded)!==value)throw Error("Compact primary round-trip mismatch");
    persistPhysical(encoded,value,old);parsedRaw=value;parsedState=parsed;schedule();
  }
  // Open only the archive database; an absent database during a read is an error,
  // not permission to create an empty historical profile.
  function open(create){
    return new Promise((resolve,reject)=>{
      if(!root.indexedDB)return reject(Error("Permanent history IndexedDB unavailable"));
      let settled=false;
      const q=root.indexedDB.open(DB,1);
      const finish=(err,db)=>{
        if(settled){db?.close();return}
        settled=true;clearTimeout(timeout);err?reject(err):resolve(db);
      };
      const timeout=setTimeout(()=>finish(Error("Permanent history database open timed out")),20000);
      q.onupgradeneeded=()=>{
        if(settled||!create){q.transaction.abort();return}
        if(!q.result.objectStoreNames.contains(ROWS))q.result.createObjectStore(ROWS,{keyPath:"id"});
        if(!q.result.objectStoreNames.contains(ORDERS))q.result.createObjectStore(ORDERS,{keyPath:"id"});
      };
      q.onsuccess=()=>finish(null,q.result);
      q.onerror=()=>finish(q.error||Error("Permanent history open failed"));
      q.onblocked=()=>finish(Error("Permanent history database blocked"));
    });
  }
  async function transact(mode,create,work,connection=null){
    const db=connection||await open(create);
    try{return await new Promise((resolve,reject)=>{
      const tx=db.transaction([ROWS,ORDERS],mode);
      let value,settled=false;
      function finish(error){
        if(settled)return;
        settled=true;clearTimeout(timeout);
        if(error)reject(error);else resolve(value);
      }
      // Aborting is best effort, not a prerequisite for rejecting. Some
      // suspended WebKit transactions emit neither abort nor complete.
      function abort(error){
        if(settled)return;
        finish(error);
        try{tx.abort()}catch{}
      }
      const timeout=setTimeout(()=>abort(Error("Permanent history transaction timed out")),30000);
      tx.oncomplete=()=>finish();
      tx.onabort=tx.onerror=()=>{if(!settled)finish(tx.error||Error("Permanent history transaction failed"))};
      try{work(tx.objectStore(ROWS),tx.objectStore(ORDERS),v=>{if(!settled)value=v},abort,()=>settled)}catch(e){abort(e)}
    })}finally{if(!connection)db.close()}
  }
  async function load(id){
    const data=await transact("readonly",false,(rows,orders,done)=>{
      const a=rows.getAll(),b=orders.get(id);done({a,b});
    });
    const manifest=data.b.result,all=data.a.result;
    if(!manifest||manifest.id!==id||!Array.isArray(manifest.ids)||new Set(manifest.ids).size!==manifest.ids.length)
      throw Error("Permanent history manifest is missing or invalid");
    const entries=new Map(all.map(r=>[r.id,r.entry]));
    const selected=new Map();
    for(const key of manifest.ids){
      const row=entries.get(key);
      if(!row||row.attemptId!==key)throw Error("Permanent historical answer is missing");
      selected.set(key,row);
    }
    return {id,ids:manifest.ids,rows:selected};
  }
  async function commitRows(rows,id){
    const ids=rows.map(row=>row.attemptId);
    const db=await open(true);
    try{
      const previous=await transact("readonly",true,(store,orders,done)=>{
        const request=store.getAllKeys();
        request.onsuccess=()=>done(new Set(request.result));
      },db);
      // Rows are immutable. Release the write transaction between chunks
      // so a large history cannot monopolise the WebKit archive store.
      // A stopped chunk sequence has no manifest or primary reference.
      const chunkSize=128;
      for(let start=0;start<rows.length;start+=chunkSize){
        const chunk=rows.slice(start,start+chunkSize);
        await transact("readwrite",true,(store,orders,done,abort,settled)=>{
          for(const row of chunk){
            // New rows use insert-only writes. A simultaneous insertion
            // aborts this chunk without changing the current primary.
            if(!previous.has(row.attemptId)){
              store.add({id:row.attemptId,entry:row});
              continue;
            }
            const request=store.get(row.attemptId);
            request.onsuccess=()=>{
              if(settled())return;
              try{
                const old=request.result;
                if(!old||!exact(old.entry,row))throw Error("Immutable archived answer conflict");
              }catch(e){abort(e)}
            };
          }
        },db);
      }
      await transact("readwrite",true,(store,orders)=>orders.add({id,ids}),db);
    }finally{db.close()}
    const verified=await load(id);
    if(!exact(verified.ids,ids)||rows.some(row=>!exact(row,verified.rows.get(row.attemptId))))
      throw Error("Permanent historical readback mismatch");
    return verified;
  }
  function eligible(value){
    const full=parsePrior(value||"null")?.state?.formalAttemptLog;
    if(!Array.isArray(full)||!full.length)return null;
    const now=Date.now(),counts=new Map(),existing=archive?.rows||new Map();
    for(const row of full)if(row?.attemptId)counts.set(row.attemptId,(counts.get(row.attemptId)||0)+1);
    const old=[],fresh=[];
    for(let i=0;i<full.length;i++){
      const row=full[i],id=row?.attemptId,at=Date.parse(row?.at||"");
      if(existing.has(id)){old.push(row);continue}
      if(typeof id==="string"&&counts.get(id)===1&&Number.isFinite(at)&&
        i<full.length-TAIL&&at<now-7*DAY)fresh.push(row);
    }
    if(fresh.length<BATCH&&!fresh.some(row=>Date.parse(row.at)<now-90*DAY))return null;
    // Keep order in the logical record, including any non-prefix archived positions.
    const ids=new Set([...old,...fresh].map(row=>row.attemptId));
    return full.filter(row=>ids.has(row?.attemptId));
  }
  async function migrate(){
    barrier(KEY);if(restoring)return;
    if(rescue||!root.indexedDB)return;
    // Physical compaction must never enter a pending reward transition:
    // the durable marker names the precise before/after images.
    if(get(inflightKey)!==null||get(PROJECTION)!==null||projectionFailed){pulse('archiveDeferred');return}
    let snapshot=main(),copy=safety(),value=read();
    if(!value)return;
    const rows=eligible(value);
    if(!rows?.length)return;
    const id=root.crypto?.randomUUID?.()||("history-"+Date.now()+"-"+Math.random().toString(36).slice(2));
    const verified=await commitRows(rows,id);
    // No slow IDB scan under the writer lock. Only swap the verified
    // representation when restore and publication are both idle.
    function swap(){
     barrier(KEY)
     if(get(inflightKey)!==null||get(PROJECTION)!==null||projectionFailed){pulse('archiveDeferred');return}
    if(restoring||get(UNDO)!==null||generation!==get(EPOCH)){schedule();return}
    // A preference or a view update during the history scan need not
    // invalidate immutable rows. Under both locks, use only the newest
    // verified pair. Any changed attempt, reward revision or ambiguous
    // safety image defers the swap. Never copy the stale UI back.
    if(main()!==snapshot||safety()!==copy){
      const latest=main(),latestCopy=safety()
      if(!latest||latest!==latestCopy||isArchive(latest)){schedule();return}
      const fresh=read(),a=JSON.parse(value).state,b=JSON.parse(fresh).state
      if(a.publisherRev!==b.publisherRev||a.publisherLast!==b.publisherLast||
         !exact(a.formalAttemptLog,b.formalAttemptLog)||!exact(effects(value,null,a),effects(fresh,null,b))||
         main()!==latest||safety()!==latestCopy){schedule();return}
      snapshot=latest;copy=latestCopy;value=fresh
    }
    const before=archive;
    try{
      const encoded=projected(value,verified);archive=verified;
      if(hydrate(encoded)!==value)throw Error("Archived history logical readback mismatch");
      persistPhysical(encoded,value,snapshot);
    }catch(e){archive=before;throw e}
    }
    if(!get('sg-v2-active'))return swap()
    if(!root.navigator?.locks?.request){pulse('archiveDeferred');return}
    return root.navigator.locks.request('lux-first-answer-v2-restore',{mode:'shared',ifAvailable:true},restore=>{
      if(!restore){pulse('archiveDeferred');return}
      return root.navigator.locks.request(publisherLock,{ifAvailable:true},lock=>{
        if(!lock){pulse('archiveDeferred');return}
        return swap()
      })
    })
  }
  // Automatic archive scans are secondary. Explicit flush, synchronous
  // admission, ledger, rollback, export and quota recovery do not use this gate.
  let lastStudyInput=-Infinity
  const markStudyInput=()=>{
    if(root.location?.pathname?.startsWith('/study/'))lastStudyInput=performance.now()
  }
  for(const evt of ['pointerdown','input','keydown'])root.document?.addEventListener?.(evt,markStudyInput,{passive:true,capture:true})
  const recentStudy=()=>lastStudyInput!==-Infinity&&performance.now()-lastStudyInput<1250
  if(root.document)root[Symbol.for('lux.recent-study-input')]=recentStudy
  function schedule(){
    if(rescue||!root.indexedDB||timer!==null||typeof setTimeout!=="function")return;
    timer=setTimeout(()=>{
      timer=null;
      if(migrating||restoring||recentStudy())return schedule();
      migrating=migrate().catch(e=>{pulse('archiveFailed',e);console.warn("History archival deferred; full saved state retained",e)}).finally(()=>{migrating=null});
    },1500);
  }
  // A restore has ONE commit point: verified removal of UNDO. The staged
  // vault is never authoritative. No await between publishing UNDO and commit.
  const UNDO="lux-restore-undo-v1",EPOCH="lux-restore-generation-v1",LOCK="lux-restore-transaction-v1";
  const removeNative=gate?.remove||Storage.prototype.removeItem;
  const get=k=>nativeGet.call(root.localStorage,k);
  const participants=new Set([KEY,SAFETY,EPOCH,"sg-v2-restore-awards","lux-marked-answer-fallback-v1","lux-practice-drafts-v1","scholar-biology-cell-practice-v1",
    "lux-topic-learning-v1","lux-maths-study-v1","lux-maths-draft-v1","lux-assessment-v1",
    "lux-pet-companion-v1","lux-french-separate-reassessment-v1",
    ...["pinned","practice","vocab","maths"].map(s=>"lux-v3-"+s+"-recovery-plans-v1")]);
  const protectedKey=k=>participants.has(k)||k.startsWith("lux-first-answer-v2:")||/^lux-(?:pinned|maths)-recovery-pending-v1:/.test(k);
  let generation,restoring=false;
  function verifiedPut(k,v){
    if(v===null)removeNative.call(root.localStorage,k);
    else nativeSet.call(root.localStorage,k,v);
    if(get(k)!==v)throw Error("Restore write did not verify: "+k);
  }
  function barrier(k){
    if(protectedKey(k)&&(generation!==get(EPOCH)||get(UNDO)!==null||get("sg-v2-frozen")!==null))
      throw Error("Restore in progress or completed elsewhere. Reopen saved progress.");
  }
  function restoreBefore(raw){
    if(!raw||get(UNDO)!==raw)throw Error("Restore record changed");
    const {version,before,sameCopy}=JSON.parse(unpack(raw));
    if(version!==1||!Array.isArray(before)||!before.every(pair=>Array.isArray(pair)&&pair.length===2&&
      typeof pair[0]==='string'&&protectedKey(pair[0])&&(pair[1]===null||typeof pair[1]==='string')))
      throw Error("Invalid restore record");
    const prior=new Map(before);
    if(sameCopy)prior.set(SAFETY,prior.get(KEY));
    if(!prior.has(KEY)||!prior.has(SAFETY)||!prior.has(EPOCH))throw Error("Incomplete restore record");
    return prior;
  }
  function rollbackRestore(raw){
    const prior=restoreBefore(raw);
    // Release growth before undoing shrinkage. Repeating after another
    // interruption is harmless. A failed rollback leaves the barrier intact.
    const delta=([k,v])=>(v?.length||0)-(get(k)?.length||0);
    for(const [k,v] of [...prior].sort((a,b)=>delta(a)-delta(b)))
      if(get(k)!==v)verifiedPut(k,v);
    for(const [k,v] of prior)if(get(k)!==v)throw Error("Restore recovery not verified");
    verifiedPut(UNDO,null);
    generation=get(EPOCH);cachedEncoded=cachedRaw=parsedRaw=parsedState=null;
  }
  async function commitRestore(value,links,stage,stillCurrent){
    if(get(inflightKey)!==null||get('sg-v2-restore-awards')!==null||((JSON.parse(read()||'null')?.state?.publisherRev||JSON.parse(value)?.state?.publisherRev)&&!links.some(([k])=>k==='sg-v2-restore-awards')))throw Error('Publisher archive reconciliation required before restore')
    if(!compatible||rescue||!root.navigator?.locks?.request)throw Error("Safe restore requires Web Locks");
    return root.navigator.locks.request(LOCK,{ifAvailable:true},async lock=>{
      if(!lock||restoring)throw Error("Another restore is running");
      barrier(KEY);restoring=true;
      try{
        if(migrating)await migrating;
        const old=read(),parsed=JSON.parse(value);
        if(old&&!preserves(old,parsed))throw Error("Restore would drop newer answers, XP or rewards");
        const encoded=projected(value,archive,parsed);
        if(hydrate(encoded)!==value)throw Error("Restore compact round trip failed");
        const next=new Map(links);
        if(next.size!==links.length||links.some(([k,v])=>!protectedKey(k)||[KEY,SAFETY,EPOCH].includes(k)||typeof v!=='string'))
          throw Error("Bad restore participants");
        next.set(SAFETY,encoded);next.set(KEY,encoded);next.set(EPOCH,root.crypto.randomUUID());
        const before=new Map([...next.keys()].map(k=>[k,get(k)]));
        const sameCopy=before.get(KEY)===before.get(SAFETY);
        const original=JSON.stringify({version:1,sameCopy,before:[...before].filter(([k])=>!sameCopy||k!==SAFETY)});
        const undo=pack(original);
        if(unpack(undo)!==original)throw Error("Restore safety copy could not be verified");
        await stage(JSON.stringify([...next]));
        if(!stillCurrent()||get(UNDO)!==null||[...before].some(([k,v])=>get(k)!==v))
          throw Error("Progress changed during restore; retry with the latest record");
        try{
          verifiedPut(UNDO,undo);
          for(const [k,v] of next)verifiedPut(k,v);
          for(const [k,v] of next)if(get(k)!==v)throw Error("Restore readback mismatch");
          if(hydrate(main())!==value)throw Error("Restored history differs");
          verifiedPut(UNDO,null);
        }catch(error){
          if(get(UNDO)===undo){rollbackRestore(undo);throw error}
          // A storage provider can lose the acknowledgement AFTER remove.
          if(get(UNDO)!==null||[...next].some(([k,v])=>get(k)!==v))throw error;
        }
        generation=next.get(EPOCH);cachedEncoded=encoded;cachedRaw=value;parsedRaw=value;parsedState=parsed;
        return true;
      }finally{restoring=false}
    });
  }

// Real synchronous store flush: buffer both physical writes for a single checked operation.
const PROJECTION='lux-projection-undo-v2',PET='lux-pet-companion-v1'
let pendingBatch=null,projectionFailed=false
function restoreProjection(){
 const bytes=get(PROJECTION);if(bytes===null)return
 const intent=JSON.parse(unpack(bytes))
 if(intent.version!==2||intent.generation!==get(EPOCH)||!intent.applyId||!Array.isArray(intent.participants)||
    intent.participants.length!==3||intent.participants.some(({key,before,after},i)=>key!==[KEY,SAFETY,PET][i]||![before,after].includes(get(key))))
   throw Error('Different progress detected. Keep this page open for reconciliation.')
 for(const {key,before} of intent.participants)verifiedPut(key,before)
 verifiedPut(PROJECTION,null)
 cachedEncoded=cachedRaw=parsedRaw=parsedState=null
}
function assertBalanceBase(state){
 if(projectionFailed||get(PROJECTION)||get('sg-v2-frozen')!==null)throw Error('Progress is awaiting reconciliation')
 barrier(KEY)
 const prior=read()
 if(prior&&state){
  const disk=parsePrior(prior)?.state
  if(!disk||['xp','latinXp','frenchXp','bioXp','chemXp','physXp','engXp','bodyXp'].some(k=>Number(disk[k]||0)!==Number(state[k]||0)))
   throw Error('Another page changed the balance. Reopen to synchronise.')
 }
}
function project(applyId,expected,run){
 if(pendingBatch)return run()
 if(!applyId||typeof run!=='function')throw Error('Missing projection identity')
 assertBalanceBase(expected)
 const before=[main(),safety(),get(PET)],slot={primary:null,wallet:null}
 pendingBatch=slot
 let val
 try{
  val=run()
  if(val?.then)throw Error('Async projection is invalid')
 }catch(e){pulse('projectionCompute',e);projectionFailed=true;throw e}
 finally{pendingBatch=null}
 if(!slot.primary&&!slot.wallet)return val
 try{
  if(before.some((v,i)=>get([KEY,SAFETY,PET][i])!==v)||generation!==get(EPOCH)||get(UNDO)||get(PROJECTION))throw Error('Concurrent progress')
  if(!slot.primary)throw Error('Missing primary projection')
  // Single-key primary remains atomic through the codec. Journal only linked publications.
  if(slot.wallet==null||slot.wallet===before[2]){
   write(slot.primary)
   if(read()!==slot.primary)throw Error('Unverified primary')
   return val
  }
  const encoded=enabled||before[0]?.startsWith(PREFIX)?projected(slot.primary):slot.primary
  if(encoded!==slot.primary&&hydrate(encoded)!==slot.primary)throw Error('Unverified archive projection')
  const after=[encoded,encoded.startsWith(PREFIX)?encoded:before[1],slot.wallet]
  const participants=[KEY,SAFETY,PET].map((key,i)=>({key,before:before[i],after:after[i]}))
  const bytes=pack(JSON.stringify({version:2,generation,operationId:root.crypto.randomUUID(),applyId,participants}))
  verifiedPut(PROJECTION,bytes)
  for(const q of participants){
   if(get(q.key)!==q.before)throw Error('Projection conflict')
   if(q.after!==q.before)verifiedPut(q.key,q.after)
  }
  if(participants.some(q=>get(q.key)!==q.after))throw Error('Unverified reward')
  verifiedPut(PROJECTION,null)
  cachedEncoded=cachedRaw=parsedRaw=parsedState=null
  schedule()
  return val
 }catch(e){
  pulse('projectionCommit',e)
  projectionFailed=true
  if(get(PROJECTION))restoreProjection()
  throw e
 }
}

// Exclusive publication only; first answers use their own independent admissions.
// The durable decision and the unique effect record are a single IDB commit.
// Local mirrors can only roll forward from known before/after bytes.
const inflightKey='sg-v2-publishing';
const publisherLock='lux-projection-v2',headKey='publisher-head:1'
function effects(primary,wallet,decoded){
 const x=decoded||JSON.parse(primary).state,w=JSON.parse(wallet??'{}')
 const totals=['xp','latinXp','frenchXp','physXp','chemXp','bioXp','engXp','bodyXp'].map(k=>x[k]??0)
 totals.push(w.masteryPoints??0)
 requireEqual(totals.every(n=>Number.isFinite(n)&&n>=0))
 return totals
}
function requireEqual(ok){if(!ok)throw Error('Reward reconciliation required; no new credit confirmed')}
async function ledger(id,proposal,fromVerifiedMarker=false){
 const api=await import('/assets/first-answer-store-v2.js')
 await api.ensure()
 const gen=api.admitted()
 return api.startEvidence('control',proposal?'readwrite':'readonly',{durability:'strict'},(tx,resolve,reject,db)=>{
  const c=tx.objectStore('control'),a=c.get('activation'),m=c.get('maintenance'),prior=c.get('award:'+id),head=c.get(headKey)
  let failure,output,watch,settled=false
  const finish=error=>{
   if(settled)return
   settled=true;clearTimeout(timer);clearTimeout(watch)
   if(error)reject(error);else resolve(output)
  }
  const timer=setTimeout(()=>{
   if(settled)return
   failure=Error('Reward decision unknown')
   try{tx.abort()}catch{}
   finish(failure)
  },4000)
  tx.onabort=()=>finish(failure||tx.error||new DOMException('Reward not committed','AbortError'))
  tx.oncomplete=()=>finish(failure)
  // A completed request is NOT a commit. If completion delivery stalls,
  // independently verify every expected field in a later read transaction.
  // No second mutation, no new deadline, no replay of compute().
  function confirm(expectedHead,expectedAward){
   watch=setTimeout(()=>{
    if(settled||failure)return
    pulse(proposal?(proposal.done?'applyWait':'decisionWait'):'readWait')
    try{
     // An affected writer connection can also lose its verification
     // events. Read the same database via a separate, short-lived handle.
     // Never initialise missing evidence or perform a version change here.
     const open=root.indexedDB.open(db.name,db.version)
     open.onupgradeneeded=()=>open.transaction.abort()
     open.onerror=()=>{if(!settled)pulse('reject',open.error)}
     open.onsuccess=()=>{
      const reader=open.result
      try{
       if(settled||failure)return
       const proof=reader.transaction('control','readonly'),store=proof.objectStore('control')
       const active=store.get('activation'),idle=store.get('maintenance')
       const h=store.get(headKey),r=store.get('award:'+id)
       proof.oncomplete=()=>{
        if(settled||failure)return
        try{
         requireEqual(api.admitted()===gen&&active.result?.phase==='active'&&active.result.generation===gen&&
          idle.result?.state==='idle'&&idle.result.generation===gen)
         requireEqual(exact(h.result,expectedHead)&&exact(r.result,expectedAward))
         pulse('proofReadback')
         finish()
        }catch(err){finish(err)}
       }
      }catch(err){if(!settled)pulse('reject',err)}
      finally{reader.close()} // close when the already-started read finishes
     }
    }catch(err){pulse('reject',err)} // original transaction still owns its deadline
   },220)
  }
  head.onsuccess=()=>{
   try{
    requireEqual(a.result?.phase==='active'&&a.result.generation===gen&&m.result?.state==='idle'&&m.result.generation===gen )
    output={head:head.result,award:prior.result}
    if(head.result)requireEqual(head.result.gen===gen)
    if(!proposal){confirm(head.result,prior.result);return}
    requireEqual((head.result?.prepare?head.result.base:head.result?.rev||0)===proposal.base&&proposal.gen===gen)
    if(fromVerifiedMarker){
     // Full pre/post images have already been durably checked. One strict
     // transaction publishes the unique proof and pending head together.
     requireEqual(!prior.result&&(!head.result||head.result.done)&&proposal.id===id&&
       proposal.rev===proposal.base+1&&proposal.award.id===id&&proposal.award.rev===proposal.rev)
     c.add(proposal.award,'award:'+id)
     c.put(proposal,headKey).onsuccess=()=>confirm(proposal,proposal.award)
    }else if(proposal.done){
     requireEqual(head.result?.id===id&&prior.result?.rev===proposal.base)
     const done={id,gen,rev:proposal.base,done:true,totals:prior.result.totals}
     c.put(done,headKey).onsuccess=()=>confirm(done,prior.result)
    }else{
     requireEqual(!prior.result&&head.result?.prepare&&head.result.id===id&&head.result.award.signature===proposal.award.signature)
     c.add(proposal.award,'award:'+id)
     c.put(proposal,headKey).onsuccess=()=>confirm(proposal,proposal.award)
    }
   }catch(e){failure=e;try{tx.abort()}catch{}}
  }
 })
}
function exclusive(run){
 if(!root.navigator?.locks?.request)return Promise.reject(Error('Publisher exclusion unavailable'))
 return navigator.locks.request('lux-first-answer-v2-restore',{mode:'shared',signal:AbortSignal.timeout(6000)},()=>
   navigator.locks.request(publisherLock,{signal:AbortSignal.timeout(6000)},run))
}
async function settlePublisher(head){
 clearOwnProbe()
 if(!head||head.done){
  const bytes=get(inflightKey)
  if(bytes===null)return
  const pending=JSON.parse(bytes)
  const [id,gen,rev]=pending.key
  requireEqual(gen===get('sg-v2-active')&&Number.isSafeInteger(rev)&&rev>0)
  if(head?.done&&head.id===id&&head.gen===gen&&head.rev===rev){
   requireEqual((await ledger(id)).award?.rev===rev)
   verifiedPut(inflightKey,null)
   return
  }
  // A rejected first decision can only be replayed from a verified intent.
  // A bare marker, a mismatched record or a third image stops admission.
  const intent=pending.intent
  requireEqual(intent&&intent.id===id&&intent.rev===rev&&intent.gen===gen&&
   intent.base===(head?.rev||0)&&intent.base+1===rev&&intent.award.id===id&&intent.award.rev===rev&&
   [KEY,SAFETY,PET].every((k,i)=>get(k)===intent.before[i]))
  if(bytes.endsWith(" "))verifiedPut(inflightKey,JSON.stringify(pending))
  await ledger(id,intent,true)
  await settlePublisher(intent)
  return
 }
 if(head.prepare){
  const intent={...head,prepare:false}
  await ledger(intent.id,intent)
  return settlePublisher(intent)
 }
 barrier(KEY)
 const {before,after,rev,id,gen}=head
 const keys=[KEY,SAFETY,PET]
 for(const [i,k] of keys.entries())if(![before[i],after[i]].includes(get(k)))throw Error('Divergent reward participant: '+k)
 for(const [i,k] of keys.entries()){
  if(get(k)!==after[i]){requireEqual(get(k)===before[i]);verifiedPut(k,after[i])}
 }
 cachedEncoded=cachedRaw=parsedRaw=parsedState=null
 requireEqual(keys.every((k,i)=>get(k)===after[i]))
 await ledger(id,{base:rev,gen,done:true})
 verifiedPut(inflightKey,null)
}
async function verifyFinishBatch(ids,base){
 const api=await import('/assets/first-answer-store-v2.js')
 const gen=api.admitted()
 return api.startEvidence('control','readonly',null,(tx,resolve,reject,db)=>{
  const c=tx.objectStore('control')
  const a=c.get('activation'),m=c.get('maintenance'),h=c.get(headKey)
  const proofs=ids.map(id=>c.get('award:attempt:'+id))
  const timer=setTimeout(()=>{reject(Error('Finish proof unavailable'));try{tx.abort()}catch{}},3500)
  tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('Finish proof unavailable'))}
  tx.oncomplete=()=>{
   clearTimeout(timer)
   try{
    requireEqual(api.admitted()===gen&&a.result?.generation===gen&&a.result.phase==='active'&&m.result?.state==='idle'&&m.result.generation===gen&&h.result?.done&&h.result.rev===base&&h.result.gen===gen)
    requireEqual(proofs.every((p,i)=>p.result?.id==='attempt:'+ids[i]&&Number.isSafeInteger(p.result.rev)&&p.result.rev>0&&p.result.rev<=base))
    resolve()
   }catch(e){reject(e)}
  }
 })
}
// Automatic recovery never reruns scoring. Only the exact frozen intent can
// be replayed under the same exclusion, with a strict read before retry.
const transient=e=>['AbortError','UnknownError','InvalidStateError','TimeoutError'].includes(e?.name)
async function readDecision(id){
 for(const delay of [0,70,180]){
  if(delay)await new Promise(r=>setTimeout(r,delay))
  try{return await ledger(id)}catch(e){if(!transient(e)||delay===180)throw e}
 }
}
// Run under the existing restore + publisher locks. Never compact an
// unsettled projection, a divergent safety image or an archived (H1) key.
function admitPublisherImage(before,logical){
 const [raw,copy,pet]=before
 if(typeof raw!=='string'||raw.startsWith(PREFIX)||raw.length<512*1024)return
 barrier(KEY)
 requireEqual(!restoring&&!get(UNDO)&&!get(PROJECTION)&&get(inflightKey)===null)
 requireEqual(raw===logical&&(copy===null||hydrate(copy)===logical))
 const small=pack(logical)
 requireEqual(unpack(small)===logical)
 // A compact character may need twice the space of an ASCII character.
 if(2*small.length>=raw.length)return
 requireEqual(main()===raw&&safety()===copy&&get(PET)===pet)
 // Each write replaces only a representation of the SAME logical image.
 // A crash between writes leaves a decodable primary; never remove a key
 // to make space. Refuse the award if either readback fails.
 verifiedPut(KEY,small)
 barrier(SAFETY)
 requireEqual(main()===small&&safety()===copy)
 verifiedPut(SAFETY,small)
 requireEqual(main()===small&&safety()===small&&hydrate(main())===logical)
 before[0]=small;before[1]=small
 cachedEncoded=small;cachedRaw=logical
}
// A full partition must fail before compute() can project XP into memory.
// Probe with inert padding only. Under the publisher lock no other publisher
// can own this key. Never reserve by evicting a participant or a receipt.
const capacityProbe='sg-v2-capacity-probe:1'
function clearOwnProbe(){
 const value=get(capacityProbe)
 if(value===null)return
 requireEqual(/^ +$/.test(value))
 verifiedPut(capacityProbe,null)
}
function preflightPublisher(before){
 clearOwnProbe()
 const n=before.reduce((total,raw)=>total+(raw?.length||0),0)
 try{
  verifiedPut(capacityProbe,' '.repeat(n*2+4096))
 }finally{clearOwnProbe()}
 barrier(KEY)
 requireEqual([KEY,SAFETY,PET].every((k,i)=>get(k)===before[i])&&get(inflightKey)===null)
}
function writePublisherIntent(key,intent){
 const bytes=JSON.stringify({key,intent})
 const keys=[KEY,SAFETY,PET]
 let growth=0
 for(const [i,k] of keys.entries()){
  const a=intent.after[i],b=intent.before[i]
  if(a===b||a===null)continue
  growth+=Math.max(0,a.length-(b?.length||0))+(b===null?k.length:0)
 }
 // JSON whitespace keeps the existing recovery format usable after a stop.
 // Require space for the marker plus projected growth before ledger prepare.
 if(growth)verifiedPut(inflightKey,bytes+' '.repeat(growth*2))
 verifiedPut(inflightKey,bytes)
}
async function publishAward(id,identity,store,compute){
 requireEqual(typeof id==='string'&&id.length>0&&!!identity)
 const signature=JSON.stringify(identity)
 return exclusive(async()=>{
  let {head,award}=await readDecision(id)
  if(get(inflightKey)!==null||head&&!head.done){
   await settlePublisher(head)
   ;({head,award}=await ledger(id))
  }
  const base=head?.rev||0
  const before=[main(),safety(),get(PET)],logical=read(),disk=takePublisherBase(logical)
  requireEqual((disk.publisherRev||0)===base&&!get(UNDO)&&!get(PROJECTION))
  barrier(KEY)
  if(head)requireEqual(JSON.stringify(head.totals)===JSON.stringify(effects(logical,before[2],disk)))
  if(award){
   requireEqual(award.signature===signature&&award.rev<=base)
   return award.value
  }
  if(id.startsWith('finish:')){
   const ids=JSON.parse(id.substring(7))[3]
   requireEqual(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length)
   await verifyFinishBatch(ids,base)
  }
  admitPublisherImage(before,logical)
  pulse("preflight");
  preflightPublisher(before)
  const slot={primary:null,wallet:null,afterCommit:[]}
  let value
  requireEqual(!pendingBatch&&!projectionFailed)
  pendingBatch=slot
  try{
   value=store.persist.batch(()=>{
    store.setState({...disk,publisherRev:base+1,publisherLast:id})
    return compute()
   })
  }finally{pendingBatch=null}
  // Stage using the existing byte-exact H1 prefix validator. Noncanonical
  // or reordered input always uses the full archive round-trip validator.
  requireEqual(slot.primary)
  const staged=compactPrefixWrite(before[0],logical,slot.primary,true)
  const record=staged?staged.record:JSON.parse(slot.primary)
  requireEqual(record.state.publisherLast===id&&record.state.publisherRev===base+1)
  const encoded=staged?staged.encoded:enabled||before[0]?.startsWith(PREFIX)?projected(slot.primary,archive,record):slot.primary
  if(!staged)requireEqual(encoded===slot.primary||hydrate(encoded)===slot.primary)
  const after=[encoded,encoded.startsWith(PREFIX)?encoded:before[1],slot.wallet??before[2]]
  requireEqual([KEY,SAFETY,PET].every((k,i)=>get(k)===before[i]))
  const gen=get('sg-v2-active'),rev=base+1
  const totals=effects(slot.primary,after[2],record.state)
  const intent={base,rev,id,gen,before,after,award:{rev,id,signature,value,totals}}
  const key=[id,gen,rev]
  // The first durable marker must itself survive a stop before IDB prepare.
  pulse("marker");
  writePublisherIntent(key,intent)
  try{
  pulse("decision");
   await ledger(id,intent,true)
  pulse("apply");
   await settlePublisher(intent)
  }catch(error){
   if(!transient(error))throw error
   await new Promise(r=>setTimeout(r,80))
   const current=await readDecision(id)
   requireEqual(!current.head||current.head.rev===base||current.head.id===id&&current.head.rev===rev)
   await settlePublisher(current.head)
  }
  const check=await readDecision(id)
  // Cache only the precise verified physical image, not a live mutable object.
  requireEqual(main()===encoded&&safety()===after[1])
  cachedEncoded=encoded;cachedRaw=slot.primary
  requireEqual(check.head?.done&&check.head.rev===rev&&check.award?.signature===signature&&read()===slot.primary&&get(PET)===after[2])
  // Reuse only verified totals for UI. Never use this cache for marking or restore.
  displayImage=displaySnapshot=null
  try{
   const {today,daily}=record.state
   displaySnapshot=structuredClone({today,daily});displayImage=encoded
  }catch{} // An unsupported display cache falls back to the existing reader.
  if(encoded.length>before[0].length+262144)pulse('historyGrowth')
  pulse("committed");
  for(const f of slot.afterCommit)f()
  schedule()
  return value
 }).catch(e=>{pulse('publisherFailed',e);projectionFailed=true;root.__luxUnsavedStudyChanges=true;root.dispatchEvent(new CustomEvent('scholar:storage-status',{detail:{saved:false,unsaved:true,error:'Reward unverified. Reopen to reconcile.'}}));throw e})
}

  async function appliedAttempts(rows){
   const api=await import('/assets/first-answer-store-v2.js')
   await api.ensure()
   const gen=api.admitted()
   return api.startEvidence('control','readonly',null,(tx,yes,no,db)=>{
    const c=tx.objectStore('control')
    const head=c.get(headKey),proofs=rows.map(r=>c.get('award:attempt:'+r.attemptId))
    const timer=setTimeout(()=>{no(Error('Award read timeout'));try{tx.abort()}catch{}},3500)
    tx.onabort=()=>{clearTimeout(timer);no(tx.error||Error('Award check aborted'))}
    tx.oncomplete=()=>{
     clearTimeout(timer)
     try{
      const ids=new Set()
      requireEqual(gen===api.admitted())
      for(const [i,q] of proofs.entries())if(q.result){
       const row=rows[i],record=q.result
       requireEqual(record.id===row.awardIntent.id&&record.signature===JSON.stringify(row.awardIntent.signature)&&
        head.result?.gen===gen&&head.result.done&&record.rev<=head.result.rev)
       ids.add(record.id)
      }
      yes(ids)
     }catch(e){no(e)}
    }
   })
  }
  async function confirmChecked(rows){
   if(!rows.length)return true
   const api=await import('/assets/first-answer-store-v2.js')
   await api.ensure()
   const gen=api.admitted()
   return api.startEvidence('control','readonly',null,(tx,resolve,reject,db)=>{
    const c=tx.objectStore('control')
    const head=c.get(headKey),proofs=rows.map(r=>c.get('award:attempt:'+r.attemptId))
    const timer=setTimeout(()=>{reject(Error('Award evidence unavailable'));try{tx.abort()}catch{}},3500)
    tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('Award proof unavailable'))}
    tx.oncomplete=()=>{
     clearTimeout(timer)
     try{
      requireEqual(head.result?.gen===gen&&head.result.done&&gen===api.admitted()&&!get(inflightKey))
      for(const [i,p] of proofs.entries()){
       const r=rows[i],award=p.result
       requireEqual(award?.id==='attempt:'+r.attemptId&&award.rev<=head.result.rev)
       const [qid,subject,correct]=JSON.parse(award.signature)
       requireEqual(qid===r.questionId&&correct===r.correct&&(!r.subject||r.subject===subject))
      }
      resolve(true)
     }catch(e){reject(e)}
    }
   })
  }
  // Ownership transfer, not a replica of live state. A peer precheck
  // parses a private snapshot. Only the publisher may consume it once,
  // under its lock and after reading the identical logical bytes again.
  let peerSnapshot=null;
  function takePublisherBase(raw){
    const prior=peerSnapshot;peerSnapshot=null;
    return prior&&prior.raw===raw?prior.disk:JSON.parse(raw).state;
  }
  async function verifyPracticePeer(live,day){
   const raw=localStorage.getItem(KEY);
   const disk=raw===null?null:JSON.parse(raw)?.state;
   peerSnapshot=null;
   if(!disk)return false;
   const known=new Set((live.formalAttemptLog||[]).filter(r=>r.day===day).map(r=>r.attemptId));
   if((disk.formalAttemptLog||[]).some(r=>r.day===day&&r.attemptId&&!known.has(r.attemptId)))
     return await verifiedPeer(live,disk,day);
   if(raw.length<=8000000)peerSnapshot={raw,disk};
   return true;
  }
  async function verifiedPeer(live,disk,day){
   if(!Number.isSafeInteger(disk?.publisherRev)||disk.publisherRev<=(live.publisherRev||0)||disk.today!==day||live.today!==day)return false
   const known=new Map((live.formalAttemptLog||[]).filter(a=>a.day===day).map(a=>[a.attemptId,a]))
   const entries=(disk.formalAttemptLog||[]).filter(a=>a.day===day)
   if([...known].some(([id,a])=>!id||!entries.some(b=>b.attemptId===id&&b.questionId===a.questionId&&b.correct===a.correct)))return false
   const extra=entries.filter(a=>!known.has(a.attemptId))
   if(extra.length!==disk.publisherRev-(live.publisherRev||0)||extra.length>32)return false
   const proofs=await Promise.all(extra.map(a=>ledger('attempt:'+a.attemptId)))
   return new Set(proofs.map(p=>p.award?.rev)).size===extra.length&&proofs.every(({head,award},i)=>{
    if(!head?.done||head.rev!==disk.publisherRev||head.id!==disk.publisherLast||!award||award.rev<=(live.publisherRev||0)||award.rev>head.rev)return false
    const [q,s,correct]=JSON.parse(award.signature),row=extra[i]
    return q===row.questionId&&s===row.subject&&correct===row.correct
   })
  }
  async function walletCommit(id,identity,fn){
   await ready
   const adapter={persist:{batch:fn=>fn()},setState(state){
    const current=JSON.parse(read())
    localStorage.setItem(KEY,JSON.stringify({...current,state}))
   }}
   return publishAward('wallet:'+id,identity,adapter,fn)
  }
  async function initialise(){
    generation=get(EPOCH);
    if(get(inflightKey)!==null&&(!navigator.locks?.request||!get('sg-v2-active')||get(UNDO)||get('sg-v2-frozen')))throw Error('Publisher recovery required')
    if(get(PROJECTION))restoreProjection();
    if(get('sg-v2-restore-awards')&&!get(UNDO)){
      if(!navigator.locks?.request)throw Error('Award recovery requires exclusion')
      await navigator.locks.request('lux-first-answer-v2-restore',{mode:'exclusive',signal:AbortSignal.timeout(7000)},async()=>{
       const api=await import('/assets/first-answer-store-v2.js')
       await api.finishAwardRestore()
      })
    }
    if(get('sg-v2-active')&&!get(UNDO)&&!get('sg-v2-frozen')&&navigator.locks?.request)
      await exclusive(async()=>settlePublisher((await ledger('')).head));
    if(get(UNDO)!==null){
      if(!root.navigator?.locks?.request)throw Error("Recovery requires Web Locks");
      await root.navigator.locks.request(LOCK,{ifAvailable:true},lock=>{
        if(!lock)throw Error("Restore still active in another tab");
        const raw=get(UNDO);
        if(raw!==null)rollbackRestore(raw);
        generation=get(EPOCH);
      });
    }
    const raw=main(),copy=safety();
    if(isArchive(copy)&&!isArchive(raw))return conflict();
    if(isArchive(raw)){
      await reconcileArchive(raw);
    }
    // Hydration is required for H1 reads. Archival is optional maintenance
    // and should never delay access to the already verified logical state.
    schedule();
  }
  // A peer can compact an already verified logical snapshot into a new
  // H1 manifest after we boot. Never substitute [] or write from this read.
  // A different restore generation remains fenced until a fresh page.
  // Background compaction may replace H1 between the first read and
  // completion of the manifest request. Revalidate the latest pair without
  // writing anything; never cross a restore epoch or accept a missing row.
  let pendingRefresh=null;
  async function reconcileArchive(initial,sourceEpoch=generation){
    let raw=initial
    for(const delay of [0,100,400]){
      if(delay)await new Promise(r=>setTimeout(r,delay))
      if(restoring||get(UNDO)!==null||sourceEpoch!==get(EPOCH))return historyError()
      if(delay)raw=main()
      if(!isArchive(raw))return historyError()
      const id=physical(raw).archiveId
      const loaded=archive?.id===id?archive:await load(id)
      if(restoring||get(UNDO)!==null||sourceEpoch!==get(EPOCH))return historyError()
      if(main()!==raw||safety()!==raw)continue
      const prior=archive
      try{archive=loaded;decoded(raw);return}
      catch(error){archive=prior;throw error}
    }
    return historyError()
  }
  async function refreshArchive(){
    if(rescue||restoring||get(UNDO)!==null)return;
    // A stale peer may inspect a newly verified archive, but never adopts
    // its write epoch. barrier() still rejects every mutation by that peer.
    const sourceEpoch=get(EPOCH)
    const raw=main()
    if(!isArchive(raw)||raw===cachedEncoded)return
    if(pendingRefresh?.raw===raw&&pendingRefresh.sourceEpoch===sourceEpoch)return pendingRefresh.promise
    const pending={raw,sourceEpoch}
    pendingRefresh=pending
    pending.promise=reconcileArchive(raw,sourceEpoch).finally(()=>{if(pendingRefresh===pending)pendingRefresh=null})
    return pending.promise
  }
  // RAW rescue: read the physical primary/safety and both IDB stores without
  // creating an archive or migrating history. This also works when hydration
  // fails, allowing the parent to keep every still-readable recovery source.
  async function rawArchiveSnapshot(){
    const primary=main(),backup=safety(),required=isArchive(primary)||isArchive(backup);
    let snapshot={status:required?"unavailable":"not-required",rows:[],orders:[]};
    try{
      const data=await transact("readonly",false,(rows,orders,done)=>done({rows:rows.getAll(),orders:orders.getAll()}));
      snapshot={status:"ok",rows:data.rows.result,orders:data.orders.result};
    }catch(error){snapshot.error=String(error?.message||error)}
    return {primary,safety:backup,required,...snapshot,stable:primary===main()&&backup===safety()};
  }
  Storage.prototype.getItem=function(key){
    if(this===root.localStorage&&pendingBatch){
     if(String(key)===KEY&&pendingBatch.primary!==null)return pendingBatch.primary
     if(String(key)===PET&&pendingBatch.wallet!==null)return pendingBatch.wallet
    }
    // If a provider still refuses undo writes, expose only the old image
    // to readers. Hydration remains gated and all writes remain blocked.
    if(this===root.localStorage&&protectedKey(String(key))){
      const pending=get(UNDO);
      if(pending!==null){
        const old=restoreBefore(pending);
        if(old.has(String(key)))return String(key)===KEY?hydrate(old.get(KEY)):old.get(String(key));
      }
    }
    if(this===root.localStorage&&!compatible&&(String(key)===KEY||String(key)===SAFETY))return conflict();
    return this===root.localStorage&&String(key)===KEY?read():nativeGet.call(this,key);
  };
  Storage.prototype.setItem=function(key,value){
    if(this===root.localStorage&&[KEY,SAFETY,PET].includes(String(key))&&get(inflightKey)!==null)throw Error('Awaiting verified reward')
    if(this===root.localStorage&&protectedKey(String(key))&&(projectionFailed||get(PROJECTION)))throw Error('Unresolved projection')
    if(this===root.localStorage&&pendingBatch){
     barrier(String(key))
     if(String(key)===KEY){pendingBatch.primary=String(value);return}
     if(String(key)===PET){pendingBatch.wallet=String(value);return}
    }
    if(this===root.localStorage&&String(key)===PET&&get('sg-v2-active'))throw Error('Wallet requires a verified publisher')
    if(this===root.localStorage)barrier(String(key));
    if(this===root.localStorage&&!compatible&&(String(key)===KEY||String(key)===SAFETY))return conflict();
    return this===root.localStorage&&String(key)===KEY?write(String(value)):nativeSet.call(this,key,value);
  };
  if(compatible&&gate){
    Storage.prototype.removeItem=function(key){
      if(this===root.localStorage)barrier(String(key));
      return removeNative.call(this,key);
    };
    Storage.prototype.clear=function(){
      if(this===root.localStorage)barrier(KEY);
      return gate.clear.call(this);
    };
  }
  if(!compatible&&!gate){
    const remove=Storage.prototype.removeItem,clear=Storage.prototype.clear;
    Storage.prototype.removeItem=function(key){if(this===root.localStorage&&(String(key)===KEY||String(key)===SAFETY))return conflict();return remove.call(this,key)};
    Storage.prototype.clear=function(){if(this===root.localStorage)return conflict();return clear.call(this)};
  }
  const ready=compatible?initialise():Promise.reject(Error("Incompatible Scholar release; retry without clearing data"));
  // The application and Maths player both await this promise. Paint a
  // status independently of their module execution and DOMContentLoaded.
  if(!rescue&&compatible&&root.document?.createElement&&typeof setTimeout==='function'){
    let status;
    const timer=setTimeout(()=>{
      if(!root.document.documentElement)return;
      status=root.document.createElement('div');
      status.id='lux-history-pending';status.setAttribute('role','status');
      status.style.cssText='position:fixed;inset:0;z-index:2147483646;background:#fff8e8;color:#17283b;padding:2rem;font:1.15rem system-ui';
  pulse("loading");
      status.textContent='Checking your saved answers. Please keep this page open. If the check fails, you can retry without clearing data.';
      root.document.documentElement.append(status);
    },1200);
    const clear=()=>{clearTimeout(timer);status?.remove()};
    ready.then(clear,clear);
  }
  // Register a handler immediately; consumers still receive the original rejection.
  ready.catch(e=>{
    root.__luxHistoryArchiveError=e;
    const show=()=>{
      if(!root.document?.documentElement||root.document.getElementById("lux-history-retry"))return;
      const box=root.document.createElement("div");box.id="lux-history-retry";box.setAttribute("role","alert");
      box.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#fff8e8;color:#17283b;padding:2rem;overflow:auto";
      const text=root.document.createElement("p");text.textContent="Saved answer history is temporarily unavailable. No progress has been deleted. Retry without clearing storage.";
      const tag=root.document.createElement("strong");
      tag.textContent="History check "+(typeof startupLabel==='function'?startupLabel(e):'–')+" · "+(pulse.code?.(true)||'–');
      box.append(tag);
      const retry=root.document.createElement("button");retry.textContent="Retry loading saved progress";retry.onclick=()=>{const u=new URL(root.location.href);u.searchParams.set("luxRelease",release);u.searchParams.set("luxRetry",Date.now());root.location.replace(u.href)};
      const backup=root.document.createElement("a");backup.href="/emergency-backup.html";backup.textContent="Emergency read-only backup";
      box.append(text,retry,root.document.createElement("p"),backup);root.document.documentElement.append(box);
    };
    if(!rescue){if(root.document?.documentElement)show();else root.document?.addEventListener("DOMContentLoaded",show,{once:true});if(!compatible)root.setInterval?.(show,500)}
  });
  if(compatible&&!rescue)root.addEventListener?.("storage",event=>{
    if(event.key===KEY&&isArchive(event.newValue))
      void ready.then(refreshArchive).catch(()=>{/* reads remain fail-closed; recheck via ready */});
  });
  root.__luxPrimaryProgressCodec=Object.freeze({dailyPresentation,withProjectionLock:exclusive,pack,unpack,get ready(){return ready.then(refreshArchive)},release,commitRestore,afterAward:f=>pendingBatch?.afterCommit?pendingBatch.afterCommit.push(f):f(),walletCommit,verifiedPeer,verifyPracticePeer,appliedAttempts,confirmChecked,projecting:()=>!!pendingBatch?.afterCommit,publishAward,commitProjection:project,assertBalanceBase,
    enable(){enabled=true},disable(){enabled=false},
    isCompact(){return main()?.startsWith(PREFIX)===true},
    nativeLength(){return main()?.length||0},
    archiveInfo(){return {id:archive?.id||null,archived:archive?.ids.length||0}},
    rawArchiveSnapshot,
    rawArchiveStillCurrent(snapshot){return snapshot?.primary===main()&&snapshot?.safety===safety()},
    async archiveNow(){
      await ready;
      if(migrating)await migrating;
      if(!migrating)migrating=migrate().finally(()=>{migrating=null});
      await migrating
    }
  });
})(globalThis);
