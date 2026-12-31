import fs from 'node:fs';
import {curriculum,root,load,subjects,vocabularyPool,dayAt,date} from './audit-data.mjs';
import {year8SupplyGroups} from '../../assets/year8-question-supply-manifest-20261111.js';
import {V3_ACADEMIC_WHITELIST} from '../../assets/daily-v3-approved-content-20261122.js';
import {holds} from '../../assets/academic-review-holds.js';
import {buildDailyV3,V3_TASK_SPEC} from '../../assets/daily-tasks-v3-20261122.js';
import {buildYear8DailyV2} from '../../assets/year8-daily-v2-20261018.js';
import {subjectDailyEntry} from '../../assets/daily-subject-scope-20261230.js';
import {reviewedDailyQuestion} from '../../assets/daily-eligibility-20261230.js';
import {SCIENCE_STANDARD_B_PAYLOADS} from '../../assets/science-standard-b-candidate-payloads-20261206.js';
import {RELEASED_SCIENCE_STANDARD_B} from '../../assets/science-standard-b-release-20261206.js';
import {physicsWorkbookDailySupply} from '../../assets/physics-stage9c.js';
import {revisedQuestions} from '../../assets/math-study/higher-practice-revised-20261130.js';
import {wordPaperQuestions} from '../../assets/math-study/y9-word-papers-bank-20261205.js';
import {assignment} from '../../assets/math-study/higher-daily-20261125.js';

const {catalogue,banks,ordinary,reviewed,getCatalog,sourceGaps}=curriculum();
const out = name=>new URL(name,import.meta.url);
const unique=values=>new Set(values);
const bump=(object,key,n=1)=>object[key]=(object[key]||0)+n;
const science=RELEASED_SCIENCE_STANDARD_B.flatMap(entry=>entry.concepts.flatMap(group=>group.ids.map(id=>
  ({...SCIENCE_STANDARD_B_PAYLOADS[id],id,subject:entry.subject,year:9,topicId:entry.topicId,conceptId:group.conceptId}))));
