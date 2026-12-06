// Separate one-question-at-a-time Recovery surface, using the existing
// production marker but not the legacy Quiz's adaptive filler, draft or XP.
import {pinnedV3RecoveryLinks,pinnedV3RecoverySession} from './daily-v3-pinned-recovery-route-20261206.js';
import {submitPinnedV3Recovery} from './daily-v3-pinned-recovery-submit-20261206.js';
import {reconcilePinnedV3RecoveryHistory} from './daily-v3-pinned-recovery-ledger-20261206.js';
import {saveFirstPinnedRecoveryAnswer,readMarkedAnswers,mergeMarkedEvidence} from './durable-study-evidence-20261018.js?v=20261026-journal-fallback3';
const allowedFormats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
export function PinnedRecoveryView({react,jsx,store,subject,today,readTopic,questionsForTopic,markQuestion}){
 const {useState,useEffect,useRef}=react,{jsx:h,jsxs:hs}=jsx;
 const search=location.search,params=new URLSearchParams(search),date=params.get('recover'),taskId=params.get('task');
 const [bank,setBank]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 const [answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(null),[busy,setBusy]=useState(false);
 const lock=useRef(false),mounted=useRef(false);
 const state=store(s=>s);
 const day=today();
 const input={state,date,today:day,taskId,storage:localStorage};
 useEffect(()=>{
  mounted.current=true;return()=>{mounted.current=false};
 },[]);
 useEffect(()=>{
  let alive=true;
  setBank(null);setError('');setFeedback(null);setAnswer('');
  (async()=>{
   try{
    // Rehydrate durable first marks before deciding which allocated item is next.
    const archived=await readMarkedAnswers();if(!alive)return;
    const live=store.getState(),journal=mergeMarkedEvidence(live.formalAttemptLog,archived);
    const history=reconcilePinnedV3RecoveryHistory({state:{...live,formalAttemptLog:journal},today:today(),storage:localStorage});
    if(journal!==live.formalAttemptLog||history!==live.dailyLog)store.setState({formalAttemptLog:journal,dailyLog:history});
    const links=pinnedV3RecoveryLinks({state:store.getState(),date,today:today(),taskId,storage:localStorage});
    const section=links.eligible&&links.sections.find(part=>part.subject===subject&&'?'+part.href.split('?')[1]===search);
    if(!section){setError(links.reason||'invalid-recovery-route');return}
    const data=await readTopic(section.topicId);if(!alive)return;
    const questions=questionsForTopic(data,{includePreview:false});
    if(!Array.isArray(questions))throw Error('bank unavailable');
    setBank(questions);
   }catch{if(alive)setError('Unable to load the assigned questions.')}
  })();
  return()=>{alive=false};
 },[date,taskId,subject,search,retry]);
 const historical=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const links=pinnedV3RecoveryLinks(input);
 const session=bank?pinnedV3RecoverySession({...input,subject,search,questions:bank}):null;
 const q=session?.eligible?session.items[0]:null;
 const home=h('a',{href:'/',className:'btn-primary',children:'Return to Recovery'});
 const card=children=>hs('section',{className:'lux-practice-view space-y-4 rounded-xl bg-card p-6',children});
 const header=hs('div',{children:[h('h1',{className:'text-xl font-semibold',children:'Daily V3 Recovery'}),h('p',{children:'Original missed date: '+date}),
  links.eligible?h('p',{children:'Correct credit '+links.progress+'/10 · Extra practice '+links.extraSubmitted+'/5'}):null]});
 const submit=async value=>{
  if(lock.current||!q||!allowedFormats.has(q.format))return;
  lock.current=true;setBusy(true);setError('');
  try{
   const result=await submitPinnedV3Recovery({store,storage:localStorage,date,today:today(),taskId,subject,search,
    questions:bank,questionId:q.id,answer:value,now:new Date().toISOString(),markQuestion,
    saveFirstAnswer:saveFirstPinnedRecoveryAnswer,mergeEvidence:mergeMarkedEvidence});
   if(!mounted.current)return;
   if(!result.saved){setError(result.reason);return}
   setFeedback({...result,prompt:q.prompt});
  }catch{if(mounted.current)setError('The answer could not be verified. Retry or reopen to restore saved work.')}
  finally{lock.current=false;if(mounted.current)setBusy(false)}
 };
 if(feedback)return card([header,h('h2',{children:feedback.prompt}),
  h('p',{role:'status',children:feedback.reason==='marked'?(feedback.correct?'Well done!':'Not quite.'):'Your first answer was already saved. It has not been replaced.'}),
  feedback.feedback?.model?h('p',{children:'Correct answer: '+feedback.feedback.model}):null,
  feedback.complete?h('p',{children:'Recovery completed · credited to '+date}):null,
  h('button',{type:'button',className:'btn-primary',onClick:()=>{setFeedback(null);setAnswer('');if(feedback.reason==='journal-saved-reopen-required')setRetry(n=>n+1)},children:feedback.complete?'View result':'Continue'}),home]);
 if(historical?.v3RecoveryCompleted===true)return card([header,h('p',{role:'status',children:'Recovery completed · credited to '+date}),home]);
 if(error&&!bank)return card([header,h('p',{role:'status',children:error}),h('button',{type:'button',onClick:()=>setRetry(n=>n+1),children:'Retry loading questions'}),home]);
 if(!bank)return card([header,h('p',{role:'status',children:'Restoring the fixed Recovery assignment…'}),home]);
 if(!q)return card([header,h('p',{role:'status',children:session?.finished?(links.exhausted?'Section finished. More approved recovery work is required.':'Section finished. Continue any remaining section.'):'Recovery unavailable: '+(session?.reason||'assignment missing')}),
  ...(links.eligible?links.sections.filter(p=>p.subject!==subject&&p.remaining>0).map(p=>h('a',{href:p.href,children:'Continue '+p.subject+' Recovery'},p.subject)):[]),home]);
 if(!allowedFormats.has(q.format))return card([header,h('p',{children:'This question format is not enabled in Recovery.'}),home]);
 // The current academic whitelist contains text/MC items only. Fail closed
 // on unrendered diagrams or interactive stimuli instead of omitting context.
 const stimulus=q.stimulus||{};
 if(Object.keys(stimulus).some(k=>!['text','direction'].includes(k)&&stimulus[k]!=null&&stimulus[k]!==''))return card([header,h('p',{children:'This question needs a stimulus format not yet supported in Recovery.'}),home]);
 return card([header,hs('div',{'data-question-id':q.id,children:[
  h('p',{children:q._v3RecoveryPurpose==='extra-practice'?'Extra practice':'Missing credit'}),
  h('p',{children:session.required+' questions remaining in this section'}),
  stimulus.text&&!(q.prompt||'').includes(stimulus.text)?h('p',{className:'whitespace-pre-wrap',children:stimulus.text}):null,
  h('h2',{className:'whitespace-pre-wrap font-medium',children:q.prompt}),
  q.task?.instruction?h('p',{className:'text-sm',children:q.task.instruction}):null,
  q.format==='mc_single'?hs('div',{className:'space-y-2',children:(q.options||[]).map(option=>h('button',{type:'button',disabled:busy,className:'block w-full rounded-lg border p-3 text-left',onClick:()=>submit(option),children:option},option))}):
   hs('form',{onSubmit:event=>{event.preventDefault();void submit(answer)},children:[
    h('label',{htmlFor:'v3-recovery-answer',children:'Your answer'}),
    h('textarea',{id:'v3-recovery-answer',value:answer,disabled:busy,className:'w-full rounded-lg border p-3',onChange:event=>setAnswer(event.target.value)}),
    h('button',{type:'submit',className:'btn-primary',disabled:busy||!answer.trim(),children:busy?'Saving answer…':'Check answer'})]})]}),
  busy?h('p',{role:'status',children:'Saving your first answer…'}):null,
  error?h('p',{role:'alert',children:error}):null,home]);
}
