if(typeof document!=="undefined" && globalThis.__luxPrimaryProgressCodec?.release!=="a128202612280001")throw Error("Incompatible Scholar release; retry without clearing data");
await globalThis.__luxPrimaryProgressCodec?.ready;
import {extras as recoveryExtras, inWindow} from '/assets/recovery-policy.js';
import {assignment, dailyAnswer, dailyScore, schoolDay, usesRevisedBank, usesWordPaperBank} from '/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206';
import {readMathsMarkedAnswers, readFirstMathsAnswer, saveFirstMathsAnswer, withSaveDeadline, readMathsDiagnosticJournalCount} from '/assets/durable-study-evidence-20261018.js?runtime=a128202612280001&mathsdiag=maths-ipad-20261228a';
import {acquireStudyLock} from '/assets/recovery-cross-plan-reservations-20261206.js?runtime=a128202612280001';
if(new URL(import.meta.url).searchParams.get('runtime')!=='a128202612280001')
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
const plan = assignment(day);
const params = new URLSearchParams(location.search);
// Home adds a version parameter to study links. It does not select a practice mode.
params.delete('v');
const formal = params.size === 1 && params.get('daily') === '1';

// Diagnostic-only, page-lifetime buffer. Never store or transmit the trace,
// question IDs, answers, exact dates, archive IDs, XP or other student data.
const DIAG_BUILD='maths-ipad-20261228a';
const clock=()=>performance.now();
let diagnosticPanel,diagnosticCountButton,diagnosticSaveActive=false;
function trace(operation,detail={},error){try{globalThis.__luxMathsDailyDiagnostic?.(operation,detail,error)}catch{}}
function revealDiagnostic(){if(diagnosticPanel)diagnosticPanel.open=true}
function installMathsDiagnostic(){
 if(!formal)return;
 const boot=document.getElementById('maths-diagnostic-bootstrap');
 const host=document.createElement('details');host.id='maths-save-diagnostics';diagnosticPanel=host;
 host.style.cssText='margin:12px 0;padding:12px;background:#f8f2e5;color:#17283b;border:1px solid #9c865c;border-radius:8px;';
 const summary=document.createElement('summary');summary.textContent='Maths save diagnostics · '+DIAG_BUILD;
 summary.style.cssText='color:#17283b;font-weight:700;cursor:pointer';
 const note=document.createElement('p');note.textContent='Read-only trace. Screenshot this panel after a save failure. No answers are displayed or uploaded.';
 const context=document.createElement('pre'),output=document.createElement('pre');
 for(const node of [context,output])node.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.4 monospace;color:#17283b;margin:8px 0;';
 const counts=document.createElement('button');diagnosticCountButton=counts;counts.type='button';
 counts.textContent='Compare history counts (after save attempt)';
 counts.style.cssText='background:#17283b;color:#fff;border:1px solid #17283b;padding:8px;margin:4px 0;';
 host.append(summary,note,context,counts,output);
 if(boot)boot.replaceWith(host);else document.getElementById('progress').after(host);
 const codec=globalThis.__luxPrimaryProgressCodec;
 let estimated='not sampled',archiveCount='unavailable',nativeSize='not sampled',logicalCount='not sampled',journalCount='not sampled';
 const mode=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches?'standalone':'browser';
 const contextText=()=>[
   'Player: '+DIAG_BUILD+' | codec runtime: '+(codec?.release||'missing'),
   'Script runtime: '+(new URL(import.meta.url).searchParams.get('runtime')||'missing'),
   'Mode: '+mode+' | visible: '+document.visibilityState,
   'IndexedDB: '+(typeof indexedDB!=='undefined')+' | Worker: '+(typeof Worker==='function')+' | locks: '+!!navigator.locks?.request,
   'Origin storage estimate: '+estimated,
   'Archive records: '+archiveCount+' | primary chars: '+nativeSize,
   'Primary history records: '+logicalCount+' | answer journal rows: '+journalCount
 ].join('\n');
 const events=[],started=clock();let queued=false,latestError='';
 // Redact any record/key, timestamp, quoted value, or URL embedded by a browser.
 const clean=value=>String(value??'').replace(/(?:https?:\/\/|blob:)[^\s]+/gi,'[url]')
   .replace(/(?:maths-daily|maths-recovery|v3-daily-slot|v3-pinned-recovery):\S+/gi,'[record]')
   .replace(/LUX-[A-Z0-9-]+/gi,'[question]').replace(/\d{4}-\d{2}-\d{2}(?:T[^\s]+)?/g,'[date]')
   .replace(/"[^"]*"|'[^']*'|`[^`]*`/g,'[redacted]').slice(0,180);
 const paint=()=>{queued=false;context.textContent=contextText();output.textContent=(latestError?'LAST ERROR: '+latestError+'\n':'')+events.join('\n')};
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};
 const record=(operation,detail={},error)=>{
   try{
     const fields=Object.entries(detail).filter(([k,v])=>['build','workerBuild','runtime','operation','ms','attempt','found','received','scoped','rows','transactionStarted','onDisk','pending','kind','accepted','status'].includes(k)&&['string','number','boolean'].includes(typeof v));
     const suffix=fields.map(([k,v])=>k+'='+clean(v)).join(' ');
     const failure=error?clean(error.name||'Error')+': '+clean(error.message||error):'';
     const line='+'+Math.round(clock()-started)+'ms '+clean(operation)+(suffix?' '+suffix:'')+(failure?' | '+failure:'');
     events.push(line);if(events.length>100)events.shift();
     if(failure)latestError=line;
     schedule();
   }catch{}
 };
 globalThis.__luxMathsDailyDiagnostic=record;
 record('Diagnostics installed');
 // Small metadata lookup; no answer arrays or primary record decoding.
 try{archiveCount=codec?.archiveInfo?.().archived??'unavailable'}catch{}
 if(navigator.storage?.estimate)void navigator.storage.estimate().then(({usage,quota})=>{
   const mib=n=>Number.isFinite(n)?(n/1048576).toFixed(1)+' MiB':'unknown';
   estimated=mib(usage)+' / '+mib(quota);schedule();
 }).catch(()=>{estimated='unavailable';schedule()});
 document.addEventListener('visibilitychange',()=>{record('Visibility changed',{status:document.visibilityState});schedule()});
 // Explicitly requested AFTER the first trace: a single logical read and
 // native count, never a write, and never while an answer is being saved.
 counts.addEventListener('click',async()=>{
   if(diagnosticSaveActive)return;
   counts.disabled=true;
   try{
     const at=clock();
     try{
       nativeSize=codec?.nativeLength?.()??'unavailable';
       archiveCount=codec?.archiveInfo?.().archived??'unavailable';
       const raw=localStorage.getItem('lux-scholar-garden-v1');
       logicalCount=raw==null?0:(JSON.parse(raw)?.state?.formalAttemptLog?.length??'unavailable');
       record('Manual primary history count',{ms:Math.round(clock()-at)});
     }catch(error){logicalCount='unavailable';record('Manual primary count failed',{},error)}
     try{journalCount=await readMathsDiagnosticJournalCount()}
     catch(error){journalCount='unavailable';record('Manual journal count failed',{},error)}
   }finally{counts.disabled=diagnosticSaveActive;paint()}
 });
 paint();
}
try{installMathsDiagnostic()}catch{}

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
    const started=clock();trace('Daily dated journal load start');
    score=dailyScore(await readMathsMarkedAnswers(day),day);
    trace('Daily dated evidence reconciled',{ms:Math.round(clock()-started),rows:score.submitted});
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
    if(saved){
      pendingChoice={card:active,choice:saved.choice,at:saved.at,onDisk:true};
      for(const button of active.querySelectorAll('[data-choice]'))button.disabled=true;
      progress.textContent='Original choice held. Retry saving the same answer to continue.';
      retry.hidden=false;
    }
  }
  // This staged choice can be resumed after reload. Only the insert-only answer
  // journal counts towards a score or completion, never this local draft.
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
    staging=true;const started=clock();trace('Choice staging start');
    try{
      const staged=navigator.locks?.request
        ?await acquireStudyLock(navigator.locks,pendingKey(card),lock=>lock?stageChoice(card,choice):null)
        :stageChoice(card,choice);
      trace('Choice staging result',{ms:Math.round(clock()-started),onDisk:!!staged?.onDisk,pending:!!staged});
      if(!staged){
        revealDiagnostic();
        progress.textContent='Another page is saving this question. Keep the original question open.';
        return;
      }
      pendingChoice={card,...staged};
    }catch(error){
      trace('Choice lock or staging failed',{ms:Math.round(clock()-started)},error);
      pendingChoice={card,choice,onDisk:false};
    }finally{staging=false;}
    await savePendingChoice();
  }
  async function savePendingChoice(){
    if(busy||!pendingChoice||active!==pendingChoice.card)return;
    busy=true;retry.hidden=true;diagnosticSaveActive=true;if(diagnosticCountButton)diagnosticCountButton.disabled=true;
    const started=clock();
    const {card,choice,onDisk}=pendingChoice,buttons=[...card.querySelectorAll('[data-choice]')];
    buttons.forEach(b=>b.disabled=true);
    progress.textContent='Saving your answer…';
    trace('Save attempt start',{onDisk,pending:true});
    let reminder;
    try {
      if(schoolDay()!==day)throw Error('This assignment is from a previous day. The saved choice was left in place.');
      const answer=dailyAnswer(day,card.dataset.question,choice);
      pendingChoice.at??=answer.at;
      answer.at=pendingChoice.at;
      reminder=setTimeout(()=>{if(busy){trace('Five-second slow-storage notice');progress.textContent='Storage is slow. Still checking your original choice; please keep this page open.'}},5000);
      let first;
      try{
        trace('Insert immutable first answer start');
        first=await saveFirstMathsAnswer(answer);
        trace('Insert returned',{received:!!first});
      }catch(error){
        trace('Insert rejected; exact readback begins',{},error);
        // A transaction may commit just as its acknowledgement deadline expires.
        // Only an exact dated first-answer journal read can settle that case.
        first=await readFirstMathsAnswer(answer).catch(readError=>{trace('Exact readback rejected',{},readError);return null});
        trace('Fallback first-answer readback result',{found:!!first});
        if(!first)throw error;
      }
      const accepted=dailyScore([first],day).choices.has(card.dataset.question);
      trace('Daily scoring evidence validation',{accepted});
      if (!accepted) throw Error('The saved answer could not be verified.');
      clearPending(card);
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
      trace('Next question enabled',{ms:Math.round(clock()-started),pending:false});
      next.focus();
    } catch(e) {
      trace('Save not verified',{ms:Math.round(clock()-started),pending:true,onDisk},e);revealDiagnostic();
      progress.textContent=(onDisk?'Your first choice is held and can be retried after reopening. ':'Your first choice is held on this page. ')+'Saving has not been verified. '+e.message;
      retry.hidden=false;retry.focus();
    } finally {clearTimeout(reminder);busy=false;diagnosticSaveActive=false;if(diagnosticCountButton)diagnosticCountButton.disabled=false;}
  }
  retry.addEventListener('click',()=>savePendingChoice());
  for(const card of cards) for(const button of card.querySelectorAll('[data-choice]')) {
    button.addEventListener('click',submitChoice);
  }
  next.addEventListener('click',()=>{if(correctionIndex>=0){if(correctionAnswered){correctionIndex++;showCorrection()}return;}if(!busy)void show().catch(fail);});
  await show();
}
function fail(error) {
  trace('Maths page failure',{},error);revealDiagnostic();
  document.getElementById('progress').textContent=error.message||'Could not load the saved answers. Please reopen the page.';
  document.getElementById('questions').hidden=true;
}