const workbook=load('content/physics-stage9c/workbook.json');
const mock=load('content/physics-stage9c/mock.json');
const markers=unique(physicsWorkbookDailySupply.flatMap(entry=>entry.concepts.flatMap(g=>g.ids)));
const rotation=unique(Array.from({length:15},(_,i)=>assignment(dayAt(i))).flat().map(([id])=>id));
const wordPeriod=unique(Array.from({length:20},(_,i)=>assignment(dayAt(i-20))).flat().map(([id])=>id));
const historical=unique(Array.from({length:6},(_,i)=>assignment(dayAt(i-41))).flat().map(([id])=>id));
const known=new Map(ordinary.map(q=>[q.id,q]));
for(const q of science)known.set(q.id,q);
for(const q of workbook)known.set(q.id,{...q,subject:'physics',year:9,topicId:'physics-thermal-20261230-unit-'+q.unit});
const eligible=new Map(),gateIssues=[];
function admit(id,subject,year,topicId,route,family=null){
  if(!eligible.has(subject))eligible.set(subject,new Map());
  const group=eligible.get(subject),record=group.get(id)||{id,subject,year,topicId,families:new Set(),routes:new Set()};
  if(family)record.families.add(family);
  record.routes.add(route);group.set(id,record);
}
const standardAByTopic=[];
for(const [topicId,[subject,groups]] of Object.entries(year8SupplyGroups)){
  const resolved=groups.filter(ids=>ids.some(id=>known.has(id)));
  standardAByTopic.push({subject,topicId,manifestFamilies:groups.length,resolvedFamilies:resolved.length,
    supports10:resolved.length>=10,supports20:resolved.length>=20});
  for(const ids of resolved)for(const id of ids)if(known.has(id)){
    const q=known.get(id);
    if(reviewedDailyQuestion(q))admit(id,subject,8,topicId,'Y8 certified legacy supply',q.conceptId||ids[0]);
    else gateIssues.push({route:'Y8 certified legacy supply',id,topicId,reason:'Source exists but fails strict mixed status/format gate; inspect legacy route before disposition'});
  }
}
const mixedScope=[];
for(const subject of subjects)for(const year of [8,9])for(const mode of ['ordinary',...(year===8?['daily-mastery']:[])]){
  const entry=subjectDailyEntry(subject,year,mode);
  if(!entry)continue;
  const accepted=new Set(),families=new Set(),topics=new Set();
  for(const group of entry.concepts)for(const id of group.ids){
    const q=known.get(id);
    if(!q||(!markers.has(id)&&!science.some(s=>s.id===id)&&
      (!reviewedDailyQuestion(q)||q.conceptId!==group.conceptId||q.topicId!==group.topicId))){
      gateIssues.push({route:'mixed '+mode,id,topicId:group.topicId,reason:!q?'Source ID unresolved':'Runtime marks, concept or topic mismatch'});
      continue;
    }
    accepted.add(id);families.add(group.sessionFamily||group.conceptId);topics.add(group.topicId);
    admit(id,subject,year,group.topicId,'mixed '+mode,group.sessionFamily||group.conceptId);
  }
  mixedScope.push({subject,year,mode,manifestFamilies:unique(entry.concepts.map(g=>g.sessionFamily||g.conceptId)).size,
    renderableFamilies:families.size,renderableIds:accepted.size,topicCount:topics.size,
    repeatFloorForQuota:mode==='daily-mastery'?Math.floor(families.size/20):
      year===9?Math.floor(families.size/10):Math.floor(families.size/(subject==='french'||subject==='latin'?5:10))});
}
const directApprovals=[];
for(const [key,entries] of Object.entries(V3_ACADEMIC_WHITELIST)){
  if(!Array.isArray(entries))continue;
  for(const e of entries){
    if(e.academicQA!=='approved'||!e.taughtVerified)continue;
    let count=0;
    for(const group of e.concepts){
      const accepted=group.ids.filter(id=>known.has(id)&&!holds[id]&&reviewedDailyQuestion(known.get(id)));
      if(!accepted.length)continue;
      count++;
      for(const id of accepted)admit(id,e.subject,e.year,e.topicId,key==='y9'?'Y9 strict approved topic':'Languages strict approved grammar',group.sessionFamily||group.conceptId);
    }
    directApprovals.push({registry:key,subject:e.subject,year:e.year,topicId:e.topicId,families:count,manifestFamilies:e.concepts.length});
  }
}
const vocab={},vocabRows=[];
for(const subject of ['french','latin']){
  const {rows,ids}=vocabularyPool(subject);
  vocab[subject]={variants:unique(rows.map(q=>q.questionId)).size,identities:ids.length};
  for(const q of rows){
    const family=q.concept.replace(/-y[89]-/,'-');
    admit(q.questionId,subject,q.year,q.topicId,'Daily vocabulary',family);
    if(!known.has(q.questionId))vocabRows.push({id:q.questionId,subject,year:q.year,topicId:q.topicId,
      conceptId:family,source:'Daily vocabulary generated variant',format:'vocabulary recall',manual:false});
  }
}
// Keep legacy Year 9 raw eligibility as a separate upper bound.
const year9Legacy=[];
for(const [topicId,meta] of catalogue){
  if(!['latin','french','biology','chemistry','physics'].includes(meta.subject)||Number(meta.year)!==9||
    meta.status!=='enabled'||meta.enabled<15||/^(spring|summer)\b/i.test(String(meta.unitName||'').trim()))continue;
  const raw=(banks.get(topicId)||[]).filter(q=>reviewedDailyQuestion(q)&&!holds[q.id]);
  year9Legacy.push({subject:meta.subject,topicId,questions:raw.length,
    families:unique(raw.map(q=>q.conceptId||q.id)).size,shortOf15:unique(raw.map(q=>q.conceptId||q.id)).size<15});
}
for(const [set,rows,route] of [[rotation,revisedQuestions,'Current 150 rotation'],[wordPeriod,wordPaperQuestions,'Dated Word Paper assignment']])
  for(const q of rows)if(set.has(q.id))admit(q.id,'maths',9,q.topic,route,q.category);
