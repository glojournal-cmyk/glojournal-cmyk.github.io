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
const inventory=[],sourceStats={},warnings=[],topicRows=[],sourceHashes=new Map();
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
 row.vocabCandidate=kind==='native-topic'&&year===8&&['latin','french'].includes(subject)&&active(q)&&vocabularyQuestion({...q,topicId:topic},subject);
 row.mathScheduled=kind==='math-revised'&&mathCurrent.has(row.id);
 row.manifestPresent=year===8&&kind==='native-topic'?!!manifestIds.get(topic)?.has(row.id):null;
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
const countBy=(rows,key)=>Object.fromEntries([...rows.reduce((m,r)=>m.set(key(r),(m.get(key(r))||0)+1),new Map())].sort());
const summary={scope:'Source occurrences, not unique app questions or proof of runtime reachability; raw duplicates retained',commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),catalogDeclaredTopics:catalog.totals.topics,catalogActualTopics:catalog.topics.length,catalogTotals:catalog.totals,sourceFiles:Object.keys(sourceStats).length,occurrences:inventory.length,distinctRawIds:idGroups.size,missingIds:inventory.filter(r=>!r.id).length,duplicateRawIds:collisions.length,conflictingPayloadIds:collisions.filter(r=>r.distinctPayloads>1).length,byKind:countBy(inventory,r=>r.kind),bySubjectYear:countBy(inventory,r=>r.subject+' Y'+(r.year??'?')),byRouteStatus:countBy(inventory,r=>r.routeStatus),mathScheduledIds:mathCurrent.size,mathScheduledMatched:inventory.filter(r=>r.mathScheduled).length,topicCountDrift:topicRows.filter(r=>r.catalogCount!==r.sourceUniqueIds).length,academicApprovalProven:0,sourceStats,warnings,limitations:['Legacy inline vocabulary/question arrays and HTML/JS-generated assessment items are not extracted by this pass.','Special routes, Year 9 runtime merged catalogue, exam converters, actual selection and question credit not verified.','Same raw ID may be an intentional shared item or a collision; investigate payload differences, never silently merge.','No current exact-payload independent academic evidence imported; zero proven in this inventory is not zero approved in the project.','No learner records read; no coverage by actual attempts.']};
fs.mkdirSync(out,{recursive:true});
const save=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n');
save('summary.json',summary);save('question-inventory.json',inventory);save('duplicate-ids.json',collisions);save('topic-reconciliation.json',topicRows);
console.log(JSON.stringify({...summary,sourceStats:undefined},null,2));
if(!inventory.length||!raw.t?.length||!revisedQuestions.length)throw Error('Required inventory source empty');
