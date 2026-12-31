const PAPERS=[
  {id:'physics-nov26',name:'Physics · November 2026 school assessment',subtitle:'School-scope mock · 200-question bank · 25 questions per paper · emphasis on particles and conduction · RP2/RP5 may be assessed',bank:'/assessment/physics-nov26-20261113.json',count:25,minutes:60,groups:{'Particle model & changes of state':8,'Density calculations':4,'Conduction & insulation':7,'RP2 thermal insulation':3,'RP5 density':3}},
  {id:'biology-nov2',name:'Biology · Extra practice · Specialised cells & RP1',subtitle:'Earlier topic-focused revision · 84 questions · not the 16 November school assessment',bank:'/assessment/biology-nov2-20261017.json',count:20,minutes:45,groups:{'Cell structures in context':2,'Specialised animal cells':4,'Specialised plant cells':3,'Microscopy practical':4,'Biological drawing':3,'Microscopy calculations':4}},
  {id:'biology-cell-structure',name:'Biology · 16 November week · AQA 4.1.1 Cell structure',subtitle:'First GCSE Biology assessment · all six 4.1.1 sections · RP1 and RP2 · 45-minute, 60-mark practice paper',bank:'/assessment/biology-cell-structure-20261003.json',count:24,minutes:45,groups:{'Eukaryotes and prokaryotes':4,'Animal and plant cells':4,'Cell specialisation':4,'Cell differentiation':4,'Microscopy':4,'Culturing microorganisms':4}},
  {id:'french',name:'French · Unit 1 vocabulary',subtitle:'Une visite en France · school test 8 Oct',bank:'/assessment/french-school-1.json',count:25,minutes:25,groups:{'Core phrases':4,'Intensifiers':3,'Descriptive adjectives':5,'Positive adjectives':5,'Pronouns':5,'Transport':3}},
  {id:'chemistry',name:'Chemistry · school test and RP6',subtitle:'Periodic Table, separation and chromatography',bank:'/assessment/chemistry-school-1.json',count:30,minutes:45,groups:{'Periodic table':4,'Separation':4,'RP6 method':4,'RP6 errors':2,'Chromatogram':4,'Rf':9,'Solvents':1,'RP6':2}},
  {id:'latin-verbs',name:'Latin · Regular verbs',subtitle:'Tomorrow’s table · Latin → English · porto, moneo, traho, audio · present, imperfect and perfect only',bank:'/assessment/latin-verbs-1.json',count:24,minutes:25,groups:{'Present':8,'Imperfect':8,'Perfect':8}},
  {id:'latin-creusa',name:'Latin · The Loss of Creusa',subtitle:'English-text comprehension · Aeneid Book II · school reading',bank:'/assessment/latin-creusa-1.json',count:24,minutes:40,groups:{'Escape from Troy':6,'The search':6,'Creusa’s ghost':6,'Prophecy and themes':6}},
  {id:'latin-conjugations',name:'Latin · Present and imperfect verbs',subtitle:'School assessment 28 Sep · conjugations, endings and two-way translation',bank:'/assessment/latin-conjugations-20260928.json',count:25,minutes:35,groups:{'Conjugation and stems':4,'English to Latin':12,'Latin to English':6,'Spot and repair':3}},
  {id:'biology-school',name:'Biology · Cells and practicals',subtitle:'Year 9 school lessons · structures, size, microscopy, specialised cells, bacteria and aseptic reasoning',bank:'/assessment/biology-school-20260927.json',count:30,minutes:45,groups:{'Cell structure':5,'Size and scale':5,'Microscopy practical':5,'Specialised cells':5,'Bacteria and division':5,'Aseptic reasoning':5}},
  ...['latin','biology','physics','english'].map(id=>({id,name:id[0].toUpperCase()+id.slice(1)+' · Year 9 assessment',subtitle:'Mixed topics from the Year 9 question bank',bank:`/assessment/banks/${id}.json`,count:30,minutes:35}))
];

const GARDEN_KEY='lux-scholar-garden-v1';
const PRIZES={
  french:{outfit:'breton',name:'Breton'},
  chemistry:{outfit:'lab-coat',name:'Laboratory Coat'},
  'latin-verbs':{outfit:'laurel',name:'Laurel'},
  'latin-creusa':{outfit:'stola',name:'Latin Play'},
  latin:{outfit:'latin',name:'Prize Day'},
  biology:{outfit:'lab-goggles',name:'Science Practical'},
  physics:{outfit:'blazer',name:'School Blazer'},
  english:{outfit:'concert-blouse',name:'Concert Blouse'}
};

function grantWardrobe(id){
  const prize=PRIZES[id];
  if(!prize)return null;
  let raw;try{raw=JSON.parse(localStorage.getItem(GARDEN_KEY)||'{}')}catch{raw={}}
  const wrapped=!!(raw&&raw.state&&typeof raw.state==='object'&&!Array.isArray(raw.state));
  const garden=wrapped?raw.state:(raw&&typeof raw==='object'?raw:{});
  const passed=Array.isArray(garden.passedPapers)?garden.passedPapers:[];
  const owned=Array.isArray(garden.unlockedOutfits)?garden.unlockedOutfits:['day'];
  const already=passed.includes(id)||owned.includes(prize.outfit);
  if(!passed.includes(id))garden.passedPapers=[...passed,id];
  if(!owned.includes(prize.outfit))garden.unlockedOutfits=[...owned,prize.outfit];
  if(wrapped)raw.state=garden;else raw=garden;
  localStorage.setItem(GARDEN_KEY,JSON.stringify(raw));
  return {...prize,fresh:!already};
}

const KEY='lux-assessment-v1', $=s=>document.querySelector(s);
const CHEMISTRY_REVISION='20261115-chem-rubric1';
const bankUrl=p=>p.id==='latin-conjugations'?`${p.bank}?v=20261115-latin-clarity-qa1`:p.id==='physics'?`${p.bank}?v=20261115-phys-insulation1`:p.id==='english'?`${p.bank}?v=20261115-eng-equivalent2`:p.id==='biology'?`${p.bank}?v=20261115-bio-stem-unique1`:p.id==='physics-nov26'?`${p.bank}?v=20261115-phys-operator1`:p.id==='biology-nov2'?`${p.bank}?v=20261115-bio-nov2-wording1`:p.id==='biology-cell-structure'?`${p.bank}?v=20261115-bio-cell-wording2`:p.id==='chemistry'?`${p.bank}?v=${CHEMISTRY_REVISION}`:p.id==='latin'?`${p.bank}?v=20261115-suus1`:`${p.bank}?v=20261010-chem-marking1`;
const DIAGRAM_ALTS={
  'setup.svg':'Figure 1: chromatography beaker, paper, start line and sample spots',
  'inks.svg':'Figure 2: chromatogram with ink samples A to D',
  'rf.svg':'Figure 3: chromatogram and millimetre ruler measured from the start line',
  'biology-field-20260927.svg':'Five onion epidermal cells span a microscope field of view measuring 0.50 millimetres across',
  'solvents.svg':'Figure 4: two chromatograms made using water and ethanol',
  'teacher-style.svg':'Chromatogram with reference colours A to E and an unknown black sample'
};
let state;try{state=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(KEY+'-recovery'))||{}}catch{try{state=JSON.parse(localStorage.getItem(KEY+'-recovery'))||{}}catch{state={}}}
state.tracker||=[];state.results||=[];state.drafts||={};state.recent||={};
if(['biology','physics'].includes(new URLSearchParams(location.search).get('subject')))sessionStorage.setItem('lux-assess-subject',new URLSearchParams(location.search).get('subject')[0].toUpperCase()+new URLSearchParams(location.search).get('subject').slice(1));
let timer=null;

function save(){try{const data=JSON.stringify(state);localStorage.setItem(KEY,data);localStorage.setItem(KEY+'-recovery',data);let el=document.getElementById('assessment-save-status');if(!el){el=document.createElement('p');el.id='assessment-save-status';el.setAttribute('role','status');document.querySelector('.intro').append(el)}el.textContent='Saved on this device · '+new Date().toLocaleTimeString('en-GB');}catch{let el=document.getElementById('assessment-save-status');if(!el){el=document.createElement('p');el.id='assessment-save-status';document.querySelector('.intro').append(el)}el.textContent='Save failed. Keep this page open and export your progress before closing.';}}
function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function show(tab){
  clearInterval(timer);timer=null;
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('selected',b.dataset.tab===tab));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('hidden',p.id!==tab));
  if(tab==='tracker')tracker();
  if(tab==='history')history();
}
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>show(b.dataset.tab)));

function examToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function examWhen(exam){if(!exam)return '';const [y,m,day]=exam.split('-').map(Number);return new Date(y,m-1,day).toLocaleDateString('en-GB',{day:'numeric',month:'long'})}
const EXAM_GROUPS=[
  {subject:'Latin',exam:'2026-11-23',examWeek:'2026-11-23',ids:['latin-verbs','latin-conjugations','latin-creusa','latin']},
  {subject:'Chemistry',exam:'2026-11-16',examWeek:'2026-11-16',ids:['chemistry']},
  {subject:'English',exam:'2026-09-30',ids:['english']},
  {subject:'French',exam:'2026-11-26',ids:['french']},
  {subject:'Biology',exam:'',examWeek:'2026-11-16',ids:['biology-cell-structure','biology-nov2','biology-school','biology']},
  {subject:'Physics',exam:'',examWeek:'2026-11-09',ids:['physics-nov26','physics']}
];
function groupBlurb(group,today){
  const when=group.exam?examWhen(group.exam):'';
  if(group.subject==='Latin')return 'Week beginning 23 November 2026: Taylor Chapters 1–3. Use the 50-minute 75-mark Latin written mock and unseen passages; older verb practice below is supplementary.';
  if(group.subject==='Chemistry')return 'Assessment 2 in the week beginning 16 November 2026: C1.5, C1.6, formulae and balancing equations. Use the 20-minute school mock; the October chromatography paper below is supplementary.';
  if(group.subject==='English')return `Exam ${when}. These Year 9 questions are already in Practise.`;
  if(group.subject==='Biology')return 'First GCSE Biology assessment: week beginning 16 November 2026 (during Biology lesson; exact day TBC). Scope: AQA 8461 4.1.1 only, including microscopy RP1 and culturing RP2. Start with the 60-mark Cell Structure mock.';
  if(group.subject==='Physics')return 'School test week beginning 9 November 2026: particle model and conduction only, with RP2 graphs and RP5 density methods. No convection or radiation. Open-ended marking is provisional.';
  if(group.subject==='French')return '26 November 2026 classroom due date: Higher-style 150-word holiday writing. Use the dedicated writing mock; older October vocabulary practice below is supplementary.';
  if(group.exam)return today>group.exam?`Exam ${when} has passed. These questions are now in Practise.`:`Exam ${when}. These questions join Practise the next day.`;
  return 'Mixed questions from the Year 9 bank. Already in Practise.';
}
function paperCard(p){
 const hasDraft=state.drafts[p.id]?.version===2;
 return `<article class="card assessment-paper-row" data-paper-row="${esc(p.id)}">
   <div class="assessment-paper-info">
     <h3>${esc(p.id==='chemistry'?'October 5 · Past Chemistry assessment':p.name.replace(/^[^·]+·\s*/,''))}</h3>
     <p>${p.minutes} min · ${p.count} questions · ${p.id==='physics-nov26'?'200 rotating questions in bank · practice target 85% (not a school grade)':(['biology-cell-structure','biology-nov2'].includes(p.id)?'Home practice target 85% (not a school grade)':'Pass 85%')}</p>
   </div>
   <div class="assessment-paper-buttons">
     <button class="primary" data-paper="${esc(p.id)}">${hasDraft?'Continue':'Start'} <span aria-hidden="true">›</span></button>
     ${p.id==='chemistry'&&hasDraft?'<button class="assessment-reset" data-reset-paper="chemistry" aria-label="Discard Chemistry draft">Reset</button>':''}
   </div>
 </article>`;
}
function cards(){
  if(!document.getElementById('exam-group-style')){const s=document.createElement('style');s.id='exam-group-style';s.textContent='.subject-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:2px 0 14px;position:sticky;top:8px;z-index:4;background:#f6f1e6;padding:8px 0}.subject-bar button{border-radius:999px;padding:8px 14px;background:#fffaf3;border:1px solid rgba(196,164,106,.75);color:#1A3148}.subject-bar button.on{background:#1A3148;color:#f7f1e6;border-color:#1A3148}.subject-bar .add-assess{margin-left:auto}.subject-list{display:flex;flex-direction:column;gap:12px}.subject-block{padding-top:0;border-top:0}.subject-block h2{font-size:32px}.subject-block .when{margin:6px 0 0;color:#62717a;max-width:42rem}.subject-block .cards{margin-top:12px}.subject-block .card p{min-height:0}';document.head.appendChild(s)}
  if(!document.getElementById('subject-bar')){const bar=document.createElement('div');bar.id='subject-bar';bar.className='subject-bar';$('#paper-list').before(bar);bar.addEventListener('click',e=>{if(e.target.closest('[data-add-assess]')){show('tracker');document.getElementById('track-form')?.querySelector('input,select')?.focus();return}const b=e.target.closest('[data-subject]');if(!b)return;sessionStorage.setItem('lux-assess-subject',b.dataset.subject);cards()})}
  if(!document.getElementById('assessment-filters')){
    const filters=document.createElement('div');filters.id='assessment-filters';filters.className='assessment-filters';
    filters.innerHTML='<label>Find an assessment<input id="assessment-search" type="search" placeholder="Search title or topic…"></label><label>Paper type<select id="assessment-kind"><option value="all">All papers</option><option value="school">School topics</option><option value="mixed">Mixed assessments</option></select></label>';
    $('#paper-list').before(filters);
    filters.addEventListener('input',cards);filters.addEventListener('change',cards);
  }
  const group=EXAM_GROUPS.find(g=>g.subject===sessionStorage.getItem('lux-assess-subject'))||EXAM_GROUPS.find(g=>g.subject==='Biology')||EXAM_GROUPS[0];
  $('#subject-bar').innerHTML=EXAM_GROUPS.map(g=>`<button type="button" data-subject="${esc(g.subject)}" class="${g.subject===group.subject?'on':''}">${esc(g.subject)}</button>`).join('')+'<button type="button" class="add-assess" data-add-assess>Add assessment</button>';
  const allPapers=group.ids.map(id=>PAPERS.find(p=>p.id===id)).filter(Boolean),query=$('#assessment-search').value.trim().toLowerCase(),kind=$('#assessment-kind').value;
  const papers=allPapers.filter(p=>(kind==='all'||(p.bank.includes('/banks/')?'mixed':'school')===kind)&&(!query||`${p.name} ${p.subtitle} ${Object.keys(p.groups||{}).join(' ')}`.toLowerCase().includes(query)));
  const root=$('#paper-list');root.className='subject-list';const today=examToday();
  const dedicatedLinks={
    Latin:'<p class="feedback"><a href="/study/latin/november-2026/"><b>November: 75-mark written Latin mock and five unseen passages →</b></a></p>',
    Chemistry:'<div class="chem-nov16-entry" role="group" aria-label="Upcoming Chemistry Assessment 2"><div class="chem-nov16-info"><strong>ASSESSMENT 2 · WEEK OF 16 NOVEMBER</strong><span>Formulae · Equations · C1.5 History · C1.6 Atomic Structure</span><small>20-minute school-style practice · 3 different mock papers</small></div><div class="chem-nov16-actions"><a class="chem-nov16-start" href="/study/chemistry/exam-revision/mock/">Start 20-minute Mock →</a><a class="chem-nov16-revise" href="/study/chemistry/exam-revision/">Revise 134 questions →</a></div></div>',
    French:'<p class="feedback"><a href="/assessment/french-nov26/"><b>November 26: French Higher-style writing mock →</b></a></p>'
  };
  root.innerHTML=`<section class="subject-block"><h2>${esc(group.subject)}</h2><p class="muted">Year 9 · ${group.subject==='Chemistry'?'Current November mock + October past paper':papers.length+' of '+allPapers.length+' papers'} · <a href="/study/${group.subject.toLowerCase()}/">Browse notes and topic practice →</a></p><p class="when">${esc(groupBlurb(group,today))}</p>${dedicatedLinks[group.subject]||''}<div class="cards">${papers.length?papers.map(paperCard).join(''):'<p class="muted" role="status">No matching papers. Try another keyword or paper type.</p>'}</div>${group.subject==='Biology'?'<details class="assessment-resources"><summary>Revision resources</summary><div><a href="/assessment/biology-cell-structure/">16 November: full Cell Structure revision guide + extended questions</a><a href="/assessment/biology-nov2/practice/">Extra specialised-cell and microscopy practice</a><a href="/assessment/biology-nov2/notes.pdf">Illustrated topic notes</a></div></details>':''}</section>`;
}
cards();
$('#paper-list').addEventListener('click',e=>{
  const reset=e.target.closest('[data-reset-paper]');
  if(reset){
    const draft=state.drafts.chemistry;
    if(draft&&Object.keys(draft.answers||{}).length&&!confirm('Discard your saved Chemistry answers and start a fresh paper?'))return;
    delete state.drafts.chemistry;save();cards();start('chemistry');return;
  }
  const b=e.target.closest('[data-paper]');if(b)start(b.dataset.paper);
});

$('#track-form').addEventListener('submit',e=>{
  e.preventDefault();
  state.tracker.push({...Object.fromEntries(new FormData(e.target)),id:crypto.randomUUID()});
  save();e.target.reset();tracker();
});
const SCHOOL_ASSESSMENTS=globalThis.LuxSchoolRevision.schoolAssessments;
function tracker(){
  // Show only confirmed school-test dates. The older AQA paper remains under Long tests.
  const school=SCHOOL_ASSESSMENTS.filter(x=>x.id!=='school-biology-20261102' && !(state.hiddenSchoolAssessments||[]).includes(x.id));
  // Sort newest first; undated manually recorded assessments go below dated entries.
  const entries=[...school,...state.tracker].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const today=examToday();
  const titles={chemistry:'Atoms & chromatography',french:'Unit 1 vocabulary','biology-nov2':'Specialised cells & RP1','biology-cell-structure':'AQA 4.1.1 Cell structure'};
  const heading='<div class="assessment-tracker-head" aria-hidden="true"><span>Subject</span><span>Assessment</span><span>Date</span><span>Status</span><span></span></div>';
  $('#tracker-list').innerHTML=entries.length?heading+entries.map(x=>{
    const isSchool=school.some(s=>s.id===x.id);
    const results=isSchool?state.results.filter(r=>r.paperId===x.paperId):[];
    const latest=results[results.length-1];
    const parts=String(x.date||'').split('-').map(Number);
    const shortDate=parts.length===3&&parts.every(Number.isFinite)?
      new Date(parts[0],parts[1]-1,parts[2]).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):x.dateLabel||x.date||'Date TBC';
    const date=x.dateKind==='week'?`w/c ${shortDate}`:shortDate;
    const end=x.dateKind==='week'&&parts.length===3&&parts.every(Number.isFinite)
      ?new Date(Date.UTC(parts[0],parts[1]-1,parts[2]+6)).toISOString().slice(0,10):x.date;
    const status=x.score?x.score:x.status||(x.date&&today<=end?(today>=x.date?'This week':'Upcoming'):'Not recorded');
    const shortTitle=isSchool?(titles[x.paperId]||x.title):x.title;
    const topicLinks=x.paperId==='biology-nov2'?
      '<a href="/assessment/biology-nov2/practice/">2 November topic practice</a><a href="/assessment/biology-nov2/notes.pdf">Illustrated revision notes</a>':
      (x.topics||[]).map(topic=>{
        const friendly=({'chem-y9-c5':'Atoms','chem-y9-c1':'History of periodic table','chem-y9-c3':'Separating mixtures','chem-y9-c4':'Chromatography','fr-y9-20260919-unit-1-holidays-and-opinions':'Holidays and opinions','fr-y9-u1-paris-travel':'Travel and transport','bio-y9-b1':'Cell structure','bio-y9-b2':'Specialised cells','bio-y9-b3':'Microscopy','bio-y9-b4':'Culturing microorganisms'})[topic]||x.title;
        const base=`/study/${x.subject.toLowerCase()}/`;
        return `<div class="assessment-tracker-resource-row"><span>${esc(friendly)}</span><a href="${base}learn?year=9&topic=${encodeURIComponent(topic)}">Notes</a><a href="${base}practise?year=9&mode=standard&topic=${encodeURIComponent(topic)}">Practice</a></div>`;
      }).join('');
    const hasGuide=x.subject==='Biology'&&x.paperId!=='biology-nov2';
    const resources=topicLinks||hasGuide?`<details class="assessment-tracker-resources"><summary>Notes &amp; topic practice</summary><div class="assessment-tracker-resource-list">${topicLinks}${hasGuide?'<a href="/assessment/biology-cell-structure/">Cell structure revision guide</a>':''}</div></details>`:'';
    const dedicated={
      'french-nov26':['/assessment/french-nov26/','Open 150-word writing mock'],
      'latin-nov26':['/study/latin/november-2026/','Open 75-mark Latin written mock'],
      'chemistry-nov16':['/study/chemistry/exam-revision/mock/','Open 20-minute Chemistry school mock']
    }[x.paperId];
    const paperButton=isSchool&&x.paperId?(dedicated
      ?`<a class="primary" href="${dedicated[0]}">${dedicated[1]}</a>`
      :`<button class="primary" data-tracker-paper="${esc(x.paperId)}">${state.drafts[x.paperId]?.version===2?'Continue practice paper':'Start practice paper'}</button>`):'';
    return `<article class="entry assessment-tracker-entry tracker-row-${esc(String(x.subject||"Other").toLowerCase().replace(/[^a-z0-9-]/g,"-"))}">
      <details class="assessment-tracker-item">
        <summary aria-label="${esc(`${x.subject}, ${x.title}, ${date}, ${status}. Show details`)}">
          <span class="tracker-col tracker-subject tracker-subject-${esc(String(x.subject||"Other").toLowerCase().replace(/[^a-z0-9-]/g,"-"))}">${esc(x.subject)}</span>
          <strong class="tracker-col tracker-title" title="${esc(x.title)}">${esc(shortTitle)}</strong>
          <time class="tracker-col tracker-date" datetime="${esc(x.date||'')}">${esc(date)}</time>
          <span class="tracker-col tracker-status">${esc(status)}</span>
          <span class="assessment-tracker-details-label">Details <span aria-hidden="true">⌄</span></span>
        </summary>
        <div class="assessment-tracker-expanded">
          <h3>${esc(x.title)}</h3>
          ${x.dateKind==='week'?`<p>${esc(x.dateLabel||'School date awaits confirmation')}</p>`:''}
          ${x.notes?`<p>${esc(x.notes)}</p>`:''}
          ${latest?`<p>Latest app practice: <b>${esc(latest.score)}%</b> · ${esc(latest.date)}</p>`:''}
          ${resources}
          <div class="assessment-tracker-actions">${paperButton}<button data-delete="${esc(x.id)}">${isSchool?'Hide assessment':'Delete assessment'}</button></div>
        </div>
      </details>
    </article>`;
  }).join(''):'<p class="muted">No school assessments recorded yet. Add one below.</p>';
}
$('#tracker-list').addEventListener('click',e=>{
  const paper=e.target.closest('[data-tracker-paper]');
  if(paper){start(paper.dataset.trackerPaper);return}
  const b=e.target.closest('[data-delete]');
  if(b&&confirm('Remove this assessment from your tracker?')){
    if(SCHOOL_ASSESSMENTS.some(x=>x.id===b.dataset.delete)){
      state.hiddenSchoolAssessments=[...new Set([...(state.hiddenSchoolAssessments||[]),b.dataset.delete])];
    }else state.tracker=state.tracker.filter(x=>x.id!==b.dataset.delete);
    save();tracker();
  }
});

