// Owner-authorized recovery of documented permanent unlocks, 26/28 Oct backups.
// No full learner records, names, answers, currencies or mutable care ledgers.
(function(root){
 const MAIN="lux-scholar-garden-v1",PET="lux-pet-companion-v1";
 const floors={
 unlockedOutfits:["day","companion-moss-hornling","companion-moon-puff","library","blazer","companion-inkling","spring","pe","pinafore","breton","companion-sprig-dragon","companion-pebble-wisp","rugby","winter","house-tweed","lab-coat","stola","garden-party","festival-halloween"],
 unlockedScenes:["dusk","classroom","courtyard","garden","dusk-court","library-hall","form-room","festival-scene-halloween"],
 collectibles:["herb","garden-within","riviere-notes","lunar-bloom","lily-renewal","compass","bench","lantern","roses"],
 medals:["first-steps","latin-explorer","french-explorer","language-star","brighter-you"]
 };
 const object=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
 const established=s=>object(s)&&Number.isFinite(s.xp)&&s.xp>0&&Array.isArray(s.daily)&&(s.formalAttemptLog?.length||s.studyDays?.length||s.history?.length||Object.keys(s.dailyLog||{}).length);
 function patch(s){const result={};for(const [k,ids] of Object.entries(floors)){
  if(!Array.isArray(s[k])&&s[k]!=null)continue;
  const old=s[k]||[],next=[...new Set([...old,...ids])];if(next.length!==old.length||!Array.isArray(s[k]))result[k]=next;
 }return result}
 function petPatch(p){
  if(!object(p)||["petLevels","unlockedSecrets","careByPet","mpLedger"].some(k=>p[k]!==undefined&&!object(p[k])))return null;
  if(p.masteryPoints!==undefined&&(!Number.isFinite(p.masteryPoints)||p.masteryPoints<0))return null;
  if(p.mpTransactions!==undefined&&!Array.isArray(p.mpTransactions))return null;
  if(Object.values(p.petLevels||{}).some(n=>!Number.isInteger(n)||n<1||n>10))return null;
  return {...p,unlockedSecrets:{...p.unlockedSecrets,"snow-owl":true},petLevels:{...p.petLevels,"snow-owl":Math.max(2,p.petLevels?.["snow-owl"]||1),"pebble-wisp":Math.max(2,p.petLevels?.["pebble-wisp"]||1)}};
 }
 function update(storage,key,raw,next){const encoded=JSON.stringify(next);if(encoded===raw)return true;if(storage.getItem(key)!==raw)return false;storage.setItem(key,encoded);return storage.getItem(key)===encoded}
 function restore(storage,store){
  let main="not-ready",pet="not-ready";
  try{
   const raw=storage.getItem(MAIN),record=JSON.parse(raw||"null"),s=record?.state;
   if(!established(s))return {main,pet};
   const active=store?.getState?.();
   if(store&&(!established(active)||store.persist?.hasHydrated?.()===false))return {main,pet};
   if(active){
    const p=patch(active);if(Object.keys(p).length)store.setState(p);
    const saved=JSON.parse(storage.getItem(MAIN)||"null")?.state;
    main=established(saved)&&Object.keys(patch(saved)).length===0?"restored":"not-saved";
   }else{
    const p=patch(s);main=Object.keys(p).length?update(storage,MAIN,raw,{...record,state:{...s,...p}})?"restored":"not-saved":"restored";
   }
  }catch{main="not-saved"}
  try{
   const s=JSON.parse(storage.getItem(MAIN)||"null")?.state;if(!established(s))return {main,pet};
   const raw=storage.getItem(PET),p=JSON.parse(raw||"{}"),next=petPatch(p);
   if(!next)pet="invalid-wallet";
   else pet=update(storage,PET,raw,next)?"restored":"not-saved";
  }catch{pet="not-saved"}
  return {main,pet}
 }
 if(typeof module!=="undefined"&&module.exports)module.exports={restore,patch,petPatch};
 // Legacy single-owner grants have no verified attempt ID on a new origin.
 // Never copy those defaults into a receiver profile. Retain actual entitlements.
 if(!root||!root.localStorage||root.__luxArchiveReleaseGate||root.__luxPrimaryProgressCodec?.publishAward)return;
 const run=()=>{root.__luxEarnedRewardsRecovery20261206=restore(root.localStorage,root.__luxStore)};
 run();
 if(root.addEventListener){
  root.addEventListener("lux:app-ready",run);
  root.addEventListener("pageshow",run);
 }
})(typeof window==="undefined"?null:window);
