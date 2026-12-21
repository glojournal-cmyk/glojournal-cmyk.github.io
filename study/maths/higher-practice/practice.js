import {extras as recoveryExtras, inWindow} from '/assets/recovery-policy.js';
import {assignment, dailyAnswer, dailyScore, schoolDay, usesRevisedBank, usesWordPaperBank} from '/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206';
import {readMarkedAnswers, saveFirstMathsAnswer} from '/assets/durable-study-evidence-20261018.js';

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
const plan = assignment(day);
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
  async function show() {
    next.hidden=true;
    if (active) active.hidden=true;
    score=dailyScore(await readMarkedAnswers(),day);
    if (schoolDay()!==day) throw Error('A new day has started. Reopen Maths Daily.');
    active=cards.find(card => !score.choices.has(card.dataset.question));
    if (!active) {
      panel.hidden=true;
      progress.textContent=score.correct+'/10 correct · '+(score.passed?'Counted into today’s Daily Tasks.':'Finished. The Daily target is 9/10.');
      switcher.href='/';switcher.textContent='Back to Daily Tasks';
      return;
    }
    panel.replaceChildren(active);
    active.hidden=false;
    progress.textContent='Question '+(score.submitted+1)+' of 10 · '+score.correct+' correct';
  }
  // Keep a failed submission's original choice in this page. The durable
  // insert-only journal remains the sole source of credit; retries cannot
  // select another answer or make a timeout count as a completed question.
  let pendingChoice=null;
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='Retry saving the same answer';retry.hidden=true;
  retry.style.marginBottom='1rem';progress.after(retry);
  async function submitChoice(event) {
    const button=event.currentTarget;
    if (!active||!button||!active.contains(button)||busy||button.disabled||pendingChoice) return;
    pendingChoice={card:active,choice:button.dataset.choice};
    await savePendingChoice();
  }
  async function savePendingChoice(){
    if(busy||!pendingChoice||active!==pendingChoice.card)return;
    busy=true;retry.hidden=true;
    const {card,choice}=pendingChoice,buttons=[...card.querySelectorAll('[data-choice]')];
    buttons.forEach(b=>b.disabled=true);
    progress.textContent='Saving your answer…';
    let reminder,timeout;
    try {
      const answer=dailyAnswer(day,card.dataset.question,choice);
      reminder=setTimeout(()=>{if(busy)progress.textContent='Storage is slow. Your original choice is held; no credit has been awarded yet.'},5000);
      // The underlying save is insert-only. Even if it commits after the
      // deadline, retrying the identical key and choice cannot replace it.
      const first=await Promise.race([saveFirstMathsAnswer(answer),new Promise((_,reject)=>{
        timeout=setTimeout(()=>reject(Error('Storage did not respond within 35 seconds.')),35000);
      })]);
      if (!dailyScore([first],day).choices.has(card.dataset.question)) throw Error('The saved answer could not be verified.');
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
      next.focus();
    } catch(e) {
      progress.textContent='Your first choice is held on this page, but saving has not been verified. '+e.message;
      retry.hidden=false;retry.focus();
    } finally {clearTimeout(reminder);clearTimeout(timeout);busy=false;}
  }
  retry.addEventListener('click',()=>savePendingChoice());
  for(const card of cards) for(const button of card.querySelectorAll('[data-choice]')) {
    button.addEventListener('click',submitChoice);
  }
  next.addEventListener('click',()=>show().catch(fail));
  await show();
}
function fail(error) {
  document.getElementById('progress').textContent=error.message||'Could not load the saved answers. Please reopen the page.';
  document.getElementById('questions').hidden=true;
}