function formatMarks(n){
  return Number.isInteger(n)?String(n):Number(n.toFixed(2)).toString();
}
function history(){
  $('#history-list').innerHTML=state.results.length?[...state.results].reverse().map(x=>{
    const marks=Number.isFinite(x.marks)?x.marks:x.correct;
    const score=Number.isFinite(x.score)?x.score:Math.round(marks/x.total*100);
    const resultLabel=x.paperId==='physics-nov26'?(score>=85?'Practice target reached':'Below practice target'):(score>=85?'Passed':'Revise and retry');
    return `<article class="entry"><div><span class="tag">${esc(x.date)} · ${esc(x.paper)}</span><h3>${formatMarks(marks)}/${x.total} marks · ${score}/100 · ${resultLabel}</h3>${x.questions?.length&&followupItems(x).length?`<p>${followupItems(x).length} missed or partly correct questions to revisit.</p><button class="primary" data-followup="${state.results.indexOf(x)}">Practise these weak areas</button>`:''}</div></article>`;
  }).join(''):'<p class="muted">Finish a paper to see its result here.</p>';
}

$('#history-list').addEventListener('click',e=>{const button=e.target.closest('[data-followup]');if(button)startFollowup(Number(button.dataset.followup))});

function shuffle(a){
  const b=[...a];
  for(let i=b.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [b[i],b[j]]=[b[j],b[i]];
  }
  return b;
}
function physicsScenarioKey(q){
  // Keep historical question IDs and marks stable while deduplicating identical data.
  const id=typeof q==='string'?q:q.id;
  if(id==='phys-nov26-d06'||id==='phys-nov26-d12')return 'cuboid-2x3x5-density-8';
  if(id==='phys-nov26-d09'||id==='phys-nov26-r06')return 'displacement-75g-40-to-65';
  return id;
}
function selectPhysicsSchool(questions,count,recent=[],quotas={}){
  // All 200 bank questions must be reachable. Always include one RP2
  // graph and one RP5 practical method, measurement or error question.
  // Do not use up all practical slots on fixed multi-mark questions.
  const selected=[],seen=new Set(),seenScenarios=new Set(),old=new Set(recent);
  const lastPaperScenarios=new Set(recent.slice(-count).map(physicsScenarioKey));
  const lastSeen=new Map(recent.map((id,i)=>[id,i]));
  const densityApplications=new Set(['d06','d11','d12','d13'].map(id=>'phys-nov26-'+id));
  const rp5Focus=new Set([
    'r01','r02','r05','r06','r09','r12','r13',
    'r27','r28','r29','r30','r33','r34','r35','r36','r39'
  ].map(s=>'phys-nov26-'+s));
  const rules={
    'Particle model & changes of state':[q=>q.marks>=3],
    'Density calculations':[q=>densityApplications.has(q.id)],
    'Conduction & insulation':[q=>q.marks>=3],
    'RP2 thermal insulation':[q=>Boolean(q.diagram)],
    'RP5 density':[q=>rp5Focus.has(q.id)&&q.marks>=3]
  };
  const take=(pool,filter)=>{
    // Shuffle equally eligible candidates and prefer least recently used.
    // This avoids repeating a required-practical item unnecessarily.
    const options=shuffle(pool.filter(q=>!seen.has(q.conceptId||q.id)
      &&!seenScenarios.has(physicsScenarioKey(q))
      &&!(densityApplications.has(q.id)&&selected.some(p=>densityApplications.has(p.id)))
      &&filter(q)));
    options.sort((a,b)=>(lastPaperScenarios.has(physicsScenarioKey(a))?1:0)
      -(lastPaperScenarios.has(physicsScenarioKey(b))?1:0)
      ||(old.has(a.id)?1:0)-(old.has(b.id)?1:0)
      ||(lastSeen.get(a.id)??-1)-(lastSeen.get(b.id)??-1));
    const q=options[0];
    if(!q)return false;
    selected.push(q);seen.add(q.conceptId||q.id);seenScenarios.add(physicsScenarioKey(q));
    return true;
  };
  for(const [topic,quota] of Object.entries(quotas)){
    const pool=questions.filter(q=>q.topic===topic);
    if(pool.length<quota)throw Error('Not enough school exam questions in '+topic);
    const before=selected.length;
    for(const rule of rules[topic]||[]){
      if(!take(pool,rule))throw Error('Missing required exam question type in '+topic);
    }
    // Include one MC concept check per topic. Core topics have two 3+ mark
    // questions; RP2/RP5 need one 3+ to leave room for 2-mark practice.
    while(selected.filter(q=>q.topic===topic&&q.answer?.mode==='choice').length<1
      &&take(pool,q=>q.answer?.mode==='choice')){}
    const minExtended=(topic==='RP2 thermal insulation'||topic==='RP5 density')?1:2;
    while(selected.filter(q=>q.topic===topic&&q.marks>=3).length<Math.min(quota,minExtended)
      &&take(pool,q=>q.marks>=3)){}
    while(selected.length-before<quota&&take(pool,q=>q.marks>=2)){}
    while(selected.length-before<quota&&take(pool,()=>true)){}
    if(selected.length-before!==quota)throw Error('Incomplete school exam topic allocation: '+topic);
  }
  if(selected.length!==count)throw Error('School paper question count mismatch');
  return shuffle(selected);
}

function physicsNov26DraftSchoolAligned(draft){
  if(!Array.isArray(draft?.questions)||draft.questions.length!==25)return false;
  const questions=draft.questions;
  if(new Set(questions.map(q=>q.id)).size!==25)return false;
  if(new Set(questions.map(physicsScenarioKey)).size!==25)return false;
  const quotas={'Particle model & changes of state':8,'Density calculations':4,'Conduction & insulation':7,'RP2 thermal insulation':3,'RP5 density':3};
  for(const [topic,count] of Object.entries(quotas)){
    const part=questions.filter(q=>q.topic===topic);
    const minExtended=topic==='RP2 thermal insulation'||topic==='RP5 density'?1:2;
    if(part.length!==count||part.filter(q=>q.marks>=3).length<minExtended
      ||part.filter(q=>q.answer?.mode==='choice').length!==1)return false;
  }
  const has=ids=>questions.some(q=>ids.includes(q.id));
  const rp5Focus=['r01','r02','r05','r06','r09','r12','r13','r27',
    'r28','r29','r30','r33','r34','r35','r36','r39'].map(s=>'phys-nov26-'+s);
  return questions.some(q=>q.topic==='RP2 thermal insulation'&&q.diagram)
    &&has(rp5Focus)
    &&has(['phys-nov26-d11','phys-nov26-d13','phys-nov26-d06','phys-nov26-d12'])
    &&questions.filter(q=>['phys-nov26-d06','phys-nov26-d11','phys-nov26-d12','phys-nov26-d13'].includes(q.id)).length===1;
}

