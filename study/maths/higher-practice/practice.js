import {mathsPrefix,clearMarker,readDraft,markPending,interrupted,blocked,warning,stageDraft,retireDraft} from '/assets/recovery-choice-guard-20261231.js?runtime=a168202701010001';
import {serialRecoveryDraft} from '/assets/durable-study-evidence-20261018.js?runtime=a168202701010001';
const DIAG_BUILD='maths-ipad-20261228d';
const clock=()=>performance.now();
function trace(operation,detail={},error){try{globalThis.__luxMathsDailyDiagnostic?.(operation,detail,error)}catch{}}
function revealDiagnostic(){try{globalThis.__luxMathsDailyRevealDiagnostic?.()}catch{}}
const playerVersion={build:DIAG_BUILD,runtime:new URL(import.meta.url).searchParams.get('runtime')||'missing',group:'player'};
trace('Player module evaluated; waiting for codec',{...playerVersion,status:'pending'});
try{
  if(typeof document!=="undefined" && globalThis.__luxPrimaryProgressCodec?.release!=="a168202701010001")throw Error("Incompatible Scholar release; retry without clearing data");
  await globalThis.__luxPrimaryProgressCodec?.ready;
  trace('Player codec ready',{...playerVersion,status:'complete'});
}catch(error){trace('Player codec rejected',{...playerVersion,status:'failed'},error);throw error}

import {extras as recoveryExtras, inWindow} from '/assets/recovery-policy.js';
import {recoveryHomeHref} from '/assets/recovery-home-route-20261230.js';
import {rotationStart, assignment, dailyAnswer, dailyScore, schoolDay, usesRevisedBank, usesWordPaperBank} from '/assets/math-study/higher-daily-20261125.js?runtime=a168202701010001';
import {mergeMarkedEvidence, readMathsMarkedAnswers, saveFirstMathsAnswer} from '/assets/durable-study-evidence-20261018.js?runtime=a168202701010001&mathsdiag=maths-ipad-20261228d';
import {acquireStudyLock} from '/assets/recovery-cross-plan-reservations-20261206.js?runtime=a168202701010001';
if(new URL(import.meta.url).searchParams.get('runtime')!=='a168202701010001')
  throw Error('Reload the current Scholar Garden version before opening Maths Daily.');

function openPractice(reserved) {
  const prefix = 'lux-maths-higher-practice:';
  const cards = [...document.querySelectorAll('[data-question]')];
  const jump = document.getElementById('jump');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const progress = document.getElementById('progress');
  const temporary = new Map();
  let index = 0;

  function read(key) {
    try { return temporary.get(key) ?? localStorage.getItem(prefix + key); }
    catch { return temporary.get(key); }
  }
  function save(key, value) {
    try { localStorage.setItem(prefix + key, value); temporary.delete(key); }
    catch {
      temporary.set(key, value);
      document.getElementById('save-warning').hidden = false;
    }
  }
  function render(target, moveFocus = false) {
    cards[index].hidden = true;
    index = target;
    const card = cards[index];
    card.hidden = false;
    const id = card.dataset.question;
    const held = (reserved.has(id)||reserved.has(card.dataset.source)) && schoolDay()===day;
    document.getElementById('reserved').hidden = !held;
    const selected = held ? null : read(id);
    const answered = /^[A-F]$/.test(selected || '');
    const correct = card.dataset.correct;
    jump.value = id;
    prev.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    for (const button of card.querySelectorAll('[data-choice]')) {
      button.disabled = answered || held;
      button.classList.toggle('picked', answered && button.dataset.choice === selected);
      button.classList.toggle('correct', answered && button.dataset.choice === correct);
    }
    card.querySelector('.solution').hidden = !answered;
    if (answered) card.querySelector('.result').textContent = selected === correct
      ? 'Correct. You chose ' + selected + '.'
      : 'You chose ' + selected + '. The correct answer is ' + correct + '.';
    const done = cards.filter(c => /^[A-F]$/.test(read(c.dataset.question) || '')).length;
    progress.textContent = 'Question ' + (index + 1) + ' of ' + cards.length + ' · ' + done + ' answered';
    if (moveFocus) {
      const stem = card.querySelector('h2');
      stem.tabIndex = -1;
      stem.focus();
    }
  }
  function go(target) {
    if (target < 0 || target >= cards.length) return;
    save('place', cards[target].dataset.question);
    render(target, true);
  }
  document.getElementById('questions').addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    const card = cards[index];
    if (!button || !card.contains(button) || button.disabled) return;
    const id = card.dataset.question;
    if (!/^[A-F]$/.test(read(id) || '')) save(id, button.dataset.choice);
    render(index);
  });
  jump.addEventListener('change', () => go(jump.selectedIndex));
  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  window.addEventListener('storage', event => {
    if (event.key?.startsWith(prefix) && event.key !== prefix + 'place') render(index);
  });
  const requestedTopic = new URLSearchParams(location.search).get('topic');
  const topicIndex = requestedTopic ? cards.findIndex(c => c.dataset.topic === requestedTopic) : -1;
  const savedIndex = cards.findIndex(c => c.dataset.question === read('place'));
  render(topicIndex >= 0 ? topicIndex : Math.max(0, savedIndex));
}

