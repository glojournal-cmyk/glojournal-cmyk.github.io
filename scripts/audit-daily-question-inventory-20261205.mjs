// Read-only inventory: run from repository root. No learner data, no release flags.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {year8SupplyGroups} from '../assets/year8-question-supply-manifest-20261111.js';
import {canAssignVerifiedYear8Standard,canAssignVerifiedYear8Mastery} from '../assets/year8-mastery-source-capacity-20261103.js';
import {independentFormats} from '../assets/daily-curriculum-20261004.js';
import {vocabularyQuestion} from '../assets/daily-vocab-20261003.js';
import {assignment,activationDay} from '../assets/math-study/higher-daily-20261125.js';
import {revisedQuestions} from '../assets/math-study/higher-practice-revised-20261130.js';
const out=process.argv[2]||'daily-coverage-output';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sha=s=>createHash('sha256').update(s).digest('hex');
const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]):[];
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
const hash=v=>sha(JSON.stringify(stable(v)));
const catalog=read('content/catalog.json'), meta=new Map(catalog.topics.map(t=>[t.topicId,t]));
const inventory=[],sourceStats={},warnings=[],topicRows=[],sourceHashes=new Map(),payloads=new Map();
const rowKey=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const subjects=new Set(['latin','french','biology','chemistry','physics']);
const active=q=>!['disabled','preview','draft','hold'].includes(q.status)&&q.preview!==true&&q.disabled!==true&&q.formal!==false&&!q._repair;
const released={'assessment/latin-creusa-1.json':['latin','exam-latin-creusa'],'assessment/latin-verbs-1.json':['latin','exam-latin-verbs'],'assessment/chemistry-school-1.json':['chemistry','exam-chemistry-school'],'assessment/french-school-1.json':['french','exam-french-school']};
const mathCurrent=new Set();
for(let day=0;day<15;day++){const d=new Date(Date.parse(activationDay+'T00:00:00Z')+day*86400000).toISOString().slice(0,10);for(const [id] of assignment(d))mathCurrent.add(id);}
const manifestIds=new Map(Object.entries(year8SupplyGroups).map(([id,[,groups]])=>[id,new Set(groups.flat())]));
function add(q,ctx,source,kind){
 const id=q.id??q.questionId??q.i??null,topic=ctx.topicId||q.topicId||q.topic||null;
 const subject=String(ctx.subject||q.subject||'unknown').toLowerCase(),year=Number(ctx.year||q.year)||null;
 const format=q.format||q.f||null, status=q.status||'unspecified';
 const row={source,kind,id:id==null?null:String(id),sourceId:q.sourceId||null,conceptId:q.conceptId||q.concept_id||id,subject,year,topicId:topic,format,status,formal:q.formal!==false,active:active(q),payloadSHA256:hash(q),sourceSHA256:sourceHashes.get(source)||null,academicQA:'UNVERIFIED_CURRENT_EXACT_PAYLOAD',curriculumQA:'UNVERIFIED',markingQA:'UNVERIFIED',dailyApproval:'HOLD_NO_EXACT_QA_EVIDENCE'};

 // Compare separate content, marking and scope fingerprints. No linguistic equivalence inference.
 const prompt=q.prompt??q.question??q.stem??q.original_question??null;
 const stimulus=q.stimulus??(q.passage?{text:q.passage}:null);
 const marking=q.answer??(q.key!=null?{key:q.key}:q.correctOptionId!=null?{key:q.correctOptionId}:q.fields?{fields:q.fields,max_marks:q.max_marks,full_answer_alternatives:q.full_answer_alternatives}:null);
 const answerCore=marking&&typeof marking==='object'?Object.fromEntries(Object.entries(marking).filter(([k])=>!['modelAnswer','explanation','feedback','hint','remember'].includes(k))):marking;
 row.promptSHA256=hash(prompt);
 row.presentationSHA256=hash({prompt,stimulus,options:q.options??q.choices??null,diagram:q.diagram??null,format});
 row.markingSHA256=hash({answerCore,answerSupport:q.answerSupport??null,gradingRequires:q.gradingRequires??null});
 row.hasMarking=marking!=null;
 row.reviewOnly=q.answer?.reviewOnly===true||q.answer?.practiceFeedbackOnly===true||q.reviewOnly===true||q.practiceFeedbackOnly===true;
 row.guided=q.guided===true||q.assisted===true||q.counts_as_independent===false||q.gameplay?.eligibleForOrdinaryPlay===false;
 row.finiteKey=Array.isArray(q.answer?.accepted)&&q.answer.accepted.length>0&&q.answer.accepted.every(a=>typeof a==='string'&&a.trim());
 row.vocabTerm=q._vocabTerm||null;
 row.scopeSHA256=hash({subject,year,topic,concept:row.conceptId});
 row.policySHA256=hash({status,formal:row.formal,active:row.active});
 row.promptSample=typeof prompt==='string'?prompt.slice(0,240):null;
 row.vocabCandidate=kind==='native-topic'&&year===8&&['latin','french'].includes(subject)&&active(q)&&vocabularyQuestion({...q,topicId:topic},subject);
 row.mathScheduled=kind==='math-revised'&&mathCurrent.has(row.id);
 row.manifestPresent=year===8&&kind==='native-topic'?!!manifestIds.get(topic)?.has(row.id):null;
 payloads.set(rowKey(row),q);
 inventory.push(row);
 const stat=sourceStats[source]??={kind,records:0,withoutId:0};stat.records++;if(!id)stat.withoutId++;
}
function addSource(source,doc,kind,defaults={}){
 if(fs.existsSync(source))sourceHashes.set(source,sha(fs.readFileSync(source)));
 function scan(node,ctx){
  if(!node||typeof node!=='object')return;
  if(Array.isArray(node)){for(const v of node)scan(v,ctx);return;}
  let c={...ctx,subject:node.subject||ctx.subject,year:node.year||ctx.year,topicId:node.topicId||ctx.topicId};
  // Known bank containers only. Never descend into answer options or worked examples.
  for(const key of ['questions','rules','items','papers','groups','topics','sections','banks','sets','tasks']){
   const group=node[key];if(!group||typeof group!=='object')continue;
   if(['questions','rules','items'].includes(key)&&Array.isArray(group)){
    for(const q of group){
     if(!q||typeof q!=='object')continue;
     if(q.prompt||q.question||q.stem||q.original_question||q.id||q.questionId)add(q,c,source,kind);
     else scan(q,c);
    }
   }else if(Array.isArray(group))for(const v of group)scan(v,c);
   else for(const [k,v] of Object.entries(group))scan(v,{...c,subject:['latin','french','biology','chemistry','physics','maths','english'].includes(k)?k:c.subject});
  }
 }
 scan(doc,defaults);
 if(!sourceStats[source])warnings.push({source,reason:'NO_RECOGNISED_QUESTION_CONTAINER'});
}
for(const file of walk('content/topics').filter(p=>p.endsWith('.json')))addSource(file,read(file),'native-topic');
const fragments=Array.from({length:12},(_,i)=>'content/school-update-20260919/runtime-'+String(i).padStart(2,'0')+'.txt');
const raw=JSON.parse(gunzipSync(Buffer.from(fragments.map(p=>fs.readFileSync(p,'utf8')).join(''),'base64')).toString('utf8'));
const bundle='content/school-update-20260919/runtime-00..11.txt';
sourceHashes.set(bundle,hash(fragments.map(p=>sha(fs.readFileSync(p)))));
for(const t of raw.t||[])for(const q of t.q||[])add({id:q.i,conceptId:q.i,format:q.f,prompt:q.p,answer:q.a,stimulus:q.s||{},status:q.teachingStage==='extension'?'preview':'enabled',formal:!(q.a?.reviewOnly||q.a?.practiceFeedbackOnly),raw:q},{subject:t.s,year:t.y,topicId:t.id},bundle,'school-bundle');
const delta='content/school-update-20260926/delta.json';addSource(delta,read(delta),'school-delta');
for(const dir of ['content/exam-practice','content/exam-revision','content/question-banks','content/physics-gcse-mastery-v21','assessment','scholar-marking-v8']){
 for(const f of walk(dir).filter(p=>p.endsWith('.json')))addSource(f,read(f),released[f]?'released-assessment':dir==='scholar-marking-v8'?'focused-practice':dir==='assessment'?'assessment':dir==='content/question-banks'?'extra-bank':'special-bank',released[f]?{subject:released[f][0],year:9,topicId:released[f][1]}:{});
}
for(const f of walk('assets/math-study').filter(p=>/\/math-y9-.*\.json$/.test(p)))addSource(f,read(f),'math-topic',{subject:'maths',year:9});
const revised='assets/math-study/higher-practice-revised-20261130.js';
addSource(revised,{questions:revisedQuestions},'math-revised',{subject:'maths',year:9});
// Batch 6 is an isolated device-preview bank, not a released student topic source.
const batchPreviewPath='preview/year8-batch6/candidates.json';
const batchPreviewStart=inventory.length;
addSource(batchPreviewPath,{questions:read(batchPreviewPath)},'batch6-device-preview',{year:8});
for(const row of inventory.slice(batchPreviewStart)){row.active=false;row.formal=false;row.previewContext='DEVICE_ACCEPTANCE_ONLY';}
for(const row of inventory){
 const t=meta.get(row.topicId);
 const core=['native-topic','school-bundle','school-delta','released-assessment'].includes(row.kind);
 const base=t&&t.status==='enabled'&&Number(t.enabled??t.questions)>=15;
 const ind=t&&(!t.formats||independentFormats.some(f=>Number(t.formats[f])>0));
 if(!row.id)row.routeStatus='MISSING_ID';
 else if(!row.active)row.routeStatus='INACTIVE_OR_NONFORMAL';
 else if(row.mathScheduled)row.routeStatus='MATH_SCHEDULED_ID';
 else if(row.vocabCandidate)row.routeStatus='VOCAB_STATIC_CANDIDATE';
 else if(!core)row.routeStatus='SPECIAL_ROUTE_NOT_VALIDATED';
 else if(!subjects.has(row.subject))row.routeStatus='NO_MAIN_DAILY_SUBJECT';
 else if(row.year===9)row.routeStatus=base?'Y9_STATIC_TOPIC_CANDIDATE':'Y9_RUNTIME_CATALOG_RECONCILE';
 else if(row.year===8){
  if(!base)row.routeStatus='CATALOG_TOPIC_GATE';
  else if(!ind)row.routeStatus='NO_INDEPENDENT_FORMAT';
  else if(!canAssignVerifiedYear8Standard(row.topicId))row.routeStatus='STANDARD_CONCEPT_GATE';
  else if(!row.manifestPresent)row.routeStatus='ABSENT_FROM_SUPPLY_MANIFEST';
  else if((year8SupplyGroups[row.topicId]?.[1]?.length||0)<10)row.routeStatus='MANIFEST_LT10';
  else row.routeStatus='Y8_STATIC_TOPIC_CANDIDATE';
 }else row.routeStatus='YEAR_SCOPE_UNVERIFIED';
 row.masteryStaticCandidate=row.year===8&&row.active&&base&&ind&&row.manifestPresent&&canAssignVerifiedYear8Mastery(row.topicId)&&(year8SupplyGroups[row.topicId]?.[1]?.length||0)>=20;
}
const idGroups=new Map();
for(const row of inventory){if(!row.id)continue;const list=idGroups.get(row.id)||[];list.push(row);idGroups.set(row.id,list);}
const collisions=[...idGroups].filter(([,rows])=>rows.length>1).map(([id,rows])=>({id,occurrences:rows.length,distinctPayloads:new Set(rows.map(r=>r.payloadSHA256)).size,locations:rows.map(r=>({source:r.source,topicId:r.topicId,hash:r.payloadSHA256}))}));
for(const t of catalog.topics){
 const rows=inventory.filter(r=>r.topicId===t.topicId&&['native-topic','school-bundle','school-delta'].includes(r.kind));
 topicRows.push({topicId:t.topicId,subject:t.subject,year:t.year,catalogCount:t.questions,catalogEnabled:t.enabled,sourceOccurrences:rows.length,sourceUniqueIds:new Set(rows.map(r=>r.id).filter(Boolean)).size,sourceActive:rows.filter(r=>r.active).length,sourceFormalActiveIds:new Set(rows.filter(r=>r.active).map(r=>r.id).filter(Boolean)).size});
}

