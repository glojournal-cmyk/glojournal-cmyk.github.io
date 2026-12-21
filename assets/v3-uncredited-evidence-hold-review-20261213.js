// Optional answer-reveal review, deliberately NOT a Recovery or Daily session.
// No store, journal, storage, award or answer submission is used here.
import {approvedPracticeRecoveryTopics} from './daily-v3-practice-recovery-plan-20261206.js?runtime=3d252bedc0210001';
import {renderableVocabRecoveryQuestion} from './daily-v3-vocab-recovery-ledger-20261206.js?runtime=3d252bedc0210001';
const quick='fr-y8-s01-quick-rules';
const isText=q=>typeof q?.prompt==='string'&&q.prompt.trim()&&Array.isArray(q.answer?.accepted)&&q.answer.accepted.every(x=>typeof x==='string'&&x.trim());
const card=q=>({id:q.id,prompt:q.prompt,answers:[...q.answer.accepted],options:Array.isArray(q.options)?[...q.options]:[],explanation:typeof q.feedback?.short==='string'?q.feedback.short:''});
export function quickRulesReview(bank){
 if(bank?.topicId!==quick||bank.subject!=='french'||Number(bank.year)!==8)return [];
 const topic=approvedPracticeRecoveryTopics.find(t=>t.topicId===quick&&t.subject==='french'&&Number(t.year)===8);
 const questions=new Map((bank.questions||[]).map(q=>[q.id,q]));
 return (topic?.concepts||[]).flatMap(g=>{
  const q=questions.get(g.ids[0]);
  if(!isText(q)||q.topicId!==quick||q.status!=='enabled'||q.preview||q.ordinary===false||q.answer.reviewOnly||q.answer.practiceFeedbackOnly||q.format!==g.format||!q.answer.accepted.includes(g.expectedAnswer))return [];
  if(q.format==='mc_single'&&(!Array.isArray(q.options)||q.options.filter(o=>o===g.expectedAnswer).length!==1))return [];
  return [card(q)];
 });
}
export function frenchVocabReview(pool){
 const seen=new Set(),out=[];
 // Small voluntary set, not a reconstructed historical quota.
 for(const year of [8,9]){
  let count=0;
  for(const p of pool||[]){
   const q=p?.question;
   if(Number(p?.year)!==year||!p.concept||seen.has(p.concept)||!renderableVocabRecoveryQuestion(q)||!isText(q)||q.id!==p.questionId||q.topicId!==p.topicId)continue;
   seen.add(p.concept);out.push(card(q));if(++count===5)break;
  }
  if(count!==5)return [];
 }
 return out;
}
export function addUncreditedReview(item,load){
 if(item.querySelector('[data-lux-uncredited-review]'))return;
 const section=document.createElement('div');section.dataset.luxUncreditedReview='true';
 const open=document.createElement('button');open.type='button';open.textContent='Optional review (no Recovery credit)';
 const body=document.createElement('div');body.hidden=true;section.append(open,body);item.append(section);
 let cards=[],index=0;
 const render=()=>{
  body.replaceChildren();body.hidden=false;
  const notice=document.createElement('p');notice.textContent='Answer-reveal revision only. No score, XP, Daily progress or historical mark is changed.';
  const prompt=document.createElement('p');prompt.textContent=(index+1)+' / '+cards.length+' · '+cards[index].prompt;prompt.style.whiteSpace='pre-wrap';
  const options=document.createElement('p');options.textContent=cards[index].options.join(' / ');
  const reveal=document.createElement('button');reveal.type='button';reveal.textContent='Reveal answer';
  const solution=document.createElement('p');solution.hidden=true;solution.setAttribute('role','status');
  const next=document.createElement('button');next.type='button';next.textContent=index===cards.length-1?'Finish optional review':'Next review question';next.disabled=true;
  reveal.addEventListener('click',()=>{solution.textContent=cards[index].answers.join(' / ')+(cards[index].explanation?' — '+cards[index].explanation:'');solution.hidden=false;next.disabled=false;reveal.disabled=true});
  next.addEventListener('click',()=>{if(next.disabled)return;if(++index===cards.length){body.replaceChildren();const end=document.createElement('p');end.textContent='Optional review finished. Saved scores unchanged.';body.append(end);open.disabled=false}else render()});
  body.append(notice,prompt);if(cards[index].options.length)body.append(options);body.append(reveal,solution,next);
 };
 open.addEventListener('click',async()=>{
  if(open.disabled)return;open.disabled=true;body.hidden=false;body.textContent='Loading approved revision questions…';
  try{cards=await load();if(!Array.isArray(cards)||!cards.length)throw Error('No verified review questions');index=0;render()}
  catch{body.textContent='Approved review unavailable. Saved scores unchanged.';open.disabled=false}
 });
}
