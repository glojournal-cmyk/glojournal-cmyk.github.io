import {reviewedRetentionAcademicPatch} from './v3-reviewed-retention-slot-candidate-20261213.js';
import {masteryPracticeAcademicPatch} from './v3-mastery-practice-family-candidate-20261212.js';
// Dedicated fixed-slot Daily player; only an explicit saved assignment can
// open this route. Normal Daily planning does not yet issue slot plans.
import {ordinaryDailySlotRoute,resolveOrdinaryDailySlotTask,reconcileOrdinaryDailySlotState,loadOrdinaryDailySlotBank,mergeOrdinaryDailySlotJournal,ordinaryDailySlotSubmissionJournal} from './daily-approved-slot-route-20261206.js';
import {submitApprovedDailySlot} from './daily-approved-slot-evidence-20261206.js';
import {currentDailyRecoveryReservations} from './recovery-cross-plan-reservations-20261206.js';
import {saveFirstApprovedDailySlot,readFirstApprovedDailySlots} from './durable-study-evidence-20261018.js?v=20261026-journal-fallback3';
const allowed=new Set(['mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation']);
export function ApprovedDailySlotView({react,jsx,store,subject,today,readTopic,questionsForTopic,markQuestion}){
 const {useState,useEffect,useRef}=react,{jsx:h,jsxs:hs}=jsx;
 const state=store(s=>s),day=today(),search=location.search;
 const taskId=new URLSearchParams(search).get('task');
 const task=state.daily?.find(t=>t.id===taskId&&t.planDate===day),resolved=resolveOrdinaryDailySlotTask(task,day,subject);
 const signature=resolved?JSON.stringify([day,resolved.href,resolved.slots]):'';
 const [bank,setBank]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(null),[busy,setBusy]=useState(false),[diagramLoaded,setDiagramLoaded]=useState(''),[diagramFailed,setDiagramFailed]=useState('');
 const mounted=useRef(false),lock=useRef(false),touchPress=useRef(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 useEffect(()=>{
  let active=true;setBank(null);setError('');setAnswer('');setFeedback(null);setDiagramLoaded('');setDiagramFailed('');
  (async()=>{
   try{
    if(!resolved||resolved.entry.subject!==subject||state.today!==day||new URLSearchParams(search).toString()!==resolved.href.split('?')[1])throw Error('No verified fixed Daily assignment.');
    const archived=await readFirstApprovedDailySlots();if(!active)return;
    const live=store.getState(),journal=mergeOrdinaryDailySlotJournal(live.formalAttemptLog,archived),patch=reconcileOrdinaryDailySlotState({...live,formalAttemptLog:journal},day,taskId);
    if(!patch)throw Error('The saved Daily assignment changed. Return Home.');
    store.setState({formalAttemptLog:journal,...patch});
    const questions=await loadOrdinaryDailySlotBank({task,day,subject,readTopic,questionsForTopic});if(!active)return;
    // Restore an academic transition after a durable answer was saved but
    // before the previous page could apply its state patch. Check the bank
    // and current receipt again; never award for Recovery or another day.
    if(resolved.mode==='mastery'||resolved.reviewedRetention){
     const current=store.getState(),academic=resolved.reviewedRetention?reviewedRetentionAcademicPatch(current,day,questions):masteryPracticeAcademicPatch(current,day,taskId,questions);
     if(academic&&today()===day)store.setState(academic);
    }
    setBank(questions);
   }catch(e){if(active)setError(e?.message||'Unable to restore saved Daily answers.')}
  })();
  return()=>{active=false};
 },[signature,subject,search,retry]);
 const session=bank?ordinaryDailySlotRoute({state,day,subject,search,questions:bank}):null;
 const q=session?.eligible?session.items[0]:null;
 const home=h('a',{href:taskId==='languages-standard'&&resolved?task.href:'/',className:'btn-primary',children:taskId==='languages-standard'&&resolved?'Return to Languages Standard':'Return to Daily Tasks'});
 const card=children=>hs('section',{className:'lux-practice-view space-y-4 rounded-xl bg-card p-6',children});
 const heading=hs('div',{children:[h('h1',{className:'text-xl font-semibold',children:({'y8-standard-a':'Standard A','year9-light':'Year 9 Light','y8-standard-b':'Standard B','weakness-review':'Weakness Review','due-review':'Due Review','y8-mastery-a':'Mastery A','y8-mastery-b':'Mastery B','languages-standard':'Languages Standard · '+(subject==='latin'?'Latin':'French')})[taskId]+' · Approved practice'}),h('p',{children:task?.assignedLabel||resolved?.entry.title||('Year '+(resolved?.entry.year||9))}),resolved?.mode==='mastery'?h('p',{children:resolved.practiceOnly?'Daily practice only · repeated families do not certify Mastery.':'Independent first assessment: 17/20 with three independent correct answers starts Day 2 recall. Daily retries do not change the first assessment.'}):null,resolved?.reviewedRetention?h('p',{children:(resolved.retentionStage==='check2'?'Day 2':'Day 7')+' recall · first five independent marks require 4/5; ten correct presentations for Daily.'}):null,session?.eligible?h('p',{children:session.score.correct+'/'+(resolved?.target||10)+' correct · '+session.score.attempts+' answered'}):null]});
 const stimulus=q?.stimulus||{},diagram=typeof stimulus.image==='string'&&/^\/content\/diagrams\/[A-Za-z0-9_./-]+\.(?:svg|png|webp|jpe?g)$/i.test(stimulus.image)&&!stimulus.image.includes('..')?stimulus.image:'';
 const diagramKey=q?.slotId+'|'+diagram,diagramReady=!diagram||diagramLoaded===diagramKey;
 const supported=q&&(allowed.has(q.format)||(task?.scienceStandardB===true&&q?.format==='calculation'&&q.answer?.mode==='numeric'&&Number.isFinite(q.answer.value)))&&!Object.keys(stimulus).some(k=>!['text','direction','marks','image','imageAlt'].includes(k)&&stimulus[k]!=null&&stimulus[k]!=='')&&(!stimulus.image||diagram);
 const submit=async value=>{
  if(lock.current||!supported||!diagramReady)return;
  lock.current=true;setBusy(true);setError('');
  try{
   const live=store.getState(),current=ordinaryDailySlotRoute({state:live,day:today(),subject,search,questions:bank});
   if(!current.eligible||current.items[0]?.slotId!==q.slotId)throw Error('Assignment changed. Reopen Daily Tasks.');
   const pin=current.resolved.slots.find(p=>p.questionId===q.id);
   const held=currentDailyRecoveryReservations(localStorage,day);
   const family=pin?.family;
   const related=[current.resolved.entry,...(current.resolved.entry.reservationEntries||[])].flatMap(e=>e.concepts||[]).filter(g=>(g.sessionFamily||g.conceptId)===family);
   if(!pin||!held.ready||related.some(g=>held.concepts.has(g.conceptId)||g.ids.some(id=>held.ids.has(id)||held.ids.has(g.originalById?.[id]))))throw Error('Question reserved for Recovery. Your previous answers remain saved.');
   const result=await submitApprovedDailySlot({...current.resolved,questions:bank,journal:ordinaryDailySlotSubmissionJournal(live,day,taskId),mode:current.resolved.mode||'standard',slotId:q.slotId,answer:value,now:new Date().toISOString(),markQuestion,saveFirstAnswer:saveFirstApprovedDailySlot});
   if(!result.saved)throw Error(result.reason);
   const latest=store.getState(),journal=mergeOrdinaryDailySlotJournal(latest.formalAttemptLog,[result.entry]),patch=reconcileOrdinaryDailySlotState({...latest,formalAttemptLog:journal},day,taskId);
   if(!patch){store.setState({formalAttemptLog:journal});throw Error('Answer saved, but the dated assignment changed. Return Home to reconcile.');}
   const updated={...latest,formalAttemptLog:journal,...patch};
   const academic=today()!==day?null:current.resolved.reviewedRetention?reviewedRetentionAcademicPatch(updated,day,bank):current.resolved.mode==='mastery'?masteryPracticeAcademicPatch(updated,day,taskId,bank):null;
   store.setState({formalAttemptLog:journal,...patch,...(academic||{})});
   if(mounted.current)setFeedback({correct:result.entry.correct,already:result.reason==='already-marked',prompt:q.prompt,model:q.answer?.modelAnswer||q.answer?.accepted?.[0]||''});
  }catch(e){if(mounted.current)setError(e?.message||'Answer could not be saved.')}
  finally{lock.current=false;if(mounted.current)setBusy(false)}
 };
 if(feedback)return card([heading,h('h2',{children:feedback.prompt}),h('p',{role:'status',children:feedback.already?'Your first answer was already saved.':feedback.correct?'Well done!':'Not quite.'}),!feedback.correct&&feedback.model?h('p',{children:'Correct answer: '+feedback.model}):null,h('button',{type:'button',className:'btn-primary',onClick:()=>{setAnswer('');setFeedback(null)},children:'Continue'}),home]);
 if(!bank)return card([heading,h('p',{role:'status',children:error||'Restoring saved Daily questions…'}),error?h('button',{type:'button',onClick:()=>setRetry(n=>n+1),children:'Retry loading questions'}):null,home]);
 if(!session?.eligible)return card([heading,h('p',{role:'alert',children:session?.reason||'Assignment unavailable.'}),home]);
 if(!q)return card([heading,h('p',{role:'status',children:session.score.completed?(taskId==='languages-standard'?'Language section completed. Return to Languages Standard for the other section.':'Daily task completed.'):'All allocated slots answered. Your marks are saved; further approved practice is required.'}),home]);
 if(!supported)return card([heading,h('p',{role:'alert',children:'This question requires a format not yet supported by this player.'}),home]);
 const disabled=busy||!diagramReady;
 return card([heading,hs('div',{'data-question-id':q.id,'data-slot-id':q.slotId,children:[
  q.repeated?h('p',{children:'Repeated practice'}):null,
  stimulus.text&&!(q.prompt||'').includes(stimulus.text)?h('p',{className:'whitespace-pre-wrap',children:stimulus.text}):null,
  diagram?h('img',{key:diagramKey,src:diagram,alt:stimulus.imageAlt||'Question diagram',className:'block max-w-full h-auto mx-auto',onLoad:()=>{setDiagramLoaded(diagramKey);setDiagramFailed('')},onError:()=>{setDiagramLoaded('');setDiagramFailed(diagramKey)}}):null,
  diagramFailed===diagramKey?h('button',{type:'button',onClick:()=>setRetry(n=>n+1),children:'Retry loading diagram'}):null,
  h('h2',{className:'whitespace-pre-wrap font-medium',children:q.prompt}),
  q.task?.instruction?h('p',{children:q.task.instruction}):null,
  q.format==='mc_single'?hs('div',{className:'space-y-2',children:(q.options||[]).map(option=>h('button',{type:'button',disabled,className:'block w-full rounded-lg border p-3 text-left',onClick:()=>submit(option),children:option},option))}):hs('form',{onSubmit:e=>{e.preventDefault();const field=e.currentTarget.querySelector('textarea');void submit(field?.value||'')},children:[h('label',{htmlFor:'approved-slot-answer',children:'Your answer'}),h('textarea',{id:'approved-slot-answer',value:answer,disabled,onInput:e=>setAnswer(e.currentTarget.value),onChange:e=>setAnswer(e.currentTarget.value),className:'w-full rounded-lg border p-3'}),h('button',{type:'submit',disabled,className:'btn-primary',style:{touchAction:'manipulation'},
   // WebKit can deliver the final click to the form after a textarea loses focus.
   // Commit a deliberate primary touch on the same slot without relying on that click.
   onPointerDown:event=>{if(event.pointerType==='touch'&&event.isPrimary)touchPress.current={id:event.pointerId,x:event.clientX,y:event.clientY,slot:q.slotId}},
   onPointerCancel:()=>{touchPress.current=null},
   onPointerUp:event=>{
    const press=touchPress.current;touchPress.current=null;
    if(event.pointerType!=='touch'||!event.isPrimary||!press||press.id!==event.pointerId||press.slot!==q.slotId||
       Math.hypot(event.clientX-press.x,event.clientY-press.y)>16||event.currentTarget.disabled||
       !event.currentTarget.contains(document.elementFromPoint(event.clientX,event.clientY)))return;
    const field=event.currentTarget.form?.querySelector('textarea');
    event.preventDefault();void submit(field?.value||'');
   },children:busy?'Saving answer…':'Check answer'})]})
 ]}),error?h('p',{role:'alert',children:error}):null,home]);
}