function select(questions,count,recent=[],quotas=null){
  const pool=shuffle(questions),old=new Set(recent),chosen=[],concepts=new Set();
  const take=(items,n)=>{
    for(const q of items){
      if(chosen.length>=count||n<=0)break;
      const concept=q.conceptId||q.id;
      if(concepts.has(concept))continue;
      chosen.push(q);concepts.add(concept);n--;
    }
  };
  if(quotas)for(const [group,n] of Object.entries(quotas)){
    const subset=pool.filter(q=>q.topic===group);
    take(subset.filter(q=>!old.has(q.id)),n);
    if(chosen.filter(q=>q.topic===group).length<n)take(subset.filter(q=>old.has(q.id)),n-chosen.filter(q=>q.topic===group).length);
  }
  take(pool.filter(q=>!old.has(q.id)),count-chosen.length);
  take(pool.filter(q=>old.has(q.id)),count-chosen.length);
  return shuffle(chosen.slice(0,count));
}
function chemistryLevel(q){
  if(Number(q.difficulty))return Number(q.difficulty);
  if(q.workedSolution||q.topic==='Rf'){
    if(/difference|gap|ruler|reading|mean|average/i.test(q.prompt))return 4;
    if(/rearrang|front.*distance|distance.*front/i.test(q.prompt)&&/Rf.*0\./i.test(q.prompt))return 3;
    return 2;
  }
  if(q.options?.length||/^(name|state|identify|give the name)/i.test(q.prompt))return 1;
  return /explain|evaluate|why/i.test(q.prompt)?3:2;
}
function chemistryStage(q){return ['','Foundation','Application','Explanation and evidence','Multi-step challenge'][Math.min(4,Math.max(1,chemistryLevel(q)))]}
function selectChemistry(questions,count,recent=[],quotas={}){
  const old=new Set(recent),chosen=[],concepts=new Set(),diagrams=new Set(),ids=new Set();
  const groups=Object.keys(quotas);
  const bucket=(q)=>q.options?.length?'choice':'written';
  const take=(items,n)=>{
    let added=0;
    for(const q of items){
      if(chosen.length>=count||added>=n)break;
      const concept=q.conceptId||q.id;
      if(ids.has(q.id)||concepts.has(concept)||(q.diagram&&diagrams.has(q.diagram)))continue;
      chosen.push(q);ids.add(q.id);concepts.add(concept);
      if(q.diagram)diagrams.add(q.diagram);
      added++;
    }
    return added;
  };
  const ordered=(items)=>{
    const fresh=items.filter(q=>!old.has(q.id)),seen=items.filter(q=>old.has(q.id));
    return [...shuffle(fresh.filter(q=>bucket(q)==='written')),
      ...shuffle(seen.filter(q=>bucket(q)==='written')),
      ...shuffle(fresh.filter(q=>bucket(q)==='choice')),
      ...shuffle(seen.filter(q=>bucket(q)==='choice'))];
  };
  for(const group of groups){
    const items=questions.filter(q=>q.topic===group);
    const style=items.filter(q=>q.contentTier==='school_aqa_style');
    const foundations=style.filter(q=>chemistryLevel(q)===1);
    if(foundations.length)take(ordered(foundations),1);
    const selectedStyle=chosen.filter(q=>q.topic===group&&q.contentTier==='school_aqa_style').length;
    take(ordered(style),Math.max(0,Math.ceil(quotas[group]/2)-selectedStyle));
    const remaining=()=>quotas[group]-chosen.filter(q=>q.topic===group).length;
    take(ordered(items.filter(q=>q.contentTier!=='school_aqa_style')),remaining());
    take(ordered(style),remaining());
  }
  take(ordered(questions),count-chosen.length);
  return shuffle(chosen).sort((a,b)=>chemistryLevel(a)-chemistryLevel(b));
}
function selectBiology(questions,recent=[],quotas={}){
  const old=new Set(recent),out=[],usedDiagrams=new Set();
  for(const topic of Object.keys(quotas))for(const marks of [2,3]){
    const candidates=questions.filter(q=>q.topic===topic&&questionMarks(q)===marks);
    const ordered=[...shuffle(candidates.filter(q=>!old.has(q.id))),...shuffle(candidates.filter(q=>old.has(q.id)))];
    const chosen=[];
    // At most one question per image plate. Prefer unseen questions first.
    for(const q of ordered){
      if(q.diagram&&usedDiagrams.has(q.diagram))continue;
      if(chosen.length===2)break;
      chosen.push(q);if(q.diagram)usedDiagrams.add(q.diagram);
    }
    if(chosen.length!==2)throw Error('Biology bank cannot satisfy balanced mark quotas');
    out.push(...chosen);
  }
  // Ensure a new paper includes visual interpretation when available.
  for(const diagram of ['cells-20261003.webp','specialised-20261003.webp','microscopy-20261003.webp']){
    if(out.some(q=>q.diagram===diagram))continue;
    const candidates=questions.filter(q=>q.diagram===diagram);
    const candidate=shuffle(candidates.filter(q=>!old.has(q.id)))[0]||shuffle(candidates)[0];
    if(!candidate)continue;
    const i=out.findIndex(q=>q.topic===candidate.topic&&questionMarks(q)===questionMarks(candidate)&&!q.diagram);
    if(i>=0)out[i]=candidate;
  }
  return out.sort((a,b)=>Object.keys(quotas).indexOf(a.topic)-Object.keys(quotas).indexOf(b.topic)||questionMarks(a)-questionMarks(b));
}
function selectCreusa(questions,recent){
  const picked=[];
  for(const topic of ['Escape from Troy','The search','Creusa’s ghost','Prophecy and themes']){
    const group=questions.filter(q=>q.topic===topic);
    picked.push(...select(group.filter(q=>q.options?.length),3,recent));
    picked.push(...select(group.filter(q=>!q.options?.length),3,recent));
  }
  return shuffle(picked);
}

