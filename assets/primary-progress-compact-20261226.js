// Lossless, versioned storage representation for the existing Scholar primary.
// Installed before any primary reader. Ordinary JSON remains unchanged until
// verified recovery explicitly enables compaction after a real quota failure.
// No history fields are omitted, no question/score logic is involved.
(function(root){
  "use strict";
  const KEY="lux-scholar-garden-v1",SAFETY=KEY+"-compact-safety-v1";
  const PREFIX="LUX-PROGRESS-LZW1:",MAX=32736,MAX_BYTES=64*1024*1024;
  function pack(raw){
    const bytes=new TextEncoder().encode(raw);
    if(bytes.length>MAX_BYTES)throw Error("Primary progress exceeds compact codec limit");
    const dict=new Map(),codes=[];let next=256,prefix=bytes[0];
    for(let i=1;i<bytes.length;i++){
      const ch=bytes[i],key=prefix*256+ch,seen=dict.get(key);
      if(seen!==undefined){prefix=seen;continue}
      codes.push(prefix);
      if(next<MAX)dict.set(key,next++);else{dict.clear();next=256}
      prefix=ch;
    }
    if(bytes.length)codes.push(prefix);
    let encoded="";
    for(let i=0;i<codes.length;i+=8192)encoded+=String.fromCharCode(...codes.slice(i,i+8192).map(c=>c+32));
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
  if(root.__luxPrimaryProgressCodec)return;
  const nativeGet=Storage.prototype.getItem,nativeSet=Storage.prototype.setItem;
  const main=()=>nativeGet.call(localStorage,KEY),safety=()=>nativeGet.call(localStorage,SAFETY);
  let enabled=false,cachedEncoded=null,cachedRaw=null;
  const decoded=raw=>{
    if(raw===cachedEncoded)return cachedRaw;
    const result=unpack(raw);cachedEncoded=raw;cachedRaw=result;return result;
  };
  const conflict=()=>{
    root.__luxStoreQuotaFailed=true;root.__luxUnsavedStudyChanges=true;
    throw new DOMException("Concurrent legacy Scholar write; compact progress preserved. Reopen after reconciliation.","QuotaExceededError");
  };
  function read(){
    const raw=main(),copy=safety();
    // An older cached tab cannot decode this representation. Its plain write
    // must never overwrite the independently verified compact safety copy.
    if(copy?.startsWith(PREFIX)&&!raw?.startsWith(PREFIX)&&raw!==decoded(copy))return conflict();
    return decoded(raw);
  }
  function preserves(previous,next){
    const a=JSON.parse(previous)?.state,b=JSON.parse(next)?.state;
    if(!a||!b)return false;
    const ids=new Map((b.formalAttemptLog||[]).map(e=>[e.attemptId,e]));
    if((a.formalAttemptLog||[]).some(e=>e.attemptId&&(!ids.has(e.attemptId)||
      Object.keys(e).some(k=>JSON.stringify(e[k])!==JSON.stringify(ids.get(e.attemptId)[k])))))return false;
    if(Number(b.xp)<Number(a.xp))return false;
    for(const k of ["unlockedOutfits","unlockedScenes","collectibles","medals"])
      if((a[k]||[]).some(v=>!(b[k]||[]).includes(v)))return false;
    return true;
  }
  function write(value){
    const old=main(),oldCopy=safety();
    if(!enabled&&!old?.startsWith(PREFIX)&&!oldCopy?.startsWith(PREFIX)){
      nativeSet.call(localStorage,KEY,value);return;
    }
    const prior=read();
    if(prior===value&&old?.startsWith(PREFIX)&&oldCopy===old)return;
    if(prior&&prior!==value&&!preserves(prior,value))return conflict();
    const encoded=pack(value);
    if(unpack(encoded)!==value)throw Error("Compact primary round-trip mismatch");
    // Atomic replacement of primary; never delete old raw to make room.
    // Safety copy protects against a stale pre-codec tab writing its old JSON.
    nativeSet.call(localStorage,KEY,encoded);
    if(main()!==encoded)throw Error("Compact primary write verification failed");
    try{
      nativeSet.call(localStorage,SAFETY,encoded);
      if(safety()!==encoded)throw Error("Compact safety verification failed");
    }catch(error){
      // If the safety write cannot be verified, restore the prior primary
      // where possible. The previous safety copy was never intentionally removed.
      if(old!==null)try{nativeSet.call(localStorage,KEY,old)}catch{}
      throw error;
    }
    cachedEncoded=encoded;cachedRaw=value;
  }
  Storage.prototype.getItem=function(key){
    return this===root.localStorage&&String(key)===KEY?read():nativeGet.call(this,key);
  };
  Storage.prototype.setItem=function(key,value){
    return this===root.localStorage&&String(key)===KEY?write(String(value)):nativeSet.call(this,key,value);
  };
  root.__luxPrimaryProgressCodec=Object.freeze({pack,unpack,
    enable(){enabled=true},disable(){enabled=false},
    isCompact(){return main()?.startsWith(PREFIX)===true},
    nativeLength(){return main()?.length||0}
  });
})(globalThis);
