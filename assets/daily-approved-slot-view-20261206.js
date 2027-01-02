import {useListening} from './listening.js'
import {structuredAnswer} from './structured-response.js'
import {consumeSubmittedTouch} from './recovery-choice-guard-20261231.js?runtime=a168202701010001';
import {fixedSurface,scheme,topicLine} from './fixed-study-surface-20261231.js';
import {usePeerMark,guardSlot,pinnedPrefix,dailyPrefix,warning,blocked} from './recovery-choice-guard-20261231.js?runtime=a168202701010001';
import {acquireStudyLock} from './recovery-cross-plan-reservations-20261206.js?runtime=a168202701010001';
import {serialRecoveryDraft} from './durable-study-evidence-20261018.js?runtime=a168202701010001';
import {publishProgress} from './recovery-core.js?runtime=a168202701010001';
import {physicsAnswerFields,physicsFormValue} from './physics-stage9c.js?runtime=a168202701010001';
import {questionDiagram} from './daily-question-diagram.js';
// Dedicated fixed-slot Daily player; only an explicit saved assignment can
// open this route. Normal Daily planning does not yet issue slot plans.
import {ordinaryDailySlotRoute,resolveOrdinaryDailySlotTask,reconcileOrdinaryDailySlotState,loadOrdinaryDailySlotBank,mergeOrdinaryDailySlotJournal,ordinaryDailySlotSubmissionJournal} from './daily-approved-slot-route-20261206.js?runtime=a168202701010001';
import {submitApprovedDailySlot} from './daily-approved-slot-evidence-20261206.js?runtime=a168202701010001';
import {readScopedProtectedFirstAnswers,saveFirstApprovedDailySlot,readFirstApprovedDailySlots} from './durable-study-evidence-20261018.js?runtime=a168202701010001';
import {mixedDailyTask,resolveMixedDailyTask} from './daily-subject-scope-20261230.js?runtime=a168202701010001';
const allowed=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
export function ApprovedDailySlotView({react,jsx,store,subject,today,readTopic,questionsForTopic,markQuestion}){
 const {useState,useEffect,useRef}=react,{jsx:h,jsxs:hs}=jsx;
 const state=store(s=>s),day=today();
 // Home appends this exact cache-busting suffix to practice links. It is
 // transport metadata, not part of the immutable assignment receipt.
 // Strip only the single known trailing suffix; all other params still
 // undergo the existing exact-route and saved-slot validation.
 const search=location.search.replace(/&v=20261010-chem-marking1$/,'');
 const taskId=new URLSearchParams(search).get('task');
 const task=state.daily?.find(t=>t.id===taskId&&t.planDate===day),resolved=resolveOrdinaryDailySlotTask(task,day,subject);
 const mastery=mixedDailyTask(task)&&['y8-mastery-a','y8-mastery-b'].includes(taskId);
 const signature=resolved?JSON.stringify([day,resolved.href,resolved.slots]):'';
 const [bank,setBank]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[feedback,setFeedback]=useState(null),[busy,setBusy]=useState(false),[diagramLoaded,setDiagramLoaded]=useState(''),[diagramFailed,setDiagramFailed]=useState('');
 const mounted=useRef(false),lock=useRef(false),touchPress=useRef(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 useEffect(()=>{
  let active=true;setBank(null);setError('');setFeedback(null);setDiagramLoaded('');setDiagramFailed('');
  (async()=>{
   try{
    if(!resolved||resolved.entry.subject!==subject||state.today!==day||new URLSearchParams(search).toString()!==resolved.href.split('?')[1])throw Error('No verified fixed Daily assignment.');
    const archived=await readFirstApprovedDailySlots(day,taskId);if(!active)return;

    if(mastery&&archived.some(r=>r.bankVersion==='mixed-mastery-v1'&&!store.getState().formalAttemptLog?.some(e=>e.attemptId===r.attemptId))){

     for(const r of archived){if(!active)return;await store.getState().applyMasteryReceipt(r)}
    }
    const live=store.getState(),journal=mergeOrdinaryDailySlotJournal(live.formalAttemptLog,archived),patch=reconcileOrdinaryDailySlotState({...live,formalAttemptLog:journal},day,taskId);
    if(!patch)throw Error('The saved Daily assignment changed. Return Home.');
    publishProgress(store,live,{formalAttemptLog:journal,...patch});
    const questions=await loadOrdinaryDailySlotBank({task,day,subject,readTopic,questionsForTopic});if(!active)return;
    setBank(questions);
   }catch(e){if(active)setError(e?.message||'Unable to restore saved Daily answers.')}
  })();
  return()=>{active=false};
 },[signature,subject,search,retry]);
 const session=bank?ordinaryDailySlotRoute({state,day,subject,search,questions:bank}):null;
 const q=session?.eligible?session.items[0]:null;
 const other=taskId==='languages-standard'&&mixedDailyTask(task)?resolveMixedDailyTask(task,day,subject==='latin'?'french':'latin'):null;
 const home=h('a',{href:taskId==='languages-standard'&&resolved&&!other?task.href:'/',className:'btn-primary',children:taskId==='languages-standard'&&resolved&&!other?'Return to Languages Standard':'Return to Daily Tasks'});
 const languagesUI=taskId==='languages-standard';
 const card=children=>fixedSurface(jsx,'lux-practice-view approved-slot-view',children);
 const heading=hs('div',{...(languagesUI?{style:{padding:'8px 12px',borderBottom:'1px solid #ca9a55',color:'#102033'}}:{}),children:[h('h1',{className:languagesUI?'font-display text-3xl font-semibold':'text-xl font-semibold',children:({'y8-mastery-a':'Mastery A','y8-mastery-b':'Mastery B','y8-standard-a':'Standard A','year9-light':'Year 9 Light','y8-standard-b':'Standard B','weakness-review':'Weakness Review','due-review':'Due Review','languages-standard':'Languages Standard · '+(subject==='latin'?'Latin':'French')})[taskId]+' · Approved practice'}),h('p',{children:(feedback?.topic??topicLine(q))||task?.assignedLabel||resolved?.entry.title||('Year '+(resolved?.entry.year||9))}),session?.eligible?h('p',{children:session.score.correct+'/'+(resolved?.target||10)+' correct · '+session.score.attempts+' answered'}):null]});
 const science=task?.scienceStandardB===true||q?._reviewedScienceDaily===true;
 const following=session?.eligible?session.items[1]:null
 const futureDiagram=questionDiagram(following?.stimulus?.image,science)
 useEffect(()=>{
  if(!futureDiagram)return
  const u=new URL(futureDiagram,location.href)
  if(u.origin!==location.origin)return
  const img=new Image()
  img.decoding='async';img.fetchPriority='low';img.src=u.href
  if(img.decode)void img.decode().catch(()=>{})
 },[futureDiagram])
 const stimulus=q?.stimulus||{},diagram=questionDiagram(stimulus.image,science);
 const diagramKey=q?.slotId+'|'+diagram,diagramReady=!diagram||diagramLoaded===diagramKey;
 const supported=q&&(allowed.has(q.format)||(science&&q?.format==='calculation'&&q.answer?.mode==='numeric'&&Number.isFinite(q.answer.value)))&&!Object.keys(stimulus).some(k=>!['text','direction','marks','image','imageAlt'].includes(k)&&stimulus[k]!=null&&stimulus[k]!=='')&&(!stimulus.image||diagram);
 const heldAnswer=useRef(null);
 const guard=q?guardSlot(dailyPrefix+JSON.stringify([day,taskId,q.slotId||q.id,q.id]),heldAnswer,acquireStudyLock,serialRecoveryDraft):null;
 const peer=usePeerMark(react,q&&!feedback?['v3-daily-slot',day,taskId,q.slotId].join(':'):null,q?.id,readScopedProtectedFirstAnswers,lock);
 const audio=useListening(react,h,feedback?null:q)
 const submit=async value=>{
  if(!audio.heard&&guard?.pending===null)return
  if(peer&&guard?.pending===null)return;
  if(!guard||guard.lost||(guard.pending!==null&&guard.pending!==value))return;
  if(lock.current||!supported||!diagramReady)return;
  lock.current=true;setBusy(true);setError('');
  try{
   const live=store.getState(),current=ordinaryDailySlotRoute({state:live,day:today(),subject,search,questions:bank});
   if(!current.eligible||current.items[0]?.slotId!==q.slotId)throw Error('Assignment changed. Reopen Daily Tasks.');
   const pin=current.resolved.slots.find(p=>p.questionId===q.id);
   if(!pin)throw Error('Question is not part of this assignment.');
   const result=await submitApprovedDailySlot({...current.resolved,questions:bank,journal:ordinaryDailySlotSubmissionJournal(live,day,taskId),mode:current.resolved.mode||'standard',slotId:q.slotId,answer:value,now:new Date().toISOString(),markQuestion,saveFirstAnswer:proposed=>guard.save(value,saveFirstApprovedDailySlot,mastery?{...proposed,bankVersion:'mixed-mastery-v1'}:proposed)});
   if(!result.saved)throw Error(result.reason);
   guard.confirmed(value);
   if(mastery&&result.entry.bankVersion==='mixed-mastery-v1'){
    try{await store.getState().applyMasteryReceipt(result.entry)}
    catch(err){if(mounted.current)setBank(null);throw err}
   }else{
   const latest=store.getState(),journal=mergeOrdinaryDailySlotJournal(latest.formalAttemptLog,[result.entry]),patch=reconcileOrdinaryDailySlotState({...latest,formalAttemptLog:journal},day,taskId);
   if(!patch){publishProgress(store,latest,{formalAttemptLog:journal});throw Error('Answer saved, but the dated assignment changed. Return Home to reconcile.');}
   publishProgress(store,latest,{formalAttemptLog:journal,...patch});
   }
   if(mounted.current)setFeedback({topic:topicLine(q),correct:result.entry.correct,already:result.reason==='already-marked',prompt:q.prompt,physicsMark:q.physicsFields&&result.reason==='marked'?{score:result.entry.marksEarned,total:result.entry.marksPossible}:null,model:q.answer?.modelAnswer||q.answer?.accepted?.[0]||''});
  }catch(e){if(mounted.current)setError(e?.message||'Answer could not be saved.')}
  finally{lock.current=false;if(mounted.current)setBusy(false)}
 };
 if(peer&&!busy&&!feedback&&!guard?.lost&&guard?.pending===null)return card([
  h('p',{role:'status',children:'This first answer was saved in another tab. Reopen to check your progress.'}),
  h('button',{type:'button',className:'btn-primary',onClick:()=>location.reload(),children:'Reopen saved question'}),home]);
 if(feedback)return card([heading,h('h2',{children:feedback.prompt}),h('p',{role:'status',children:feedback.already?'Your first answer was already saved.':feedback.correct?'Well done!':'Not quite.'}),feedback.physicsMark?h('p',{children:'Marks: '+feedback.physicsMark.score+' / '+feedback.physicsMark.total}):null,!feedback.correct&&feedback.model?scheme(jsx,feedback.physicsMark?'Source mark scheme':'Correct answer',feedback.model):null,h('button',{type:'button',className:languagesUI?'approved-slot-continue':'btn-primary',...(languagesUI?{style:{minHeight:'48px',padding:'10px 20px',background:'#e9c483',color:'#102033',borderRadius:'12px',fontWeight:700}}:{}),onClick:()=>{setFeedback(null)},children:feedback.physicsMark?'Save & Continue':'Continue'}),home]);
 if(!bank)return card([heading,h('p',{role:'status',children:error||'Restoring saved Daily questions…'}),error?h('button',{type:'button',onClick:()=>setRetry(n=>n+1),children:'Retry loading questions'}):null,home]);
 if(!session?.eligible)return card([heading,h('p',{role:'alert',children:session?.reason||'Assignment unavailable.'}),home]);
 // Render navigation only after the ordinary verified result, never from a last click.
 const onward=!q&&session.score.completed&&task?.done===true&&!busy&&!error
   ?globalThis.GardenWay?.next(state,task,day,globalThis.LuxJourney):null;
 if(!q)return card([heading,h('p',{role:'status',children:session.score.completed?(taskId==='languages-standard'&&!task.done?'Language section completed.':'Daily task completed.'):'All allocated slots answered. Your marks are saved; further approved practice is required.'}),
   other&&!task.done?h('a',{href:other.href,className:'btn-primary',children:'Continue '+(other.entry.subject==='french'?'French':'Latin')}):null,
   onward?h('a',{className:'btn-primary sg-onward',href:onward.href,children:onward.label}):null,home]);
 if(!supported)return card([heading,h('p',{role:'alert',children:'This question requires a format not yet supported by this player.'}),home]);
 const disabled=!audio.heard||busy||!diagramReady||guard.lost||guard.pending!==null;
 const readResponse=form=>q.physicsFields?physicsFormValue(form):form.querySelector('textarea')?.value||'';
 return card([heading,hs('div',{key:q.slotId,'data-question-id':q.id,'data-slot-id':q.slotId,children:[
  q.repeated?h('p',{children:'Repeated practice'}):null,
  audio.control,
  stimulus.text&&!(q.prompt||'').includes(stimulus.text)?h('p',{className:'whitespace-pre-wrap',children:stimulus.text}):null,
  diagram?h('img',{key:diagramKey,src:diagram,alt:stimulus.imageAlt||'Question diagram',className:'block max-w-full h-auto mx-auto',onLoad:()=>{setDiagramLoaded(diagramKey);setDiagramFailed('')},onError:()=>{setDiagramLoaded('');setDiagramFailed(diagramKey)}}):null,
  diagramFailed===diagramKey?h('button',{type:'button',onClick:()=>setRetry(n=>n+1),children:'Retry loading diagram'}):null,
  h('h2',{className:'whitespace-pre-wrap font-medium',...(languagesUI?{style:{fontSize:'clamp(21px,2.4vw,30px)',lineHeight:1.35,color:'#102033'}}:{}),children:q.prompt}),
  q.task?.instruction?h('p',{children:q.task.instruction}):null,
  q._structured?structuredAnswer({jsx,q,submit,disabled:disabled}):q.format==='mc_single'?hs('div',{className:'space-y-2',children:(q.options||[]).map(option=>h('button',{type:'button',disabled,className:'block w-full rounded-lg border p-3 text-left',...(languagesUI?{style:{minHeight:'48px',background:'#10283f',color:'#f8e9c9',fontSize:'18px'}}:{}),onClick:()=>submit(option),children:option},option))}):hs('form',{...(languagesUI?{style:{display:'grid',gap:'10px',maxWidth:'100%'}}:{}),onSubmit:e=>{e.preventDefault();void submit(readResponse(e.currentTarget))},children:[...(q.physicsFields?physicsAnswerFields({jsx,q,disabled}):[h('label',{htmlFor:'approved-slot-answer',children:'Your answer'}),h('textarea',{id:'approved-slot-answer',disabled,className:'w-full rounded-lg border p-3',...(languagesUI?{rows:2,style:{minHeight:'64px',fontSize:'20px',boxSizing:'border-box',color:'#fff4dc',background:'#07172a'}}:{})})]),h('button',{type:'submit',disabled,className:languagesUI?'approved-slot-submit':'btn-primary',style:languagesUI?{touchAction:'manipulation',minHeight:'48px',padding:'10px 20px',justifySelf:'start',fontSize:'18px',background:'#e9c483',color:'#102033',border:'1px solid #ca9a55',borderRadius:'12px',fontWeight:700}:{touchAction:'manipulation',...(q.physicsFields?{minHeight:44}: {})},
   // WebKit can deliver the final click to the form after a textarea loses focus.
   // Commit a deliberate primary touch on the same slot without relying on that click.
   onMouseDown:event=>{
    const editor=event.currentTarget.form?.ownerDocument.activeElement;
    if(event.button===0&&editor?.form===event.currentTarget.form&&editor.matches('input,textarea'))event.preventDefault();
   },
   onPointerDown:event=>{
    touchPress.current=null;
    const form=event.currentTarget.form;
    if(form&&event.pointerType==='touch'&&event.isPrimary){
     touchPress.current={id:event.pointerId,x:event.clientX,y:event.clientY,slot:q.slotId,form,value:readResponse(form)};
    }
   },
   onPointerCancel:()=>{touchPress.current=null},
   onPointerUp:event=>{
    const press=touchPress.current;touchPress.current=null;
    if(event.pointerType!=='touch'||!event.isPrimary||!press||press.id!==event.pointerId||press.slot!==q.slotId||
       Math.hypot(event.clientX-press.x,event.clientY-press.y)>16||event.currentTarget.disabled||
       !event.currentTarget.contains(document.elementFromPoint(event.clientX,event.clientY)))return;
    const form=event.currentTarget.form;
    if(!form||form!==press.form||!form.isConnected)return;
    consumeSubmittedTouch(event.currentTarget);event.preventDefault();void submit(press.value);
   },children:busy?'Saving answer…':'Check answer'})]})
 ]}),guard.lost?h('p',{role:'alert',children:blocked}):guard.pending!==null&&!busy?hs('div',{children:[
   h('p',{role:'alert',children:warning}),
   h('button',{type:'button',disabled:!diagramReady,onClick:()=>void submit(guard.pending),children:'Retry saving the same answer'})
  ]}):error?h('p',{role:'alert',children:error}):null,home]);
}
