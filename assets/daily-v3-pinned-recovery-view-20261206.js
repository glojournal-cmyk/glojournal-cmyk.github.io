// Separate one-question-at-a-time Recovery surface, using the existing
// production marker but not the legacy Quiz's adaptive filler, draft or XP.
import {pinnedV3RecoveryLinks,pinnedV3RecoverySession} from './daily-v3-pinned-recovery-route-20261206.js';
import {submitPinnedV3Recovery} from './daily-v3-pinned-recovery-submit-20261206.js';
import {reconcilePinnedV3RecoveryHistory,scorePinnedV3Recovery} from './daily-v3-pinned-recovery-ledger-20261206.js';
import {loadScienceStandardBRecovery} from './science-standard-b-runtime-20261206.js';
import {saveFirstPinnedRecoveryAnswer,readMarkedAnswers,mergeMarkedEvidence} from './durable-study-evidence-20261018.js?v=20261026-journal-fallback3';
import {loadV3VocabRecoveryPool} from './daily-v3-vocab-recovery-pool-20261206.js';
import {scoreV3VocabRecovery,reconcileV3VocabRecoveryHistory} from './daily-v3-vocab-recovery-ledger-20261206.js';
import {vocabRecoveryHref,vocabRecoverySession,submitV3VocabRecovery} from './daily-v3-vocab-recovery-submit-20261206.js';
import {reconcileV3PracticeRecoveryHistory} from './daily-v3-practice-recovery-ledger-20261206.js';
const allowedFormats=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
export function PinnedRecoveryView({react,jsx,store,subject,today,readTopic,questionsForTopic,markQuestion}){
 const {useState,useEffect,useRef}=react,{jsx:h,jsxs:hs}=jsx;
 const search=location.search,params=new URLSearchParams(search),date=params.get('recover'),taskId=params.get('task');
 const vocab=['latin','french'].includes(subject)&&taskId===subject+'-vocab';
 const [bank,setBank]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 const [answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(null),[busy,setBusy]=useState(false);
 const [loadedDiagram,setLoadedDiagram]=useState(''),[failedDiagram,setFailedDiagram]=useState('');
 const lock=useRef(false),mounted=useRef(false),touchPress=useRef(null);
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
    const pinnedHistory=reconcilePinnedV3RecoveryHistory({state:{...live,formalAttemptLog:journal},today:today(),storage:localStorage});
    const history=reconcileV3PracticeRecoveryHistory({state:{...live,formalAttemptLog:journal},history:pinnedHistory,today:today(),storage:localStorage});
    if(journal!==live.formalAttemptLog||history!==live.dailyLog)store.setState({formalAttemptLog:journal,dailyLog:history});
    if(vocab){
     if(search!=='?'+vocabRecoveryHref(date,subject).split('?')[1])throw Error('Invalid vocabulary recovery route');
     if(store.getState().dailyLog?.[date]?.tasks?.find(t=>t.id===taskId)?.v3RecoveryCompleted===true)return;
     const pool=await loadV3VocabRecoveryPool(subject,date);if(!alive)return;
     const current=store.getState();
     const nextHistory=reconcileV3VocabRecoveryHistory({state:current,date,today:today(),subject,pool,storage:localStorage});
     if(nextHistory!==current.dailyLog)store.setState({dailyLog:nextHistory});
     setBank(pool);return;
    }
    const links=pinnedV3RecoveryLinks({state:store.getState(),date,today:today(),taskId,storage:localStorage});
    const section=links.eligible&&links.sections.find(part=>part.subject===subject&&'?'+part.href.split('?')[1]===search);
    if(!section){setError(links.reason||'invalid-recovery-route');return}
    const current=store.getState(),historical=current.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
    if(historical?.scienceStandardB===true){
     const proof=scorePinnedV3Recovery({state:current,date,today:today(),taskId,storage:localStorage});
     if(!proof.eligible)throw Error(proof.reason||'invalid science recovery plan');
     const result=await loadScienceStandardBRecovery({task:historical,date,items:proof.record.allocation.items});
     if(!alive)return;
     if(result.issue||!result.items.length)throw Error(result.issue||'science bank unavailable');
     setBank(result.items.map(q=>({...q,preview:false,formal:true})));return;
    }
    const data=await readTopic(section.topicId);if(!alive)return;
    const questions=questionsForTopic(data,{includePreview:false});
    if(!Array.isArray(questions))throw Error('bank unavailable');
    setBank(questions);
   }catch(error){if(alive)setError('Unable to load the assigned questions. '+(error?.message||'Please retry.'))}
  })();
  return()=>{alive=false};
 },[date,taskId,subject,search,retry]);
 const historical=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const links=vocab?(bank?scoreV3VocabRecovery({...input,subject,pool:bank}):{eligible:false}):pinnedV3RecoveryLinks(input);
 const session=bank?(vocab?vocabRecoverySession({...input,subject,search,pool:bank}):pinnedV3RecoverySession({...input,subject,search,questions:bank})):null;
 const q=session?.eligible?(vocab?session.question:session.items[0]):null;
 const home=h('a',{href:'/',className:'btn-primary',children:'Return to Recovery'});
 const card=children=>hs('section',{className:'lux-practice-view space-y-4 rounded-xl bg-card p-6',children});
 const header=hs('div',{children:[h('h1',{className:'text-xl font-semibold',children:'Daily V3 Recovery'}),h('p',{children:'Original missed date: '+date}),
  links.eligible?h('p',{children:(vocab?'Year 7–8: '+links.older+'/20 · Year 9: '+links.newer+'/10':'Correct credit '+links.progress+'/'+(links.target||10))+' · Extra practice '+links.extraSubmitted+'/5'}):null]});
 const supports=q=>allowedFormats.has(q?.format)||(state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId)?.scienceStandardB===true&&q?.format==='calculation'&&q.answer?.mode==='numeric'&&Number.isFinite(q.answer.value));
 const submit=async value=>{
  if(lock.current||!q||!supports(q)||(q.stimulus?.image&&loadedDiagram!==q.id+'|'+q.stimulus.image))return;
  lock.current=true;setBusy(true);setError('');
  try{
   const args={store,storage:localStorage,date,today:today(),taskId,subject,search,
    questionId:q.id,slotId:q.slotId||q.id,answer:value,now:new Date().toISOString(),markQuestion,
    saveFirstAnswer:saveFirstPinnedRecoveryAnswer,mergeEvidence:mergeMarkedEvidence};
   const result=vocab?await submitV3VocabRecovery({...args,pool:bank}):await submitPinnedV3Recovery({...args,questions:bank});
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
  ...(links.eligible&&!vocab?links.sections.filter(p=>p.subject!==subject&&p.remaining>0).map(p=>h('a',{href:p.href,children:'Continue '+p.subject+' Recovery'},p.subject)):[]),home]);
 if(!supports(q))return card([header,h('p',{children:'This question format is not enabled in Recovery.'}),home]);
 // Approved diagram questions must display their original stimulus before
 // any response can be marked. Unknown interactive formats still fail closed.
 const stimulus=q.stimulus||{};
 const diagram=typeof stimulus.image==='string'&&/^\/content\/diagrams\/[A-Za-z0-9_./-]+\.(?:svg|png|webp|jpe?g)$/i.test(stimulus.image)&&!stimulus.image.includes('..')?stimulus.image:'';
 if(Object.keys(stimulus).some(k=>!['text','direction','marks','image','imageAlt'].includes(k)&&stimulus[k]!=null&&stimulus[k]!=='')||
   (stimulus.image&&!diagram))return card([header,h('p',{role:'alert',children:'This question needs a stimulus format not yet supported in Recovery.'}),home]);
 const diagramKey=q.id+'|'+diagram,diagramReady=!diagram||loadedDiagram===diagramKey;
 const controlsDisabled=busy||!diagramReady;
 return card([header,hs('div',{'data-question-id':q.id,'data-slot-id':q.slotId||q.id,children:[
  h('p',{children:(vocab?session.pin?.purpose:q._v3RecoveryPurpose)==='extra-practice'?'Extra practice':'Missing credit'}),
  h('p',{children:(vocab?session.remainingItems.length:session.required)+' questions remaining in this section'}),
  stimulus.text&&!(q.prompt||'').includes(stimulus.text)?h('p',{className:'whitespace-pre-wrap',children:stimulus.text}):null,
  diagram?h('img',{key:diagramKey,src:diagram,alt:stimulus.imageAlt||'Diagram for this question',className:'block max-w-full h-auto mx-auto',onLoad:()=>{setLoadedDiagram(diagramKey);setFailedDiagram('')},onError:()=>{setLoadedDiagram('');setFailedDiagram(diagramKey)}}):null,
  diagram&&!diagramReady?h('p',{role:'status',children:failedDiagram===diagramKey?'Diagram failed to load. Retry before answering.':'Loading the question diagram…'}):null,
  failedDiagram===diagramKey?h('button',{type:'button',onClick:()=>{setFailedDiagram('');setLoadedDiagram('');setRetry(n=>n+1)},children:'Retry loading questions'}):null,
  h('h2',{className:'whitespace-pre-wrap font-medium',children:q.prompt}),
  q.task?.instruction?h('p',{className:'text-sm',children:q.task.instruction}):null,
  q.format==='mc_single'?hs('div',{className:'space-y-2',children:(q.options||[]).map(option=>h('button',{type:'button',disabled:controlsDisabled,className:'block w-full rounded-lg border p-3 text-left',onClick:()=>submit(option),children:option},option))}):
   hs('form',{onSubmit:event=>{event.preventDefault();void submit(answer)},children:[
    h('label',{htmlFor:'v3-recovery-answer',children:'Your answer'}),
    h('textarea',{id:'v3-recovery-answer',value:answer,disabled:controlsDisabled,className:'w-full rounded-lg border p-3',onChange:event=>setAnswer(event.target.value)}),
    h('button',{type:'submit',className:'btn-primary',style:{touchAction:'manipulation'},disabled:controlsDisabled||!answer.trim(),
     // WebKit can retarget the synthesized click to FORM when a focused textarea blurs.
     // Submit a deliberate touch on the button directly; retain native form submit for keyboard/mouse.
     onPointerDown:event=>{if(event.pointerType==='touch'&&event.isPrimary)touchPress.current={id:event.pointerId,x:event.clientX,y:event.clientY,question:q.id}},
     onPointerCancel:()=>{touchPress.current=null},
     onPointerUp:event=>{
      const press=touchPress.current;touchPress.current=null;
      if(event.pointerType!=='touch'||!event.isPrimary||!press||press.id!==event.pointerId||press.question!==q.id||
         Math.hypot(event.clientX-press.x,event.clientY-press.y)>16||event.currentTarget.disabled||
         !event.currentTarget.contains(document.elementFromPoint(event.clientX,event.clientY)))return;
      event.preventDefault();void submit(answer);
     },children:busy?'Saving answer…':'Check answer'})]})]}),
  busy?h('p',{role:'status',children:'Saving your first answer…'}):null,
  error?h('p',{role:'alert',children:error}):null,home]);
}
