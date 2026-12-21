import {submitRecovery} from './recovery-core.js?runtime=26de9916b0ce0101';
// The vocabulary route has its own lexical quota and does not invoke
// the legacy vocabulary award or the ordinary Daily question counter.
import {scoreV3VocabRecovery,reconcileV3VocabRecoveryHistory,renderableVocabRecoveryQuestion} from './daily-v3-vocab-recovery-ledger-20261206.js?runtime=26de9916b0ce0101';
const fail=reason=>({saved:false,reason});
export function vocabRecoveryHref(date,subject){
 return '/study/'+subject+'/practise?daily=1&locked=1&year=8&mode=y8vocab&task='+subject+'-vocab&recover='+encodeURIComponent(date)+'&v3recovery=1';
}
export function vocabRecoverySession(input){
 const {subject,date,search,pool}=input;
 if(!['latin','french'].includes(subject)||search!=='?'+vocabRecoveryHref(date,subject).split('?')[1])return {eligible:false,reason:'invalid-vocab-recovery-route'};
 const score=scoreV3VocabRecovery(input);
 if(!score.eligible)return score;
 const next=score.record.items.find(q=>score.remainingItems.includes(q.slotId||q.questionId));
 if(!next)return {...score,finished:true};
 const row=pool.find(p=>p.questionId===next.questionId&&p.concept===next.concept&&p.topicId===next.topicId&&p.year===next.year);
 const q=row?.question;
 if(!renderableVocabRecoveryQuestion(q)||q.id!==next.questionId||q.topicId!==next.topicId)
   return {eligible:false,reason:'ineligible-vocab-bank-question'};
 return {...score,question:{...q,slotId:next.slotId||q.id},pin:next};
}
export async function submitV3VocabRecovery({store,storage,date,today,subject,search,pool,questionId,slotId,answer,now,markQuestion,saveFirstAnswer,mergeEvidence}={}){
 const input={state:store.getState(),storage,date,today,subject,search,pool};
 const session=vocabRecoverySession(input),q=session.question,pin=session.pin;
 if(!session.eligible||!q||q.id!==questionId)return fail(session.reason||'not-next-approved-word');
 const slot=pin.slotId||q.id;
 if((slotId!=null&&slotId!==slot)||(slot!==q.id&&slotId==null))return fail('not-next-approved-word');
 return submitRecovery({store,input,q,answer,now,createdAt:session.record.createdAt,taskId:subject+'-vocab',subject,
  scope:{...(slot===q.id?{}:{slotId:slot}),year:pin.year,topicId:pin.topicId,vocabConcept:pin.concept,mode:'y8vocab'},
  markQuestion,saveFirstAnswer,mergeEvidence,score:scoreV3VocabRecovery,reconcile:reconcileV3VocabRecoveryHistory});
}