const distinct=(rows,key)=>new Set(rows.map(r=>r[key])).size;
const priority={ 'native-topic':0,'school-bundle':0,'school-delta':0,'released-assessment':0,'math-revised':0,'assessment':1,'focused-practice':1,'extra-bank':1,'special-bank':1,'math-topic':1,'batch6-device-preview':1 };
const conflicts=[];
for(const [id,rows] of idGroups){
 if(rows.length<2)continue;
 const raw=distinct(rows,'payloadSHA256');
 const p=distinct(rows,'promptSHA256'),v=distinct(rows,'presentationSHA256'),m=distinct(rows,'markingSHA256'),sc=distinct(rows,'scopeSHA256'),policy=distinct(rows,'policySHA256');
 const activeCore=rows.filter(r=>r.active&&priority[r.kind]===0);
 let classification=raw===1?'EXACT_PAYLOAD_DUPLICATE':p>1?'PROMPT_CHANGED':v>1?'PRESENTATION_CHANGED':m>1?'MARKING_CHANGED':sc>1?'SCOPE_CHANGED':policy>1?'POLICY_CHANGED':'OTHER_METADATA_CHANGED';
 let risk=activeCore.length>1&&distinct(activeCore,'markingSHA256')>1?'ACTIVE_CORE_MARKING_DIFFERENCE':activeCore.length>1&&distinct(activeCore,'presentationSHA256')>1?'ACTIVE_CORE_PRESENTATION_DIFFERENCE':activeCore.length>1&&distinct(activeCore,'scopeSHA256')>1?'ACTIVE_CORE_SCOPE_DIFFERENCE':activeCore.length>1&&distinct(activeCore,'policySHA256')>1?'ACTIVE_CORE_POLICY_DIFFERENCE':classification==='EXACT_PAYLOAD_DUPLICATE'?'EXACT_COPY':'CROSS_ROUTE_OR_METADATA_REVIEW';
 conflicts.push({id,classification,risk,rawVariants:raw,promptVariants:p,presentationVariants:v,markingVariants:m,scopeVariants:sc,policyVariants:policy,activeCoreOccurrences:activeCore.length,locations:rows.map(r=>({source:r.source,kind:r.kind,topicId:r.topicId,subject:r.subject,year:r.year,active:r.active,promptSample:r.promptSample,payloadSHA256:r.payloadSHA256,presentationSHA256:r.presentationSHA256,markingSHA256:r.markingSHA256,scopeSHA256:r.scopeSHA256,policySHA256:r.policySHA256}))});
}
const parseCsv=s=>{
 const records=[];let row=[],field='',quoted=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(c==='"'){if(quoted&&s[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
  else if(c===','&&!quoted){row.push(field);field='';}
  else if(c==='\n'&&!quoted){row.push(field.replace(/\r$/,''));records.push(row);row=[];field='';}
  else field+=c;
 }
 if(field||row.length){row.push(field.replace(/\r$/,''));records.push(row);}
 if(quoted)throw Error('Unclosed CSV quote');
 const hdr=records.shift();return records.filter(r=>r.length===hdr.length).map(r=>Object.fromEntries(hdr.map((k,i)=>[k,r[i]])));
};
const historic=parseCsv(fs.readFileSync('qa-reports/reported-question-corrections-20261124.csv','utf8'));
const probes=read('tests/academic-qa-open-405-20261130.cases.json').cases||{};
const oldById=new Map();
for(const h of historic){if(!h.question_id)continue;const a=oldById.get(h.question_id)||[];a.push(h);oldById.set(h.question_id,a);}
for(const row of inventory){
 const evidence=oldById.get(row.id)||[];
 row.historicalQAEvidence=evidence.map(h=>({reportedStatus:h.reported_status,disposition:h.disposition,sourceLocations:h.source_locations}));
 row.regressionProbePresent=Object.hasOwn(probes,row.id);
 row.evidenceState=row.regressionProbePresent?'REGRESSION_CASE_EXISTS_NOT_EXECUTED':evidence.length?'HISTORICAL_REGISTER_MATCH_NOT_EXACT_APPROVAL':'NO_MATCH_IN_SCANNED_EVIDENCE';
}
const evidenceSummary={
 historicRows:historic.length,historicUniqueIds:oldById.size,historicMatchedIds:[...oldById.keys()].filter(id=>idGroups.has(id)).length,historicUnmatchedIds:[...oldById.keys()].filter(id=>!idGroups.has(id)).length,
 probeIds:Object.keys(probes).length,probeMatchedIds:Object.keys(probes).filter(id=>idGroups.has(id)).length,
 exactIndependentApprovalIds:0,reason:'Historical correction register and scorer probes do not independently approve exact current question payloads.'
};
const byConflict=(key)=>Object.fromEntries([...conflicts.reduce((m,r)=>m.set(r[key],(m.get(r[key])||0)+1),new Map())].sort());
const conflictSummary={duplicateIds:conflicts.length,differentPayloadIds:conflicts.filter(r=>r.rawVariants>1).length,byClassification:byConflict('classification'),byRisk:byConflict('risk'),samePresentationDifferentMarking:conflicts.filter(r=>r.presentationVariants===1&&r.markingVariants>1).length,activeCoreBothSamePresentationDifferentMarking:conflicts.filter(r=>r.activeCoreOccurrences>1&&r.risk==='ACTIVE_CORE_MARKING_DIFFERENCE'&&r.presentationVariants===1).length,evidenceSummary};


 // Mirror only the actual catalogue metadata construction, not the browser selection.
 const runtimeMeta=new Map(catalog.topics.map(t=>[t.topicId,{...t}]));
 const bundleMap=new Map((raw.t||[]).map(t=>[t.id,t]));
 for(const t of bundleMap.values())if(!runtimeMeta.has(t.id))runtimeMeta.set(t.id,{topicId:t.id,subject:t.s,year:t.y,status:'enabled',questions:t.q.length,enabled:t.q.length,source:'bundle'});
 const deltaMap=new Map((read(delta).topics||[]).map(t=>[t.topicId,t]));
 for(const t of deltaMap.values()){
  const prev=runtimeMeta.get(t.topicId);
  const c=(t.questions||[]).filter(q=>q.status==='enabled').length;
  runtimeMeta.set(t.topicId,prev?{...prev,questions:(prev.questions||0)+t.questions.length,enabled:(prev.enabled||0)+c}:{topicId:t.topicId,subject:t.subject,year:t.year,status:'enabled',questions:t.questions.length,enabled:c,source:'delta'});
 }
 const releasedMap=new Map();
 for(const [file,[subject,topicId]] of Object.entries(released)){
  const data=read(file),qs=(file.includes('latin-creusa')?(data.groups||[]).flatMap(g=>g.questions||[]):data.questions||[]).filter(q=>q?.prompt&&q?.answer);
  if(qs.length&&!runtimeMeta.has(topicId)){
   runtimeMeta.set(topicId,{topicId,subject,year:9,status:'enabled',questions:qs.length,enabled:qs.length,source:'released-exam'});releasedMap.set(topicId,new Set(qs.map(q=>q.id)));
  }
 }
 const runtimeY9=[];
 for(const row of inventory.filter(r=>r.year===9&&['native-topic','school-bundle','school-delta','released-assessment'].includes(r.kind))){
  const t=runtimeMeta.get(row.topicId);
  const sourceResolved=row.kind==='released-assessment'?releasedMap.get(row.topicId)?.has(row.id)===true:row.kind==='school-bundle'?row.topicId?.includes('20260919')&&bundleMap.has(row.topicId):row.kind==='native-topic'?!(row.topicId?.includes('20260919')&&bundleMap.has(row.topicId)):row.kind==='school-delta'&&deltaMap.has(row.topicId);
  const staticGate=!!t&&t.status==='enabled'&&t.enabled>=15&&subjects.has(row.subject);
  const state=!sourceResolved?'SOURCE_ROUTE_NOT_RESOLVED':!row.active?'INACTIVE_OR_NONFORMAL':!staticGate?'RUNTIME_TOPIC_GATE':'RUNTIME_METADATA_CANDIDATE_NOT_APPROVED';
  runtimeY9.push({id:row.id,topicId:row.topicId,source:row.source,subject:row.subject,state,staticGate,previousRoute:row.routeStatus});
 }
 const y9Summary={catalogTopics:runtimeMeta.size,addedTopics:runtimeMeta.size-meta.size,rows:runtimeY9.length,byState:Object.fromEntries([...runtimeY9.reduce((m,r)=>m.set(r.state,(m.get(r.state)||0)+1),new Map())].sort()),previousReconcileRows:runtimeY9.filter(r=>r.previousRoute==='Y9_RUNTIME_CATALOG_RECONCILE').length,previousReconcileNowCandidate:runtimeY9.filter(r=>r.previousRoute==='Y9_RUNTIME_CATALOG_RECONCILE'&&r.state==='RUNTIME_METADATA_CANDIDATE_NOT_APPROVED').length,scope:'Catalogue loader reconstruction only, not student eligibility or end-to-end browser proof'};
 const priorityConflicts=conflicts.filter(r=>r.risk.startsWith('ACTIVE_CORE_'));
 const priorityCompact=priorityConflicts.map(r=>({id:r.id,risk:r.risk,classification:r.classification,locations:r.locations.map(l=>({source:l.source,topicId:l.topicId,active:l.active,prompt:l.promptSample}))}));
 console.log('PRIORITY_CONFLICTS '+JSON.stringify(priorityCompact));
 console.log('Y9_RUNTIME_RECONCILIATION '+JSON.stringify(y9Summary));

const countBy=(rows,key)=>Object.fromEntries([...rows.reduce((m,r)=>m.set(key(r),(m.get(key(r))||0)+1),new Map())].sort());
const summary={scope:'Source occurrences, not unique app questions or proof of runtime reachability; raw duplicates retained',commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),catalogDeclaredTopics:catalog.totals.topics,catalogActualTopics:catalog.topics.length,catalogTotals:catalog.totals,sourceFiles:Object.keys(sourceStats).length,occurrences:inventory.length,distinctRawIds:idGroups.size,missingIds:inventory.filter(r=>!r.id).length,duplicateRawIds:collisions.length,conflictingPayloadIds:collisions.filter(r=>r.distinctPayloads>1).length,byKind:countBy(inventory,r=>r.kind),bySubjectYear:countBy(inventory,r=>r.subject+' Y'+(r.year??'?')),byRouteStatus:countBy(inventory,r=>r.routeStatus),mathScheduledIds:mathCurrent.size,mathScheduledMatched:inventory.filter(r=>r.mathScheduled).length,topicCountDrift:topicRows.filter(r=>r.catalogCount!==r.sourceUniqueIds).length,academicApprovalProven:0,sourceStats,warnings,limitations:['Legacy inline vocabulary/question arrays and HTML/JS-generated assessment items are not extracted by this pass.','Special routes, Year 9 runtime merged catalogue, exam converters, actual selection and question credit not verified.','Same raw ID may be an intentional shared item or a collision; investigate payload differences, never silently merge.','No current exact-payload independent academic evidence imported; zero proven in this inventory is not zero approved in the project.','No learner records read; no coverage by actual attempts.']};
fs.mkdirSync(out,{recursive:true});
const save=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n');
save('conflict-triage.json',conflicts);save('conflict-summary.json',conflictSummary);save('historical-evidence-summary.json',evidenceSummary);console.log('CONFLICT_TRIAGE '+JSON.stringify(conflictSummary));
save('runtime-y9-reconciliation.json',runtimeY9);save('runtime-y9-summary.json',y9Summary);save('priority-conflicts.json',priorityConflicts);
save('summary.json',summary);save('question-inventory.json',inventory);save('duplicate-ids.json',collisions);save('topic-reconciliation.json',topicRows);
console.log(JSON.stringify({...summary,sourceStats:undefined},null,2));
if(!inventory.length||!raw.t?.length||!revisedQuestions.length)throw Error('Required inventory source empty');

 // Execute the existing positive/negative scorer regression independently of inventory status.
 const {spawnSync}=await import('node:child_process');
 const regression=spawnSync(process.execPath,['tests/academic-qa-open-405-20261130.mjs'],{encoding:'utf8',timeout:180000,maxBuffer:8*1024*1024});
 const regressionReport={exitCode:regression.status,signal:regression.signal,error:regression.error?.message||null,stdout:regression.stdout||'',stderr:regression.stderr||'',scope:'Existing targeted marking regression, not independent academic or iPad acceptance'};
 save('existing-marking-regression.json',regressionReport);
 console.log('MARKING_REGRESSION '+JSON.stringify({exitCode:regressionReport.exitCode,signal:regressionReport.signal,error:regressionReport.error,stdout:regressionReport.stdout.slice(-4000),stderr:regressionReport.stderr.slice(-6000)}));

const {classifyEligibility}=await import('../qa-staging/daily-coverage/eligibility-engine-20261205.mjs');
const pronunciationTopic='fr-y9-20260919-pronunciation';
const nativePron=read('content/topics/'+pronunciationTopic+'.json').questions;
const compressedPron=bundleMap.get(pronunciationTopic).q;
const coreSrc=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+coreSrc.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
const {replayConflictLoader}=await import('../qa-staging/daily-coverage/runtime-conflict-replay-20261205.mjs');
const runtimeConflicts=await replayConflictLoader({inventory,conflicts,payloads,hash,markers,scopeOpen:read('tests/academic-qa-open-405-20261130.cases.json').scopeOpen||[]});
save('runtime-conflict-replay.json',runtimeConflicts.rows);save('runtime-conflict-source-register.json',runtimeConflicts.resolved);save('runtime-conflict-zero-credit-preview.json',runtimeConflicts.preview);save('runtime-conflict-summary.json',runtimeConflicts.summary);
console.log('RUNTIME_CONFLICT_REPLAY '+JSON.stringify(runtimeConflicts.summary));
if(runtimeConflicts.summary.conflictIds!==conflicts.filter(r=>r.rawVariants>1).length||runtimeConflicts.summary.release!==0)throw Error('Conflict replay cardinality or release failure');
if(process.env.LUX_CONFLICT_REPLAY_ONLY==='1')process.exit(0);
const expected={
 'fr-y9-20260919-pronunciation-b45f96fd35be':{yes:['sh'],no:['ch','k','s'],reason:'French ch in chat is /ʃ/.'},
 'fr-y9-20260919-pronunciation-b7b2778d9cb6':{yes:['ny'],no:['g','n','ng'],reason:'gn in montagne represents /ɲ/, approximately ny.'},
 'fr-y9-20260919-pronunciation-8679b9310846':{yes:['No','No.'],no:['Yes','Always'],reason:'Final consonants are often silent, not always; exceptions and liaison exist.'},
 'fr-y9-20260919-pronunciation-55832799dd8f':{yes:['s'],no:['k','z','ch'],reason:'ç before a represents /s/.'}
};
const pronAudit=nativePron.map(n=>{
 const b=compressedPron.find(q=>q.i===n.id);
 if(!b)throw Error('missing compressed pronunciation '+n.id);
 const compressed={id:b.i,conceptId:b.i,topicId:pronunciationTopic,subject:'french',year:9,format:b.f,prompt:b.p,answer:b.a,stimulus:b.s||{},options:[],status:'enabled'};
 const exp=expected[n.id];
 const attempts=[...exp.yes.map(answer=>({answer,expected:true})),...exp.no.map(answer=>({answer,expected:false})),{answer:'Nope',expected:n.id.endsWith('8679b9310846'),optional:true}];
 const grades=[['native',n],['compressed',compressed]].flatMap(([source,q])=>attempts.flatMap(a=>markers.map((mark,i)=>{const v=mark(q,a.answer,'french',{});return {source,marker:i,answer:a.answer,expected:a.expected,optional:!!a.optional,correct:v.ok===true&&!v.reviewOnly&&(v.score||0)>=(v.total||1)};})));
 return {id:n.id,prompt:n.prompt,reason:exp.reason,nativeAnswer:n.answer,compressedAnswer:b.a,samePrompt:n.prompt===b.p,sameRawAnswer:hash(n.answer)===hash(b.a),nativeFormat:n.format,compressedFormat:b.f,grades,requiredFailures:grades.filter(g=>!g.optional&&g.correct!==g.expected),optionalDifferences:grades.filter(g=>g.optional&&g.correct!==g.expected),runtimePreferred:'compressed when available; native fallback',daily:'HOLD: small topic, confirmed-taught and independent approval evidence not imported'};
});
save('pronunciation-version-audit.json',pronAudit);
console.log('PRONUNCIATION_AUDIT '+JSON.stringify(pronAudit));
const eligible=classifyEligibility(inventory,[],{resolvedSources:[],conflictingIds:priorityConflicts.map(r=>r.id)});
const gateSummary={rows:eligible.length,eligible:eligible.filter(r=>r.eligibility==='ELIGIBLE').length,reasons:countBy(eligible,r=>r.eligibilityReason),scope:'No verified exact approvals or verified runtime source registry imported; no production activation'};
save('eligibility-preview-summary.json',gateSummary);
console.log('ELIGIBILITY_PREVIEW '+JSON.stringify(gateSummary));
const fixture=spawnSync(process.execPath,['--test','qa-staging/daily-coverage/eligibility-engine-20261205.test.mjs'],{encoding:'utf8',timeout:60000});
save('eligibility-fixture-tests.json',{exitCode:fixture.status,stdout:fixture.stdout,stderr:fixture.stderr});
console.log('ELIGIBILITY_FIXTURES '+JSON.stringify({exitCode:fixture.status,stdout:fixture.stdout,stderr:fixture.stderr}));
if(fixture.status!==0)throw Error('Eligibility fixture failure');
if(regression.status!==0)throw Error('Existing marking regression failed');

 // Prior review intake: exact bank/ID/key checks, fresh production-marker probes,
 // and distinct release gates. Never convert an assistant review into external signoff.
 const prior=read('qa-staging/daily-coverage/pr306-review-evidence-snapshot-20261205.json');
 const gitBlob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
 const scopeOpen=new Set(read('tests/academic-qa-open-405-20261130.cases.json').scopeOpen||[]);
 const mappedReview=[],intakeEvidence=[],resolvedForIntake=[];
 for(const t of prior.groups){
  const source='content/topics/'+t.topicId+'.json';
  const content=fs.existsSync(source)?fs.readFileSync(source,'utf8'):null;
  const bank=content?JSON.parse(content):null;
  const blob=content?gitBlob(content):null;
  for(const c of t.concepts)for(const id of c.ids){
   const matches=(bank?.questions||[]).filter(q=>q.id===id);
   const q=matches.length===1?matches[0]:null;
   const inv=(idGroups.get(id)||[]).filter(z=>z.source===source);
   const row=inv.length===1?inv[0]:null;
   const sameBank=blob===t.bankSourceSha;
   const identity=!!q&&!!row&&bank.subject===t.subject&&Number(bank.year)===t.year&&q.conceptId===c.conceptId&&q.format===c.format;
   const keyMatches=!!q&&Array.isArray(q.answer?.accepted)&&q.answer.accepted.includes(c.expectedAnswer);
   const formal=!!q&&row?.active===true&&row.formal===true&&q.status==='enabled'&&q.answer?.reviewOnly!==true&&q.answer?.practiceFeedbackOnly!==true;
   const runtimeSource=!!row&&!(t.topicId.includes('20260919')&&bundleMap.has(t.topicId))&&!(deltaMap.get(t.topicId)?.questions||[]).some(z=>z.id===id)&&!releasedMap.has(t.topicId);
   const eligibleForProbe=identity&&keyMatches&&formal;
   let trials=[];
   if(eligibleForProbe){
    const positive=[c.expectedAnswer];
    const negative=['','unrelated answer 987zx',...(q.format==='mc_single'?(q.options||[]).filter(v=>v!==c.expectedAnswer):[])];
    trials=[...positive.map(answer=>({answer,expected:true})),...negative.map(answer=>({answer,expected:false}))].flatMap(a=>markers.map((m,i)=>{try{const v=m(q,a.answer,t.subject,{});return {...a,marker:i,correct:v.ok===true&&!v.reviewOnly&&(v.score||0)>=(v.total||1)};}catch(e){return {...a,marker:i,error:e.message,correct:null};}}));
   }
   const failures=trials.filter(z=>z.correct!==z.expected);
   const verdict=!row||!q?'MISSING_OR_AMBIGUOUS_ID':!identity?'IDENTITY_MISMATCH':!sameBank?'BANK_VERSION_CHANGED_REVIEW_REQUIRED':!keyMatches?'KEY_MISMATCH':!formal?'NOT_FORMAL':scopeOpen.has(id)?'KNOWN_SCOPE_HOLD':failures.length?'MARKING_PROBE_FAILED':'EXACT_PRIOR_REVIEW_MATCH';
   const ref=prior.sourceCommit+':'+prior.sourcePath+'#'+id;
   mappedReview.push({id,subject:t.subject,year:t.year,topicId:t.topicId,source,approvedBankBlob:t.bankSourceSha,currentBankBlob:blob,sameBank,identity,keyMatches,formal,runtimeSource,knownScopeHold:scopeOpen.has(id),verdict,priorAcademic:t.academicQA,priorTaught:t.taughtVerified,teacherSource:t.teacherSource,reviewRef:ref,trials:trials.length,failures,payloadSHA256:row?.payloadSHA256||null});
   if(row&&verdict==='EXACT_PRIOR_REVIEW_MATCH'){
    const proof={id,source,payloadSHA256:row.payloadSHA256,sourceSHA256:row.sourceSHA256,subject:row.subject,year:row.year,topicId:row.topicId,conceptId:row.conceptId,academic:'PRIOR_ASSISTANT_SOURCE_REVIEW_PASS',academicRef:ref,reviewer:'Prior assistant-performed review; external second specialist not established',independent:false,curriculum:t.taughtVerified?'CONFIRMED_TAUGHT':'UNVERIFIED',curriculumRef:c.sourceRef||t.teacherSource,marking:'AUTOMATED_VERIFIED',markingRef:'Current two production marker targeted probes',manualReview:false,assisted:false,routes:[],runtime:'UNVERIFIED',routeRef:null};
    intakeEvidence.push(proof);
    // Source loader resolution is not end-to-end route acceptance.
    if(runtimeSource)resolvedForIntake.push(row);
   }
  }
 }
 const intakeClassified=classifyEligibility(inventory,intakeEvidence,{resolvedSources:resolvedForIntake,conflictingIds:priorityConflicts.map(r=>r.id)});
 const intakeKeys=new Set(intakeEvidence.map(r=>JSON.stringify([r.id,r.source,r.payloadSHA256])));
 const intakeResults=intakeClassified.filter(r=>intakeKeys.has(JSON.stringify([r.id,r.source,r.payloadSHA256])));
 const intakeSummary={priorRows:mappedReview.length,uniqueIds:new Set(mappedReview.map(r=>r.id)).size,byVerdict:countBy(mappedReview,r=>r.verdict),bySubject:countBy(mappedReview,r=>r.subject),exactBySubject:countBy(mappedReview.filter(r=>r.verdict==='EXACT_PRIOR_REVIEW_MATCH'),r=>r.subject),freshProbes:mappedReview.reduce((n,r)=>n+r.trials,0),probeFailures:mappedReview.reduce((n,r)=>n+r.failures.length,0),evidenceImported:intakeEvidence.length,sourceResolved:resolvedForIntake.length,gateReasons:countBy(intakeResults,r=>r.eligibilityReason),newlyReleased:intakeClassified.filter(r=>r.eligibility==='ELIGIBLE').length,qualification:prior.qualification};
 save('prior-review-intake.json',mappedReview);save('prior-review-evidence.json',intakeEvidence);save('prior-review-intake-summary.json',intakeSummary);save('prior-review-gate-results.json',intakeResults);
 console.log('PRIOR_REVIEW_INTAKE '+JSON.stringify(intakeSummary));
 console.log('PRIOR_REVIEW_BANK_DRIFT '+JSON.stringify([...new Set(mappedReview.filter(r=>!r.sameBank).map(r=>r.topicId))]));
 // Year 8 Batch 6 is a separate device-preview bank. Retain every mapping decision
 // and test all candidate items against both live scorers, without enabling any.
 const batchMap=parseCsv(fs.readFileSync('preview/year8-batch6/mapping.csv','utf8'));
 const batchCandidates=read('preview/year8-batch6/candidates.json');
 const batchById=new Map(batchMap.map(r=>[r.batch6_id,r]));
 const candidateIds=new Set(batchCandidates.map(r=>r.id));
 const batchRows=batchMap.map(r=>({...r,previewCandidate:candidateIds.has(r.batch6_id),inventoryRawIdMatch:idGroups.has(r.batch6_id),dailyApproval:'HOLD_PREVIEW_ONLY'}));
 const batchChecks=spawnSync(process.execPath,['preview/year8-batch6/check.mjs'],{encoding:'utf8',timeout:60000,maxBuffer:4*1024*1024});
 const batchSummary={mapped:batchMap.length,uniqueMappedIds:batchById.size,previewCandidates:batchCandidates.length,uniqueCandidates:candidateIds.size,unmappedCandidates:batchCandidates.filter(r=>batchById.get(r.id)?.decision!=='candidate').length,byDecision:countBy(batchMap,r=>r.decision),candidateBySubject:countBy(batchCandidates,r=>r.subject),matchingInventoryRawIds:batchRows.filter(r=>r.inventoryRawIdMatch).length,matchingNonPreviewRawIds:batchRows.filter(r=>(idGroups.get(r.batch6_id)||[]).some(z=>z.kind!=='batch6-device-preview')).length,checkerExit:batchChecks.status,stdout:batchChecks.stdout,stderr:batchChecks.stderr,approval:'PREVIEW_ONLY: mapping and marker tests do not supply original exact independent academic signoff or student release'};
 save('batch6-intake.json',batchRows);save('batch6-intake-summary.json',batchSummary);console.log('BATCH6_INTAKE '+JSON.stringify(batchSummary));
 if(batchChecks.status!==0||batchSummary.unmappedCandidates!==0)throw Error('Batch6 intake regression failed');
 // Persist actual evidence for future review, but fail if anything was released.
 if(intakeSummary.newlyReleased!==0)throw Error('Unintended release from historical intake');

 // Audit-only source expansion: add real generated Year 9 vocabulary variants,
 // keeping these separate from the previously reported source-occurrence totals.
 const {year9DailyVocabulary}=await import('../assets/daily-vocab-y9-20261021.js');
 const genVocab=[];
 for(const subject of ['latin','french']){
  for(const q of year9DailyVocabulary(subject)){
   const source='assets/daily-vocab-y9-20261021.js';
   genVocab.push({id:q.id,subject,year:9,topicId:q.topicId,conceptId:q.conceptId,kind:'generated-y9-vocab',source,sourceSHA256:sha(fs.readFileSync(source)),payloadSHA256:hash(q),format:q.format,status:q.status,formal:q.formal===true,active:true,finiteKey:q.answer?.accepted?.length>0,hasMarking:true,reviewOnly:false,guided:false,vocabCandidate:true,vocabTerm:q._vocabTerm,routeStatus:'GENERATED_Y9_VOCAB_NOT_TAUGHT_VERIFIED'});
  }
 }
 save('generated-year9-vocabulary.json',genVocab);
 const {runCoverageSimulation}=await import('../qa-staging/daily-coverage/coverage-simulation-20261205.mjs');
 const {auditVocabulary}=await import('../qa-staging/daily-coverage/audit-vocabulary-route-20261205.mjs');
 const vocabulary=await auditVocabulary();
 save('vocabulary-route-inventory.json',vocabulary);
 console.log('VOCAB_ROUTE_AUDIT '+JSON.stringify(vocabulary.summary));
 const vocabById=new Map(vocabulary.records.filter(r=>!r.generated).map(r=>[r.id,r]));
 const updatedInventory=inventory.map(r=>{
  if(!r.vocabCandidate)return r;
  const v=vocabById.get(r.id);
  return v&&v.topicId===r.topicId?{...r,conceptId:v.conceptId}:{...r,vocabSuppressed:true};
 });
 const generated=vocabulary.records.filter(r=>r.generated);
 const newIds=generated.filter(r=>!genVocab.some(g=>g.id===r.id));
 const retired=genVocab.filter(r=>!generated.some(g=>g.id===r.id));
 console.log('VOCAB_ROUTE_CHANGE '+JSON.stringify({generatedIds:generated.length,newGeneratedIds:newIds.length,previousGeneratedNotPreferred:retired.length,nativeSuppressed:updatedInventory.filter(r=>r.vocabSuppressed).length}));
 save('vocabulary-route-change.json',{newGeneratedIds:newIds.map(r=>r.id),previousGeneratedNotPreferred:retired.map(r=>r.id),nativeSuppressed:updatedInventory.filter(r=>r.vocabSuppressed).map(r=>r.id)});
 const combinedInventory=[...updatedInventory,...generated,...retired.map(r=>({...r,vocabSuppressed:true}))];
 const options={inventory:combinedInventory,exactReview:intakeEvidence,conflicts,scopeOpen:[...scopeOpen]};
 const {reconcileVersions,auditMarkingRules}=await import('../qa-staging/daily-coverage/version-marking-triage-20261205.mjs');
 const versionReview=reconcileVersions({inventory,idGroups,conflicts,payloads,bundleMap,deltaMap,releasedMap,hash});
 save('version-reconciliation.json',versionReview.rows);save('version-reconciliation-summary.json',versionReview.summary);
 console.log('VERSION_RECONCILIATION '+JSON.stringify(versionReview.summary));
 const before=runCoverageSimulation({...options,registerOnly:true});
 const markingTargets=new Set(before.register.filter(r=>r.scenarioReason==='MARKING_RULE_REVIEW_REQUIRED').map(rowKey));
 const markingReview=auditMarkingRules({targetRows:combinedInventory.filter(r=>markingTargets.has(rowKey(r))),payloads,markers,existingCases:probes});
 save('complex-marking-audit.json',markingReview.rows);save('complex-marking-audit-summary.json',markingReview.summary);
 console.log('COMPLEX_MARKING_AUDIT '+JSON.stringify(markingReview.summary));
 // Compare identical probes first, then extend route coverage and correct the
 // unit-in-prompt test assumption. No new candidate approval from a guard.
 const {guardScienceMarker}=await import('../qa-staging/daily-coverage/science-denial-guard-20261205.mjs');
 const guardedMarkers=markers.map(guardScienceMarker);
 const guardTests=spawnSync(process.execPath,['--test','qa-staging/daily-coverage/science-denial-guard-20261205.test.mjs'],{encoding:'utf8',timeout:60000});
 save('science-guard-unit-tests.json',{exitCode:guardTests.status,stdout:guardTests.stdout,stderr:guardTests.stderr});
 if(guardTests.status!==0)throw Error('Guard fixture failed: '+guardTests.stdout+' '+guardTests.stderr);
 const guardedRegression=spawnSync(process.execPath,['tests/academic-qa-open-405-20261130.mjs'],{encoding:'utf8',timeout:180000,maxBuffer:8*1024*1024,env:{...process.env,LUX_AUDIT_GUARDED_MARKERS:'1'}});
 const guardedRegressionReport={exitCode:guardedRegression.status,stdout:guardedRegression.stdout,stderr:guardedRegression.stderr};
 save('science-guard-existing-regression.json',guardedRegressionReport);
 console.log('GUARDED_REGRESSION '+JSON.stringify({exitCode:guardedRegression.status,stdout:guardedRegression.stdout.slice(-2000),stderr:guardedRegression.stderr.slice(-4000)}));
 const targetRows=combinedInventory.filter(r=>markingTargets.has(rowKey(r)));
 const guardReview=auditMarkingRules({targetRows,payloads,markers:guardedMarkers,existingCases:probes});
 save('guarded-marking-same-probes.json',guardReview.rows);
 const paired=markingReview.rows.flatMap((row,i)=>{
  const next=guardReview.rows[i];if(rowKey(row)!==rowKey(next)||row.trials.length!==next.trials.length)throw Error('Unaligned guard comparison');
  return row.trials.map((t,j)=>({id:row.id,old:t,new:next.trials[j]}));
 });
 const newlyPassing=paired.filter(p=>!p.old.pass&&p.new.pass);
 const newlyFailing=paired.filter(p=>p.old.pass&&!p.new.pass);
 const deferred=paired.filter(p=>!p.old.reviewOnly&&p.new.reviewOnly);
 const guardSummary={baseline:markingReview.summary,guarded:guardReview.summary,newlyPassingProbes:newlyPassing.length,newlyFailingProbes:newlyFailing.length,newlyPassingIds:new Set(newlyPassing.map(p=>p.id)).size,newlyDeferredProbes:deferred.length,newlyDeferredIds:new Set(deferred.map(p=>p.id)).size,guardRegressionExit:guardedRegression.status,guardFixturesExit:guardTests.status,scope:'Explicit denial held for review; no automatic marks, no full semantic repair'};
 save('science-guard-comparison.json',guardSummary);save('science-guard-changed-probes.json',paired.filter(p=>p.old.pass!==p.new.pass||p.old.reviewOnly!==p.new.reviewOnly));
 console.log('SCIENCE_GUARD_COMPARISON '+JSON.stringify(guardSummary));
 const extended=auditMarkingRules({targetRows,payloads,markers:guardedMarkers,existingCases:probes,unitPolicy:'schema-aware',structuredUI:true});
 save('extended-complex-marking-audit.json',extended.rows);save('extended-complex-marking-summary.json',extended.summary);save('numeric-unit-policy.json',extended.numericPolicy);
 const unitRows=extended.numericPolicy.filter(r=>r.unitInPrompt);
 const structured=extended.rows.filter(r=>r.kind.startsWith('STRUCTURED_UI_'));
 const unknown=extended.rows.filter(r=>r.outcome==='NO_EXECUTABLE_PROBE');
 const extensionSummary={...extended.summary,unitInPromptEvidence:unitRows,structuredRows:structured.length,structuredPass:structured.filter(r=>r.outcome==='TARGETED_PROBES_PASS').length,structuredProbes:structured.reduce((n,r)=>n+r.probes,0),structuredFailures:structured.reduce((n,r)=>n+r.failures.length,0),unprobedFormats:countBy(unknown,r=>String(r.format)),unprobedSchemas:countBy(unknown,r=>r.answerKeys.join('|')||'NO_KEYS')};
 console.log('EXTENDED_MARKING_AUDIT '+JSON.stringify(extensionSummary));
 // Compact exact-source diagnostics for the remaining 130 items.
 const pending=extended.rows.filter(r=>r.outcome!=='TARGETED_PROBES_PASS').map(r=>{
  const q=payloads.get(rowKey(r));
  return {id:r.id,source:r.source,payloadSHA256:r.payloadSHA256,subject:r.subject,format:r.format,kind:r.kind,outcome:r.outcome,prompt:q?.prompt,answer:q?.answer,tiles:q?.stimulus?.tiles,failures:r.failures.map(t=>({label:t.label,marker:t.marker,value:t.value,ok:t.ok,score:t.score,total:t.total,expected:t.expected,error:t.error}))};
 });
 save('remaining-marking-review.json',pending);
 for(const p of pending)console.log('PENDING_MARKING '+JSON.stringify(p));
 const {rehearseRemaining}=await import('../qa-staging/daily-coverage/remaining-130-rehearsal-20261205.mjs');
 const repairPlan=read('qa-staging/daily-coverage/remaining-130-repair-plan-20261205.json');
 const repairs=rehearseRemaining({plan:repairPlan,inventory:combinedInventory,payloads,markers:guardedMarkers});
 save('remaining-130-rehearsal.json',repairs.rows);save('remaining-130-rehearsal-summary.json',repairs.summary);
 console.log('REMAINING_REHEARSAL '+JSON.stringify(repairs.summary));
 if(repairs.summary.rows!==130||repairs.summary.failures!==0||repairs.summary.release!==0)throw Error('Remaining repair rehearsal failed');
 for(const row of repairs.rows.filter(r=>r.status==='TEST_NEEDS_REVIEW'||r.status==='HOLD_MARK_TOTAL_OR_METHOD'))console.log('REMAINING_REPAIR_HOLD '+JSON.stringify({id:row.id,kind:row.kind,status:row.status,sourceTotal:row.sourceTotal,model:row.model,actualResults:row.actualResults,failures:row.failures}));
 if(process.env.LUX_AUDIT_TRIAGE_ONLY==='1')process.exit(0);

 // Keep the original scenario denominator and release status until human
 // scope/marking policy and the actual UI have been verified.
 const {integrateMarkingEvidence}=await import('../qa-staging/daily-coverage/marking-evidence-intake-20261205.mjs');
 const linked=integrateMarkingEvidence({inventory:combinedInventory,extended,repairs,plan:repairPlan,hash,markerVersions:['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(path=>({path,sha256:sha(fs.readFileSync(path))})),guardVersion:sha(fs.readFileSync('qa-staging/daily-coverage/science-denial-guard-20261205.mjs')),repairVersion:hash(['qa-staging/daily-coverage/remaining-130-repair-plan-20261205.json','qa-staging/daily-coverage/remaining-130-rehearsal-20261205.mjs'].map(path=>sha(fs.readFileSync(path))))});
 save('exact-marking-evidence-ledger.json',linked.records);save('exact-marking-evidence-summary.json',linked.summary);
 console.log('MARKING_EVIDENCE_LINKED '+JSON.stringify(linked.summary));
 if(linked.summary.linked!==2315||linked.summary.release!==0)throw Error('Evidence binding failure');
 const verifiedNumeric=new Set(markingReview.numericPass.map(rowKey));
 const sim=runCoverageSimulation({...options,inventory:linked.rows.map(r=>verifiedNumeric.has(rowKey(r))?{...r,scenarioNumericVerified:true}:r),resolvedVersions:versionReview.resolved});
 const registerByKey=new Map(sim.register.map(r=>[rowKey(r),r]));
 const linkedRoutes=linked.records.filter(r=>r.scenarioOnlyRoutes.length).map(r=>({id:r.id,format:r.format,subject:r.subject,year:r.year,scenarioRoutes:registerByKey.get(rowKey(r))?.scenarioRoutes||[],release:'HOLD'}));
 const routed=linkedRoutes.filter(r=>r.scenarioRoutes.includes('standard'));
 if(routed.some(r=>r.scenarioRoutes.length!==1)||sim.register.some(r=>r.dailyEligible))throw Error('Recognition or release policy breach');
 save('structured-evidence-route-audit.json',linkedRoutes);
 console.log('LINKED_ROUTES '+JSON.stringify({eligibleForHypotheticalStandard:routed.length,byFormat:countBy(routed,r=>r.format),notRouted:linkedRoutes.length-routed.length,release:0}));
 const {replayStructuredPreview}=await import('../qa-staging/daily-coverage/structured-standard-preview-20261205.mjs');
 const previewReport=replayStructuredPreview({register:sim.register,inventory:linked.rows,payloads,hash,markers:guardedMarkers,extended});
 save('structured-standard-preview-replay.json',previewReport);
 console.log('STRUCTURED_STANDARD_PREVIEW '+JSON.stringify(previewReport));
 if(previewReport.questions!==routed.length||previewReport.productionCredit!==0)throw Error('Preview replay count or credit mismatch');


 save('daily-eligibility-register.json',sim.register);
 save('daily-coverage-simulation.json',sim.summary);
 save('daily-coverage-unreached.json',sim.unreached);
 save('daily-coverage-topics.json',sim.topics);
 console.log('COVERAGE_SIMULATION '+JSON.stringify(sim.summary));
