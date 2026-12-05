// Read-only reconstruction of the checked-in vocabulary constructor and legacy bank literals.
// No application bundle execution, learner data, browser storage or production changes.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {year9DailyVocabulary} from '../../assets/daily-vocab-y9-20261021.js';
import {frenchY9PracticeVocab} from '../../assets/french-y9-practice-vocab.js';
const core='assets/index-BLVOhKhN.core.js',vocab='assets/daily-vocab-20261003.js';
const sha=x=>createHash('sha256').update(x).digest('hex');
const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
const hash=v=>sha(JSON.stringify(stable(v)));
const text=fs.readFileSync(core,'utf8');
// JSON-only parser for the actual inline word arrays. Never evaluate the minified bundle.
function extractJSONList(name){
 const m=new RegExp('\\b'+name+'\\s*=\\s*\\[').exec(text);if(!m)throw Error('Missing inline '+name);
 let start=text.indexOf('[',m.index),depth=0,inString=false,escape=false;
 for(let i=start;i<text.length;i++){
  const c=text[i];
  if(inString){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')inString=false;continue;}
  if(c==='"')inString=true;else if(c==='[')depth++;else if(c===']'&&!--depth){return JSON.parse(text.slice(start,i+1));}
 }
 throw Error('Unterminated list '+name);
}
export async function auditVocabulary(){
 const old={latin:extractJSONList('XS'),french:extractJSONList('WS'),english:extractJSONList('uC')};
 const source=fs.readFileSync(vocab,'utf8');
 const hook='  // Keep legacy word-to-question history, including results saved on older iPads.';
 if(source.split(hook).length!==2)throw Error('Vocabulary constructor hook changed');
 const mod=source.replace("'./latin-vocabulary-booklet-20261023.js'",JSON.stringify(pathToFileURL(path.resolve('assets/latin-vocabulary-booklet-20261023.js')).href))
 .replace(hook,'  return [...words].map(([concept,variants])=>({concept,variants}));\n'+hook);
 const {selectDailyVocabulary}=await import('data:text/javascript;base64,'+Buffer.from(mod).toString('base64'));
 const records=[],groups=[],excluded=[],rawSources=[];
 const native=[];
 for(const name of fs.readdirSync('content/topics').filter(x=>x.endsWith('.json')).sort()){
  const file='content/topics/'+name,bank=JSON.parse(fs.readFileSync(file,'utf8'));
  if(bank.year!==8||!['latin','french'].includes(bank.subject)||bank.status==='disabled')continue;
  for(const q of bank.questions||[])if(q.status==='enabled'&&q.formal!==false&&!q.preview&&!q.disabled)native.push({...q,subject:bank.subject,topicId:bank.topicId||q.topicId});
 }
 for(const subject of ['latin','french']){
  const legacy=old[subject];const y9=year9DailyVocabulary(subject,frenchY9PracticeVocab);
  const built=selectDailyVocabulary({subject,items:native.filter(q=>q.subject===subject),year9Items:y9,legacyVocabulary:legacy,day:'2026-12-06',topicLearning:{}});
  const included=new Set(),allVariants=new Set();
  for(const g of built){
   const canonical=g.variants.some(q=>q._bookletCanonical)?g.variants.filter(q=>q._bookletCanonical):g.variants;
   const typed=canonical.filter(q=>q.format!=='mc_single');const preferred=typed.length?typed:canonical;
   const ids=new Set(preferred.map(q=>q.id));
   groups.push({subject,concept:g.concept,year:g.concept.includes('-y9-vocab-')?9:8,allVariantIds:g.variants.map(q=>q.id),preferredVariantIds:[...ids]});
   for(const q of g.variants){
    allVariants.add(q.id);
    if(!ids.has(q.id)){excluded.push({id:q.id,subject,concept:g.concept,reason:'CANONICAL_OR_TYPED_PREFERENCE'});continue;}
    included.add(q.id);
    const generated=q.id.startsWith('daily-');
    records.push({id:q.id,subject,year:g.concept.includes('-y9-vocab-')?9:8,topicId:q.topicId,conceptId:g.concept,originalConceptId:q.conceptId,source:generated?vocab:'native-topic',kind:generated?'generated-vocab-route':'native-vocab-route',sourceSHA256:generated?hash([sha(source),sha(text),sha(fs.readFileSync('assets/latin-vocabulary-booklet-20261023.js')),sha(fs.readFileSync('assets/daily-vocab-y9-20261021.js')),sha(fs.readFileSync('assets/french-y9-practice-vocab.js'))]):null,payloadSHA256:hash(q),format:q.format,status:q.status,formal:q.formal!==false,active:q.status==='enabled',finiteKey:Array.isArray(q.answer?.accepted)&&q.answer.accepted.length>0,hasMarking:true,reviewOnly:!!q.answer?.reviewOnly||!!q.answer?.practiceFeedbackOnly,guided:false,vocabCandidate:true,routeStatus:'VOCAB_CONSTRUCTOR_CANDIDATE_NOT_APPROVED',generated,dailyEligible:false});
   }
  }
  for(const q of y9)if(!allVariants.has(q.id))excluded.push({id:q.id,subject,concept:q.conceptId,reason:'CONSTRUCTOR_FILTER_OR_OLDER_WORD_DUPLICATE'});
  for(const q of legacy)rawSources.push({id:q.id,subject,year:Number(q.year??8),topic:q.topic,source:core,sourceSHA256:sha(text),payloadSHA256:hash(q),legacyGeneratedId:'daily-'+subject+'-legacy-'+q.id,generatedReachable:included.has('daily-'+subject+'-legacy-'+q.id),classification:'LEGACY_WORD_SOURCE_NOT_SEPARATE_DAILY_QUESTION'});
 }
 for(const q of old.english)rawSources.push({id:q.id,subject:'english',year:null,topic:q.topic,source:core,sourceSHA256:sha(text),payloadSHA256:hash(q),classification:'ENGLISH_LEXICAL_SOURCE_NO_V3_VOCAB_SLOT'});
 const count=(xs,k)=>Object.fromEntries([...xs.reduce((m,x)=>m.set(k(x),(m.get(k(x))||0)+1),new Map())].sort());
 const seen=new Set();for(const r of records){if(seen.has(r.id))throw Error('Duplicate reconstructed vocabulary ID: '+r.id);seen.add(r.id);}
 return {records,groups,excluded,rawSources,summary:{legacyRows:count(rawSources,r=>r.subject),legacyGeneratedReachable:rawSources.filter(r=>r.generatedReachable).length,frenchY9PracticeSourceRows:frenchY9PracticeVocab.length,nativeInputRows:native.length,wordConcepts:count(groups,r=>r.subject+' Y'+r.year),preferredQuestionIds:count(records,r=>r.subject+' Y'+r.year),generatedQuestionIds:records.filter(r=>r.generated).length,excludedVariants:count(excluded,r=>r.reason),scope:'Constructor reconstruction with all native enabled topics and empty history/learning flags; no actual taught scope, browser, live runtime override, or individual approval verified.'}};
}
