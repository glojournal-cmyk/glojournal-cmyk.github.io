// Parent-directed XP-only recovery runs inside the active Scholar app.
// The recovery code carries a verified XP floor and two truncated SHA-256
// fingerprints of existing attempts. No learner data or code is shipped here.
(function installScholarPlainImportEntry() {
  if (typeof document === 'undefined' || globalThis.__gloriaPlainImportEntryInstalled) return;
  globalThis.__gloriaPlainImportEntryInstalled = true;
  const KEY='lux-scholar-garden-v1';
  const evidence=state=>Array.isArray(state?.formalAttemptLog)?state.formalAttemptLog:[];
  const key=e=>e?.attemptId&&e?.at&&e?.questionId?JSON.stringify([e.attemptId,e.at,e.questionId]):null;
  function parseCode(input){
    const m=String(input||'').trim().match(/^LUX1:([1-9][0-9]{0,8}):([a-f0-9]{24}):([a-f0-9]{24})$/i);
    if(!m||m[2].toLowerCase()===m[3].toLowerCase())throw Error('Invalid level recovery code.');
    return {xp:Number(m[1]),hashes:new Set([m[2].toLowerCase(),m[3].toLowerCase()])};
  }
  async function fingerprint(value){
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);
  }
  async function matches(state,hashes){
    const found=new Set();
    const rows=evidence(state);
    for(let i=0;i<rows.length&&found.size<hashes.size;i+=32){
      const keys=rows.slice(i,i+32).map(key).filter(Boolean);
      const digests=await Promise.all(keys.map(fingerprint));
      for(const hash of digests)if(hashes.has(hash))found.add(hash);
    }
    return found.size===hashes.size;
  }
  const stored=()=>JSON.parse(localStorage.getItem(KEY)||'null')?.state;
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let running=false;
  async function repair(input){
    if(running)return;
    running=true;
    try{
      const {xp,hashes}=parseCode(input);
      const store=window.__luxStore;
      if(!store?.getState||!store?.setState||store.persist?.hasHydrated?.()===false)
        throw Error('Open Scholar in the original app and let the saved progress load first.');
      const before=store.getState(),disk=stored();
      if(!disk||!Number.isFinite(before.xp)||!Number.isFinite(disk.xp))
        throw Error('No usable saved progress on this device.');
      if(!await matches(before,hashes)||!await matches(disk,hashes))
        throw Error('Recovery code does not match two saved answers on this device. Nothing changed.');
      if(evidence(store.getState())!==evidence(before))
        throw Error('Answers changed during verification. Please try again.');
      const target=Math.max(xp,before.xp,disk.xp,store.getState().xp);
      if(!window.confirm('Keep all existing answers and restore total XP to at least '+target+'?'))return;
      const latest=store.getState();
      if(evidence(latest)!==evidence(before))
        throw Error('Answers changed. Please try again.');
      // Only XP is modified; never import an old snapshot or add fake answers.
      if(latest.xp<target)store.setState({xp:target});
      // Allow an existing debounced save to settle. No deletion or quota bypass.
      for(let i=0;i<12;i++){
        const saved=stored();
        if(saved?.xp>=target&&store.getState().xp>=target&&
           evidence(saved).length>=evidence(disk).length&&await matches(saved,hashes)){
          window.alert('Level restored and saved: '+saved.xp+' XP. Return to Home.');
          return;
        }
        await sleep(250);
      }
      throw Error('XP could not be verified in device storage. Do not reset or clear data.');
    }catch(error){window.alert(String(error?.message||error));}
    finally{running=false;}
  }
  document.addEventListener('click', event => {
    if (!/^\/scholar\/?$/.test(location.pathname)) return;
    const button=event.target?.closest?.('button');
    if (!button || button.textContent?.trim() !== 'Import progress') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(typeof window.confirm==='function'&&typeof window.prompt==='function'&&window.confirm('Restore level ONLY using a parent recovery code? OK = level recovery; Cancel = normal JSON import.')){
      const input=window.prompt('Paste the private parent level recovery code. No backup file is needed.');
      if(input!==null)void repair(input);
      return;
    }
    window.location.assign('/import-progress.html');
  },true);
})();