function normal(x,rule={}){
  let s=String(x).trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'');
  if(rule.ignoreFrenchDiacriticsForScore)s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  return rule.ignorePunctuationForScore?s.replace(/[^a-z0-9]/g,''):s;
}
function acceptedForMarking(e){
 const values=[...(e.answer.accepted??[])];if(e.answer.modelAnswer)values.push(e.answer.modelAnswer);
 const originals=values.filter(value=>typeof value==="string"&&value.trim());
 if(!["typed_equivalent","typed_exact","typed_short","controlled_translation"].includes(e.format)||e.answer.requiredGroups?.length||e.answer.markPoints?.length)return originals;
 const instruction=String(e.prompt??"")+" "+String(e.task?.label??"");
 if(/\b(?:list|give|name|write|provide)\s+(?:all|both|two|three|\d+)\b|\b(?:all of the following|both meanings|two separate meanings)\b/i.test(instruction))return originals;
 const options=new Set(originals);
 const group=word=>{
  const w=String(word).toLowerCase().replace(/['’].*$/,"");
  if(/^(?:he|she|it|they|i|you|we|il|elle|ils|elles|je|j|tu|nous|vous|on)$/.test(w))return "pronoun";
  if(/^(?:mon|ma|mes|ton|ta|tes|son|sa|ses|my|your|his|her|our|their)$/.test(w))return "possessive";
  if(/^(?:le|la|les|un|une|des|du|de|the|a|an)$/.test(w))return "article";
  if(/^(?:in|on|at|to|from|by|with|of|for|dans|sur|en|à|au|aux|chez|par|pour)$/.test(w))return "preposition";
  if(/^(?:trop|très|tres|very|too)$/.test(w))return "adverb";
  return "";
 };
 const adjectivePair=/^(?:petit|petite|petits|petites|grand|grande|grands|grandes|small|large|big|bon|bonne|bons|bonnes|mauvais|mauvaise|mauvaises|good|bad|jeune|vieux|vieille|new|old|short|tall|long|little)$/i;
 for(const full of originals){
  // A division sign is not a choice of two answers in science calculations.
  if(/^(?:phys|chem|bio|math)-/i.test(String(e.id??""))&&/(?:\b(?:total|useful|input|output|distance|time|speed|mass|volume|density|power|efficiency)\b|\d|%|=)/i.test(full))continue;
  if(/[;]/.test(full)||/\beither\b/i.test(full)||(/,/.test(full)&&/\s+or\s+/i.test(full)))continue;
  // Compact separators apply only to language/vocabulary bank keys, not m/s,
  // speed/time, formulae, ratios or science units.
  const text=/^(?:fr|la|eng)-/i.test(String(e.id??""))?
   full.replace(/([a-zÀ-ÿ]{3,})\/([a-zÀ-ÿ]{3,})/gi,"$1 / $2"):full;
  if(!/\s+\/\s+|\s+or\s+/i.test(text))continue;
  const parts=text.split(/\s+\/\s+|\s+or\s+/i).map(s=>s.trim()).filter(Boolean);
  if(parts.length<2||parts.length>8)continue;
  const tokens=parts.map(s=>s.split(/\s+/).filter(Boolean));
  if(tokens.every(t=>t.length===1)){for(const part of parts)options.add(part);continue}
  const first=tokens[0],last=tokens.at(-1);
  const standalone=tokens.every((t,i)=>t.length>=2&&(
   /^[A-ZÀ-ÖØ-Þ]/.test(parts[i])&&/^[A-ZÀ-ÖØ-Þ]/.test(parts[0])||
   (group(t[0])&&group(t[0])===group(first[0]))||
   t[0].toLowerCase()===first[0].toLowerCase()));
  if(standalone){for(const part of parts)options.add(part);continue}
  // "he / she gets up", "le / la prof", "in / to the": shared suffix.
  if(last.length>=2&&first.length===1&&group(first[0])&&tokens.every(t=>group(t[0])===group(first[0]))){
   const suffix=last.slice(1);for(const t of tokens)options.add([...t.slice(0,1),...suffix].join(" "));continue;
  }
  // A single adjective slot and a shared noun: "dans un petit / grand appartement".
  if(parts.length===2&&first.length>=3&&last.length>=2&&adjectivePair.test(first.at(-1))&&adjectivePair.test(last[0])){
   const before=first.slice(0,-1),after=last.slice(1);
   options.add([...first,...after].join(" "));
   options.add([...before,...last].join(" "));
   continue;
  }
  if(first.length<2)continue;
  // "Je joue au badminton / au basket": common subject/verb.
  // Do not accept bare fragments or invent incomplete translations.
  if(first.length>=2)options.add(parts[0]);
  for(let k=1;k<tokens.length;k++){
   const part=tokens[k],prefixSize=first.length-part.length;
   if(prefixSize<1||(part.length>1&&prefixSize<2))continue;
   options.add([...first.slice(0,prefixSize),...part].join(" "));
  }
 }
 return [...options];
}
function textWords(x){
  return String(x||'').toLowerCase().replace(/[’‘]/g,"'").normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
}
function canonWord(w){
  const word=String(w||'').toLowerCase();
  if(/^(burn|burnt|burned|burning|flame|flames)$/.test(word))return 'burn';
  if(/^(despair|despaired|desperate|desperately|desperation|desper)$/.test(word))return 'desper';
  if(/^(confuse|confused|confusing|confusion|confus)$/.test(word))return 'confus';
  if(/^(grief|grieve|grieved|grieving|sorrow|sad|sadness|mourn|mourning)$/.test(word))return 'grief';
  if(/^(search|searched|searching|look|looked|looking|find|finding|found)$/.test(word))return 'search';
  if(/^(risk|risked|risking|danger|dangerous)$/.test(word))return 'risk';
  if(/^(love|loved|loving|care|cared|caring|worried|worry)$/.test(word))return 'love';
  if(/^(surrender|surrendered|give|giving|continue|continued|continuing|journey|move|moving)$/.test(word))return word.startsWith('surr')||word==='give'?'continue':word.startsWith('cont')||word.startsWith('move')||word==='journey'?'continue':word;
  if(/^(ghost|spirit|shade)$/.test(word))return 'ghost';
  if(/^(hold|held|holding|touch|touched|touching|grasp|grasped|physical|solid)$/.test(word))return 'physical';
  if(/^(banish|banished|banishment|exile|exiled)$/.test(word))return 'exile';
  return word.replace(/(ing|ed|es|s)$/,'');
}
const STOP_WORDS=new Set(['a','an','the','to','of','and','or','was','were','is','are','be','been','being','it','he','she','they','his','her','their','this','that','with','for','in','on','at','from','as']);
function contentTokens(x){
  return textWords(x).map(canonWord).filter(w=>w&&!STOP_WORDS.has(w));
}
function termMatch(text,term){
  const hay=textWords(text).map(canonWord).filter(w=>w.length>=3&&!STOP_WORDS.has(w));
  const needles=contentTokens(term);
  if(!needles.length)return false;
  return needles.every(n=>hay.includes(n)||hay.some(h=>Math.min(h.length,n.length)>=4&&(h.startsWith(n)||n.startsWith(h))));
}
function equivalentCreusa(q,value){
  const rule=q.answer?.normalization||{};
  if((q.answer?.accepted||[]).some(a=>normal(a,rule)===normal(value,rule)))return true;
  const responseTokens=contentTokens(value);
  for(const a of q.answer?.accepted||[]){
    const target=contentTokens(a);
    if(target.length&&target.every(t=>responseTokens.includes(t)||responseTokens.some(r=>r.startsWith(t)||t.startsWith(r))))return true;
    const phrase=String(a).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    const response=String(value).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    if(phrase.length>=4&&(response.includes(phrase)||phrase.includes(response)))return true;
  }
  const prompt=String(q.prompt||'').toLowerCase();
  const response=String(value||'').toLowerCase();
  if(prompt.includes('exile')&&/\b(exile|exiled|banish|banished|banishment)\b/.test(response))return true;
  return false;
}

const CREUSA_PROMPT_CONTEXT=new Set(['creusa-2-06','creusa-3-06']);

function chemistryTermMatch(text,term){
  const words=s=>textWords(s).map(canonWord).filter(w=>w&&!STOP_WORDS.has(w));
  const hay=words(text),needles=words(term);
  return needles.length>0&&needles.every(n=>hay.includes(n)||hay.some(h=>Math.min(h.length,n.length)>=4&&(h.startsWith(n)||n.startsWith(h))));
}


/* November Physics: mark only coherent clauses, not keywords scattered across
   contradictory sentences. Recognise correct numeric answers independently of
   presentation (AQA-style answer marks), and keep a visible point-by-point review. */
function physicsUnitCanon(s){
  return String(s).normalize('NFKC').replace(/[−–]/g,'-')
    .replace(/cm³/gi,'cm3').replace(/m³/gi,'m3')
    .replace(/\bcu(?:bic)?\.?\s*centimet(?:re|er)s?\b/gi,'cm3')
    .replace(/\bcentimet(?:re|er)s?\s+cubed\b/gi,'cm3')
    .replace(/\bcm\s+cubed\b/gi,'cm3')
    .replace(/\bcu(?:bic)?\.?\s*met(?:re|er)s?\b/gi,'m3')
    .replace(/\bmet(?:re|er)s?\s+cubed\b/gi,'m3')
    .replace(/\bkilogram(?:me)?s?\s*(?:\/|per)\s*(?:cu(?:bic)?\.?\s*met(?:re|er)s?|m3|m\s*\^\s*3|m³)\b/gi,'kg/m3')
    .replace(/\bgram(?:me)?s?\s*(?:\/|per)\s*(?:cu(?:bic)?\.?\s*centimet(?:re|er)s?|cm3|cm\s*\^\s*3|cm³)\b/gi,'g/cm3')
    .replace(/\bkg\s*(?:\/|per)\s*(?:cu(?:bic)?\.?\s*met(?:re|er)s?|m3|m\s*\^\s*3|m³)\b/gi,'kg/m3')
    .replace(/\bg\s*(?:\/|per)\s*(?:cu(?:bic)?\.?\s*centimet(?:re|er)s?|cm3|cm\s*\^\s*3|cm³)\b/gi,'g/cm3')
    .replace(/\bg\s*cm\s*(?:\^\s*)?-\s*3\b/gi,'g/cm3')
    .replace(/\bkg\s*m\s*(?:\^\s*)?-\s*3\b/gi,'kg/m3')
    .replace(/\bcm\s*\^\s*3\b/gi,'cm3').replace(/\bm\s*\^\s*3\b/gi,'m3')
    .replace(/\bkilogram(?:me)?s?\b/gi,'kg')
    .replace(/\bgram(?:me)?s?\b/gi,'g')
    .replace(/(\d)\s*(?:degrees?\s+C(?:elsius)?|°\s*C)\s*per\s*min(?:ute)?s?\b/gi,'$1 degrees per minute')
    .replace(/\s+/g,' ');
}
// Reviewed density quantities; scope to these November assessment IDs.
const physicsDensityFinals={"d02":[2,2.7,"g/cm3",true],"d03":[1,135,"g",true],"d04":[1,50,"cm3",true],"d06":[2,0.24,"kg",false],"d08":[1,600,"kg/m3",true],"d09":[2,3,"g/cm3",true],"d12":[3,0.24,"kg",false],"d23":[2,3,"g/cm3",true],"d24":[2,0.7,"g/cm3",true],"d25":[2,7.8,"g/cm3",true],"d26":[2,1.9,"g/cm3",true],"d27":[2,0.6,"g/cm3",true],"d28":[2,120,"kg/m3",true],"d29":[2,1200,"kg/m3",true],"d30":[2,800,"kg/m3",true],"d31":[2,60,"g",true],"d32":[2,120,"g",true],"d33":[2,36,"kg",true],"d34":[2,105,"g",true],"d35":[2,18,"cm3",true],"d36":[2,0.9,"m3",true],"d37":[2,20,"cm3",true],"d38":[3,5.5,"g/cm3",true],"d39":[3,4,"g/cm3",true],"d40":[3,180,"g",false]};
function physicsDensityFinal(q,clauses){
  const cfg=physicsDensityFinals[q.id?.slice(-3)];
  if(!q.id?.startsWith('phys-nov26-d')||!cfg)return null;
  const [index,target,unit,equivalent]=cfg;
  const scales={'g/cm3':1000,'kg/m3':1,'g':.001,'kg':1,'cm3':.000001,'m3':1};
  const dimension=u=>u.includes('/')?'density':u.endsWith('3')?'volume':'mass';
  const text=physicsUnitCanon(clauses.at(-1)||'').trim().replace(/[.!?]+$/,'').trim();
  if(/\b(?:not|never|wrong|incorrect|false|nonsense|reject)\b/i.test(text))return {index,ok:false};
  const final=text.split(/=|→/).at(-1).trim();
  const m=final.match(/^(?:(?:(?:my|the)\s+)?(?:final\s+)?(?:answer|result|density|mass|volume)\s*(?:is|:|equals)\s*|(?:its|the object's|the rock's)\s+(?:density|mass|volume)\s+is\s+|convert to\s+)?([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(kg\s*\/\s*m3|g\s*\/\s*cm3|kg|g|cm3|m3)$/i);
  if(!m){
    if(/^(?:(?:my|the)\s+)?(?:final\s+)?(?:answer|result)\s*(?:is|:|equals)\s*/i.test(final))return {index,ok:false};
    return null;
  }
  const u=m[2].toLowerCase().replace(/\s+/g,''),v=Number(m[1]);
  if(dimension(u)!==dimension(unit))return {index,ok:false};
  const converted=v*scales[u]/scales[unit];
  return {index,ok:(equivalent||u===unit)&&Math.abs(converted-target)<=Math.max(1e-10,Math.abs(target)*1e-9)};
}
function physicsNov26Mark(q,value){
  const points=q.answer?.points||[];
  const raw=String(value??'').trim().normalize('NFKC').replace(/[−–]/g,'-').replace(/[’‘]/g,"'");
  if(!raw)return {credit:0,status:'Incorrect',matched:0,total:points.length||1,pointResults:points.map(()=>false)};
  // Distinguish method, substitution and result marks. A correct final value by itself
  // must not award marks that require evidence of working in the teacher's scheme.
  // Worded units (cubic centimetres, grams, kilograms) are the same units as cm3, g and kg.
  const noNegation=s=>!/\b(?:not|never|don't|doesn't|didn't|cannot|can't|isn't|aren't|wasn't|weren't|is\s+false)\b/i.test(s.replace(/\bnot\s+good(?:\s+at)?\b/gi,''));
  const audited=Array.isArray(q.answer?.methodRules);
  const clauses=raw.split(/(?<=[.!?])\s+|\n+|;/).map(s=>s.trim()).filter(Boolean);
  const pointResults=points.map((point,index)=>{
    const explicitRules=q.answer?.methodRules?.[index];
    const patterns=explicitRules?.length?explicitRules:[...(point.patterns||[]),...(point.variants||[])];
    return clauses.some(clause=>{
      const safeClause=q.id==='phys-nov26-d13'?clause.replace(/\b(?:not|isn't|cannot\s+be)\s+pure\s+gold\b/gi,'impure gold'):clause;
      if(!noNegation(safeClause)&&!point.allowNegation)return false;
      let canon=physicsUnitCanon(clause);
      if(!audited)return patterns.some(pattern=>new RegExp(pattern,'i').test(clause)||new RegExp(pattern,'i').test(canon));
      // Explicit repudiations are not evidence, even when they contain the model value.
      if(/\b(?:wrong|incorrect|false|nonsense)\b/i.test(clause))return false;
      // A compact GCSE formula is equivalent to the word equation.
      canon=canon.replace(/(?<![\w])(?:ρ|rho)\s*=\s*m\s*[/÷]\s*V\b/gi,'density = mass / volume')
        .replace(/\bV\s*=\s*m\s*[/÷]\s*(?:ρ|rho)(?![\w])/gi,'volume = mass / density')
        .replace(/\bm\s*=\s*(?:ρ|rho)\s*(?:[×*x]\s*)?V\b/gi,'mass = density × volume')
        .replace(/\bm\s*=\s*V\s*(?:[×*x]\s*)?(?:ρ|rho)(?![\w])/gi,'mass = density × volume')
        .replace(/degrees?\s*(?:C(?:elsius)?)?\s*(?:\/|per)\s*min(?:ute)?s?\b/gi,'°C/min')
        .replace(/°\s*C\s*(?:\/|per)\s*min(?:ute)?s?\b/gi,'°C/min')
        .replace(/°\s*C\s*min\s*\^?\s*-\s*1\b/gi,'°C/min')
        .replace(/degrees?\s*C(?:elsius)?\b/gi,'°C');
      const quantityRule=pattern=>pattern.startsWith('\\b')&&/^\\b(?:\d|0)/.test(pattern.replace(/^\\b/,'\\b'));
      return patterns.some(pattern=>{
        // Numeric quantities must be independent tokens; a suffix of 1135,
        // -135 or 1.135 cannot be treated as 135.
        let bounded=pattern;
        if(q.id?.startsWith('phys-nov26-d')&&/^\d/.test(pattern))bounded='(?<![\\d.\\-+])(?:'+pattern+')(?![\\d]|\\.\\d)';
        if(/^\\b\d/.test(bounded))bounded=bounded.replace(/^\\b/,'(?<![\\d.\\-+])\\b');
        // A specified unit cannot match a prefix of a different compound unit.
        if(/\\b$/.test(bounded)&&/(?:g|kg|cm3|m3|°C|min)\\b$/.test(bounded))bounded+='(?!\\s*(?:\\/|\\^|[-−]\\d|[a-zA-Z0-9]))';
        return new RegExp(bounded,'i').test(canon)||new RegExp(bounded,'i').test(clause);
      });
    });
  });
  const densityFinal=physicsDensityFinal(q,clauses);
  if(densityFinal)pointResults[densityFinal.index]=densityFinal.ok;
  if(q.id?.startsWith('phys-nov26-d')&&(q.answer.accepted||[]).some(model=>{
    const canon=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'');
    return canon(raw).replace(/\s+(?:is wrong|is incorrect|is false)$/,'').replace(/[.!?]+$/,'')===canon(model)&&/\s+(?:is wrong|is incorrect|is false)[.!?]*$/i.test(raw);
  }))pointResults.fill(false);
  const matched=pointResults.filter(Boolean).length;
  const credit=points.length?matched/points.length:0;
  return {credit,status:credit>=0.999?'Correct':credit>0?'Partly correct':'Incorrect',matched,total:points.length||1,pointResults};
}
function mark(q,value){
  if(!String(value||'').trim())return {credit:0,status:'Incorrect',matched:0,total:q.answer?.points?.length||1,pointResults:(q.answer?.points||[]).map(()=>false)};
  const mode=q.answer?.mode;
  const rule=q.answer?.normalization||{};
  const flexible=String(q.id||'').startsWith('creusa-');
  if(String(q.id||'').startsWith('phys-nov26-')&&mode==='chemistry_rubric')return physicsNov26Mark(q,value);

  if(mode==='chemistry_rubric'){
    const points=q.answer.points||[];
    const response=String(value).normalize('NFKC').replace(/[’‘]/g,"'");
    const pointResults=points.map(point=>
      !(point.rejectPatterns||[]).some(pattern=>new RegExp(pattern,'i').test(response))&&
      ((point.alternatives||[]).some(term=>chemistryTermMatch(response,term))||
       (point.patterns||[]).some(pattern=>new RegExp(pattern,'i').test(response)))
    );
    const matched=pointResults.filter(Boolean).length;
    const credit=points.length?matched/points.length:0;
    return {credit,status:credit>=0.999?'Correct':credit>0?'Partly correct':'Incorrect',matched,total:points.length||1,pointResults};
  }

  if(mode==='choice'){
    const ok=(q.answer?.accepted||[]).some(a=>normal(a,rule)===normal(value,rule));
    return {credit:ok?1:0,status:ok?'Correct':'Incorrect',matched:ok?1:0,total:1};
  }

  if(mode==='keywords'){
    const groups=q.answer?.required||[];
    const response=String(value);
    // Short scientific terms such as Rf remain meaningful marking tokens.
    const keywordMatch=/^chem[-_]/.test(String(q.id||""))?chemistryTermMatch:termMatch;
    let matched=0;
    for(const group of groups){
      let hit=group.some(term=>keywordMatch(response,term));
      if(!hit&&flexible&&CREUSA_PROMPT_CONTEXT.has(q.id)){
        hit=group.some(term=>termMatch(q.prompt,term));
      }
      if(hit)matched++;
    }
    const credit=groups.length?matched/groups.length:0;
    if(!flexible){
      const ok=matched===groups.length;
      return {credit:ok?1:0,status:ok?'Correct':'Incorrect',matched,total:groups.length||1};
    }
    return {credit,status:credit>=0.999?'Correct':credit>0?'Partly correct':'Incorrect',matched,total:groups.length||1};
  }

  if (q.answer?.numericFinalForms) {
    const final = String(value).split(/=|→/).pop().trim();
    const quantity = s => String(s).normalize('NFKC').toLowerCase().replace(/[μµ]/g,'u').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'').replace(/\s+/g,'').replace(/\.$/,'');
    const ok = q.answer.numericFinalForms.some(form => quantity(form) === quantity(final));
    return {credit:+ok,status:ok?'Correct':'Incorrect',matched:+ok,total:1};
  }
  const exact=acceptedForMarking(q).some(a=>normal(a,rule)===normal(value,rule));
  const ok=exact||(flexible&&equivalentCreusa(q,value));
  return {credit:ok?1:0,status:ok?'Correct':'Incorrect',matched:ok?1:0,total:1};
}
function correct(q,value){return mark(q,value).credit>=0.999}

function completeDescriptionQuestion(q){
  // Older Year 9 concept banks and saved iPad drafts left the actual clue
  // in feedback.short rather than the visible prompt. Never render that stem.
  const stem=String(q?.prompt||'').trim();
  const physics='Which physics term or rule best matches this description?';
  const biology='Which biological term best matches this description?';
  if(stem!==physics&&stem!==biology)return q;
  let description=String(q?.feedback?.short||'').trim();
  if(!description)throw Error('Question has no description: '+String(q?.id||'unknown'));
  if(String(q?.answer?.accepted?.[0]||'')==='boiling')
    description=description.replace(/\bboiling point\b/gi,'temperature at which the change of state occurs');
  if(String(q?.answer?.accepted?.[0]||'')==='stem cell')
    description=description.replace(/\bstem cells\b/gi,'undifferentiated cells');
  const prefix=stem===physics?'Which physics term or rule best matches the following description? ':'Which biological term best matches the following description? ';
  description=description[0].toUpperCase()+description.slice(1).replace(/[.\s]+$/,'')+'.';
  return {...q,prompt:prefix+description};
}

async function start(id){
  const p=PAPERS.find(x=>x.id===id);if(!p)return;
  show('exam');$('#exam').innerHTML='<h2>Preparing a new paper…</h2>';
  try{
    let draft=state.drafts[id];
    if(draft?.version!==2||(id==='latin-creusa'&&draft.questions.every(q=>q.options?.length))){delete state.drafts[id];draft=null}
    if(draft&&id==='physics-nov26'){
      const hasExistingAnswers=Object.values(draft.answers||{}).some(value=>String(value||'').trim());
      const aligned=physicsNov26DraftSchoolAligned(draft);
      if(!aligned&&!hasExistingAnswers){delete state.drafts[id];draft=null;save();}
      else if(!aligned&&hasExistingAnswers){draft.legacyPhysicsSchool=true;}
    }
    if(draft&&id==='latin-conjugations'){
      const res=await fetch(bankUrl(p));if(!res.ok)throw Error('Question bank unavailable');
      const fresh=await res.json(),byId=new Map(fresh.questions.map(q=>[q.id,q]));
      draft.questions=draft.questions.map(q=>byId.get(q.id)||q);
      // Keep answered questions and timing intact while updating visible instructions.
      save();
    }
    if(draft&&id==='physics-nov26'){
      const fresh=await fetch(bankUrl(p)).then(r=>r.json());
      const byId=new Map(fresh.groups.flatMap(g=>g.questions).map(q=>[q.id,q]));
      draft.questions=draft.questions.map(q=>byId.get(q.id)||q);save();
    }
    if(draft&&id==='biology-cell-structure'){
      const fresh=await fetch(bankUrl(p)).then(r=>r.json());const byId=new Map(fresh.questions.map(q=>[q.id,q]));draft.questions=draft.questions.map(q=>byId.get(q.id)||q);save();
    }
    if(draft&&id==='chemistry'&&!Object.keys(draft.answers||{}).length&&draft.questions.some(q=>!q.conceptId)){
      delete state.drafts[id];draft=null;save();
    }
    if(draft&&id==='chemistry'){
      const fresh=await fetch(bankUrl(p)).then(r=>r.json());
      const byId=new Map(fresh.questions.map(q=>[q.id,q]));
      draft.questions=draft.questions.map(q=>byId.get(q.id)||q);save();
    }
    if(draft&&['physics','biology'].includes(id)){
      let repaired=0;
      draft.questions=draft.questions.map((q,i)=>{
        const complete=completeDescriptionQuestion(q);
        if(complete!==q){delete draft.answers[i];repaired++;}
        return complete;
      });
      if(repaired){
        // Unanswerable saved choices were not a fair test. Restart the timer
        // without losing the selected questions or previously saved history.
        draft.index=0;draft.remaining=p.minutes*60;draft.running=true;
        draft.repairedDescriptionCount=repaired;save();
      }
    }
    if(!draft){
      const res=await fetch(bankUrl(p));if(!res.ok)throw Error('Question bank unavailable');
      const bank=await res.json();
      const pool=(bank.groups?bank.groups.flatMap(g=>g.questions):bank.questions).map(completeDescriptionQuestion);
      const valid=pool.filter(q=>q.prompt&&q.answer?.accepted?.length&&['choice','exact_or_equivalent','keywords','chemistry_rubric','biology_rubric'].includes(q.answer.mode));
      const previous=state.recent[id]||[];
      let quotas=p.groups;
      if(!quotas&&bank.groups){
        quotas={};
        bank.groups.forEach((g,i)=>{quotas[g.title]=Math.floor(p.count/bank.groups.length)+(i<p.count%bank.groups.length?1:0)});
      }
      let selected=id==='physics-nov26'?selectPhysicsSchool(valid,p.count,previous,quotas):id==='biology-nov2'?select(valid,p.count,previous,quotas).sort((a,b)=>a.difficulty-b.difficulty):id==='biology-cell-structure'?selectBiology(valid,previous,p.groups):id==='latin-creusa'?selectCreusa(valid,previous):id==='chemistry'?selectChemistry(valid,p.count,previous,quotas):select(valid,p.count,previous,quotas);
      if(selected.length<p.count)throw Error('Not enough questions in this bank');
      if(previous.length&&selected.map(q=>q.id).join('|')===previous.join('|'))selected=shuffle(selected);
      draft={version:2,questions:selected,answers:{},index:0,remaining:p.minutes*60,running:true,started:Date.now()};
      state.drafts[id]=draft;save();
    }
    renderTest(p,draft);
  }catch(e){
    $('#exam').innerHTML=`<h2>Could not prepare this paper</h2><p>${esc(e.message)}</p><button id="back">Back to papers</button>`;
    $('#back').onclick=()=>show('papers');
  }
}

function renderTest(p,d){
  d.title=p.name;
  const persist=()=>{d.savedAt=Date.now();save()};
  const resumed = d.index > 0 || Object.values(d.answers||{}).some(Boolean);
  function displayClock(){
    const clock=$('#clock');
    if(clock)clock.textContent=`${Math.floor(d.remaining/60)}:${String(d.remaining%60).padStart(2,'0')}`;
  }
  function tick(){
    if(d.running&&d.remaining>0){
      d.remaining--;if(d.remaining%5===0)save();
    }else if(d.running&&d.remaining<=0){
      finish(p,d);return;
    }
    displayClock();
  }
  function draw(){
    const i=d.index,q=d.questions[i],answer=d.answers[i]||'';
    $('#exam').innerHTML=`<div class="exam-top"><div><span class="tag">${esc(p.name)} · ${p.minutes} min · ${p.id==='physics-nov26'?'Practice target: 85% (not a school grade)':'pass 85%'}</span><h2>Question ${i+1} of ${d.questions.length}</h2></div><strong id="clock" aria-label="Time remaining"></strong></div><div class="progress"><div style="width:${100*(i+1)/d.questions.length}%"></div></div>${d.repairedDescriptionCount?`<p role="status" class="feedback">We repaired ${d.repairedDescriptionCount} incomplete questions in this saved paper. Answers to those unanswerable questions were cleared, and the full timer was restored. Please answer them again.</p>`:''}${resumed?'<p role="status" class="feedback">Resumed saved paper. Your answers and place are preserved. Check the timer before continuing.</p>':''}${p.id==='physics-nov26'&&d.legacyPhysicsSchool?'<p role="status" class="feedback">This saved paper was created before the latest school-style selection rules. Your answers have been preserved, but this paper may not include every required practical question. Start a new paper after submitting to use the revised selection.</p>':''}<p class="muted">Answers are saved. Marking and model answers appear after you submit the whole paper.</p>${p.id==='latin-verbs'?'<p class="muted">From the verb table only. Present: I carry. Imperfect: I was carrying. Perfect: I carried. I have carried and I used to carry are also accepted. Say he, she or it for the third person singular.</p>':''}${q.passage?`<div class="feedback" style="white-space:pre-line;line-height:1.7"><b>Read the extract</b><br>${esc(q.passage)}</div>`:''}<p class="question">${esc(q.prompt)}</p>${['chemistry','biology-cell-structure','biology-nov2','physics-nov26'].includes(p.id)?`<p class="muted">${questionMarks(q)} marks · ${esc(p.id==='chemistry'?chemistryStage(q):q.topic)} · Give distinct points; show your working for calculations.</p>`:''}${q.diagram?`<img class="assessment-diagram" src="/assessment/diagrams/${esc(q.diagram)}?v=${CHEMISTRY_REVISION}" alt="${esc(q.diagramAlt||DIAGRAM_ALTS[q.diagram]||'Assessment question diagram')}">`:''}${Array.isArray(q.options)&&q.options.length?`<div id="choices">${q.options.map(o=>`<button class="choice ${answer===String(o)?'chosen':''}" data-choice="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:`<label>Your answer<textarea class="answer" id="response" placeholder="Write your answer here">${esc(answer)}</textarea></label>`}<div class="exam-actions"><button id="prev" ${i===0?'disabled':''}>Previous</button><button id="next" class="primary">${i===d.questions.length-1?'Submit whole paper':'Next question'}</button></div><div class="exam-actions" style="margin-top:18px"><button id="pause">${d.running?'Pause timer':'Resume timer'}</button><button id="exit">Back to assessments</button></div>`;
    $('#response')?.addEventListener('input',e=>{d.answers[i]=e.target.value;save()});
    $('#choices')?.addEventListener('click',e=>{const b=e.target.closest('[data-choice]');if(b){d.answers[i]=b.dataset.choice;persist();draw()}});
    $('#prev').onclick=()=>{d.index--;persist();draw()};
    $('#next').onclick=()=>{
      if(i===d.questions.length-1){
        if(confirm('Submit the whole paper for marking?'))finish(p,d);
      }else{
        d.index++;persist();draw();
      }
    };
    $('#pause').onclick=()=>{d.running=!d.running;persist();draw()};
    $('#exit').onclick=()=>{persist();show('papers');cards()};
    displayClock();
  }
  persist();draw();timer=setInterval(tick,1000);
}

function showAnswer(q){
  const clean=s=>String(s||'').replace(/\s*(?:\.{3}|…)+\s*$/g,'').trim();
  const model=clean(q.modelAnswer);
  if(model)return model;
  const list=[...new Set((q.answer?.accepted||[]).map(clean).filter(Boolean))];
  return list.join(' / ');
}

function followupItems(result){
 return (result?.questions||[]).filter((q,i)=>mark(q,result.answers?.[i]||'').credit<0.999);
}
function startFollowup(resultIndex){
 const result=state.results[resultIndex];if(!result)return;
 state.followups||={};const id=String(resultIndex);
 const questions=followupItems(result);
 if(!questions.length){show('history');return;}
 state.followups[id]||={questions,index:0,answers:{},checked:{},paper:result.paper};
 save();drawFollowup(id);
}
function drawFollowup(id){
 const draft=state.followups?.[id];if(!draft)return;
 show('exam');draft.savedAt=Date.now();save();const q=draft.questions[draft.index];
 if(!q&&draft.daily){const secured=draft.assignedIds.filter(id=>state.dailyReviewCredits?.[draft.planDate]?.[id]).length;$('#exam').innerHTML=`<h2>Daily assessment corrections · ${secured}/${draft.assignedIds.length} secured</h2><p>Only full-mark corrections count towards the assigned daily task. Unsecured questions remain for follow-up. Successful checks return after 7 days.</p><a class="primary" href="/">Return to daily tasks</a>`;globalThis.LuxJourney?.completionDOM($('#exam'),'mistake-review');return;}
 if(!q){$('#exam').innerHTML=`<h2>Weak-area practice complete</h2><p>You practised ${draft.questions.length} missed or partly correct questions. This follow-up does not change the original test score or count as formal mastery.</p><button id="followup-results">Back to results</button>`;$('#followup-results').onclick=()=>show('history');return;}
 const checked=draft.checked[draft.index],m=checked?mark(q,draft.answers[draft.index]||''):null;
 const correction=checked?globalThis.LuxLearningFeedback?.buildCorrection(q,{...m,given:draft.answers[draft.index]||'',model:showAnswer(q)},draft.subject):null;
 const keywords=q.markKeywords||q.answer?.points?.map(p=>p.label)||q.answer?.markPoints||[];
 $('#exam').innerHTML=`<p class="eyebrow">${draft.daily?'DAILY ASSESSMENT CORRECTIONS':'WEAK-AREA PRACTICE'} · ${draft.index+1}/${draft.questions.length}</p><h2>${esc(q.topic||draft.paper)}</h2><p>Practise missed or partly correct questions, with optional same-concept variants. Your original test score stays unchanged.</p>${q.passage?`<div class="feedback" style="white-space:pre-line">${esc(q.passage)}</div>`:''}${q.diagram?`<img class="assessment-diagram" src="/assessment/diagrams/${esc(q.diagram)}?v=${CHEMISTRY_REVISION}" alt="${esc(q.diagramAlt||DIAGRAM_ALTS[q.diagram]||'Question diagram')}">`:''}${q.options?.length?`<p><b>Options:</b> ${esc(q.options.join(' · '))}</p>`:''}${q.stimulus?.image?`<img class="assessment-diagram" src="${esc(q.stimulus.image)}" alt="Question diagram">`:''}${q.image?`<img class="assessment-diagram" src="${esc(q.image)}" alt="Question diagram">`:''}${q.stimulus?.text?`<p>${esc(q.stimulus.text)}</p>`:''}${q.transferOf?'<p class="feedback">Same idea, different question — apply the correction independently.</p>':''}<p>${esc(q.prompt)}</p><label>Your answer<textarea id="followup-answer" rows="4" ${checked?'readonly':''}>${esc(draft.answers[draft.index]||'')}</textarea></label>${checked?`<div class="feedback"><b>${esc(m.status)}</b>${correction?.reason?`<p><b>Why marks were missed:</b> ${esc(correction.reason)}</p>`:''}<p><b>Model answer:</b> ${esc(showAnswer(q))}</p>${q.workedSolution?`<p><b>Working:</b> ${esc(q.workedSolution)}</p>`:''}${q.answer?.points?.length&&m.credit<0.999?`<p><b>Missing ideas:</b> ${esc(q.answer.points.filter((point,j)=>!m.pointResults?.[j]).map(point=>point.label).join(' · '))}</p>`:''}${keywords.length?`<p><b>Keywords / required points:</b> ${esc(keywords.join(' · '))}</p>`:''}<p><b>Hint:</b> ${esc(q.hint||q.examGuidance?.strategy||q.feedback?.short||'Answer the exact question, then check each required idea. One distinct idea earns each available mark. Write a fresh answer before checking.')} </p></div><button id="followup-next" class="primary">Next question</button><button id="followup-retry">Try again without the answer</button>`:'<button id="followup-check" class="primary">Check this answer</button>'}<button id="followup-exit">Save and return to results</button>`;
 $('#followup-answer').addEventListener('input',e=>{draft.answers[draft.index]=e.target.value;save()});
 $('#followup-check')?.addEventListener('click',()=>{
  if(draft.checked[draft.index])return;
  const response=draft.answers[draft.index]||'',graded=mark(q,response),paperResult=state.results[Number(id)],at=new Date().toISOString(),subject=q._reviewSubject||globalThis.LuxPracticeBridge.subjectOf(paperResult||{})||'biology',marks=questionMarks(q);
  state=globalThis.LuxPracticeBridge.recordFollowup(state,{at,questionId:q.id,subject,year:q._reviewYear||q.year||9,topicTitle:q.topic||draft.paper,correct:graded.credit>=.999,credit:graded.credit,earnedMarks:graded.credit*marks,marks,repairOf:q.transferOf||null},{daily:!!draft.daily,reviewId:q._assessmentReviewId,planDate:draft.planDate,assignedIds:draft.assignedIds});
  draft.checked[draft.index]=true;save();drawFollowup(id);
 });
 $('#followup-next')?.addEventListener('click',()=>{draft.index++;save();drawFollowup(id)});
 $('#followup-retry')?.addEventListener('click',()=>{delete draft.checked[draft.index];delete draft.answers[draft.index];save();drawFollowup(id)});
 $('#followup-exit').onclick=()=>{save();show('history')};
 if(!draft.daily&&checked&&m.credit<1&&globalThis.LuxLearningFeedback){
  const button=document.createElement('button');button.textContent='Try a different question on this idea';button.id='followup-transfer';
  $('#exam').append(button);
  button.onclick=async()=>{
   button.disabled=true;button.textContent='Finding a matching concept…';
   try{
    const paper=PAPERS.find(p=>p.id===state.results[Number(id)]?.paperId);
    const source=paper?await (await fetch(bankUrl(paper))).json():null;
     const bank=source?(Array.isArray(source.questions)?source.questions:(source.groups||[]).flatMap(group=>group.questions||[])):state.results[Number(id)]?.questions||[];
    const matchingQuestion=bank.find(item=>item.id===q.id)||q;
    const variant=globalThis.LuxLearningFeedback.selectTransferQuestion(matchingQuestion,bank,draft.questions.map(item=>item.id));
    if(!variant){button.textContent='No unused variant is available. Explain the rule, then continue.';return;}
    const next=draft.index+1;
    for(const key of ['answers','checked'])for(const index of Object.keys(draft[key]).map(Number).sort((a,b)=>b-a))if(index>=next){draft[key][index+1]=draft[key][index];delete draft[key][index];}
    draft.questions.splice(next,0,{...variant,transferOf:q.id});draft.index=next;save();drawFollowup(id);
   }catch{button.disabled=false;button.textContent='Could not load the variant. Tap to try again.';}
  };
 }
}

function questionMarks(q){return ['chemistry_rubric','biology_rubric'].includes(q.answer?.mode)?q.answer.points.length:1}

function finish(p,d){
  clearInterval(timer);timer=null;
  let earned=0,full=0,partial=0;
  const totalMarks=d.questions.reduce((sum,q)=>sum+questionMarks(q),0);
  const marks=d.questions.map((q,i)=>mark(q,d.answers[i]||''));
  const rows=d.questions.map((q,i)=>{
    const answer=d.answers[i]||'',m=marks[i];
    earned+=m.credit*questionMarks(q);
    if(m.credit>=0.999)full++; else if(m.credit>0)partial++;
    const correction=globalThis.LuxLearningFeedback?.buildCorrection(q,{...m,given:answer,model:showAnswer(q)},p.id.startsWith('latin')?'latin':p.id==='french'?'french':p.id.startsWith('biology')?'biology':p.id);
    const partialNote=m.credit>0&&m.credit<1?`<p class="muted"><b>Partial credit:</b> ${formatMarks(m.credit*questionMarks(q))} of ${questionMarks(q)} marks. You included ${m.matched} of ${m.total} required ideas.</p>`:'';
    return `<article class="entry"><div><span class="tag">Question ${i+1} · ${m.status} · ${esc(q.topic||'')}</span><p>${esc(q.prompt)}</p><p><b>Your answer:</b> ${esc(answer)||'—'}</p><p><b>Model answer:</b> ${esc(showAnswer(q))}</p>${q.workedSolution?`<p><b>Working:</b> ${esc(q.workedSolution)}</p>`:''}${partialNote}${m.credit<1&&correction?.reason?`<p class="feedback"><b>Why marks were missed:</b> ${esc(correction.reason)}</p>`:''}${['chemistry_rubric','biology_rubric'].includes(q.answer?.mode)?`<div class="feedback"><b>How to earn full marks</b><p>${esc(q.examGuidance?.strategy||'Include each distinct required idea.')}</p><ol>${q.answer.points.map((point,j)=>`<li><b>${m.pointResults?.[j]?'Awarded':'Missing'} · 1 mark:</b> ${esc(m.pointLabels?.[j]||point.label)}</li>`).join('')}</ol><p><b>Common mark loss:</b> ${esc(q.examGuidance?.commonError||q.hint)}</p><p class="muted">This is an original school-slide-aligned practice rubric (not an official marking scheme). Calculation method marks require working; automated marking can miss equivalent free-text answers, so review the checklist and model response.</p></div>`:''}${p.id==='chemistry'||q.markKeywords?`<p><b>Marking keywords:</b> ${esc((q.markKeywords||q.answer.accepted).join(' · '))}</p><p class="muted"><b>Hint for next time:</b> ${esc(q.hint||q.feedback?.short||'Check the evidence in the question before choosing a method.')}</p>`:q.feedback?.short?`<p class="muted">${esc(q.feedback.short)}</p>`:''}</div></article>`;
  });

  const score=['chemistry','biology-cell-structure','biology-nov2','physics-nov26'].includes(p.id)?Math.floor(earned/totalMarks*100):Math.round(earned/totalMarks*100);
  const missed={};
  d.questions.forEach((q,i)=>{
    const loss=(1-marks[i].credit)*questionMarks(q);
    if(loss>0)missed[q.topic||'Other']=(missed[q.topic||'Other']||0)+loss;
  });
  const focus=Object.entries(missed).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([topic,n])=>`${esc(topic)} (${formatMarks(n)})`).join(' · ');
  const prize=PRIZES[p.id];
  const reward=score>=85?grantWardrobe(p.id):null;
  const wardrobe=reward?`<p class="feedback"><b>${reward.fresh?'Wardrobe unlocked':'Already in the wardrobe'}:</b> ${esc(reward.name)}. Open Scholar and choose it.</p>`:prize?`<p class="muted">85% unlocks ${esc(prize.name)} in the wardrobe. This paper stays locked.</p>`:'';

  state.results.push({
    resultId: p.id+":"+Date.now()+":"+Math.random().toString(36).slice(2),
    completedAt: new Date().toISOString(),
    subject: p.id.split("-")[0],
    date:new Date().toLocaleDateString('en-GB'),
    paper:p.name,
    paperId:p.id,
    correct:full,
    partial,
    marks:earned,
    total:totalMarks,
    score,
    questions:d.questions,
    answers:d.answers,
    revisionEvidence:d.questions.map((q,i)=>({questionId:q.id,topic:q.topic||'Other',credit:marks[i].credit,marks:questionMarks(q)}))
  });
  state.reviewQueue=globalThis.LuxPracticeBridge.queueFor(state);
  state.recent[p.id]=p.id==='physics-nov26'
    ? [...(state.recent[p.id]||[]),...d.questions.map(q=>q.id)].slice(-160)
    : d.questions.map(q=>q.id);
  delete state.drafts[p.id];save();cards();

  const resultSummary=`${full}/${d.questions.length} correct${partial?` · ${partial} partly correct`:''} · ${formatMarks(earned)}/${totalMarks} marks`;
  $('#exam').innerHTML=`<h2>${p.id==='physics-nov26'?(score>=85?'Practice target reached':'Below practice target'):(score>=85?'Passed':'Not yet passed')} · ${score}/100</h2><p>${resultSummary}.  ${['physics-nov26','biology-cell-structure','biology-nov2'].includes(p.id)?'The 85% threshold is a home practice target, not the school pass grade. This is an original practice mock, not the teacher’s actual exam. ':'Pass mark: 85/100. '}Review the answers below, then start a new paper for a different selection. Missed or partly correct questions enter Previous mistakes after 2 days; successful daily corrections return after 7 days.</p>${wardrobe}${Object.keys(missed).length?'<button id="practise-weak-areas" class="primary">Practise these weak areas</button>':''}${focus?`<p class="feedback"><b>Revise next:</b> ${focus}</p>`:''}${p.id==='latin-verbs'?'<p class="muted">English follows the verb table. Present is simple (I carry), imperfect is I was carrying, perfect is I carried. I have carried and I used to carry also score. you carry is accepted for both singular and plural; the model answer shows which one it is.</p>':''}${p.id==='latin-creusa'?'<p class="muted">Comprehension marking accepts equivalent wording. Where an answer contains only some required ideas, partial credit is awarded instead of an automatic zero.</p>':''}${p.id==='chemistry'?'<p class="muted">Marks are shown on the new exam-style questions. Each distinct correct point earns a mark, including method and final-answer marks for calculations. Older short questions remain worth one mark.</p>':''}<button id="back-to-papers" class="primary">New paper</button><a class="primary" href="/scholar" style="display:inline-block;margin-left:8px;text-decoration:none">Wardrobe</a><div class="entries">${rows.join('')}</div>`;
  $('#back-to-papers').onclick=()=>show('papers');
  const followupButton=$('#practise-weak-areas');if(followupButton)followupButton.onclick=()=>startFollowup(state.results.length-1);
}

if(typeof URLSearchParams!=="undefined"&&typeof location!=="undefined"&&new URLSearchParams(location.search).get("tab")==="tracker")show("tracker");
if(typeof URLSearchParams!=="undefined"&&typeof location!=="undefined"&&new URLSearchParams(location.search).get("tab")==="history")show("history");

function startDailyAssessmentReview(){
 const bridge=globalThis.LuxPracticeBridge,today=bridge.day(Date.now()),params=new URLSearchParams(location.search);
 let garden;try{const raw=JSON.parse(localStorage.getItem(GARDEN_KEY)||'{}');garden=raw.state||raw}catch{garden={}}
 const task=(garden.daily||[]).find(t=>t.id==='mistake-review'&&t.reviewSource==='assessment'&&t.planDate===today);
 show('exam');
 if(!task||params.get('day')!==today){$('#exam').innerHTML='<h2>This daily review is no longer assigned</h2><p>Open today’s Previous mistakes task from the homepage.</p><a class="primary" href="/">Return to daily tasks</a>';return;}
 state.reviewQueue=bridge.queueFor(state);
 const questions=task.reviewQuestionIds.map(id=>state.reviewQueue[id]).filter(Boolean).map(r=>({...r.question,_assessmentReviewId:r.id,_reviewSubject:r.subject,_reviewYear:r.year}));
 if(questions.length!==task.reviewQuestionIds.length){$('#exam').innerHTML='<h2>Could not restore every assigned question</h2><p>Restore the matching assessment backup, then open the daily task again.</p><a href="/">Return home</a>';return;}
 state.followups||={};const id='daily:'+today;
 const existing=state.followups[id];
 if(!existing||JSON.stringify(existing.assignedIds)!==JSON.stringify(task.reviewQuestionIds))state.followups[id]={questions,index:0,answers:{},checked:{},paper:task.title,daily:true,planDate:today,assignedIds:[...task.reviewQuestionIds]};
 else if(existing.index>=existing.questions.length){
  // Returning after an attempted review must reopen the remaining corrections,
  // never leave an unfinished daily task on its final summary.
  const credits=state.dailyReviewCredits?.[today]||{};
  const firstRemaining=existing.assignedIds.findIndex(reviewId=>!credits[reviewId]);
  if(firstRemaining>=0){
   // Keep the already secured marks and original assignment, but allow a fresh answer
   // on unanswered/incorrect questions. No credit is manufactured by revisiting.
   for(let j=0;j<existing.questions.length;j++){
    const reviewId=existing.questions[j]?._assessmentReviewId||existing.assignedIds[j];
    if(!credits[reviewId]){delete existing.checked[j];delete existing.answers[j]}
   }
   existing.index=firstRemaining;
  }
 }
 save();drawFollowup(id);
}

// Open the requested paper after deferred scope and marking patches are loaded.
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
  const resumeId=new URLSearchParams(location.search).get('resumeFollowup');
  if(resumeId!==null){const draft=state.followups?.[resumeId];if(draft&&!draft.daily&&draft.index<draft.questions.length){drawFollowup(resumeId);return;}show('history');return;}
  if(new URLSearchParams(location.search).get('task')==='mistake-review'){startDailyAssessmentReview();return;}
  const requested=new URLSearchParams(location.search).get('paper');
  const paper=PAPERS.find(p=>p.id===requested);
  if(paper){const group=EXAM_GROUPS.find(g=>g.ids.includes(paper.id));if(group)sessionStorage.setItem('lux-assess-subject',group.subject);cards();start(paper.id);}
});