const day = schoolDay();
function savedRotation(date){
 if(date<'2027-01-05')return;
 const s=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'null')?.state;
 const card=rows=>rows?.find(t=>t.id==='maths-daily'&&t.planDate===date);
 return rotationStart(date,card(s?.dailyLog?.[date]?.tasks)||card(s?.daily));
}
const rotation=savedRotation(day);
const plan = assignment(day,rotation);
const params = new URLSearchParams(location.search);
// Home adds a version parameter to study links. It does not select a practice mode.
params.delete('v');
const formal = params.size === 1 && params.get('daily') === '1';

async function openDaily() {
  document.title = 'Maths Daily · Scholar’s Garden';
  document.querySelector('h1').textContent = 'Year 9 Maths Daily';
  document.getElementById('intro').textContent = 'Answer all 10 independently. Score 9/10 or 10/10 to earn one completed Daily task. Only the first answer counts.';
  const switcher = document.getElementById('switch-mode');
  switcher.href = './'; switcher.textContent = 'Back to practice';
  document.querySelector('label[for="jump"]').hidden = true;
  document.getElementById('jump').hidden = true;
  document.getElementById('prev').hidden = true;
  const next = document.getElementById('next');
  const progress = document.getElementById('progress');
  const panel = document.getElementById('questions');
  const all = new Map([...panel.querySelectorAll('article')].map(card => [card.dataset.question,card]));
  const cards = plan.map(([id,key]) => {
    const card = all.get(id);
    if (!card || card.dataset.correct!==key) throw Error('The question bank has changed. Reload before answering.');
    return card;
  });
  if (cards.length!==10) throw Error('Today’s question set could not be loaded.');
  // Keep only the assigned active card in the live DOM; detached cards retain their content.
  panel.replaceChildren();
  let active;
  let busy=false;
  let score;
  const confirmed=new Map();
  let loadedDailyEvidence=false;
  // Corrections are a separate review pass. Never write to the immutable
  // first-answer journal or change Daily completion/XP.
  const review=document.createElement('button');
  review.type='button';review.hidden=true;review.textContent='Review incorrect answers';
  progress.after(review);
  let correctionQueue=[],correctionIndex=-1,correctionAnswered=false;
  function showCorrection(){
    if(correctionIndex>=correctionQueue.length){
      correctionIndex=-1;active=null;panel.hidden=true;next.hidden=true;
      progress.textContent='Correction practice complete. Original score: '+score.correct+'/10.';
      review.hidden=false;return;
    }
    active=correctionQueue[correctionIndex];correctionAnswered=false;panel.hidden=false;
    panel.replaceChildren(active);active.hidden=false;
    active.querySelector('.solution').hidden=true;
    for(const button of active.querySelectorAll('[data-choice]')){
      button.disabled=false;button.classList.remove('picked','correct');
    }
    next.hidden=true;
    progress.textContent='Correction practice · '+(correctionIndex+1)+' of '+correctionQueue.length+' · Original score unchanged';
  }
  review.addEventListener('click',()=>{
    if(busy||score?.submitted!==10)return;
    correctionQueue=cards.filter(card=>score.choices.get(card.dataset.question)!==card.dataset.correct);
    if(!correctionQueue.length)return;
    review.hidden=true;correctionIndex=0;showCorrection();
  });
  async function show() {
    next.hidden=true;
    if (active) active.hidden=true;
    const started=clock();trace('Daily dated journal load start',{group:'daily load',status:'pending'});
    if(!loadedDailyEvidence){
      for(const row of await readMathsMarkedAnswers(day))confirmed.set(row.attemptId,row);
      loadedDailyEvidence=true;
    }
    // Verified first marks are already durable; do not block each Next on
    // unrelated dated-history or checked-evidence reads. Every new answer
    // still checks its exact immutable ID before saving.
    score=dailyScore([...confirmed.values()],day,rotation);
    trace('Daily dated evidence reconciled',{group:'daily load',status:'complete',ms:Math.round(clock()-started),rows:score.submitted});
    if (schoolDay()!==day) throw Error('A new day has started. Reopen Maths Daily.');
    active=cards.find(card => !score.choices.has(card.dataset.question));
    if (!active) {
      panel.hidden=true;
      progress.textContent=score.correct+'/10 correct · '+(score.passed?'Counted into today’s Daily Tasks.':'Finished. The Daily target is 9/10.');
      switcher.href='/';switcher.textContent='Back to Daily Tasks';
      review.hidden=score.submitted!==10||score.correct===10;
      return;
    }
    panel.replaceChildren(active);
    active.hidden=false;
    progress.textContent='Question '+(score.submitted+1)+' of 10 · '+score.correct+' correct';
    const saved=readPending(active);
    if(!saved&&interrupted(pendingKey(active))){
      for(const b of active.querySelectorAll('[data-choice]'))b.disabled=true;
      progress.textContent=blocked;return;
    }
    if(saved){
      pendingChoice={card:active,choice:saved.choice,at:saved.at,onDisk:true};
      for(const button of active.querySelectorAll('[data-choice]'))button.disabled=true;
      progress.textContent='Original choice held. Retry saving the same answer to continue.';
      retry.hidden=false;
    }
  }
  // The staged choice is not credited. Only the existing durable formal
  // journal (IDB or verified compact local receipt) counts as a first answer.
  const pendingKey=card=>'lux-maths-daily-pending-v1:'+day+':'+card.dataset.question;
  function readPending(card){
    try{
      const value=JSON.parse(localStorage.getItem(pendingKey(card)));
      const saved=value&&[...card.querySelectorAll('[data-choice]')].some(b=>b.dataset.choice===value.choice)?value:null;
      trace('Pending choice read',{pending:!!saved});
      return saved;
    }catch(error){trace('Pending choice read failed',{},error);return null}
  }
  function stageChoice(card,choice){
    try{
      const prior=readPending(card);
      if(prior){trace('Pending choice already present',{onDisk:true});return {choice:prior.choice,at:prior.at,onDisk:true}}
      const at=new Date().toISOString();
      const value=JSON.stringify({choice,at});
      localStorage.setItem(pendingKey(card),value);
      const onDisk=localStorage.getItem(pendingKey(card))===value;
      trace('Pending choice staged',{onDisk});
      return {choice,at,onDisk};
    }catch(error){trace('Pending choice stage failed',{onDisk:false},error);return {choice,onDisk:false}}
  }
  function clearPending(card){
    try{localStorage.removeItem(pendingKey(card));trace('Pending choice cleared')}catch(error){trace('Pending choice clear failed',{},error)}
  }
  let pendingChoice=null,staging=false;
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='Retry saving the same answer';retry.hidden=true;
  retry.style.marginBottom='1rem';progress.after(retry);
  async function submitChoice(event) {
    const button=event.currentTarget;
    if(correctionIndex>=0){
      if(!active||!button||!active.contains(button)||button.disabled||correctionAnswered)return;
      correctionAnswered=true;
      const correct=button.dataset.choice===active.dataset.correct;
      for(const option of active.querySelectorAll('[data-choice]')){
        option.disabled=true;option.classList.toggle('picked',option===button);
        option.classList.toggle('correct',option.dataset.choice===active.dataset.correct);
      }
      active.querySelector('.result').textContent=correct?'Correct · practice only.':'Not quite. Review the worked solution and try again.';
      active.querySelector('.solution').hidden=false;
      if(!correct)correctionQueue.push(active);
      next.textContent=correct&&correctionIndex+1===correctionQueue.length?'Finish corrections':'Next correction';
      next.hidden=false;next.focus();return;
    }
    if (!active||!button||!active.contains(button)||busy||staging||button.disabled||pendingChoice) return;
    const card=active,choice=button.dataset.choice;
    staging=true;const started=clock();trace('Choice staging start',{group:'staging',status:'pending'});
    try{
      markPending(pendingKey(card));
      const staged=navigator.locks?.request
        ?await acquireStudyLock(navigator.locks,pendingKey(card),lock=>lock?stageChoice(card,choice):null)
        :stageChoice(card,choice);
      trace('Choice staging result',{group:'staging',status:staged?'complete':'failed',ms:Math.round(clock()-started),onDisk:!!staged?.onDisk,pending:!!staged});
      if(!staged){
        revealDiagnostic();
        progress.textContent='Another page is saving this question. Keep the original question open.';
        return;
      }
      pendingChoice={card,...staged};
    }catch(error){
      trace('Choice lock or staging failed',{group:'staging',status:'failed',ms:Math.round(clock()-started)},error);
      pendingChoice={card,choice,onDisk:false};
    }finally{staging=false;}
    await savePendingChoice();
  }
  async function savePendingChoice(recoverPending=false){
    if(busy||!pendingChoice||active!==pendingChoice.card)return;
    busy=true;retry.hidden=true;
    const started=clock();
    const {card,choice,onDisk}=pendingChoice,buttons=[...card.querySelectorAll('[data-choice]')];
    buttons.forEach(b=>b.disabled=true);
    progress.textContent='Saving your answer…';
    trace('Save attempt start',{group:'save',status:'pending',onDisk,pending:true});
    let reminder;
    try {
      if(schoolDay()!==day)throw Error('This assignment is from a previous day. The saved choice was left in place.');
      const answer=dailyAnswer(day,card.dataset.question,choice,new Date(),rotation);
      pendingChoice.at??=answer.at;
      answer.at=pendingChoice.at;
      reminder=setTimeout(()=>{if(busy){trace('Five-second slow-storage notice');progress.textContent='Storage is slow. Still checking your original choice; please keep this page open.'}},5000);
      trace('Insert and verify immutable first answer',{group:'save',status:'pending'});
      const first=await saveFirstMathsAnswer(answer,{recoverPending});
      trace('Verified first answer returned',{received:!!first});
      const accepted=dailyScore([first],day,rotation).choices.has(card.dataset.question);
      trace('Daily scoring evidence validation',{accepted});
      if (!accepted) throw Error('The saved answer could not be verified.');
      confirmed.set(first.attemptId,first);
      // Keep the tiny original choice if the durable row is local only.
      // Stale older players then cannot stage a different choice; the
      // existing verified archive cleanup retires this duplicate later.
      if(first.id===first.attemptId)clearPending(card);
      clearMarker(pendingKey(card));
      for(const b of buttons){
        b.classList.toggle('picked',b.dataset.choice===first.selectedOptionId);
        b.classList.toggle('correct',b.dataset.choice===card.dataset.correct);
      }
      card.querySelector('.result').textContent=first.correct?'Correct. First answer saved.':
        'Your first choice was '+first.selectedOptionId+'. The correct answer is '+card.dataset.correct+'.';
      card.querySelector('.solution').hidden=false;
      progress.textContent='Question '+(score.submitted+1)+' of 10 · '+(score.correct+(first.correct?1:0))+' correct · Answer saved';
      next.textContent=score.submitted===9?'See Daily result':'Next question';
      next.hidden=false;
      pendingChoice=null;
      trace('Next question enabled',{group:'save',status:'complete',ms:Math.round(clock()-started),pending:false});
      next.focus();
    } catch(e) {
      trace('Save not verified',{group:'save',status:'failed',ms:Math.round(clock()-started),pending:true,onDisk},e);revealDiagnostic();
      progress.textContent=(onDisk?'Your first choice is held and can be retried after reopening. ':warning+' ')+'Saving has not been verified. '+e.message;
      retry.hidden=false;retry.focus();
    } finally {clearTimeout(reminder);busy=false;}
  }
  retry.addEventListener('click',()=>savePendingChoice(true));
  for(const card of cards) for(const button of card.querySelectorAll('[data-choice]')) {
    button.addEventListener('click',submitChoice);
  }
  next.addEventListener('click',()=>{if(correctionIndex>=0){if(correctionAnswered){correctionIndex++;showCorrection()}return;}if(!busy)void show().catch(fail);});
  await show();
}
function fail(error) {
  trace('Maths page failure',{group:'daily load',status:'failed'},error);revealDiagnostic();
  document.getElementById('progress').textContent=error.message||'Could not load the saved answers. Please reopen the page.';
  document.getElementById('questions').hidden=true;
}

