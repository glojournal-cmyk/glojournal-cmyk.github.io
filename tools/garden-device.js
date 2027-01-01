(()=>{
'use strict'
const origin='https://scholars-garden-study-6b20.vercel.app'
if(location.origin!==origin)return
const key='sg-study-entry-1',main='lux-scholar-garden-v1',pet='lux-pet-companion-v1'
const get=k=>localStorage.getItem(k)
const active=()=>get(key)==='confirmed'&&!!get('sg-v2-active')&&!!get(main)

const style=document.createElement('style')
style.textContent='html:not(.sg-start-open) body{visibility:hidden!important}#sg-onboard{visibility:visible!important;font:16px/1.55 system-ui,sans-serif;color:#15352d;background:#faf9f2;border:none;border-radius:20px;width:min(88vw,520px);padding:24px;box-sizing:border-box}#sg-onboard::backdrop{background:#11352e}#sg-onboard h1{font:600 26px Georgia,serif;margin:12px 0}#sg-onboard button{font:inherit;color:white;background:#195441;padding:12px 16px;border:0;border-radius:10px}#sg-onboard button:disabled{opacity:.45}#sg-onboard input[type=file]{display:block;max-width:100%;padding:12px 0}#sg-onboard p{margin:12px 0}#sg-onboard label{display:block;margin:16px 0}#sg-onboard small{letter-spacing:2px;color:#6a5826}'
if(!active())document.head.append(style)
const require=x=>{if(!x)throw Error('Unable to verify')}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const attrs=['xp','latinXp','frenchXp','physXp','chemXp','bioXp','engXp','bodyXp','unlockedOutfits','unlockedScenes','medals','collectibles']
// The source file is immutable. Never echo JSON or exception text.
const fail=code=>{throw Object.assign(Error('Import not verified'),{reason:code})}
const eq=(a,b)=>a===b||!!(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&eq(a[k],b[k])))
function validate(text){
 let f
 try{f=JSON.parse(text)}catch{fail('F03')}
 if(!f||f.app!=='lux-scholar-garden'||f.version!==10)fail('F04')
 const s=f.state,w=f.petCompanion
 if(!s||!Number.isFinite(s.xp)||s.xp<0||!Array.isArray(s.daily)||!s.dailyLog)fail('F05')
 if(!Array.isArray(s.formalAttemptLog)||!s.formalAttemptLog.length)fail('F06')
 if(f.backupWarnings?.length)fail('F07')
 if(f.publisher||s.publisherRev||f.publisherProofRequired)fail('F08')
 if(!w||!Number.isFinite(w.masteryPoints)||w.masteryPoints<0)fail('F09')
 if(f.petWalletBackup){
  let wallet
  try{wallet=JSON.parse(f.petWalletBackup.raw)}catch{fail('F10')}
  if(!eq(wallet,w))fail('F10')
 }
 const ids=new Map(),rows=[]
 for(const r of s.formalAttemptLog){
  if(!r||typeof r!=='object'||Array.isArray(r))fail('F11')
  if(r.attemptId){
   if(ids.has(r.attemptId)){
    if(!eq(ids.get(r.attemptId),r))fail('F12')
    continue
   }
   ids.set(r.attemptId,r)
  }
  rows.push(r)
 }
 s.formalAttemptLog=rows
 return f
}
function verify(f){
 const saved=JSON.parse(get(main)).state,s=f.state
 for(const k of attrs)if(Object.hasOwn(s,k)){
  if(Array.isArray(s[k]))require(Array.isArray(saved[k])&&s[k].every(row=>saved[k].some(x=>same(x,row))))
  else require(same(saved[k],s[k]))
 }
 const rows=new Map(saved.formalAttemptLog.map(r=>[r.attemptId,r]))
 for(const row of s.formalAttemptLog){
  const actual=rows.get(row.attemptId)
  require(actual&&Object.keys(row).every(k=>same(row[k],actual[k])))
 }
 require(same(JSON.parse(get(pet)),f.petCompanion))
 for(const [k,name] of [['lux-assessment-v1','assessmentProgress'],['lux-maths-draft-v1','mathsDrafts']]){
  if(f[name]!=null)require(same(JSON.parse(get(k)),f[name]))
 }
 require(!get('lux-restore-undo-v1')&&!get('sg-v2-publishing')&&get('sg-v2-active'))
}
const baseline='sg-study-source-proof-1',freeze='sg-v2-frozen'
async function sourceProof(file){
 // Omit only the export clock and derived rolling report; never drop learning rows.
 const {exportedAt,recent30Days,...source}=file
 const bytes=new TextEncoder().encode(JSON.stringify(source,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x))
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
}
function quarantine(){
 if(document.getElementById('sg-diverged'))return
 const d=document.createElement('dialog')
 d.id='sg-diverged'
 d.textContent='舊版紀錄有變或無法核對。新版已暫停。請保留兩邊 App、原檔及新匯出檔，勿再作答、重設、覆蓋或合併。'
 d.oncancel=e=>e.preventDefault()
 document.documentElement.append(d);d.showModal()
}
function parent(){
 if(get(freeze)!==null||!get(baseline))return quarantine()
 if(get('sg-once-expiry-notice')){window.alert('已啟用，但未收到轉移關閉確認。請保留備份，轉移服務最遲 30 分鐘後自動關閉。');localStorage.removeItem('sg-once-expiry-notice')}
 const b=document.createElement('button')
 b.id='sg-source-check';b.textContent='家長核對舊版'
 b.style.cssText='position:fixed;right:8px;bottom:8px;z-index:2147483647!important;display:block!important;visibility:visible!important;pointer-events:auto!important;background:white;color:black;padding:5px'
 document.documentElement.append(b)
 b.onclick=()=>{
  const d=document.createElement('dialog')
  d.innerHTML='<p>先停止兩邊作答。選取舊版最新正常匯出檔，只核對，不匯入。不同時會暫停新版。不可使用 Emergency RAW。</p><input type="file" accept=".json"><p role="status"></p><button>關閉</button>'
  document.documentElement.append(d);d.showModal()
  d.querySelector('button').onclick=()=>{d.close();d.remove()}
  d.querySelector('input').onchange=async e=>{
   const f=e.target.files[0],out=d.querySelector('[role=status]')
   if(!f)return
   e.target.disabled=true
   try{
    require(f.size>0&&f.size<64*1024*1024)
    const x=validate((await readFile(f)).replace(/^\uFEFF/,''))
    const hash=await sourceProof(x)
    if(hash===get(baseline)&&!get(freeze)){out.textContent='與原檔一致。只代表這份檔案，無法偵測未匯出的離線作答。';return}
    await navigator.locks.request('lux-first-answer-v2-restore',()=>navigator.locks.request('lux-restore-transaction-v1',()=>{
     localStorage.setItem(freeze,'source-diverged')
     require(get(freeze)==='source-diverged')
    }))
    d.close();quarantine()
   }catch{out.textContent='無法確認，請停止使用兩邊並保留所有檔案。'}
  }
 }
}
if(active()){
 window.addEventListener('storage',e=>{if(e.key===freeze&&e.newValue)quarantine()})
 const mountParent=()=>{if(document.body&&!document.getElementById('sg-source-check'))parent()}
 window.addEventListener('lux:app-ready',()=>setTimeout(mountParent,0))
 window.addEventListener('load',()=>setTimeout(mountParent,1000),{once:true})
 window.addEventListener('pageshow',()=>{if(get(freeze))setTimeout(quarantine,0)})
}

if(active())return
function show(){
 const dlg=document.createElement('dialog')
 dlg.id='sg-onboard'
 dlg.innerHTML='<small>GARDEN STUDY · 私人裝置</small><h1>Garden Study</h1><p role="status">請從 iPad 主畫面開啟 Garden Study。</p><strong style="font: bold 20px monospace;display:block;overflow-wrap:anywhere"></strong>'
 document.documentElement.append(dlg);dlg.oncancel=e=>e.preventDefault();dlg.showModal()
 if(!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)return
 const msg=dlg.querySelector('p'),tag=dlg.querySelector('strong')
 let bytes,original
 const keep=()=>{msg.textContent='已保留現有資料。請勿重設或重新匯入。';tag.textContent=''}
 const waiting=()=>{msg.textContent='首次授權：請將此畫面私下傳給家長的 dot。授權後會自動接收，無需選檔或輸入密碼。'}
 async function pair(){
  msg.textContent='正在核對此裝置…'
  const current=window.__luxStore.getState()
  if(get(freeze)||get('lux-restore-undo-v1')||get('sg-v2-publishing')||get(key)&&!/^pending:[a-f0-9]{64}$/.test(get(key)))return keep()
  if(!get(key)&&(current.xp||current.publisherRev||current.formalAttemptLog?.length||current.history?.length||get('lux-restore-generation-v1')||JSON.parse(get(pet)||'null')?.masteryPoints||get('lux-assessment-v1')||get('lux-maths-draft-v1')))return keep()
  const db=await new Promise((resolve,reject)=>{
   const q=indexedDB.open('garden-private-binding-v1',1)
   q.onupgradeneeded=()=>q.result.createObjectStore('credentials')
   q.onerror=q.onblocked=()=>reject(Error())
   q.onsuccess=()=>resolve(q.result)
  })
  const access=value=>new Promise((resolve,reject)=>{
   const t=db.transaction('credentials',value?'readwrite':'readonly'),o=t.objectStore('credentials')
   const q=value?o.add(value,'identity'):o.get('identity')
   t.oncomplete=()=>resolve(q.result);t.onabort=t.onerror=()=>reject(Error())
  })
  let keys
  try{
   keys=await access()
   if(!keys){
    const fresh=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},false,['encrypt','decrypt'])
    await access(fresh);keys=await access()
   }
  }finally{db.close()}
  const der=await crypto.subtle.exportKey('spki',keys.publicKey)
  const pub=btoa(String.fromCharCode(...new Uint8Array(der)))
  const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',der)),x=>x.toString(16).padStart(2,'0')).join('').slice(0,24)
  let delay=2500
  while(!active()&&!get(freeze)&&dlg.isConnected){
   let box
   try{
    const r=await fetch('/__garden/pair',{method:'POST',mode:'same-origin',redirect:'error',referrerPolicy:'same-origin',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'poll',id,pub})})
    require(r.ok)
    if(r.status===200)box=await r.text()
    else {tag.textContent=id.toUpperCase().match(/.{4}/g).join(' ');waiting()}
   }catch{msg.textContent='正在重新連線，請稍候…'}
   if(box){
    tag.textContent=''
    const token=new TextDecoder().decode(await crypto.subtle.decrypt({name:'RSA-OAEP'},keys.privateKey,Uint8Array.from(atob(box),c=>c.charCodeAt(0))))
    msg.textContent='正在自動接收並核對學習紀錄，請勿關閉…'
    await navigator.locks.request('sg-once-claim',async()=>{
     require(!active()&&!get(freeze))
     const mod=await import('./study-once.js')
     const pack=await mod.claim(token)
     original=bytes=JSON.stringify(pack.backup)
     await install(mod,pack)
    })
    return
   }
   await new Promise(r=>setTimeout(r,delay));delay=Math.min(15000,delay+500)
  }
 }
 pair().catch(keep)
 async function install(mod,pack){
  msg.textContent='正在本機核對，請勿關閉…'
  try{
   const f=validate(bytes)
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(original))),n=>n.toString(16).padStart(2,'0')).join('')
   await navigator.locks.request('sg-study-import',{ifAvailable:true},async lock=>{
    require(lock&&!get(freeze))
    const api=await import('/assets/first-answer-store-v2.js')
    await api.ensure()
    for(let i=0;i<100&&!window.__luxAppReady;i++)await new Promise(r=>setTimeout(r,100))
    const store=window.__luxStore
    require(window.__luxAppReady&&store?.persist.hasHydrated()&&!get('lux-restore-undo-v1')&&!get('sg-v2-publishing'))
    const current=store.getState(),pending='pending:'+digest
    require(get(key)===null||get(key)===pending)
    if(!current.xp&&!current.publisherRev&&!current.formalAttemptLog?.length&&!current.history?.length&&!get('lux-restore-generation-v1')){
     require(!JSON.parse(get(pet)||'null')?.masteryPoints&&!get('lux-assessment-v1')&&!get('lux-maths-draft-v1'))
     localStorage.setItem(key,pending);require(get(key)===pending)
     const result=await store.getState().importProgress(bytes)
     require(result.ok)
    }else require(get(key)===pending)
    await api.verifyActive()
    verify(f)
    if(mod)mod.verifyLearning(f.state)
    const proof=await sourceProof(validate(bytes))
    localStorage.setItem(baseline,proof);require(get(baseline)===proof)
    localStorage.setItem(key,'confirmed');require(active())
    if(pack)try{await pack.close()}catch{
     // This device is already active. The lease is device-bound and expires
     // independently even if the closing acknowledgment is lost.
     localStorage.setItem('sg-once-expiry-notice','1')
    }
    location.replace('/')
   })
  }catch{msg.textContent='未完成核對。保留原檔和舊 App，切勿重設。';throw Error('activation')}
 }
}
function mount(){
 if(active()||document.getElementById('sg-onboard'))return
 if(!style.isConnected)document.head.append(style)
 show()
}
const check=()=>{if(!active()&&window.__luxAppReady)mount()}
window.addEventListener('lux:app-ready',()=>setTimeout(check,0))
const boot=setInterval(()=>{check();if(document.getElementById('sg-onboard')||active())clearInterval(boot)},100)
})()
