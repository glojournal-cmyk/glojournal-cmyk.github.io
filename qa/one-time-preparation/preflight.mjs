// Only after explicit owner permission. No file access or remote stage here.
// Use a fresh browser and a verified, immutable local Cloudflare package.
import fs from 'node:fs'
import path from 'node:path'
export async function preflight(browser,root,bytes,date){
 const host='https://garden-study-cc83b38-6b20.glo-journal.workers.dev'
 const c=await browser.newContext({serviceWorkers:'block',timezoneId:'Europe/London',offline:true})
 try{
  root=fs.realpathSync(root)
  await c.routeWebSocket('**/*',s=>s.close())
  await c.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==host||r.request().method()!=='GET')return r.abort()
   const f=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname))
   if(!f.startsWith(root+'/')||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()||fs.realpathSync(f)!==f)return r.abort()
   return r.fulfill({path:f})
  })
  if(bytes.length>128*1024*1024)throw Error()
  const p=await c.newPage()
  if(date)await p.clock.setFixedTime(new Date(date))
  await p.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
  await p.goto(host+'/')
  await p.waitForFunction(()=>window.__luxAppReady&&__luxStore.persist.hasHydrated())
  return await p.evaluate(async text=>{
   let step='format'
   try{
    const check=x=>{if(!x)throw Error()}
    const raw=JSON.parse(text,(k,v)=>{check(!['constructor','__proto__','prototype'].includes(k));return v})
    check(!raw.warnings?.length&&raw.audit?.completeHistoricalEvidence===true)
    const mod=await import('/assets/study-once.js'),f=mod.convert(raw),s=f.state
    const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
    const same=(a,b)=>check(canonical(a)===canonical(b))
    const src=raw.sources,entries=src.localStorageEntries
    step='source'
    const persisted=src.persistedScholarRaw||entries['lux-scholar-garden-v1']
    const disk=persisted?JSON.parse(persisted.startsWith('LUX-PROGRESS-LZW1:')?__luxPrimaryProgressCodec.unpack(persisted):persisted).state:null
    const attrs='xp latinXp frenchXp physXp chemXp bioXp engXp bodyXp unlockedOutfits unlockedScenes medals collectibles dailyCompleteAwarded recoveryAwarded mastery mistakes repetitionSchedule'.split(' ')
    const maps='topicStats skillStats reviews seenCorrect dailyTopicAttemptsByDay dailyVocabByDay dailyCurriculumEvidenceByDay recoveryVocabByDay recoveryTaskByDay'.split(' ')
    function preserve(from,to){
     for(const k of attrs)if(from[k]!=null)same(from[k],to[k])
     for(const k of maps)for(const [id,v] of Object.entries(from[k]||{}))same(v,to[k]?.[id])
     const rows=new Map(to.formalAttemptLog.map(a=>[a.attemptId,a]))
     check(rows.size===to.formalAttemptLog.length)
     for(const a of from.formalAttemptLog||[]){
      const b=rows.get(a.attemptId||a.id)
      check(b)
      for(const k of Object.keys(a))if(k!=='id'||a.id!==b.attemptId)same(a[k],b[k])
     }
     for(const [d,row] of Object.entries(from.dailyLog||{}))same(row,to.dailyLog?.[d])
     if(from.daily?.length)same(from.daily,from.today===to.today?to.daily:to.dailyLog?.[from.today]?.tasks)
    }
    for(const source of [src.liveState,disk])if(source)preserve(source,s)
    const extra=src.indexedDbAnswerJournal.records.map(r=>r.entry||r)
    extra.push(...JSON.parse(entries['lux-marked-answer-fallback-v1']||'[]'))
    for(const k of Object.keys(entries))if(/^lux-(first-answer-v2|activity-v2):/.test(k))extra.push(JSON.parse(entries[k]))
    preserve({formalAttemptLog:extra},s)
    const archive=src.permanentFormalHistoryArchive
    if(archive?.rows?.length)preserve({formalAttemptLog:archive.rows.map(row=>row.entry)},s)
    step='isolated-import'
    const api=await import('/assets/first-answer-store-v2.js')
    await api.ensure()
    check((await __luxStore.getState().importProgress(JSON.stringify(f))).ok)
    await api.verifyActive()
    step='readback'
    const saved=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state
    mod.verifyLearning(s)
    preserve(s,saved)
    same(f.petCompanion,JSON.parse(localStorage.getItem('lux-pet-companion-v1')))
    const plans=await import('/assets/daily-v3-recovery-backup-20261206.js')
    same(f.v3RecoveryPlans,plans.exportV3RecoveryPlans(localStorage))
    if(f.topicLearning)same(f.topicLearning,JSON.parse(localStorage.getItem('lux-topic-learning-v1')))
    return {ok:true}
   }catch{return {ok:false,step}}
  },new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 }catch{return {ok:false,step:'isolated-environment'}}finally{await c.close()}
}