const mathsManual=revisedQuestions.map(q=>({...q,subject:'maths',year:9,topicId:q.topic,
  format:'mc_single',difficulty:q.category,manual:true,source:'Revised Higher practice'}));
const mathsWritten=load('assets/math-study/topics.json').flatMap(topic=>
  load('assets/math-study/'+topic.id+'.json').questions.map(q=>({...q,subject:'maths',year:9,
    topicId:topic.id,conceptId:topic.id+'|'+q.strand,difficulty:q.level,format:'written self-check',
    manual:true,source:'Published 100-question practice bank'})));
const archivedWords=wordPaperQuestions.map(q=>({...q,subject:'maths',year:9,topicId:q.topic,
  format:'mc_single',manual:false,source:'Dated Word Paper assignment'}));
const oldMathHtml=fs.readFileSync(new URL('study/maths/higher-practice/index.html',root),'utf8');
const oldMath=[...oldMathHtml.matchAll(/<article[^>]*data-question="([^"]+)" data-source="([^"]+)" data-topic="([^"]+)"/g)]
  .filter(([,id])=>historical.has(id)).map(([,id,sourceId,topicId])=>({id,sourceId,topicId,
    subject:'maths',year:9,format:'mc_single',manual:false,source:'Dated legacy 35-question assignment'}));
const assessmentFiles=fs.readdirSync(new URL('assessment/',root),{recursive:true}).filter(p=>p.endsWith('.json'));
const supplements=[];
const standalone=[];
const supplementalPaths=[...assessmentFiles.map(p=>'assessment/'+p.replaceAll('\\','/')),
  'content/exam-practice/gcse-20261024.json','content/physics-gcse-mastery-v21/bank.json'];
for(const path of supplementalPaths){
  const doc=load(path);
  const inferred=subjects.find(s=>path.split('/').at(-1).startsWith(s)||
    path.startsWith('assessment/'+s+'-'));
  const seen=new Set();
  function visit(o,subject,level){
    if(!o||typeof o!=='object')return;
    if(Array.isArray(o)){for(const item of o)visit(item,subject,level);return;}
    const s=subjects.includes(o.subject)?o.subject:subject;
    const y=o.year||level;
    if(typeof (o.prompt||o.stem||o.question)==='string'&&(o.answer||o.markScheme||o.mark_scheme||o.accepted||o.options)){
      const id=o.id||path+'#'+seen.size;
      if(s&&!seen.has(id)){seen.add(id);supplements.push({...o,id,subject:s,year:y||'assessment',topicId:o.topicId||path,
        prompt:o.prompt||o.stem||o.question,source:path,manual:true});}
      return;
    }
    for(const child of Object.values(o))visit(child,s,y);
  }
  visit(doc,inferred,doc.year);
  if(seen.size)standalone.push({path,count:seen.size,routeClass:path.includes('mastery-v21')?'Physics mastery standalone':'Assessment or exam bank'});
}
for(const [set,source] of [[workbook,'Thermal workbook'],[mock,'Thermal mock']]){
  for(const q of set)supplements.push({...q,subject:'physics',year:9,topicId:source,source,manual:true});
  standalone.push({path:source,count:set.length,routeClass:'Thermal Physics'});
}
for(const q of [...mathsManual,...mathsWritten,...archivedWords,...oldMath])supplements.push(q);

const normal=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
const prompt=q=>[
  q.stem||q.prompt||q.question||'',q.stimulus?.text||'',q.stimulus?.direction||'',
  q.stimulus?.image||q.image||q.diagram||'',q.stimulus?.passage||''
].map(normal).join(' | ');
const answers=q=>JSON.stringify((q.answer?.accepted||[]).map(normal).sort())+'|'+
  String(q.answer?.value??q.answer?.modelAnswer??q.key??q.mark_scheme??q.solution??'');
