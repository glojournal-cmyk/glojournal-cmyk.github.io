// Human checkpoint for a synthetic rehearsal. This form is not identity authentication.
import {fingerprint,activate} from './kernel.mjs'
export async function reviewTransfer(source,original,finalCheck){
 const data=JSON.parse(original),state=data.state,generation=await fingerprint(original)
 if(location.hostname!=='127.0.0.1'||state.formalAttemptLog[0]?.attemptId!=='e0')throw Error('Synthetic lab only')
 const box=document.createElement('form')
 const line=(tag,text)=>{let el=document.createElement(tag);el.textContent=text;box.append(el);return el}
 line('h1','家長核對 · 模擬切換')
 line('p',source+' → '+location.origin)
 line('p',[state.formalAttemptLog.length+' 筆作答',state.xp+' XP',data.petCompanion.masteryPoints+' MP',state.daily.length+' 項 Daily'].join(' · '))
 line('p','最後匯出核對碼：'+generation.slice(0,12))
 const fields={partitionInventoryComplete:'已逐一核對所有裝置、Safari 分頁及主畫面 App 的紀錄來源。',noPending:'沒有待存答案、未確認獎勵或還原交易。',oldStudyStopped:'已停止舊版作答；知道離線舊版仍可能寫入。',parentConfirmed:'已另存完整匯出，並確認來源、目的地及紀錄相符。'}
 for(const [key,caption] of Object.entries(fields)){
  const label=line('label',caption)
  const input=document.createElement('input');input.type='checkbox';input.name=key;input.required=true
  label.prepend(input);box.append(document.createElement('br'))
 }
 const submit=line('button','確認模擬切換'),status=line('p','待核對')
 status.setAttribute('role','status')
 const admission=()=>Object.fromEntries(Object.keys(fields).map(k=>[k,box.elements.namedItem(k).checked]))
 const changed=()=>{submit.disabled=!Object.values(admission()).every(Boolean)}
 box.onchange=changed;changed()
 box.onsubmit=async e=>{
  e.preventDefault()
  if(submit.disabled)return
  const gate={...admission(),source,destination:location.origin,generation,finalCheck}
  for(const field of box.elements)field.disabled=true
  try{
   const result=await activate(source,original,generation,gate)
   status.textContent=result==='active'?'已完成模擬切換':'已啟用，沒有再次匯入'
  }catch(err){console.error('gate failure',err.message);status.textContent='已停止：請保留兩邊紀錄並核對，切勿重新匯入。'}
 }
 document.body.replaceChildren(box)
}
