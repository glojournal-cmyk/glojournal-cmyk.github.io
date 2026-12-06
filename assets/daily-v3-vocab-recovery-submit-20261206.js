// The vocabulary route has its own lexical quota and does not invoke
// the legacy vocabulary award or the ordinary Daily question counter.
import {scoreV3VocabRecovery,reconcileV3VocabRecoveryHistory} from './daily-v3-vocab-recovery-ledger-20261206.js';
const fail=reason=>({saved:false,reason});
const formats=new Set(['typed_exact','typed_equivalent','controlled_translation']);
export function vocabRecoveryHref(date,subject){
 return '/study/'+subject+'/practise?daily=1&locked=1&year=8&mode=y8vocab&task='+subject+'-vocab&recover='+encodeURIComponent(date)+'&v3recovery=1';
}
export function vocabRecoverySession(input){
 const {subject,date,search,pool}=input;
 if(!['latin','french'].includes(subject)||search!=='?'+vocabRecoveryHref(date,subject).split('?')[1])return {eligible:false,reason:'invalid-vocab-recovery-route'};
 const score=scoreV3VocabRecovery(input);
 if(!score.eligible)return score;
 const next=score.record.items.find(q=>score.remainingItems.includes(q.questionId));
 if(!next)return {...score,finished:true};
 const row=pool.find(p=>p.questionId===next.questionId&&p.concept===next.concept&&p.topicId===next.topicId&&p.year===next.year);
 const q=row?.question;
 if(!q||q.id!==next.questionId||q.topicId!==next.topicId||!formats.has(q.format)||
   q.formal===false||q.status==='preview'||q.status==='disabled'||q._repair||q.answer?.reviewOnly||q.answer?.practiceFeedbackOnly||
   !Array.isArray(q.answer?.accepted)||!q.answer.accepted.length)
   return {eligible:false,reason:'ineligible-vocab-bank-question'};
 return {...score,question:q,pin:next};
}
export async function submitV3VocabRecovery({store,storage,date,today,subject,search,pool,questionId,answer,now,markQuestion,saveFirstAnswer,mergeEvidence}={}){
 const input={state:store.getState(),storage,date,today,subject,search,pool};
 const session=vocabRecoverySession(input),q=session.question,pin=session.pin;
 if(!session.eligible||!q||q.id!==questionId)return fail(session.reason||'not-next-approved-word');
 if(typeof answer!=='string'||!answer.trim())return fail('invalid-answer');
 if(typeof now!=='string'||!Number.isFinite(Date.parse(now))||Date.parse(now)<Date.parse(session.record.createdAt))return fail('invalid-answer-time');
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now)).map(x=>[x.type,x.value]));
 if([parts.year,parts.month,parts.day].join('-')!==today)return fail('answer-date-changed');
 let mark;
 try{mark=markQuestion(q,answer,subject,{})}catch{return fail('marking-failed')}
 if(typeof mark?.ok!=='boolean')return fail('invalid-mark');
 const taskId=subject+'-vocab',attemptId=['v3-pinned-recovery',date,taskId,q.id].join(':');
 const proposed={at:now,day:today,attemptId,questionId:q.id,correct:mark.ok,subject,year:pin.year,
  topicId:pin.topicId,vocabConcept:pin.concept,format:q.format,mode:'y8vocab',dailyTaskId:taskId,recoveryFor:date,
  formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false};
 let saved;
 try{saved=await saveFirstAnswer(proposed)}catch{return fail('answer-not-durably-saved')}
 if(!saved||['attemptId','questionId','subject','year','topicId','vocabConcept','mode','dailyTaskId','recoveryFor','formal','repair','assisted','hintUsed','scaffolded'].some(k=>saved[k]!==proposed[k])||
    typeof saved.correct!=='boolean'||saved.dailyVocab)return fail('saved-answer-scope-mismatch');
 const live=store.getState(),journal=mergeEvidence(live.formalAttemptLog,[saved]),state={...live,formalAttemptLog:journal};
 const result=scoreV3VocabRecovery({...input,state});
 const history=reconcileV3VocabRecoveryHistory({...input,state,history:live.dailyLog});
 try{store.setState({formalAttemptLog:journal,...(history!==live.dailyLog?{dailyLog:history}:{})})}
 catch{return {saved:true,reason:'journal-saved-reopen-required',correct:saved.correct,feedback:null}}
 const same=saved.at===proposed.at&&saved.correct===proposed.correct;
 return {saved:true,reason:same?'marked':'already-marked',correct:saved.correct,feedback:same?mark:null,
   older:result.older,newer:result.newer,progress:result.progress,extraSubmitted:result.extraSubmitted,
   complete:history?.[date]?.tasks?.find(t=>t.id===taskId)?.v3RecoveryCompleted===true};
}