async function openMathsRecovery(date){
  const {scoreMathsRecovery,mathsRecoveryAnswer,reconcileMathsRecoveryHistory}=await import('/assets/math-study/higher-recovery-20261206.js?runtime=26de9916b0ce0101');
  const {saveFirstMathsRecoveryAnswer,mergeMarkedEvidence}=await import('/assets/durable-study-evidence-20261018.js');
  const today=schoolDay();
  // Standalone player must not import the SPA entry (it hydrates the
  // entire document). Read the saved assignment and durable marks only.
  // Home reconciles those marks into the dated record on return.
  let snapshot;
  const input=()=>{if(today!==schoolDay()||!inWindow(today,date))throw Error('Recovery date changed. Reopen Recovery.');return {state:snapshot,date,today,storage:localStorage}};
  const restore=async()=>{
    const archive=await readMarkedAnswers();
    const live=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'null')?.state;
    if(!live||!live.dailyLog)throw Error('Saved Scholar assignment unavailable. Return to Home and retry.');
    snapshot={...live,formalAttemptLog:mergeMarkedEvidence(live.formalAttemptLog,archive)};
    snapshot={...snapshot,dailyLog:reconcileMathsRecoveryHistory({state:snapshot,today,storage:localStorage})};
  };
  document.title='Maths Recovery · Scholar’s Garden';
  document.querySelector('h1').textContent='Year 9 Maths Recovery';
  document.getElementById('intro').textContent='Missed date: '+date+' · Original first answers stay fixed. Finish the ten original questions with at least nine correct.'+(recoveryExtras(date)?' Then submit five separate practice questions.':' Extra practice waived.');
  const switcher=document.getElementById('switch-mode');switcher.href='/';switcher.textContent='Back to Recovery';
  document.querySelector('label[for="jump"]').hidden=true;
  document.getElementById('jump').hidden=true;document.getElementById('prev').hidden=true;
  const next=document.getElementById('next'),progress=document.getElementById('progress'),panel=document.getElementById('questions');
  next.hidden=true;
  await restore();
  if(snapshot.dailyLog?.[date]?.tasks?.find(t=>t.id==='maths-daily')?.v3RecoveryCompleted===true){
    panel.hidden=true;progress.textContent='Recovery completed · credited to '+date;return;
  }
  const initial=scoreMathsRecovery(input());
  if(!initial.eligible)throw Error('Maths Recovery unavailable: '+initial.reason);
  if(usesRevisedBank(date)){
    const {installRevisedPractice}=await import('/assets/math-study/higher-practice-render-20261130.js');installRevisedPractice();
  }else if(usesWordPaperBank(date)){
    const {installWordPaperDaily}=await import('/assets/math-study/y9-word-papers-render-20261205.js');
    installWordPaperDaily([...initial.record.assignment.map(([id])=>id),...initial.record.extra.map(q=>q.questionId)],{recovery:true});
  }
  const all=new Map([...panel.querySelectorAll('article')].map(card=>[card.dataset.question,card]));
  for(const q of [...initial.record.assignment.map(([questionId,key])=>({questionId,key})),...initial.record.extra]){
    const card=all.get(q.questionId);
    if(!card||card.dataset.correct!==q.key||card.querySelectorAll('[data-choice]').length!==6)throw Error('A released Recovery question is missing or changed.');
  }
  let active=null,busy=false;
  async function show(){
    next.hidden=true;if(active)active.hidden=true;active=null;
    if(schoolDay()!==today)throw Error('A new day has started. Reopen Recovery.');
    await restore();
    if(snapshot.dailyLog?.[date]?.tasks?.find(t=>t.id==='maths-daily')?.v3RecoveryCompleted===true){
      panel.hidden=true;progress.textContent='Recovery completed · credited to '+date;return;
    }
    const score=scoreMathsRecovery(input());
    if(!score.eligible)throw Error('Maths Recovery unavailable: '+score.reason);
    const q=score.remainingItems[0];
    progress.textContent=score.submitted+'/10 original answered · '+score.correct+' correct'+(recoveryExtras(date)?' · '+score.extraSubmitted+'/5 extra practice':' · Extra practice waived');
    if(!q){panel.hidden=true;progress.textContent+=' · Original first-answer target not met.';return}
    active=all.get(q.questionId);active.hidden=false;
    active.querySelector('.practice-category').textContent=q.purpose==='extra'?'Extra practice · no Daily credit':'Original unanswered question';
  }
  panel.addEventListener('click',async event=>{
    const button=event.target.closest('[data-choice]');
    if(!active||!button||!active.contains(button)||busy||button.disabled)return;
    busy=true;const card=active,buttons=[...card.querySelectorAll('[data-choice]')];buttons.forEach(b=>b.disabled=true);
    progress.textContent="Saving your Recovery answer…";
    try{
      if(schoolDay()!==today)throw Error('A new day has started.');
      const proposed=mathsRecoveryAnswer(input(),card.dataset.question,button.dataset.choice,new Date().toISOString());
      const first=await saveFirstMathsRecoveryAnswer(proposed);
      if(!first||['attemptId','questionId','subject','year','dailyTaskId','bankVersion','recoveryFor','formal','repair','assisted','hintUsed','scaffolded'].some(k=>first[k]!==proposed[k])||
        !/^[A-F]$/.test(first.selectedOptionId)||first.correct!==(first.selectedOptionId===card.dataset.correct))throw Error('Saved first answer could not be verified.');
      await restore();
      buttons.forEach(b=>{b.classList.toggle('picked',b.dataset.choice===first.selectedOptionId);b.classList.toggle('correct',b.dataset.choice===card.dataset.correct)});
      card.querySelector('.result').textContent=first.correct?'Correct. First answer saved.':'Your first choice was '+first.selectedOptionId+'. The correct answer is '+card.dataset.correct+'.';
      progress.textContent='Recovery answer saved.';
      card.querySelector('.solution').hidden=false;next.textContent='Continue';next.hidden=false;
    }catch(error){progress.textContent='Could not confirm Recovery answer. '+error.message;buttons.forEach(b=>b.disabled=false)}
    finally{busy=false}
  });
  next.addEventListener('click',()=>show().catch(fail));await show();
}

async function start() {
  if(params.has('recover')||params.has('v3recovery')){
    if(params.size!==3||params.get('daily')!=='1'||params.get('v3recovery')!=='1'||!/^\d{4}-\d{2}-\d{2}$/.test(params.get('recover')||''))throw Error('Invalid Maths Recovery link.');
    return openMathsRecovery(params.get('recover'));
  }
  if (formal) {
    if(usesRevisedBank(day)) {
      const {installRevisedPractice}=await import('/assets/math-study/higher-practice-render-20261130.js');
      installRevisedPractice();
    }
    else if(usesWordPaperBank(day)) {
      const {installWordPaperDaily}=await import('/assets/math-study/y9-word-papers-render-20261205.js');
      installWordPaperDaily(plan.map(([id])=>id));
    }
    return openDaily();
  }
  const score=dailyScore(await readMarkedAnswers(),day);
  const {installRevisedPractice}=await import('/assets/math-study/higher-practice-render-20261130.js');
  installRevisedPractice();
  const reserved=new Set(plan.map(([id])=>id).filter(id=>!score.choices.has(id)).map(id=>id.split('-').slice(0,5).join('-')));
  openPractice(reserved);
}
start().catch(fail);