let verifiedMathsSource=null
async function loadMathsSnapshot(date){
  const archive=await readMathsMarkedAnswers(date,{recovery:true});
  const bytes=localStorage.getItem('lux-scholar-garden-v1')
  if(!bytes)throw Error('Maths history unavailable')
  if(bytes!==verifiedMathsSource?.bytes){
   const state=JSON.parse(bytes)?.state
   if(!state?.dailyLog||!Array.isArray(state.formalAttemptLog))throw Error('Maths history unavailable')
   // Preserve cross-task conflicts and primary-only historical Maths marks.
   const history=state.formalAttemptLog.filter(e=>e?.dailyTaskId==='maths-daily'||e?.subject==='maths'||String(e?.attemptId||'').startsWith('maths-'))
   verifiedMathsSource={bytes,live:{...state,formalAttemptLog:history}}
  }
  const live=verifiedMathsSource.live
  if(!live?.dailyLog)throw Error('Saved Scholar assignment unavailable. Return to Home and retry.');
  return {...live,formalAttemptLog:mergeMarkedEvidence(live.formalAttemptLog,archive)};
}

async function renderReleasedMaths(date,ids,slotIds){
  const required=[...new Set(ids)];
  if(usesRevisedBank(date,savedRotation(date))){
    const {installRevisedPractice}=await import('/assets/math-study/higher-practice-render-20261130.js?runtime=a168202701010001');
    installRevisedPractice(required);
  }else if(usesWordPaperBank(date,savedRotation(date))){
    const {installWordPaperDaily}=await import('/assets/math-study/y9-word-papers-render-20261205.js?runtime=a168202701010001');
    installWordPaperDaily(ids,slotIds?{recovery:true,slotIds}:undefined);
  }else{
    const source=document.getElementById('legacy-question-bank');
    if(!source)return; // An older cached page already has the original cards.
    const bank=source.textContent;
    const requested=new Set(required),cardsById=new Map();
    for(const [card,id] of bank.matchAll(/<article\b[^>]*\bdata-question="([^"]+)"[^>]*>[\s\S]*?<\/article>/g)){
      if(requested.has(id))cardsById.set(id,card);
      if(cardsById.size===requested.size)break;
    }
    const cards=required.map(id=>{
      if(!cardsById.has(id))throw Error('A released Maths question is missing.');
      return cardsById.get(id);
    });
    document.getElementById('questions').innerHTML=cards.join('');
  }
}

