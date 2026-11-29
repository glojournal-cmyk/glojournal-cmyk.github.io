import {mathsRichTextHTML,mathsOptionHTML} from './math-v31-native-mathml.js';
// REVIEW ONLY: 10 originally supplied Maths V3.1 questions, no Scholar store or persistence.
const params=new URLSearchParams(location.search);
const section=document.getElementById('qa-preview');
if(params.get('qa')==='1'){
 section.hidden=false;
 const el=id=>document.getElementById(id);
 const status=msg=>{el('qa-message').textContent=msg};
 const revised=params.get('bank')==='revised';
 const revised40=params.get('bank')==='revised40';
 const upgraded=revised40||params.get('bank')==='upgraded';
 const qa24=params.get('bank')==='qa24';
 const QA24_SHA='985e327273feb3e7e321d50507fe04bddca33050ee37f95d0caa0017ee06b876';
 const dataPath=qa24?'/qa-staging/maths-200-qa24-repaired-20261129.json':revised?'/qa-staging/math-v311-reviewed-200.json':'/qa-staging/math-v31-original-sample10.json';
 if(qa24)section.querySelector('h2').textContent='Reviewer preview · QA24 repaired 200 · no credit';
 else if(revised)section.querySelector('h2').textContent='Reviewer preview · 200 revised questions';
 const state={index:0,answers:[],rendered:false,sourceStatus:'QA_ONLY_NOT_APPROVED'};
 const fail=e=>{el('qa-question').hidden=true;status('Maths QA preview blocked: '+(e?.message||String(e))+
  '. No raw LaTeX or unmarked Daily credit will be shown.')};
 const escapeLabel=s=>String(s||'').slice(0,200);
 function shuffle(list,seed){
  const items=[...list];let s=seed;
  for(let i=items.length-1;i>0;i--){
   s=(Math.imul(s,1664525)+1013904223)>>>0;
   const j=s%(i+1);[items[i],items[j]]=[items[j],items[i]];
  }
  return items;
 }
 function guard(pack){
  if(qa24){
   if(pack?.status!=='QA24_REPAIRED_PENDING_FULL_ACADEMIC_APPROVAL'||pack.review?.formalApproval!==0||pack.questions?.length!==200)
    throw Error('QA24 bank is not the held repaired file');
   const ids=new Set(), topics=new Map();
   for(const q of pack.questions){
    if(!q.revisionId||ids.has(q.revisionId)||q.dailyEligible!==false||
       !q.topicId||!q.sourceId||!q.stem||!q.workedSolutionSteps?.length||
       q.options?.map(o=>o.id).join('')!=='ABCDEF'||
       !q.options.some(o=>o.id===q.correctOptionId&&o.latex===q.correctAnswerLatex)||
       q.options.some(o=>o.id!==q.correctOptionId&&!o.errorPath))
      throw Error('Incomplete QA24 question');
    ids.add(q.revisionId);
    topics.set(q.topicId,(topics.get(q.topicId)||0)+1);
   }
   if(topics.size!==5||[...topics.values()].some(n=>n!==40))throw Error('Incorrect topic coverage');
   return pack.questions.map(q=>({...q,id:q.revisionId,dailyEligible:false}));
  }else if(revised){
   if(pack?.status!=='DRAFT_CONTENT_REVIEW'||pack.questions?.length!==200)
    throw Error('Incorrect revised question bank');
   const ids=new Set(), topics=new Map();
   for(const q of pack.questions){
    if(!q.revisionId||ids.has(q.revisionId)||q.dailyEligible!==false||
       !q.topicId||!q.sourceId||!q.stem||!q.workedSolutionSteps?.length||
       q.options?.map(o=>o.id).join('')!=='ABCDEF'||
       !q.options.some(o=>o.id===q.correctOptionId&&o.latex===q.correctAnswerLatex)||
       q.options.some(o=>o.id!==q.correctOptionId&&!o.errorPath))
      throw Error('Incomplete revised question');
    ids.add(q.revisionId);
    topics.set(q.topicId,(topics.get(q.topicId)||0)+1);
   }
   if(topics.size!==5||[...topics.values()].some(n=>n!==40))throw Error('Incorrect topic coverage');
   return pack.questions.map(q=>({...q,id:q.revisionId}));
  }
  if(pack?.status!=='QA_ONLY_NOT_APPROVED'||!Array.isArray(pack.questions)||pack.questions.length!==10)
   throw Error('Incorrect QA sample provenance');
  const ids=new Set(),topics=new Map(),bands=new Map(),templates=new Set();
  for(const q of pack.questions){
   if(!q?.id||ids.has(q.id)||!q.templateId||templates.has(q.templateId)||
      !Array.isArray(q.options)||q.options.length!==6||
      q.options.filter(o=>o.id===q.correctOptionId).length!==1||
      new Set(q.options.map(o=>o.id)).size!==6||!Array.isArray(q.workedSolutionSteps))
     throw Error('Unsafe or duplicate source question: '+(q?.id||'unknown'));
   ids.add(q.id);templates.add(q.templateId);
   topics.set(q.topicId,(topics.get(q.topicId)||0)+1);
   bands.set(q.difficultyTarget,(bands.get(q.difficultyTarget)||0)+1);
  }
  if(topics.size!==5||[...topics.values()].some(n=>n!==2)||
     bands.get('G7')!==4||bands.get('G8')!==4||bands.get('G8-9')!==2)
   throw Error('Sample is not a valid five-topic 4/4/2 QA set');
  return pack.questions;
 }
 async function draw(){
  state.rendered=false;
  const q=questions[state.index];
  if(!q){status(qa24?'All 200 QA24 questions inspected. Academic approval remains HOLD. No learner credit was saved.':upgraded?'All ten verified preview questions inspected. No learner credit was saved.':revised?'All 200 revised questions inspected.':'All ten QA previews inspected. No learner progress or credit was saved.');
   el('qa-question').hidden=true;return}
  const root=el('qa-question'),formula=el('qa-formula'),choices=el('qa-choices');
  el('qa-position').textContent='Question '+(state.index+1)+((revised||qa24)?' / '+questions.length:' / 10 · '+(q.previewBand||q.difficultyTarget));
  el('qa-identifier').textContent=q.id+' · '+q.topicId;
  root.dataset.questionId=q.id;
  formula.classList.remove('ready');choices.classList.remove('ready');
  // Prevalidate the entire visible card: a single bad formula blocks the QA preview.
  const renderedStem=mathsRichTextHTML(q.stem);
  const optionRendering=new Map(q.options.map(o=>[o.id,mathsOptionHTML(o)]));
  const renderedWorking=q.workedSolutionSteps.map(step=>mathsRichTextHTML(step));
  formula.innerHTML=renderedStem;choices.replaceChildren();
  el('qa-worked').hidden=true;el('qa-next').hidden=true;
  const seed=Array.from(q.id).reduce((n,c)=>(Math.imul(n,33)+c.charCodeAt(0))>>>0,5381);
  for(const o of shuffle(q.options,seed)){
   const b=document.createElement('button');
   b.type='button';b.className='choice';b.dataset.optionId=o.id;
   b.setAttribute('aria-pressed','false');b.innerHTML='<strong>'+o.id+'.</strong> '+optionRendering.get(o.id);
   b.addEventListener('click',()=>answer(q,o.id,b));
   choices.append(b);
  }
  root.hidden=false;
  status('Rendering native offline MathML; no external CDN required.');
  formula.classList.add('ready');choices.classList.add('ready');
  state.rendered=true;
  status('Reviewer preview only · no score is recorded.');
 }
 async function answer(q,optionId,button){
  if(!state.rendered||state.answers.some(x=>x.id===q.id))return;
  const correct=optionId===q.correctOptionId;
  state.answers.push({id:q.id,optionId,correct});
  for(const b of el('qa-choices').querySelectorAll('button')){
   b.disabled=true;b.setAttribute('aria-pressed',String(b===button));
  }
  const worked=el('qa-worked'),steps=el('qa-solution');
  steps.replaceChildren();
  for(const html of q.workedSolutionSteps.map(step=>mathsRichTextHTML(step))){
   const li=document.createElement('li');li.innerHTML=html;steps.append(li);
  }
  el('qa-result').textContent=correct?'Correct option (QA preview only).':
   'Incorrect option. Correct source choice: '+q.correctOptionId+'.';
  worked.hidden=false;
  el('qa-next').hidden=false;
  status('Preview answer checked; no Student XP, MP, Daily or Mastery credit was recorded.');
 }
 el('qa-next').addEventListener('click',async()=>{state.index++;try{await draw()}catch(e){fail(e)}});
 let questions=[];
 if(upgraded){
  section.querySelector('h2').textContent=revised40?'Reviewer preview · revised40 · 15 days · no credit':'Reviewer preview · upgraded 174-candidate pool';
  const stagedNames=revised40?{bank:'bank-revised40-review.json',manifest:'candidate_manifest-revised40.json',schedule:'schedule-revised40.json'}:{bank:'bank.json',manifest:'candidate_manifest.json',schedule:'schedule.json'};
  const form=document.createElement('form');
  const files={};
  const intro=document.createElement('p');
  intro.textContent='Load the latest staged files or choose the three unchanged JSON files from the QA intake pack. Files stay in this browser session. Provisional difficulty bands are not official grades.';
  form.append(intro);
  for(const [key,name] of Object.entries(stagedNames)){
   const p=document.createElement('p'),label=document.createElement('label'),input=document.createElement('input');
   input.type='file';input.accept='.json,application/json';input.required=true;
   label.append(document.createTextNode(name+' '),input);p.append(label);form.append(p);files[key]=input;
  }
  const dayLabel=document.createElement('label'),daySelect=document.createElement('select');
  for(const day of Array.from({length:revised40?15:10},(_,i)=>new Date(Date.UTC(2026,10,30+i)).toISOString().slice(0,10))){
   const option=document.createElement('option');option.value=day;option.textContent=day;daySelect.append(option);
  }
  dayLabel.append(document.createTextNode('Preview date '),daySelect);form.append(dayLabel);
  const load=document.createElement('button');load.type='submit';load.textContent='Load verified QA preview';form.append(load);
  const stagedLoad=document.createElement('button');stagedLoad.type='button';
  stagedLoad.textContent='Load latest staged QA preview';
  form.append(document.createTextNode(' '),stagedLoad);
  el('qa-message').before(form);
  status('Load the checksum-locked staged files, or select the same three exact QA files. No credit is available.');
  async function loadPreview(useStaged){
   if(load.disabled)return;
   load.disabled=true;stagedLoad.disabled=true;
   state.rendered=false;state.index=0;state.answers=[];questions=[];el('qa-question').hidden=true;
   try{
    const loadBank=revised40?(await import('./revised40-bank-intake.mjs')).loadRevised40MathsPreview:(await import('./upgraded-bank-intake.mjs')).loadUpgradedMathsPreview;
    const [bank,manifest,schedule]=await Promise.all(['bank','manifest','schedule'].map(async k=>{
      if(useStaged){
       const filename=stagedNames[k];
       const response=await fetch('/qa-staging/maths-academic-gate-20261129/'+filename,{cache:'no-store'});
       if(!response.ok)throw Error('Staged QA file unavailable: '+filename);
       return response.arrayBuffer();
      }
      const f=files[k].files[0];if(!f||f.size>1000000)throw Error('Missing or oversized '+k);return f.arrayBuffer();
    }));
    const result=await loadBank({bank,manifest,schedule,day:daySelect.value});
    questions=result.questions;state.sourceStatus=result.status;
    await draw();
   }catch(e){state.sourceStatus='QA_ONLY_NOT_APPROVED';fail(e);}
   finally{load.disabled=false;stagedLoad.disabled=false;}
  }
  form.addEventListener('submit',event=>{event.preventDefault();void loadPreview(false);});
  stagedLoad.addEventListener('click',()=>{void loadPreview(true);});
 }else try{
  const response=await fetch(dataPath,{cache:'no-store'});
  if(!response.ok)throw Error('QA sample data could not be loaded');
  const raw=await response.arrayBuffer();
  if(qa24){
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),n=>n.toString(16).padStart(2,'0')).join('');
   if(hash!==QA24_SHA)throw Error('QA24 bank SHA256 mismatch');
  }
  questions=guard(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));
  if(qa24)state.sourceStatus='QA24_REPAIRED_PENDING_FULL_ACADEMIC_APPROVAL';
  else if(revised)state.sourceStatus='DRAFT_CONTENT_REVIEW';
  if(revised||qa24){
   const start=params.get('item');
   if(start!==null){
    state.index=questions.findIndex(q=>q.sourceId===start);
    if(state.index<0)throw Error('Unknown source question ID');
   }
  }
  await draw();
 }catch(e){fail(e)}
 window.__mathsQAReviewerState=()=>({index:state.index,answers:[...state.answers],
  rendered:state.rendered,sourceStatus:state.sourceStatus});
}
