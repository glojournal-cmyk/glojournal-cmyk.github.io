// A pending choice is not evidence. Only the insert-only receipt can earn credit.
// Store no choice or student content in history; keep a reload interlock if
// quota prevents even a draft. A new profile cannot see this history entry.
export const mathsPrefix='lux-maths-recovery-pending-v1:';
export const pinnedPrefix='lux-pinned-recovery-pending-v1:';
export const warning='Your original answer may be held only on this page. Do not close or reload it. Retry saving the same answer.';
export const blocked='No verified original answer is available after reload. Do not answer again. Ask a parent to check the original page or backup.';
export function readDraft(storage,key){
 const raw=storage.getItem(key);
 if(raw===null)return null;
 const value=key.startsWith(mathsPrefix)&&/^[A-F]$/.test(raw)?raw:JSON.parse(raw);
 if(typeof value!=='string'||!value.trim()||(key.startsWith(mathsPrefix)&&!/^[A-F]$/.test(value)))throw Error('Invalid pending Recovery choice');
 return value;
}
export function interrupted(key){
 return history.state?.luxUnconfirmedRecovery===key;
}
export function markPending(key){
 // A redirect on reload discards history.state. While an answer is pending,
 // use the real directory form of a practice route (no answer in the URL).
 const u=typeof location!=='undefined'&&location.href?new URL(location.href):null;
 const directory=u&&/^\/study\/[^/]+\/(?:practise|higher-practice)$/.test(u.pathname);
 if(directory)u.pathname+='/';
 history.replaceState({...history.state,luxUnconfirmedRecovery:key},'',directory?u.href:undefined);
 if(!interrupted(key))throw Error('Reload protection unavailable');
}
export function retireDraft(key,value){
 try{if(readDraft(localStorage,key)===value)localStorage.removeItem(key)}catch{}
 clearMarker(key);
}
export function clearMarker(key){
 try{if(interrupted(key)){
  const state={...history.state};delete state.luxUnconfirmedRecovery;history.replaceState(state,'');
 }}catch{}
}
export function stageDraft(key,value){
 const prior=readDraft(localStorage,key);
 if(prior!==null)return prior;
 try{localStorage.setItem(key,JSON.stringify(value))}catch{return value}
 return readDraft(localStorage,key)??value;
}

export const dailyPrefix='lux-approved-daily-pending-v1:';
// Called at the pre-existing first-answer writer boundary, after marking
// validation but before any feedback or award is published.
export function guardSlot(key,ref,acquire,serial){
 let staged=null,unreadable=false;
 try{staged=readDraft(localStorage,key)}catch{unreadable=true}
 const memory=ref.current?.key===key?ref.current.value:null;
 const pending=staged??memory;
 const lost=unreadable||(pending===null&&interrupted(key));
 return {pending,lost,
  save:async(value,writer,proposed)=>{
   if(lost)throw Error(blocked);
   ref.current={key,value};
   markPending(key);
   const stage=()=>stageDraft(key,value);
   const first=navigator.locks?.request?
    await acquire(navigator.locks,key,lock=>lock?stage():null):await serial(stage);
   if(first===null)throw Error('Busy');
   ref.current={key,value:first};
   if(first!==value)throw Error('Original answer differs');
   return writer(proposed);
  },
  confirmed(value){
   retireDraft(key,value);
   if(ref.current?.key===key)ref.current=null;
  }
 };
}