async function openMathsRecovery(date){
  const {scoreMathsRecovery,mathsRecoveryAnswer,reconcileMathsRecoveryHistory}=await import('/assets/math-study/higher-recovery-20261206.js?runtime=a128202612280001');
  const {saveFirstMathsRecoveryAnswer,mergeMarkedEvidence}=await import('/assets/durable-study-evidence-20261018.js?runtime=a128202612280001');
  const today=schoolDay();
  // Standalone player must not import the SPA entry (it hydrates the
  // entire document). Read the saved assignment and durable marks only.
  // Home reconciles those marks into the dated record on return.
  let snapshot;
  const input=()=>{if(today!==schoolDay()||!inWindow(today,date))throw Error('Recovery date changed. Reopen Recovery.');return {state:snapshot,date,today,storage:localStorage}};
  const restore=async()=>{
    const archive=await readMathsMarkedAnswers(date,{recovery:true});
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
  const score=dailyScore(await readMathsMarkedAnswers(day),day);
  const {installRevisedPractice}=await import('/assets/math-study/higher-practice-render-20261130.js');
  installRevisedPractice();
  const reserved=new Set(plan.map(([id])=>id).filter(id=>!score.choices.has(id)).map(id=>id.split('-').slice(0,5).join('-')));
  openPractice(reserved);
}
start().catch(fail);
