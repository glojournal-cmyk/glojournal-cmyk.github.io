(()=>{
'use strict'
const origin='https://scholars-garden-study-6b20.vercel.app'
if(location.origin!==origin)return
const key='sg-study-entry-1',main='lux-scholar-garden-v1',pet='lux-pet-companion-v1'
const get=k=>localStorage.getItem(k)
const active=()=>get(key)==='confirmed'&&!!get('sg-v2-active')&&!!get(main)
if(active())return
const style=document.createElement('style')
style.textContent='html:not(.sg-start-open) body{visibility:hidden!important}#sg-onboard{visibility:visible!important;font:16px/1.55 system-ui,sans-serif;color:#15352d;background:#faf9f2;border:none;border-radius:20px;width:min(88vw,520px);padding:24px;box-sizing:border-box}#sg-onboard::backdrop{background:#11352e}#sg-onboard h1{font:600 26px Georgia,serif;margin:12px 0}#sg-onboard button{font:inherit;color:white;background:#195441;padding:12px 16px;border:0;border-radius:10px}#sg-onboard button:disabled{opacity:.45}#sg-onboard input[type=file]{display:block;max-width:100%;padding:12px 0}#sg-onboard p{margin:12px 0}#sg-onboard label{display:block;margin:16px 0}#sg-onboard small{letter-spacing:2px;color:#6a5826}'
document.head.append(style)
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
function readFile(file){
 return new Promise((resolve,reject)=>{
  let finished=false,reader,timer
  const end=(value,error)=>{
   if(finished)return
   finished=true;clearTimeout(timer);if(reader?.readyState===1)reader.abort()
   if(error)reject(Object.assign(Error(),{reason:'F02'}));else resolve(value)
  }
  const fallback=()=>{
   if(finished||reader)return
   clearTimeout(timer)
   timer=setTimeout(()=>end(null,true),6500)
   try{
    reader=new FileReader()
    reader.onload=()=>end(reader.result)
    reader.onerror=reader.onabort=()=>end(null,true)
    reader.readAsText(file)
   }catch{end(null,true)}
  }
  timer=setTimeout(fallback,1200)
  Promise.resolve().then(()=>file.text()).then(v=>end(v),fallback)
 })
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
function show(){
 const dlg=document.createElement('dialog')
 dlg.id='sg-onboard'
 dlg.innerHTML='<small>GARDEN STUDY · A166 · I2</small><h1>Scholar’s Garden</h1><p>只限本機匯入 · Import on this device</p><p>在原 iPad 從 Safari 選「加入主畫面」，再從新圖示開啟。請保留舊 App 和備份，勿再在舊版作答。</p><section hidden><p>選擇 scholar-garden-…json 進度檔。不會上傳。只會帶入檔案內的紀錄，檔案之後的進度不會自動合併。</p><input type="file" accept=".json,application/json" aria-label="選擇進度檔"><p role="status"></p><label><input type="checkbox"> 已停止舊版作答，確認使用此備份</label><button type="button" disabled>匯入並開始學習</button></section>'
 document.documentElement.append(dlg);dlg.oncancel=e=>e.preventDefault();dlg.showModal()
 const section=dlg.querySelector('section'),input=dlg.querySelector('input'),ok=dlg.querySelector('[type=checkbox]'),go=dlg.querySelector('button'),msg=dlg.querySelector('[role=status]')
 if(!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)return
 section.hidden=false
 let bytes=null,original=null,seq=0,selected=null,busy=false
 const enable=()=>go.disabled=busy||!bytes||!ok.checked
 const reasons={F01:'檔案是空的或超過大小限制',F02:'無法讀取本機檔案',F03:'JSON 不完整或格式不符',F04:'不是舊版進度備份',F05:'XP 或任務資料不完整',F06:'未讀到答案歷史',F07:'原備份含未能讀取的項目',F08:'需要核對新版獎勵紀錄',F09:'未能核對 MP 餘額',F10:'兩份獎勵紀錄不一致',F11:'答案格式不完整',F12:'同一作答編號有不同的紀錄',F00:'未能核對進度檔'}
 msg.style.cssText='display:block!important;visibility:visible!important;color:#153e34!important;white-space:normal;overflow-wrap:anywhere'
 msg.textContent='請選擇原本的進度 JSON 檔。'
 async function pick(){
  if(busy)return
  const file=input.files?.[0]||null
  if(file===selected){enable();return}
  if(selected)ok.checked=false
  selected=file
  const n=++seq
  bytes=original=null;enable()
  if(!file){msg.textContent='請選擇檔案。';return}
  msg.textContent='正在本機讀取檔案…'
  try{
   if(!file.size||file.size>=64*1024*1024)fail('F01')
   const raw=await readFile(file)
   if(n!==seq||input.files[0]!==file)return
   const text=raw.replace(/^\uFEFF/,'')
   const f=validate(text)
   const count=f.state.formalAttemptLog.length
   const reduced=JSON.parse(text).state.formalAttemptLog.length!==count
   original=raw
   bytes=reduced?JSON.stringify(f):text
   msg.textContent=count+' 筆答案 · '+f.state.xp+' XP · '+f.petCompanion.masteryPoints+' MP'+(reduced?'（完全相同的重複紀錄只計一次）':'')
   enable()
  }catch(e){
   if(n!==seq)return
   const code=Object.hasOwn(reasons,e?.reason)?e.reason:'F00'
   msg.textContent=code+' · '+reasons[code]+'。請保留原檔。'
   bytes=original=null;enable()
  }
 }
 for(const ev of ['change','input']){input.addEventListener(ev,pick);ok.addEventListener(ev,pick)}
 const poll=setInterval(()=>{if(!dlg.isConnected)return clearInterval(poll);if(!document.hidden&&!busy&&input.files?.[0]!==selected)void pick()},500)
 go.onclick=async()=>{
  if(!busy&&input.files[0]!==selected){void pick();return}
  if(!bytes||!ok.checked||go.disabled)return
  busy=true
  go.disabled=ok.disabled=input.disabled=true
  msg.textContent='正在本機核對，請勿關閉…'
  try{
   const f=validate(bytes)
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(original))),n=>n.toString(16).padStart(2,'0')).join('')
   await navigator.locks.request('sg-study-import',{ifAvailable:true},async lock=>{
    require(lock)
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
    localStorage.setItem(key,'confirmed');require(active())
    location.replace('/')
   })
  }catch{msg.textContent='未完成核對。保留原檔和舊 App，切勿重設。';go.disabled=false}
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
