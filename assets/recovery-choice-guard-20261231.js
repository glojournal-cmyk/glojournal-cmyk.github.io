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
// The router removes the trailing slash after each load. A subsequent
// HTTP directory redirect discards history.state, so re-pin the URL when
// detecting an interrupted answer too. No answer content is put in the URL.
function pendingDirectory(){
 if(typeof location==='undefined'||!location.href)return null;
 const u=new URL(location.href);
 if(!/^\/study\/[^/]+\/(?:practise|higher-practice)$/.test(u.pathname))return null;
 u.pathname+='/';
 return u.href;
}
export function interrupted(key){
 if(history.state?.luxUnconfirmedRecovery!==key)return false;
 const target=pendingDirectory();
 if(target)queueMicrotask(()=>{
  if(history.state?.luxUnconfirmedRecovery===key&&pendingDirectory()===target){
   try{history.replaceState(history.state,'',target)}catch{}
  }
 });
 return true;
}
export function markPending(key){
 const state={...history.state,luxUnconfirmedRecovery:key},target=pendingDirectory();
 if(target)history.replaceState(state,'',target);
 else history.replaceState(state,'');
 if(history.state?.luxUnconfirmedRecovery!==key)throw Error('Reload protection unavailable');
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

// A peer notification is not proof. Check only the active slot against
// protected storage; the existing player remains the sole scoring path.
export function usePeerMark(react,attempt,question,read,lock){
 const [seen,setSeen]=react.useState(null);
 react.useEffect(()=>{
  if(!attempt)return;
  let active=true,running=false,again=false;
  async function check(){
   if(!active||lock.current)return;
   if(running){again=true;return}
   running=true;
   try{
    const rows=await read([attempt]);
    if(active&&!lock.current&&rows.some(r=>r.attemptId===attempt&&r.questionId===question&&typeof r.correct==='boolean'))
     setSeen({attempt});
   }catch{/* Unavailable is not empty: never advance or credit on a failed read. */}
   finally{running=false;if(again){again=false;void check()}}
  }
  // A primary storage event can precede draft retirement. Re-read after
  // removal so a peer does not stay on a stale pending-answer screen.
  const change=e=>{
   if(e.key==='lux-scholar-garden-v1'||e.key==='lux-marked-answer-fallback-v1'||e.key?.startsWith('lux-first-answer-v2:')||
      (e.newValue===null&&(e.key?.startsWith(dailyPrefix)||e.key?.startsWith(pinnedPrefix))))void check();
  };
  const resume=()=>{if(!document.hidden)void check()};
  window.addEventListener('storage',change);
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',resume);
  return()=>{active=false;window.removeEventListener('storage',change);window.removeEventListener('pageshow',resume);document.removeEventListener('visibilitychange',resume)};
 },[attempt,question,read,lock]);
 return !!attempt&&seen?.attempt===attempt;
}

// WebKit may synthesize a click at the reflowed coordinates after a
// verified touch has already submitted. Cancel just that native touchend,
// not scroll, unrelated taps, keyboard or mouse activation.
export function consumeSubmittedTouch(button){
 if(!button?.addEventListener)return
 const off=()=>{
  button.removeEventListener('touchend',end,true)
  button.removeEventListener('touchstart',off,true)
  button.removeEventListener('touchcancel',off,true)
 }
 const end=e=>{
  off()
  if(e.cancelable&&e.touches.length===0&&e.changedTouches.length===1)e.preventDefault()
 }
 button.addEventListener('touchend',end,{capture:true,passive:false})
 button.addEventListener('touchstart',off,{capture:true,passive:true})
 button.addEventListener('touchcancel',off,{capture:true,passive:true})
}
