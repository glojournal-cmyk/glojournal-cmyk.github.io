// Original approved V3 Daily question IDs are the ONLY allowed practice source.
// No student storage/XP/MP writes. Returning an empty set on missing pinned
// content is deliberate: never substitute unrelated, not independently QA'd IDs.
const TARGETS=Object.freeze({'languages-standard':{year:8},'y8-standard-b':{year:9},'weakness-review':{year:9},'due-review':{year:9}});
const nonEmpty=x=>typeof x==='string'&&x.length>0;
// Additive correction credit: keep the original mark and only accept an
// explicitly identified later practice attempt after the entire first round.
// Unmarked historical retries, duplicate attempts and hints never mint credit.
export function pinnedCorrectionRound(journal,concepts,day,taskId){
 const first=new Map(),credited=new Set(),attemptIds=new Set();
 const target=new Set(Object.values(concepts)).size;
 const prefix='v3-daily-correction:'+day+':'+taskId+':';
 for(const e of journal){
  const id=String(e.questionId||'').split('@')[0],concept=concepts[id];
  if(!Object.hasOwn(concepts,id)||typeof e.correct!=='boolean')continue;
  if(e.attemptId&&attemptIds.has(e.attemptId))continue;
  if(e.attemptId)attemptIds.add(e.attemptId);
  const ok=e.correct===true&&!e.assisted&&!e.hintUsed&&!e.scaffolded;
  if(String(e.attemptId||'').startsWith('v3-daily-correction:')){
   if(String(e.attemptId).startsWith(prefix)&&first.size===target&&first.get(concept)===false&&ok)credited.add(concept);
  }else if(!first.has(concept)){
   first.set(concept,ok);
   if(ok)credited.add(concept);
  }
 }
 return {first,credited,ready:first.size===target};
}
export function pinnedV3DailyPractice({dailyLocked=false,taskId=null,assignment=null,
  subject=null,year=null,topicId=null,day=null,recovery=false,questions=[],journal=[]}={}){
 const applicable=dailyLocked===true&&recovery!==true&&
   Object.hasOwn(TARGETS,String(taskId||'')) &&
   (!['due-review','weakness-review'].includes(taskId) ||
     (assignment?.id===taskId&&assignment.dailyV3===true&&Number(assignment.assignedYear)===9));
 if(!applicable)return {applicable:false,items:[],required:0,issue:null};
 const blocked=issue=>({applicable:true,items:[],required:0,issue});
 if(!assignment||assignment.id!==taskId||assignment.dailyV3!==true||
    assignment.supplyBlocked===true||assignment.planDate!==day||
    !nonEmpty(topicId)||!Array.isArray(questions)||
    (taskId!=='languages-standard'&&Number(assignment.assignedYear)!==TARGETS[taskId].year)||
    Number(year)!==TARGETS[taskId].year)
   return blocked('missing-or-invalid-v3-assignment');
 let allowed,expectedTopic,required;
 if(taskId==='languages-standard'){
   if(!['latin','french'].includes(subject))return blocked('incorrect-language-subject');
   const part=assignment.languageSplit?.[subject];
   if(!part||part.subject!==subject||Number(part.year)!==8||part.target!==5)
     return blocked('missing-signed-language-split');
   allowed=part.approvedQuestionIds;
   expectedTopic=part.topicId;
   required=5;
 }else{
   if(!nonEmpty(subject)||assignment.assignedSubject!==subject||
     Number(assignment.target)!==10)return blocked('invalid-standard-b-assignment');
   allowed=assignment.approvedQuestionIds;
   expectedTopic=assignment.assignedTopic;
   required=10;
 }
 if(!nonEmpty(expectedTopic)||expectedTopic!==topicId||
   !Array.isArray(allowed)||allowed.length!==required||
   new Set(allowed).size!==required||allowed.some(id=>!nonEmpty(id)))
   return blocked('invalid-pinned-v3-question-ids-or-topic');
 const byId=new Map();
 for(const question of questions){
   if(!question||!nonEmpty(question.id)||question.topicId!==topicId)continue;
   if(byId.has(question.id))return blocked('ambiguous-duplicated-question-id-in-bank');
   byId.set(question.id,question);
 }
 if(allowed.some(id=>!byId.has(id)))
   return blocked('approved-question-id-missing-from-loaded-bank');
 const concepts=taskId==='languages-standard'?assignment.languageSplit[subject].approvedConceptByQuestion:assignment.approvedConceptByQuestion;
 if(concepts&&Object.keys(concepts).length===required&&allowed.every(id=>nonEmpty(concepts[id]))&&new Set(Object.values(concepts)).size===required){
  const other=new Set(journal.filter(e=>e?.day===day&&e.dailyTaskId&&e.dailyTaskId!==taskId&&e.formal===true&&!e.repair&&!e.recoveryFor).map(e=>String(e.questionId).split('@')[0]));
  const eligible=journal.filter(e=>e?.day===day&&e.dailyTaskId===taskId&&e.subject===subject&&Number(e.year)===Number(year)&&e.topicId===topicId&&e.formal===true&&!e.repair&&!e.recoveryFor&&!other.has(String(e.questionId).split('@')[0]));
  const round=pinnedCorrectionRound(eligible,concepts,day,taskId);
  if(round.ready){
   const retry=allowed.filter(id=>!round.credited.has(concepts[id]));
   return {applicable:true,items:retry.map(id=>({...byId.get(id),_dailyCorrection:true})),required:retry.length,issue:null,correction:true};
  }
  if(round.first.size){
   const unseen=allowed.filter(id=>!round.first.has(concepts[id]));
   return {applicable:true,items:unseen.map(id=>byId.get(id)),required:unseen.length,issue:null};
  }
 }
 return {applicable:true,items:allowed.map(id=>byId.get(id)),required,issue:null};
}


// A rendered sitting owns its verified question count until the learner
// advances/finishes it. Recording its last first-round answer can make the
// next correction round larger than the current one. Never compare that new
// round's count to the already-open sitting. A changed scope still invalidates it.
export function freezePinnedPractice(previous,{key,scope,pin,ready,year}){
 if(!pin.applicable)return null;
 if(previous?.key===key&&previous?.scope===scope)return previous;
 if(!ready||pin.issue||!pin.items.length||pin.items.length!==pin.required)return null;
 return {key,scope,required:pin.required,items:pin.items.map(q=>Number(year)===8?{...q,_dailyYear8:true}:q)};
}