function demandScreen(q){
  const task=normal(q.stem||q.prompt);
  const format=q.format||q.response_type||q.kind||'';
  const marks=Number(q.marks)||0;
  if(!task)return format==='vocabulary recall'?'recall or recognition':'insufficient cues';
  if(/extended|practical_design|drawing|writing90|writing150/.test(format)||
    /\b(justify|evaluate|design an investigation|critically|prove|to what extent)\b/.test(task)||
    (marks>=4&&/explain|analyse|reason|compare|\bwhy\b/.test(task)))return 'extended reasoning cue';
  if(/calculation|controlled_translation|graph|diagram|translation|roleplay|word_tiles/.test(format)||
    /\b(explain|calculate|compare|predict|infer|estimate|construct|interpret|show that|rearrange|solve)\b/.test(task))
    return 'application or interpretation cue';
  if(/mc_single|typed_exact|typed_equivalent|spelling_restore|listen_type|matching|vocabulary recall/.test(format)||
    /^(give|name|state|list|define|identify|what is)\b/.test(task))return 'recall or recognition';
  return 'insufficient cues';
}
const all=[...ordinary,...supplements,...vocabRows,...science.map(q=>({...q,source:'Science Standard B overlay',manual:false}))];
const byId=new Map();
const topics=new Map();
const subjectSummary=[];
const duplicateGroups=[];
const collisions=[];
for(const row of all){
  const subjectKeys=byId.get(row.subject)||new Map();byId.set(row.subject,subjectKeys);
  const items=subjectKeys.get(row.id)||[];items.push(row);subjectKeys.set(row.id,items);
  const name=[row.subject,row.year,row.topicId].join('|');
  if(!topics.has(name))topics.set(name,{subject:row.subject,year:row.year,topicId:row.topicId,rows:[]});
  topics.get(name).rows.push(row);
}
function dupes(rows,subject,kind,keyer,filter=()=>true){
  const groups=new Map();
  for(const q of rows){
    if(!filter(q))continue;
    const key=keyer(q);
    const group=groups.get(key)||[];group.push(q);groups.set(key,group);
  }
  for(const group of groups.values()){
    const ids=[...unique(group.map(q=>q.id))];
    if(ids.length>1)duplicateGroups.push({subject,kind,count:ids.length,ids,example:prompt(group[0]).slice(0,350)});
  }
}
for(const subject of subjects){
  const index=byId.get(subject)||new Map(),pool=eligible.get(subject)||new Map();
  const ids=[...index.values()];
  const available=ids.filter(items=>items.some(q=>q.manual)||pool.has(items[0].id));
  const preferred=available.map(items=>items.find(q=>q.manual)||items[0]);
  const strictCurrent=[...pool.values()].filter(q=>!q.routes.has('Dated Word Paper assignment'));
  const exactStart=duplicateGroups.length;
  dupes(preferred,subject,'same stem/stimulus and answer',q=>prompt(q)+' | '+answers(q),q=>Boolean((q.stem||q.prompt)&&answers(q)!=='[]|'));
  const exact=duplicateGroups.length-exactStart;
  const nearStart=duplicateGroups.length;
  dupes(preferred,subject,'number-only shell candidate',q=>prompt(q).replace(/\d+(?:[.,]\d+)?/g,'#'),
    q=>/\d/.test(prompt(q))&&prompt(q).length>35&&!['french','latin'].includes(subject));
  const near=duplicateGroups.length-nearStart;
  const familyStart=duplicateGroups.length;
  dupes(preferred,subject,'shared authored family or shared source ID',q=>q.sourceId||q.conceptId,
    q=>Boolean(q.sourceId||q.conceptId));
  for(const items of ids.filter(x=>x.length>1)){
    if(unique(items.map(x=>prompt(x)+'|'+answers(x))).size>1)collisions.push({subject,id:items[0].id,
      locations:items.map(x=>({topicId:x.topicId,source:x.source,stem:prompt(x).slice(0,230)}))});
  }
  const difficulty={},formats={},demand={},dailyDemand={};
  for(const q of preferred){
    bump(difficulty,q.difficulty??(q.marks?('marks only: '+q.marks):'unlabelled'));
    bump(formats,q.format||q.response_type||q.kind||'unlabelled');
    bump(demand,demandScreen(q));
    if(pool.has(q.id))bump(dailyDemand,demandScreen(q));
  }
  const manualIds=new Set(available.filter(items=>items.some(q=>q.manual)).map(items=>items[0].id));
  const activeIds=new Set([...manualIds,...pool.keys()]);
  subjectSummary.push({subject,distinctKnownIds:index.size,rawRowInstances:ids.reduce((a,b)=>a+b.length,0),
    enabledCurriculumIds:unique(ordinary.filter(q=>q.subject===subject&&q.status==='enabled').map(q=>q.id)).size,
    curriculumPreviewIds:unique(ordinary.filter(q=>q.subject===subject&&q.status==='preview').map(q=>q.id)).size,
    curriculumDisabledIds:unique(ordinary.filter(q=>q.subject===subject&&q.status==='disabled').map(q=>q.id)).size,
    distinctAvailable:activeIds.size,dailyReviewedOrPinned:pool.size,currentDailyCandidateIds:strictCurrent.length,manualIds:manualIds.size,
    manualOutsideVerifiedDaily:[...manualIds].filter(id=>!pool.has(id)).length,
    mayAlsoQualifyViaLegacyYear9:unique(year9Legacy.filter(t=>t.subject===subject).map(t=>t.topicId)).size,
    exactDuplicateGroups:exact,numericShellCandidateGroups:near,authoredFamilyCollisionGroups:duplicateGroups.length-familyStart,
    authoredFamilies:unique(preferred.map(q=>q.conceptId||q.sourceId||q.id)).size,difficulty,formats,demand,dailyDemand});
}
const topicTable=[...topics.values()].map(({rows,...t})=>{
  const counts={},difficulty={},formats={},demand={};
  for(const q of rows){
    bump(counts,q.status||(q.manual?'standalone':'overlay'));
    bump(difficulty,q.difficulty??'unlabelled');
    bump(formats,q.format||q.response_type||q.kind||'unlabelled');
    bump(demand,demandScreen(q));
  }
  return {...t,instances:rows.length,ids:unique(rows.map(q=>q.id)).size,
    families:unique(rows.map(q=>q.conceptId||q.sourceId||q.id)).size,
    dailyVerified:unique(rows.filter(q=>eligible.get(t.subject)?.has(q.id)).map(q=>q.id)).size,counts,difficulty,formats,demand};
}).sort((a,b)=>a.subject.localeCompare(b.subject)||String(a.year).localeCompare(String(b.year))||a.topicId.localeCompare(b.topicId));
const forecast=[];
const reservations={ready:true,topics:new Set(),ids:new Set(),concepts:new Set(),vocab:new Set()};
for(const profile of ['no answers','synthetic completed pins']){
  const state={year:9,dailyLog:{},daily:[],topicStats:{},formalAttemptLog:[],seenCorrect:{},reviews:{}};
  for(let i=0;i<90;i++){
    const day=state.today=dayAt(i);
    const legacy=buildYear8DailyV2(state,getCatalog,{},reservations);
    const plan=buildDailyV3(state,legacy,undefined,{ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,
      reviewSlotPilot:true,languageSlotPilot:true,singleStudentDaily:true,recoveryReservations:reservations});
    const compact=plan.map(task=>{
      const slots=task.mixedDailySections?.flatMap(p=>p.slots)||task.approvedSlots||[];
      const parts=task.languageSplit?Object.values(task.languageSplit):[task];
      const ids=slots.length?slots.map(q=>q.questionId):parts.flatMap(p=>p.approvedQuestionIds||[]);
      if(task.id==='maths-daily'&&!ids.length)ids.push(...assignment(day).map(([id])=>id));
      const families=slots.length?slots.map(q=>q.family):parts.flatMap(p=>Object.values(p.approvedConceptByQuestion||{}));
      if(profile==='synthetic completed pins'&&task.id!=='maths-daily')for(const id of unique(ids)){
        const authored=known.get(id);
        if(!authored)continue;
        const correct=(state.formalAttemptLog.length+i)%9!==0;
        state.formalAttemptLog.push({day,at:day+'T12:00:00.000Z',dailyTaskId:task.id,questionId:id,correct,
          subject:authored.subject,year:authored.year,topicId:authored.topicId,conceptId:authored.conceptId,formal:true});
        if(correct)state.seenCorrect[id]=(state.seenCorrect[id]||0)+1;
        state.reviews[id]={due:dayAt(i+(correct?7:2)),wrong:!correct};
      }
      return {id:task.id,target:task.target,subject:task.assignedSubject,year:task.assignedYear,topic:task.assignedTopic,
        blocked:!!task.supplyBlocked,ids,families,mode:task.mixedDailySections?'mixed':task.masteryCheck?'scheduled recall':
          /-vocab$/.test(task.id)?'vocabulary':ids.length?'pinned':'legacy topic',sameSittingRepeat:ids.length-unique(ids).size};
    });
    forecast.push({profile,day,plan:compact});
    state.dailyLog[day]={tasks:plan};
  }
}
const taskForecast=Object.fromEntries(['no answers','synthetic completed pins'].map(profile=>
  [profile,Object.fromEntries(V3_TASK_SPEC.map(([id])=>{
    const first=new Map(),gaps=[],topics=new Set(),subjects=new Set(),modes={};
    let blocked=0,repeatSittings=0,firstRepeat=null,earliestGap=Infinity;
    for(const [index,day] of forecast.filter(day=>day.profile===profile).entries()){
      const r=day.plan.find(t=>t.id===id);
      if(!r)continue;
      blocked+=Number(r.blocked);repeatSittings+=Number(r.sameSittingRepeat>0);
      bump(modes,r.mode);if(r.topic)topics.add(r.topic);if(r.subject)subjects.add(r.subject);
      for(const q of unique(r.ids)){
        if(first.has(q)){
          const gap=index-first.get(q);gaps.push(gap);earliestGap=Math.min(earliestGap,gap);firstRepeat??=index+1;
        }
        first.set(q,index);
      }
    }
    gaps.sort((a,b)=>a-b);
    return [id,{blocked,repeatSittings,pinnedDistinct:first.size,firstRepeatDay:firstRepeat,
      minimumGap:isFinite(earliestGap)?earliestGap:null,medianGap:gaps.length?gaps[Math.floor(gaps.length/2)]:null,
      topics:[...topics],subjects:[...subjects],modes}];
  }))]));