function setupDatedMathsPage(date,label,intro){
  document.title=label+' · Scholar’s Garden';
  document.querySelector('h1').textContent=label;
  document.getElementById('intro').textContent=intro;
  const back=document.getElementById('switch-mode');
  back.href=recoveryHomeHref(date);back.textContent='Back to Recovery';back.classList.add('recovery-return');
  document.querySelector('label[for="jump"]').hidden=true;
  document.getElementById('jump').hidden=true;
  document.getElementById('prev').hidden=true;
}

async function openMathsMistakeReview(date){
  const {mathsMistakeReview}=await import('/assets/math-study/higher-recovery-20261206.js?runtime=a168202701010001');
  setupDatedMathsPage(date,'Review Incorrect Answers','Maths practice for '+date+'. Practice attempts leave the saved first answers and score intact and earn no Recovery Credit or Daily XP.');
  const review=mathsMistakeReview({state:await loadMathsSnapshot(date),date,today:schoolDay()});
  if(!review)throw Error('No verified incorrect first answers are available for this review.');
  await renderReleasedMaths(date,assignment(date,savedRotation(date)).map(([id])=>id));
  const panel=document.getElementById('questions'),progress=document.getElementById('progress'),next=document.getElementById('next');
  const all=new Map([...panel.querySelectorAll('article')].map(card=>[card.dataset.question,card]));
  const queue=review.items.map(item=>{
    const card=all.get(item.questionId);
    if(!card||card.dataset.correct!==item.key||!card.querySelector('[data-choice="'+item.choice+'"]'))
      throw Error('A saved Maths review question is unavailable.');
    return {...item,card};
  });
  const retry=document.createElement('button');
  retry.type='button';next.before(retry);
  const savedScore=review.submitted===10?'Saved first-answer score: '+review.correct+'/10.':
    'Saved first answers: '+review.correct+' correct from '+review.submitted+' submitted.';
  let index=0,answered=false;
  function show(moveFocus=false){
    answered=false;next.hidden=true;
    const item=queue[index];
    panel.hidden=!item;
    retry.hidden=!!item;
    retry.textContent=item?'Try again':'Review again';
    if(!item){progress.textContent='Practice complete. '+savedScore;retry.focus();return;}
    const {card}=item;
    panel.replaceChildren(card);card.hidden=false;
    card.querySelector('.practice-category').textContent='Maths practice';
    card.querySelector('.solution').hidden=true;
    for(const button of card.querySelectorAll('[data-choice]')){
      button.disabled=false;button.classList.remove('picked','correct');
    }
    progress.textContent='Practice question '+(index+1)+' of '+queue.length+' · '+savedScore;
    if(moveFocus){const stem=card.querySelector('h2');stem.tabIndex=-1;stem.focus();}
  }
  panel.addEventListener('click',event=>{
    const button=event.target.closest('[data-choice]'),item=queue[index];
    if(answered||!button||!item?.card.contains(button)||button.disabled)return;
    answered=true;
    const {card,key,choice}=item,selected=button.dataset.choice;
    for(const option of card.querySelectorAll('[data-choice]')){
      option.disabled=true;
      option.classList.toggle('picked',option===button);
      option.classList.toggle('correct',option.dataset.choice===key);
    }
    card.querySelector('.result').textContent=(selected===key?'Correct.':'The correct answer is '+key+'.')+
      ' Your saved first choice was '+choice+'.';
    card.querySelector('.solution').hidden=false;
    retry.hidden=false;next.hidden=false;next.textContent=index+1===queue.length?'Finish practice':'Next question';
    next.focus();
  });
  retry.addEventListener('click',()=>{if(index===queue.length)index=0;show(true);});
  next.addEventListener('click',()=>{if(answered){index++;show(true);}});
  show();
}

