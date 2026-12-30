// London civil midnight starts an elapsed, half-open interval. No scheduling of reviews here.
export const HOURS=72
const hour=3600000, iso=d=>new Date(d).toISOString().slice(0,10)
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'})
const parts=t=>Object.fromEntries(fmt.formatToParts(t).map(x=>[x.type,x.value]))
export function london(t){const p=parts(t);return [p.year,p.month,p.day].join('-')}
const cache=new Map()
export function opens(day){
 if(cache.has(day))return cache.get(day)
 const utc=Date.parse(day+'T00:00:00Z')+24*hour
 if(!Number.isFinite(utc)||iso(utc-24*hour)!==day)return NaN
 const start=utc-Number(parts(utc).hour)*hour
 cache.set(day,start);return start
}
const key=d=>'lux-parent-outage-v1:'+d
export function relief(day){
 try{
 const r=JSON.parse(globalThis.localStorage?.getItem(key(day))||'null')
 if(r?.day===day&&r.approved===true&&Number.isFinite(r.at)&&Number.isFinite(r.until)&&r.at>=opens(day)&&r.until===r.at+HOURS*hour&&['extend','exempt'].includes(r.action))return r
 }catch{}
 return null
}
export function approve(day,action,at=Date.now()){
 if(!Number.isFinite(opens(day))||!Number.isFinite(at)||at<opens(day)||!['extend','exempt'].includes(action))throw Error('Invalid relief')
 const old=relief(day)
 if(old){if(old.action!==action)throw Error('Conflicting relief decision');return old}
 if(localStorage.getItem(key(day))!==null)throw Error('Existing relief requires review')
 const r={day,action,at,approved:true,until:Math.max(opens(day),at)+HOURS*hour}
 const payload=JSON.stringify(r)
 localStorage.setItem(key(day),payload)
 if(localStorage.getItem(key(day))!==payload)throw Error('Relief not verified')
 return r
}
export const expiry=day=>relief(day)?.until??opens(day)+HOURS*hour
// Historical plans may contain extra slots. They are optional Study practice.
export const extras=()=>0
export const lastDay=day=>london(expiry(day)-1)
export function inWindow(today,date,instant){
 if(!Number.isFinite(opens(date))||!Number.isFinite(opens(today)))return false
 const now=Date.now(),t=instant!=null?new Date(instant).getTime():london(now)===today?now:opens(iso(Date.parse(today+'T12:00Z')-24*hour))
 const decision=relief(date)
 if(decision?.action==='exempt'&&(instant==null||t>=decision.at))return false
 const end=decision?.action==='extend'&&(t>=decision.at||(instant==null&&today===london(decision.at)))?decision.until:opens(date)+HOURS*hour
 return Number.isFinite(t)&&london(t)===today&&t>=opens(date)&&t<end
}
export function intersects(a,b){return opens(a)<expiry(b)&&opens(b)<expiry(a)}
export function datesFor(today){
 const set=new Set()
 for(let i=1;i<=4;i++){const day=iso(Date.parse(today+'T12:00Z')-i*24*hour);if(inWindow(today,day))set.add(day)}
 try{for(const k of Object.keys(localStorage))if(k.startsWith('lux-parent-outage-v1:')){
 const d=k.slice(-10);const r=relief(d);if(r&&(inWindow(today,d)||(r.action==='exempt'&&today>d&&today<=london(r.until-1))))set.add(d)
 }}catch{}
 return [...set].sort().reverse()
}
export function quarantine(key,id){
 // Keep the original bytes in place. Record a non-destructive, idempotent quarantine pointer.
 try {const pointer='lux-quarantine-v1:'+key+':'+id
 if(!localStorage.getItem(pointer))localStorage.setItem(pointer,JSON.stringify({key,id,at:Date.now()}))
 }catch{}
}
export function attachRelief(host,date){
 const box=document.createElement('details'),header=document.createElement('summary')
 header.textContent='Parent · technical outage relief';box.append(header)
 const input=document.createElement('input');input.type='date';input.value=date
 input.setAttribute('aria-label','Original outage date');box.append(input)
 const r=relief(date),info=document.createElement('p')
 box.append(info)
 if(r)info.textContent=(r.action==='exempt'?'Unfinished tasks exempt · no academic credit.':'Recovery extended.')+' Approved '+new Date(r.at).toISOString()
 for(const action of ['extend','exempt']){
 const b=document.createElement('button');b.type='button';b.textContent=action==='extend'?'Extend by outage relief':'Exempt unfinished work'
 b.onclick=async()=>{
 if(!confirm('Parent approval for '+input.value+'? Applies to all unfinished tasks on this date. No extra five questions or automatic credit.'))return
 try{const day=input.value;if(!navigator.locks?.request)throw Error('Exclusive lock unavailable');await navigator.locks.request('lux-parent-outage:'+day,{ifAvailable:true},lock=>{if(!lock)throw Error('Busy');approve(day,action)});location.reload()}catch{info.textContent='Could not verify relief. Keep the current record and retry.'}
 }
 box.append(b)
 }
 const label=document.createElement('p')
 const tick=()=>{const left=Math.ceil((expiry(date)-Date.now())/60000)
 label.textContent='Recovery · 72 hours · '+(left>0?Math.floor(left/60)+'h '+left%60+'m remaining':'Closed')+' · London deadline '+new Date(expiry(date)).toLocaleString('en-GB',{timeZone:'Europe/London'})}
 tick();const timer=setInterval(()=>label.isConnected?tick():clearInterval(timer),30000)
 host.append(label,box)
}
