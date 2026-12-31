import {guardSlot,pinnedPrefix,dailyPrefix,warning,blocked} from './recovery-choice-guard-20261231.js';
import {acquireStudyLock} from './recovery-cross-plan-reservations-20261206.js?runtime=a143202612310001';
import {serialRecoveryDraft} from './durable-study-evidence-20261018.js?runtime=a143202612310001';
import {downloadRecoveryReview} from './recovery-review-receipt.js';
import {supportsRecovery,isolatedRecoveryBank,originalReceiptRecoveryIds} from './academic-registry.js?runtime=a143202612310001';
import {publishRecovery} from './recovery-core.js?runtime=a143202612310001';
import {physicsAnswerFields,physicsFormValue,validPhysicsResponse} from './physics-stage9c.js';
import {questionDiagram} from './daily-question-diagram.js';
import {extras} from './recovery-policy.js';
import {recoveryHomeHref} from './recovery-home-route-20261230.js';
// Separate one-question-at-a-time Recovery surface, using the existing
// production marker but not the legacy Quiz's adaptive filler, draft or XP.
import {pinnedV3RecoveryLinks,pinnedV3RecoverySession} from './daily-v3-pinned-recovery-route-20261206.js?runtime=a143202612310001';
import {submitPinnedV3Recovery} from './daily-v3-pinned-recovery-submit-20261206.js?runtime=a143202612310001';
import {reconcilePinnedV3RecoveryHistory,scorePinnedV3Recovery} from './daily-v3-pinned-recovery-ledger-20261206.js?runtime=a143202612310001';
import {loadScienceStandardBRecovery} from './science-standard-b-runtime-20261206.js?runtime=a143202612310001';
import {saveFirstPinnedRecoveryAnswer,readMarkedAnswers,mergeMarkedEvidence,readPendingRecoveryReviews,readScopedProtectedFirstAnswers} from './durable-study-evidence-20261018.js?runtime=a143202612310001';
import {combineProtectedFirstAnswers} from './recovery-first-answer-backup-20261206.js?runtime=a143202612310001';
import {loadV3VocabRecoveryPool} from './daily-v3-vocab-recovery-pool-20261206.js?runtime=a143202612310001';
import {usesLanguageVocabulary} from './daily-eligibility-20261230.js';
import {mixedDailyTask,loadMixedDailyQuestions,partIncludesQuestion} from './daily-subject-scope-20261230.js?runtime=a143202612310001';
import {scoreV3VocabRecovery,reconcileV3VocabRecoveryHistory} from './daily-v3-vocab-recovery-ledger-20261206.js?runtime=a143202612310001';
import {vocabRecoveryHref,vocabRecoverySession,submitV3VocabRecovery} from './daily-v3-vocab-recovery-submit-20261206.js?runtime=a143202612310001';
import {reconcileV3PracticeRecoveryHistory} from './daily-v3-practice-recovery-ledger-20261206.js?runtime=a143202612310001';
export function PinnedRecoveryView({react,jsx,store,subject,today,readTopic,questionsForTopic,markQuestion}){
 const {useState,useEffect,useRef}=react,{jsx:h,jsxs:hs}=jsx;
 const search=location.search,params=new URLSearchParams(search),date=params.get('recover'),taskId=params.get('task');
 const vocab=['latin','french'].includes(subject)&&taskId===subject+'-vocab';
 const [bank,setBank]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 const [answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(null),[busy,setBusy]=useState(false);
 const [pendingReviews,setPendingReviews]=useState([]);
 const [loadedDiagram,setLoadedDiagram]=useState(''),[failedDiagram,setFailedDiagram]=useState('');
 const lock=useRef(false),mounted=useRef(false),touchPress=useRef(null),continuation=useRef(null);
 const state=store(s=>s);
 const day=today();
 const input={state,date,today:day,taskId,storage:localStorage,pendingReviews};
 useEffect(()=>{
  mounted.current=true;return()=>{mounted.current=false};
 },[]);
 useEffect(()=>{
  let alive=true;
  setBank(null);setError('');setFeedback(null);setAnswer('');
  (async()=>{
   try{
    // Rehydrate durable first marks before deciding which allocated item is next.
    const physicsMixed=subject==='physics'&&mixedDailyTask(store.getState().dailyLog?.[date]?.tasks?.find(t=>t.id===taskId));
    const prefixes=['v3-daily-slot:'+date+':'+taskId+':','v3-pinned-recovery:'+date+':'+taskId+':'];
    const archived=physicsMixed?await readScopedProtectedFirstAnswers(prefixes):await readMarkedAnswers();
    if(!alive)return;
    const live=store.getState(),previous=live.formalAttemptLog||[];
    const verified=physicsMixed?combineProtectedFirstAnswers(previous.filter(row=>
      prefixes.some(prefix=>row.attemptId?.startsWith(prefix))),archived):archived;
    const journal=mergeMarkedEvidence(previous,verified);
    const pinnedHistory=reconcilePinnedV3RecoveryHistory({state:{...live,formalAttemptLog:journal},today:today(),storage:localStorage});
    const history=reconcileV3PracticeRecoveryHistory({state:{...live,formalAttemptLog:journal},history:pinnedHistory,today:today(),storage:localStorage});
    publishRecovery(store,live,{formalAttemptLog:journal,dailyLog:history});
    if(vocab){
     if(search!=='?'+vocabRecoveryHref(date,subject).split('?')[1])throw Error('Invalid vocabulary recovery route');
     if(store.getState().dailyLog?.[date]?.tasks?.find(t=>t.id===taskId)?.v3RecoveryCompleted===true)return;
     const task=store.getState().dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
     const pool=await loadV3VocabRecoveryPool(subject,date,{languageOnly:usesLanguageVocabulary(task)});if(!alive)return;
     const current=store.getState();
     const nextHistory=reconcileV3VocabRecoveryHistory({state:current,date,today:today(),subject,pool,storage:localStorage});
     if(nextHistory!==current.dailyLog)publishRecovery(store,current,{dailyLog:nextHistory});
     setBank(pool);return;
    }
    const links=pinnedV3RecoveryLinks({state:store.getState(),date,today:today(),taskId,storage:localStorage});
    const section=links.eligible&&links.sections.find(part=>part.subject===subject&&'?'+part.href.split('?')[1]===search);
    if(!section){setError(links.reason||'invalid-recovery-route');return}
    const current=store.getState(),historical=current.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
    if(mixedDailyTask(historical)){
     const proof=scorePinnedV3Recovery({state:current,date,today:today(),taskId,storage:localStorage});
     if(!proof.eligible)throw Error(proof.reason||'invalid Recovery plan');
     const items=proof.record.allocation.items.filter(q=>partIncludesQuestion(section,q));
     const questions=await loadMixedDailyQuestions(items,subject,section.year,readTopic,questionsForTopic);
     if(alive)setBank(questions);
     return;
    }
    if(historical?.scienceStandardB===true){
     const proof=scorePinnedV3Recovery({state:current,date,today:today(),taskId,storage:localStorage});
     if(!proof.eligible)throw Error(proof.reason||'invalid science recovery plan');
     const result=await loadScienceStandardBRecovery({task:historical,date,items:proof.record.allocation.items});
     if(!alive)return;
     if(result.issue||!result.items.length)throw Error(result.issue||'science bank unavailable');
     setBank(result.items.map(q=>({...q,preview:false,formal:true})));return;
    }
    const data=await readTopic(section.topicId);if(!alive)return;
    const originalIds=new Set(originalReceiptRecoveryIds(date,today(),historical,current));
    const base=originalIds.size
      ?questionsForTopic(data,{includePreview:true}).filter(q=>originalIds.has(q.id)&&q.status==='enabled'&&supportsRecovery(q,historical))
        .map(q=>({...q,preview:false,formal:true}))
      :questionsForTopic(data,{includePreview:false});
    if(!Array.isArray(base))throw Error('bank unavailable');
    const approved=isolatedRecoveryBank(date,today(),historical);
    const scoped=new Set(approved.map(q=>q.id));
    const questions=[...base.filter(q=>!scoped.has(q.id)),...approved];
    if(!Array.isArray(questions))throw Error('bank unavailable');
    if(questions.some(q=>q.answer?.reviewRule)){
    const pending=await readPendingRecoveryReviews();if(!alive)return;
    setPendingReviews(pending.filter(r=>r.recoveryFor===date&&r.dailyTaskId===taskId&&r.subject===subject));
   }
   setBank(questions);
   }catch(error){if(alive)setError('Unable to load the assigned questions. '+(error?.message||'Please retry.'))}
  })();
  return()=>{alive=false};
 },[date,taskId,subject,search,retry]);
 const historical=state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
 const links=vocab?(bank?scoreV3VocabRecovery({...input,subject,pool:bank}):{eligible:false}):pinnedV3RecoveryLinks(input);
 const session=bank?(vocab?vocabRecoverySession({...input,subject,search,pool:bank}):pinnedV3RecoverySession({...input,subject,search,questions:bank})):null;
 const q=session?.eligible?(vocab?session.question:session.items[0]):null;
 const home=h('a',{href:recoveryHomeHref(date),className:'recovery-return',children:'Return to Recovery'});
 const card=children=>hs('section',{className:'pinned-recovery-readable',children:[h('style',{children:`
.pinned-recovery-readable{box-sizing:border-box;width:100%;max-width:46rem;margin:0 auto;padding:clamp(.85rem,3vw,1.6rem);border-radius:.85rem;background:#faf6ed;color:#142238;line-height:1.55;overflow-wrap:anywhere}
.pinned-recovery-readable>*+*,.pinned-recovery-readable [data-slot-id]>*+*{margin-block-start:.75rem}
.pinned-recovery-readable :is(h1,h2,h3,p,label){color:inherit;text-shadow:none}
.pinned-recovery-readable [role="alert"]{color:#8b2020}
.pinned-recovery-readable form{display:grid;justify-items:start;gap:.65rem}
.pinned-recovery-readable textarea{width:100%;min-height:6rem;background:#fff;color:#142238;caret-color:#142238;font-size:1rem;border:1px solid #627681}
.pinned-recovery-readable :is(button,a){min-height:44px;padding:.55rem .8rem;background:#e9c483;color:#142238;text-shadow:none;border:1px solid #8d7147;border-radius:.5rem;touch-action:manipulation}
.pinned-recovery-readable a{display:inline-flex;align-items:center;text-decoration:underline}
.pinned-recovery-readable .recovery-return{position:relative;background:#214961;color:#fff;border-color:#214961}
.pinned-recovery-readable :focus-visible{outline:3px solid #286481;outline-offset:2px}
.pinned-recovery-readable button:disabled{opacity:.75}
`}),...children]});
 const header=hs('div',{children:[h('h1',{className:'text-xl font-semibold',children:'Daily V3 Recovery'}),h('p',{children:'Original missed date: '+date}),
  links.eligible?h('p',{children:(vocab&&links.older!==undefined?'Year 7–8: '+links.older+'/20 · Year 9: '+links.newer+'/10':'Correct credit '+links.progress+'/'+(vocab?30:links.target||10))+(extras(date)?' · Extra practice '+links.extraSubmitted+'/5':'')}):null]});
 const reviewNotice=pendingReviews.length?h('p',{role:'status',children:pendingReviews.length+' answer(s) saved for review. Marks are pending.'}):null;
 const reviewExport=pendingReviews.length?h('button',{type:'button',onClick:()=>downloadRecoveryReview(pendingReviews),children:'Download answers for adult review'}):null;
 const supports=q=>supportsRecovery(q,state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId));
 const heldAnswer=useRef(null);
 const guard=q?guardSlot(pinnedPrefix+JSON.stringify([date,taskId,q.slotId||q.id,q.id]),heldAnswer,acquireStudyLock,serialRecoveryDraft):null;
 const submit=async value=>{
  if(!guard||guard.lost||(guard.pending!==null&&guard.pending!==value))return;
  if(lock.current||!q||!supports(q)||(q.stimulus?.image&&loadedDiagram!==q.id+'|'+q.stimulus.image))return;
  lock.current=true;setBusy(true);setError('');
  try{
   const args={store,storage:localStorage,date,today:today(),taskId,subject,search,
    questionId:q.id,slotId:q.slotId||q.id,answer:value,now:new Date().toISOString(),markQuestion,
    saveFirstAnswer:proposed=>guard.save(value,saveFirstPinnedRecoveryAnswer,proposed),mergeEvidence:mergeMarkedEvidence,pendingReviews};
   const result=vocab?await submitV3VocabRecovery({...args,pool:bank}):await submitPinnedV3Recovery({...args,questions:bank});
   if(!mounted.current)return;
   if(!result.saved){setError(result.reason);return}
   guard.confirmed(value);
   if(result.receipt)setPendingReviews(rows=>rows.some(r=>r.attemptId===result.receipt.attemptId)?rows:[...rows,result.receipt]);
   const next={...result,prompt:q.prompt,graded:!!q.answer?.reviewRule||!!q.physicsFields};
   continuation.current=next;
   setFeedback(next);
  }catch{if(mounted.current)setError('The answer could not be verified. Retry or reopen to restore saved work.')}
  finally{lock.current=false;if(mounted.current)setBusy(false)}
 };
 const continueReview=()=>{
  if(!feedback||continuation.current!==feedback)return;
  continuation.current=null;
  setFeedback(null);setAnswer('');
  if(feedback.reason==='journal-saved-reopen-required')setRetry(n=>n+1);
 };
 if(feedback)return card([header,reviewExport,h('h2',{children:feedback.prompt}),
  h('p',{role:'status',children:feedback.reason==='pending-review'?'Answer saved for review. You can continue.':feedback.reason==='marked'?(feedback.correct?'Well done!':'Not quite.'):'Your first answer was already saved. It has not been replaced.'}),
  feedback.graded&&feedback.feedback?h('p',{children:'Marks: '+feedback.feedback.score+' / '+feedback.feedback.total}):null,
  feedback.feedback?.model?h('p',{children:'Correct answer: '+feedback.feedback.model}):null,
  feedback.complete?h('p',{children:'Recovery completed · credited to '+date}):null,
  h('button',{type:'button',className:'btn-primary',style:{touchAction:'manipulation'},onClick:continueReview,children:feedback.complete?'View result':'Continue'}),home]);
 if(historical?.v3RecoveryCompleted===true)return card([header,h('p',{role:'status',children:'Recovery completed · credited to '+date}),
  h('a',{href:'/study/'+subject+'/practise',children:'Optional Study practice'}),home]);
 if(error&&!bank)return card([header,h('p',{role:'status',children:error}),h('button',{type:'button',onClick:()=>setRetry(n=>n+1),children:'Retry loading questions'}),home]);
 if(!bank)return card([header,h('p',{role:'status',children:'Restoring the fixed Recovery assignment…'}),home]);
 if(!q)return card([header,reviewNotice,reviewExport,h('p',{role:'status',children:session?.finished?(session.pendingReviewCount?'Section submitted. Review is pending.':links.exhausted?'Section finished. More approved recovery work is required.':'Section finished. Continue any remaining section.'):'Recovery unavailable: '+(session?.reason||'assignment missing')}),
  ...(links.eligible&&!vocab?links.sections.filter(p=>p.subject!==subject&&p.remaining>0).map(p=>h('a',{href:p.href,children:'Continue '+p.subject+' Recovery'},p.subject)):[]),home]);
 if(!supports(q))return card([header,h('p',{children:'This question format is not enabled in Recovery.'}),home]);
 // Approved diagram questions must display their original stimulus before
 // any response can be marked. Unknown interactive formats still fail closed.
 const stimulus=q.stimulus||{};
 const diagram=questionDiagram(stimulus.image,q._reviewedScienceDaily===true||state.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId)?.scienceStandardB===true);
 if(Object.keys(stimulus).some(k=>!['text','direction','marks','image','imageAlt'].includes(k)&&stimulus[k]!=null&&stimulus[k]!=='')||
   (stimulus.image&&!diagram))return card([header,h('p',{role:'alert',children:'This question needs a stimulus format not yet supported in Recovery.'}),home]);
 const diagramKey=q.id+'|'+diagram,diagramReady=!diagram||loadedDiagram===diagramKey;
 const controlsDisabled=busy||!diagramReady||guard.lost||guard.pending!==null;
 // Bind activation to one visible slot. A late synthetic click cannot
 // activate a new option after feedback or navigation has replaced it.
 const slot=q.slotId||q.id;
 const activate=action=>({
  style:{touchAction:'manipulation',...(q.physicsFields?{minHeight:44}:{})},
  onPointerDown:e=>{
   touchPress.current=null;
   if(e.pointerType==='touch'&&e.isPrimary&&!e.currentTarget.disabled)
    touchPress.current={id:e.pointerId,slot,button:e.currentTarget,x:e.clientX,y:e.clientY};
  },
  onPointerCancel:()=>{touchPress.current=null},
  onPointerUp:e=>{
   const p=touchPress.current;touchPress.current=null;
   const b=e.currentTarget;
   if(e.pointerType!=='touch'||!e.isPrimary||!p||p.id!==e.pointerId||
      p.slot!==slot||p.button!==b||!b.isConnected||b.disabled||
      b.closest('[data-slot-id]')?.dataset.slotId!==slot||
      Math.hypot(e.clientX-p.x,e.clientY-p.y)>12||
      !b.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   e.preventDefault();action(b);
  }
 });
 const typed=form=>{
  if(q.physicsFields&&form?.isConnected&&form.closest('[data-slot-id]')?.dataset.slotId===slot){
   const value=physicsFormValue(form);
   if(!controlsDisabled&&validPhysicsResponse(q,value))void submit(value);
   return;
  }
  const field=form?.querySelector('textarea');
  if(!field||!form.isConnected||field.disabled||!field.value.trim()||
     form.closest('[data-slot-id]')?.dataset.slotId!==slot)return;
  void submit(field.value);
 };
 return card([header,reviewNotice,reviewExport,hs('div',{'data-question-id':q.id,'data-slot-id':q.slotId||q.id,children:[
  h('p',{children:(vocab?session.pin?.purpose:q._v3RecoveryPurpose)==='extra-practice'?'Extra practice':'Missing credit'}),
  h('p',{children:(vocab?session.remainingItems.length:session.required)+' questions remaining in this section'}),
  stimulus.text&&!(q.prompt||'').includes(stimulus.text)?h('p',{className:'whitespace-pre-wrap',children:stimulus.text}):null,
  diagram?h('img',{key:diagramKey,src:diagram,alt:stimulus.imageAlt||'Diagram for this question',className:'block max-w-full h-auto mx-auto',onLoad:()=>{setLoadedDiagram(diagramKey);setFailedDiagram('')},onError:()=>{setLoadedDiagram('');setFailedDiagram(diagramKey)}}):null,
  diagram&&!diagramReady?h('p',{role:'status',children:failedDiagram===diagramKey?'Diagram failed to load. Retry before answering.':'Loading the question diagram…'}):null,
  failedDiagram===diagramKey?h('button',{type:'button',onClick:()=>{setFailedDiagram('');setLoadedDiagram('');setRetry(n=>n+1)},children:'Retry loading questions'}):null,
  h('h2',{className:'whitespace-pre-wrap font-medium',children:q.prompt}),
  q.task?.instruction?h('p',{className:'text-sm',children:q.task.instruction}):null,
  recoveryResponse({jsx,q,answer,setAnswer,controlsDisabled,busy,activate,submit,typed,slot})]}),
  busy?h('p',{role:'status',children:'Saving your first answer…'}):null,
  guard.lost?h('p',{role:'alert',children:blocked}):guard.pending!==null&&!busy?hs('div',{children:[
   h('p',{role:'alert',children:warning}),
   h('button',{type:'button',disabled:!diagramReady,onClick:()=>void submit(guard.pending),children:'Retry saving the same answer'})
  ]}):error?h('p',{role:'alert',children:error}):null,home]);
}