async function openMathsRecovery(date){
  const {scoreMathsRecovery,mathsRecoveryAnswer,reconcileMathsRecoveryHistory,mathsMistakeReview,mathsMistakeReviewHref}=await import('/assets/math-study/higher-recovery-20261206.js?runtime=a168202701010001');
  const {saveFirstMathsRecoveryAnswer}=await import('/assets/durable-study-evidence-20261018.js?runtime=a168202701010001');
  const today=schoolDay();
  // Standalone player must not import the SPA entry (it hydrates the
  // entire document). Read the saved assignment and durable marks only.
  // Home reconciles those marks into the dated record on return.
  let snapshot;
  const input=()=>{if(today!==schoolDay()||!inWindow(today,date))throw Error('Recovery date changed. Reopen Recovery.');return {state:snapshot,date,today,storage:localStorage}};
  const restore=async()=>{
    snapshot=await loadMathsSnapshot(date);
    snapshot={...snapshot,dailyLog:reconcileMathsRecoveryHistory({state:snapshot,today,storage:localStorage})};
  };
  setupDatedMathsPage(date,'Year 9 Maths Recovery','Missed date: '+date+' · Original first answers stay fixed. Finish the ten original questions with at least nine correct.'+(recoveryExtras(date)?' Then submit five separate practice questions.':' Additional practice is available in Maths Study.'));
  const next=document.getElementById('next'),progress=document.getElementById('progress'),panel=document.getElementById('questions');
  function offerReview(){
    const review=mathsMistakeReview({state:snapshot,date,today});
    if(!review)return false;
    panel.hidden=true;
    progress.textContent=review.correct+' correct from '+review.submitted+'/10 saved first answers. Recovery requires 9/10.';
    const link=document.createElement('a');link.className='recovery-return';
    link.href=mathsMistakeReviewHref(date);link.textContent='Review Incorrect Answers';
    progress.after(link);
    return true;
  }
  next.hidden=true;
  await restore();
  // Only remove redundant drafts for this exact plan and a matching verified answer.
  const savedPlan=JSON.parse(localStorage.getItem('lux-v3-maths-recovery-plans-v1')||'{}')[date];
  if(savedPlan){
    for(const row of snapshot.formalAttemptLog||[]){
      if(row?.recoveryFor!==date||row.dailyTaskId!=='maths-daily'||row.bankVersion!==savedPlan.releaseId||row.formal!==true)continue;
      const slot=row.slotId||row.questionId;
      for(const purpose of ['original','extra']){
        if(row.attemptId!==['maths-recovery'+(purpose==='extra'?'-extra':''),date,slot].join(':'))continue;
        retireDraft(mathsPrefix+JSON.stringify([date,savedPlan.createdAt,savedPlan.releaseId,purpose,slot,row.questionId]),row.selectedOptionId);
      }
    }
  }
  if(offerReview())return;
  if(snapshot.dailyLog?.[date]?.tasks?.find(t=>t.id==='maths-daily')?.v3RecoveryCompleted===true){
    panel.hidden=true;progress.textContent='Recovery completed · credited to '+date;return;
  }
  const initial=scoreMathsRecovery(input());
  if(!initial.eligible)throw Error('Maths Recovery unavailable: '+initial.reason);
  const assigned=initial.record.assignment.map(([questionId,key])=>({questionId,key,purpose:'original'}));
  const extra=initial.record.extra.map(q=>({...q,purpose:'extra'}));
  const questions=[...assigned,...extra];
  const slot=q=>q.purpose+':'+(q.slotId||q.questionId);
  const wordPapers=usesWordPaperBank(date,savedRotation(date));
  await renderReleasedMaths(date,questions.map(q=>q.questionId),questions.map(slot));
  const all=new Map([...panel.querySelectorAll('article')].map(card=>[wordPapers?card.dataset.recoverySlot:card.dataset.question,card]));
  const cardFor=q=>all.get(wordPapers?slot(q):q.questionId);
  for(const q of questions){
    const card=cardFor(q);
    if(!card||card.dataset.correct!==q.key||card.querySelectorAll('[data-choice]').length!==6)throw Error('A released Recovery question is missing or changed.');
  }
  let active=null,busy=false,activeSlot=null,verifiedFirst=null,advancing=false;
  async function show(){
    if(schoolDay()!==today||!inWindow(today,date))throw Error('Recovery date changed. Reopen Recovery.');
    // Remove the prior card from the active set immediately, but keep its
    // verified feedback so a failed read can restore it without re-answering.
    if(verifiedFirst){
      const previous=snapshot;
      next.hidden=true;active.hidden=true;
      progress.textContent='Answer saved. Checking the next question…';
      try{
        await restore();
        if(!snapshot.formalAttemptLog.some(e=>e.attemptId===verifiedFirst.attemptId&&
          e.selectedOptionId===verifiedFirst.selectedOptionId&&e.correct===verifiedFirst.correct&&
          e.recoveryFor===date&&e.questionId===verifiedFirst.questionId))
          throw Error('Missing verified first mark');
      }catch{
        snapshot=previous;
        active.hidden=false;next.hidden=false;
        progress.textContent='Answer saved. Could not verify your place. Keep this page open and retry Continue.';
        return;
      }
    }else await restore();
    if(schoolDay()!==today||!inWindow(today,date))throw Error('Recovery date changed. Reopen Recovery.');
    next.hidden=true;if(active)active.hidden=true;active=null;
    verifiedFirst=null;
    if(offerReview())return;
    if(snapshot.dailyLog?.[date]?.tasks?.find(t=>t.id==='maths-daily')?.v3RecoveryCompleted===true){
      panel.hidden=true;progress.textContent='Recovery completed · credited to '+date;return;
    }
    const score=scoreMathsRecovery(input());
    if(!score.eligible)throw Error('Maths Recovery unavailable: '+score.reason);
    const q=score.remainingItems[0];
    progress.textContent=score.submitted+'/10 original answered · '+score.correct+' correct'+(recoveryExtras(date)?' · '+score.extraSubmitted+'/5 extra practice':'');
    if(!q){panel.hidden=true;progress.textContent+=' · Original first-answer target not met.';return}
    activeSlot=q;active=cardFor(q);active.hidden=false;
    active.querySelector('.practice-category').textContent=q.purpose==='extra'?'Extra practice · no Daily credit':'Original unanswered question';
    const staged=readHeld();
    if(staged)hold(staged);
    else if(interrupted(draftKey())){
      active.querySelectorAll('[data-choice]').forEach(b=>b.disabled=true);
      progress.textContent=blocked;
    }
  }
  // A draft never earns credit. Bind it to this exact plan, date and slot.
  let held=null;
  const retry=document.createElement('button');
  retry.type='button';retry.hidden=true;retry.textContent='Retry saving the same answer';
  next.before(retry);
  function draftKey(){
    const q=activeSlot;
    if(!q||q.questionId!==active.dataset.question)throw Error('Reopen Recovery to refresh this assignment.');
    return 'lux-maths-recovery-pending-v1:'+JSON.stringify([date,initial.record.createdAt,initial.record.releaseId,q.purpose,q.slotId||q.questionId,q.questionId]);
  }
  function readHeld(){
    const key=draftKey(),choice=readDraft(localStorage,key);
    return choice===null?null:{key,choice};
  }
  function hold(draft){
    held=draft;
    active.querySelectorAll('[data-choice]').forEach(b=>b.disabled=true);
    progress.textContent='Original choice held. Retry saving the same answer to continue.';
    retry.hidden=false;
  }
  async function saveChoice(choice){
    if(!active||busy)return;
    busy=true;retry.hidden=true;
    const card=active,buttons=[...card.querySelectorAll('[data-choice]')];
    buttons.forEach(b=>b.disabled=true);
    progress.textContent="Saving your Recovery answer…";
    try{
      const key=draftKey();
      input();
      markPending(key);
      const stage=()=>stageDraft(key,choice);
      const selected=navigator.locks?.request
        ?await acquireStudyLock(navigator.locks,key,lock=>lock?stage():null)
        :await serialRecoveryDraft(stage);
      if(!selected)throw Error('Another page is saving this question.');
      held={key,choice:selected,memoryOnly:readDraft(localStorage,key)!==selected};
      const proposed=mathsRecoveryAnswer(input(),card.dataset.question,held.choice,new Date().toISOString());
      const first=await saveFirstMathsRecoveryAnswer(proposed);
      if(!first||['attemptId','questionId','subject','year','dailyTaskId','bankVersion','recoveryFor','formal','repair','assisted','hintUsed','scaffolded'].some(k=>first[k]!==proposed[k])||
        !/^[A-F]$/.test(first.selectedOptionId)||first.correct!==(first.selectedOptionId===card.dataset.correct))throw Error('Saved first answer could not be verified.');
      await restore();
      if(!snapshot.formalAttemptLog.some(e=>e.attemptId===first.attemptId&&e.selectedOptionId===first.selectedOptionId))
        throw Error('Saved answer not yet readable. Retry the same answer.');
      buttons.forEach(b=>{b.classList.toggle('picked',b.dataset.choice===first.selectedOptionId);b.classList.toggle('correct',b.dataset.choice===card.dataset.correct)});
      card.querySelector('.result').textContent=first.correct?'Correct. First answer saved.':'Your first choice was '+first.selectedOptionId+'. The correct answer is '+card.dataset.correct+'.';
      verifiedFirst=first;
      progress.textContent='Recovery answer saved.';
      card.querySelector('.solution').hidden=false;next.textContent='Continue';next.hidden=false;
      retireDraft(held.key,held.choice);
      held=null;
    }catch(error){
      held??={choice,memoryOnly:true};
      progress.textContent='Could not confirm Recovery answer. '+(held.memoryOnly?warning+' ':'')+error.message;
      retry.hidden=false;
    }finally{busy=false}
  }
  panel.addEventListener('click',event=>{
    const button=event.target.closest('[data-choice]');
    if(!active||!button||!active.contains(button)||button.disabled||held)return;
    void saveChoice(button.dataset.choice);
  });
  retry.addEventListener('click',()=>{if(held)void saveChoice(held.choice)});
  next.addEventListener('click',async()=>{
    if(busy||advancing||!verifiedFirst)return;
    advancing=true;next.disabled=true;
    try{await show()}catch(error){fail(error)}
    finally{advancing=false;next.disabled=false}
  });
  await show();
}

async function start() {
  if(params.has('review')){
    if(params.size!==1||!/^\d{4}-\d{2}-\d{2}$/.test(params.get('review')||''))throw Error('Invalid Maths practice review link.');
    return openMathsMistakeReview(params.get('review'));
  }
  if(params.has('recover')||params.has('v3recovery')){
    if(params.size!==3||params.get('daily')!=='1'||params.get('v3recovery')!=='1'||!/^\d{4}-\d{2}-\d{2}$/.test(params.get('recover')||''))throw Error('Invalid Maths Recovery link.');
    return openMathsRecovery(params.get('recover'));
  }
  if (formal) {
    await renderReleasedMaths(day,plan.map(([id])=>id));
    return openDaily();
  }
  const score=dailyScore(await readMathsMarkedAnswers(day),day,rotation);
  const {installRevisedPractice}=await import('/assets/math-study/higher-practice-render-20261130.js?runtime=a168202701010001');
  installRevisedPractice();
  const reserved=new Set(plan.map(([id])=>id).filter(id=>!score.choices.has(id)).map(id=>id.split('-').slice(0,5).join('-')));
  openPractice(reserved);
}
start().catch(fail);
