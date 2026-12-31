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
function validate(text){
 const f=JSON.parse(text),s=f.state,w=f.petCompanion
 require(f.app==='lux-scholar-garden'&&f.version===10&&s&&Number.isFinite(s.xp)&&s.xp>=0&&Array.isArray(s.daily)&&s.dailyLog&&Array.isArray(s.formalAttemptLog)&&s.formalAttemptLog.length>0)
 require(!f.backupWarnings?.length&&!f.publisher&&!s.publisherRev&&!f.publisherProofRequired&&w&&Number.isFinite(w.masteryPoints)&&w.masteryPoints>=0)
 if(f.petWalletBackup)require(same(JSON.parse(f.petWalletBackup.raw),w))
 const ids=new Set()
 for(const r of s.formalAttemptLog){
  require(r&&typeof r==='object')
  if(r.attemptId){require(!ids.has(r.attemptId));ids.add(r.attemptId)}
 }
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
function show(){
 const dlg=document.createElement('dialog')
 dlg.id='sg-onboard'
 dlg.innerHTML='<small>GARDEN STUDY · A166</small><h1>Scholar’s Garden</h1><p>只限本機匯入 · Import on this device</p><p>在原 iPad 從 Safari 選「加入主畫面」，再從新圖示開啟。請保留舊 App 和備份，勿再在舊版作答。</p><section hidden><p>選擇 scholar-garden-…json 進度檔。不會上傳。只會帶入檔案內的紀錄，檔案之後的進度不會自動合併。</p><input type="file" accept=".json,application/json" aria-label="選擇進度檔"><p role="status"></p><label><input type="checkbox"> 已停止舊版作答，確認使用此備份</label><button type="button" disabled>匯入並開始學習</button></section>'
 document.documentElement.append(dlg);dlg.oncancel=e=>e.preventDefault();dlg.showModal()
 const section=dlg.querySelector('section'),input=dlg.querySelector('input'),ok=dlg.querySelector('[type=checkbox]'),go=dlg.querySelector('button'),msg=dlg.querySelector('[role=status]')
 if(!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)return
 section.hidden=false
 let bytes=null,seq=0
 const enable=()=>go.disabled=!bytes||!ok.checked
 ok.onchange=enable
 input.onchange=async()=>{
  const n=++seq
  bytes=null;ok.checked=false;enable()
  try{
   const file=input.files[0];require(file&&file.size>0&&file.size<64*1024*1024)
   const raw=await file.text()
   if(n!==seq)return
   const f=validate(raw)
   msg.textContent=f.state.formalAttemptLog.length+' 筆答案 · '+f.state.xp+' XP · '+f.petCompanion.masteryPoints+' MP'
   bytes=raw;enable()
  }catch{msg.textContent='未能驗證進度檔。請保留原檔。'}
 }
 go.onclick=async()=>{
  if(!bytes||!ok.checked||go.disabled)return
  go.disabled=ok.disabled=input.disabled=true
  msg.textContent='正在本機核對，請勿關閉…'
  try{
   const f=validate(bytes)
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(bytes))),n=>n.toString(16).padStart(2,'0')).join('')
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