const inventory={baseline:'a145 / d4cd40cf907a4a93945c175657c9d98ae90049eb',date,subjectSummary,topicTable,
  mixedScope,standardAByTopic,directApprovals,year9Legacy,gateIssues,collisions,duplicateGroups,standalone,sourceGaps,
  vocab,maths:{writtenPractice:mathsWritten.length,revisedPractice:revisedQuestions.length,
    active150:rotation.size,wordPaper:wordPeriod.size,historicalLegacy:oldMath.length},
  physics:{workbook:workbook.length,mock:mock.length,workbookApproved:markers.size},taskForecast,forecast,
  eligibility:[...eligible.values()].flatMap(s=>[...s.values()].map(q=>({...q,families:[...q.families],routes:[...q.routes]})))};
fs.writeFileSync(out('bank-inventory.json'),JSON.stringify(inventory,null,2)+'\n');
const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"';
const keys=['subject','year','topicId','instances','ids','families','dailyVerified','counts','difficulty','formats','demand'];
fs.writeFileSync(out('bank-topics.csv'),[keys.join(','),...topicTable.map(row=>keys.map(k=>quote(typeof row[k]==='object'?
  JSON.stringify(row[k]):row[k])).join(','))].join('\n')+'\n');
console.log('Audited',subjectSummary.length,'subjects,',topicTable.length,'topic/route rows,',forecast.length,'synthetic days and',inventory.eligibility.length,'verified candidate IDs.');
