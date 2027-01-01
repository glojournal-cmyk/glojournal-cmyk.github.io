import * as recoveryClock from './recovery-policy.js';
// A new, explicitly separate assessment, never evidence of an old answer.
// No calls to Daily/Recovery writers or reward functions.
import {approvedPracticeRecoveryTopics} from './daily-v3-practice-recovery-plan-20261206.js?runtime=a168202701010001';
import {renderableVocabRecoveryQuestion} from './daily-v3-vocab-recovery-ledger-20261206.js?runtime=a168202701010001';
export const REASSESS_KEY='lux-french-separate-reassessment-v1';
const topic='fr-y8-s01-quick-rules',clone=x=>JSON.parse(JSON.stringify(x));
const fail=reason=>({ok:false,reason});
const day=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
export function reassessmentScope({date,today,task}){
 if(!day(date)||!day(today)||!recoveryClock.inWindow(today,date)||task?.dailyV3!==true||task.planDate!==date||task.done||task.supplyBlocked||!(Number(task.progress)>0&&Number(task.progress)<Number(task.target)))return null;
 const vocab=task.id==='french-vocab'&&task.vocabSplit===true&&task.target===30&&task.href==='/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab';
 const quick=task.id==='weakness-review'&&task.target===10&&task.assignedSubject==='french'&&task.assignedYear===8&&task.assignedTopic===topic&&task.href==='/study/french/practise?daily=1&locked=1&year=8&mode=weak&task=weakness-review&topic='+topic;
 return vocab||quick?{key:date+'|'+task.id,signature:JSON.stringify(task),target:task.target}:null;
}
const questionOK=q=>q?.status==='enabled'&&!q.preview&&q.formal!==false&&!q._repair&&!q.answer?.reviewOnly&&!q.answer?.practiceFeedbackOnly&&typeof q.prompt==='string'&&q.prompt.trim()&&Array.isArray(q.answer?.accepted)&&q.answer.accepted.length>0&&q.answer.accepted.every(x=>typeof x==='string'&&x.trim());
export function reassessmentQuestions({task,pool,bank}){
 const rows=[],seen=new Set(),ids=new Set();
 const add=(q,concept,year,extra=false)=>{
  if(!questionOK(q)||!concept||seen.has(concept)||ids.has(q.id))return false;
  seen.add(concept);ids.add(q.id);rows.push({question:clone(q),concept,year,extra});return true;
 };
 if(task?.id==='french-vocab'){
  for(const [year,count,extra] of [[8,20,false],[9,10,false]]){
   let n=0;for(const p of pool||[]){const q=p?.question;if(Number(p?.year)!==year||q?.id!==p.questionId||q?.topicId!==p.topicId||!renderableVocabRecoveryQuestion(q))continue;if(add(q,p.concept,year,extra)&&++n===count)break}
   if(n!==count)return [];
  }
 }else if(task?.id==='weakness-review'){
  if(bank?.topicId!==topic||bank.subject!=='french'||Number(bank.year)!==8)return [];
  const approved=approvedPracticeRecoveryTopics.find(t=>t.topicId===topic&&t.subject==='french'&&t.year===8);
  const byId=new Map((bank.questions||[]).map(q=>[q.id,q]));
  for(const g of approved?.concepts||[]){
   const q=byId.get(g.ids[0]);if(!questionOK(q)||q.topicId!==topic||q.ordinary===false||q.format!==g.format||!q.answer.accepted.includes(g.expectedAnswer))continue;
   if(q.format==='mc_single'&&(!Array.isArray(q.options)||q.options.filter(o=>o===g.expectedAnswer).length!==1))continue;
   if(!['mc_single','controlled_translation','typed_exact','typed_equivalent'].includes(q.format))continue;
   add(q,g.conceptId,8,rows.length>=10);
  }
  if(rows.length<10)return [];
  rows.length=10;
 }else return [];
 return rows.map((r,i)=>({...r,slot:String(i+1)+':'+r.question.id}));
}
function read(storage){const raw=storage.getItem(REASSESS_KEY);if(raw===null)return {};const data=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid reassessment store');return data}
const pins=rows=>rows.map(r=>[r.slot,r.question.id,r.concept,r.year,r.extra]);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function reassessmentState({scope,rows,storage,mark}){
 try{
  if(!scope||rows.length!==scope.target||typeof mark!=='function')return fail('unavailable');
  const data=read(storage),record=data[scope.key];
  if(record&&(!same(record.signature,scope.signature)||!Array.isArray(record.pins)||![scope.target,scope.target+5].includes(record.pins.length)||!same(record.pins.slice(0,scope.target),pins(rows))||!Array.isArray(record.answers)||record.answers.length>record.pins.length))return fail('saved-plan-changed');
  const answers=record?.answers||[];
  // Old optional answers remain attached to their original pins, never to core credit.
  if(answers.slice(scope.target).some((a,i)=>!a||record.pins[scope.target+i]?.[4]!==true||a.slot!==record.pins[scope.target+i][0]||typeof a.correct!=='boolean'||typeof a.answer!=='string'||!a.answer.trim()||a.answer.length>2000))return fail('saved-proof-unavailable');
  const marks=answers.slice(0,scope.target).map((a,i)=>{
   if(a?.slot!==rows[i].slot||typeof a.answer!=='string'||!a.answer.trim()||a.answer.length>2000||typeof a.correct!=='boolean'||(rows[i].question.format==='mc_single'&&!rows[i].question.options.includes(a.answer))||a.correct!==mark(rows[i].question,a.answer,'french',{}).ok)throw Error('invalid saved answer');
   return a.correct;
  });
  return {ok:true,answers,submitted:Math.min(scope.target,answers.length),correct:marks.slice(0,scope.target).filter(Boolean).length,extraSubmitted:Math.max(0,answers.length-scope.target),finished:answers.length>=scope.target+recoveryClock.extras(scope.key.slice(0,10)),passed:answers.length>=scope.target+recoveryClock.extras(scope.key.slice(0,10))&&marks.slice(0,scope.target).every(Boolean)};
 }catch{return fail('saved-proof-unavailable')}
}
export function submitReassessment({scope,rows,storage,mark,slot,answer}){
 try{
  const current=reassessmentState({scope,rows,storage,mark});if(!current.ok||current.finished||rows[current.submitted]?.slot!==slot||typeof answer!=='string'||!answer.trim()||answer.length>2000)return fail('answer-not-accepted');
  const q=rows[current.submitted].question;if(q.format==='mc_single'&&!q.options.includes(answer))return fail('invalid-choice');
  const result=mark(q,answer,'french',{});if(typeof result?.ok!=='boolean')return fail('marking-failed');
  const data=read(storage),answers=[...current.answers,{slot,answer,correct:result.ok}];
  const updated={...data,[scope.key]:{signature:scope.signature,pins:data[scope.key]?.pins??pins(rows),answers}};
  storage.setItem(REASSESS_KEY,JSON.stringify(updated));
  if(!same(read(storage)[scope.key],updated[scope.key]))return fail('save-not-verified');
  return {...reassessmentState({scope,rows,storage,mark}),feedback:result};
 }catch{return fail('save-not-verified')}
}
export function addFrenchReassessment(item,{date,task,getState,today,load,loadMarker,withLock,storage}){
 if(item.querySelector('[data-lux-french-reassessment]'))return;
 const area=document.createElement('div');area.dataset.luxFrenchReassessment='true';
 const open=document.createElement('button');open.type='button';open.textContent='Start or continue separate French reassessment';
 const body=document.createElement('div');body.hidden=true;area.append(open,body);item.append(area);
 const scope=()=>reassessmentScope({date,today:today(),task:getState().dailyLog?.[date]?.tasks?.find(t=>t.id===task.id)});
 let rows=[],mark;
 const show=()=>{
  body.replaceChildren();body.hidden=false;
  const sc=scope(),state=reassessmentState({scope:sc,rows,storage,mark});
  const note=document.createElement('p');note.textContent='New assessment only. Original '+task.progress+'/'+task.target+' remains unchanged. No historical Recovery credit, Daily credit or rewards.';body.append(note);
  if(!state.ok){body.append(document.createTextNode('Reassessment unavailable: '+state.reason));open.disabled=false;return}
  const stats=document.createElement('p');stats.textContent=state.correct+'/'+sc.target+' correct · '+state.submitted+'/'+(sc.target+recoveryClock.extras(date))+' submitted'+(recoveryClock.extras(date)?' · '+state.extraSubmitted+'/5 extra':'');body.append(stats);
  if(state.finished){const p=document.createElement('p');p.textContent=state.passed?'Separate reassessment passed. Original record unchanged.':'Separate reassessment finished; not all core questions correct. Original record unchanged.';body.append(p);open.disabled=false;return}
  const row=rows[state.submitted],q=row.question,p=document.createElement('p');p.textContent=q.prompt;p.style.whiteSpace='pre-wrap';body.append(p);
  const status=document.createElement('p');status.setAttribute('role','status');
  let busy=false;const controls=[];
  const send=async answer=>{
   if(busy||!answer.trim())return;busy=true;controls.forEach(x=>x.disabled=true);
   let result;try{result=await withLock(()=>submitReassessment({scope:scope(),rows,storage,mark,slot:row.slot,answer}));}catch{result=fail('save-not-verified')}
   if(!result?.ok){status.textContent='Answer not verified: '+(result?.reason||'retry');busy=false;controls.forEach(x=>x.disabled=false);return}
   status.textContent=(result.feedback.ok?'Correct. ':'Not correct. ')+String(result.feedback.model||q.answer.accepted[0]);
   const next=document.createElement('button');next.type='button';next.textContent='Continue reassessment';next.addEventListener('click',show,{once:true});body.append(next);
  };
  if(q.format==='mc_single'){for(const option of q.options){const b=document.createElement('button');b.type='button';b.textContent=option;b.addEventListener('click',()=>send(option));controls.push(b);body.append(b)}}
  else{const input=document.createElement('input');input.type='text';input.setAttribute('aria-label','Reassessment answer');const check=document.createElement('button');check.type='button';check.textContent='Check reassessment answer';check.addEventListener('click',()=>send(input.value));controls.push(input,check);body.append(input,check)}
  body.append(status);
 };
 open.addEventListener('click',async()=>{if(open.disabled)return;open.disabled=true;body.hidden=false;body.textContent='Loading approved reassessment questions…';try{rows=await load();mark=await loadMarker();show()}catch{body.textContent='Approved assessment unavailable. Original record unchanged.';open.disabled=false}});
}