// Shared answer control. A multi-part calculation uses one value and one submit.
export function recoveryResponse({jsx,q,answer,setAnswer,controlsDisabled,busy,activate,submit,typed,slot}){
 const {jsx:h,jsxs:hs}=jsx;
 const rule=q.answer?.reviewRule;
 return q.format==='mc_single'?hs('div',{className:'space-y-2',children:(q.options||[]).map(option=>h('button',{type:'button',disabled:controlsDisabled,className:'block w-full rounded-lg border p-3 text-left',...activate(()=>submit(option)),onClick:()=>submit(option),children:option},slot+'|'+option))}):
   hs('form',{onSubmit:event=>{event.preventDefault();typed(event.currentTarget)},children:[
    ...(q.physicsFields?physicsAnswerFields({jsx,q,disabled:controlsDisabled}):[h('label',{htmlFor:'v3-recovery-answer',children:rule?'Your answer ('+rule.total+(rule.total===1?' mark)':' marks)'):'Your answer'}),
    h('textarea',{id:'v3-recovery-answer',rows:rule?(q.format==='extended_response'?10:4):undefined,value:answer,onInput:event=>setAnswer(event.currentTarget.value),disabled:controlsDisabled,className:'w-full rounded-lg border p-3',onChange:event=>setAnswer(event.target.value)})]),
    h('button',{type:'submit',className:'btn-primary',disabled:controlsDisabled||(!q.physicsFields&&!answer.trim()),
     ...activate(button=>typed(button.form)),children:busy?'Saving answer…':'Check answer'})]});
}
