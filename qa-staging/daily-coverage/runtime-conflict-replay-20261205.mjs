// Replay the checked-in catalogue and topic loader, with a local read-only fetch.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {applyStudyNoteUpdates,releasedStudyNote} from '../../assets/study-content-20260930.js';
const corePath='assets/index-BLVOhKhN.core.js';
const count=(xs,key)=>Object.fromEntries([...xs.reduce((m,x)=>m.set(key(x),(m.get(key(x))||0)+1),new Map())].sort());
const idKey=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const supported=new Set(['typed_exact','typed_short','typed_equivalent','controlled_translation','spelling_restore','mc_single']);
const sha=b=>createHash('sha256').update(b).digest('hex');
const coreKinds=new Set(['native-topic','school-bundle','school-delta','released-assessment']);
const signature=(q,hash)=>hash({id:q.id,prompt:q.prompt,format:q.format,answer:q.answer,stimulus:q.stimulus??{},options:q.options??[],gradingRequires:q.gradingRequires??null,answerSupport:q.answerSupport??null});
export async function replayConflictLoader({inventory,conflicts,payloads,hash,markers,scopeOpen}){
 const core=fs.readFileSync(corePath,'utf8'),start=core.indexOf('async function loadSchoolY9Bundle_20260919(){'),end=core.indexOf('function EC(e,t)',start);
 if(start<0||end<start)throw Error('Loader anchor changed');
 const chunk=core.slice(start,end);
 const requests=[],errors=[];
 const root=process.cwd();
 const localFetch=async url=>{
  const u=new URL(String(url),'https://scholar.invalid');
  if(u.origin!=='https://scholar.invalid'||!/^\/(?:content|assessment)\//.test(u.pathname))throw Error('Unexpected loader URL '+u.pathname);
  const p=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(!p.startsWith(root+path.sep))throw Error('Invalid local path');
  requests.push(u.pathname);
  return fs.existsSync(p)?new Response(fs.readFileSync(p),{status:200}):new Response('',{status:404});
 };
 const oldFetch=globalThis.fetch,oldError=console.error;
 const fixedDate=class extends Date{constructor(...args){super(...(args.length?args:['2026-12-05T12:00:00Z']));}static now(){return Date.parse('2026-12-05T12:00:00Z');}};
 const factory=new Function('fetch','applyStudyNoteUpdates','releasedStudyNote','Date','console','let bC=null,xC=new Map,SC=new Set,schoolY9BundlePromise_20260919=null;'+chunk+';return {catalog:CC,load:TC,bundle:loadSchoolY9Bundle_20260919,delta:loadSchool20260926,convertExam:examReleaseQuestion};');
 const loader=factory(localFetch,applyStudyNoteUpdates,releasedStudyNote,fixedDate,{error:(...args)=>errors.push(args.map(String).join(' '))});
 const rows=[],resolved=[],preview=[];
 const grouped=new Map();for(const r of inventory){const a=grouped.get(r.id)||[];a.push(r);grouped.set(r.id,a);}
 const scope=new Set(scopeOpen);
 try{
  globalThis.fetch=localFetch;console.error=(...args)=>errors.push(args.map(String).join(' '));
  const catalog=await loader.catalog(),topicMeta=new Map(catalog.topics.map(t=>[t.topicId,t]));
  const topics=[...new Set(conflicts.filter(c=>c.rawVariants>1).flatMap(c=>(grouped.get(c.id)||[]).filter(r=>coreKinds.has(r.kind)&&topicMeta.has(r.topicId)).map(r=>r.topicId)))].sort();
  const loaded=new Map(),loadErrors=[];
  for(const topic of topics){try{loaded.set(topic,await loader.load(topic));}catch(e){loadErrors.push({topic,error:String(e)});}}
  const bundle=await loader.bundle();
  for(const conflict of conflicts.filter(c=>c.rawVariants>1)){
   const variants=grouped.get(conflict.id)||[];
   const topicIds=[...new Set(variants.filter(r=>coreKinds.has(r.kind)&&topicMeta.has(r.topicId)).map(r=>r.topicId))];
   const actual=topicIds.flatMap(t=>(loaded.get(t)?.questions||[]).filter(q=>q.id===conflict.id).map(q=>({topicId:t,q})));
   const active=actual.filter(({q})=>q.status==='enabled'&&q.formal!==false&&!q.answer?.reviewOnly&&!q.answer?.practiceFeedbackOnly&&!q.guided&&!q.assisted&&q.counts_as_independent!==false);
   let disposition='NO_ACTIVE_TOPIC_OCCURRENCE',chosen=null,tests=[],sameContent=false;
   if(topicIds.some(t=>!loaded.has(t)))disposition='LOADER_ERROR';
   else if(active.length>1)disposition='MULTIPLE_ACTIVE_TOPIC_OCCURRENCES';
   else if(active.length===1){
    const {q,topicId}=active[0];
    const qsig=signature(q,hash);
    const matching=variants.filter(r=>{
     if(!coreKinds.has(r.kind)||r.topicId!==topicId||!r.active||!r.formal)return false;
     const p=payloads.get(idKey(r));if(!p)return false;
     if(r.kind==='school-bundle'){
      if(!topicId.includes('20260919'))return false;
      const b=bundle.get(topicId)?.questions.find(z=>z.id===q.id);
      return !!b&&signature(b,hash)===qsig&&hash(p.answer)===hash(b.answer)&&p.prompt===b.prompt;
     }
     if(r.kind==='released-assessment'){
      const converted=loader.convertExam(p,{subject:r.subject,topicId:r.topicId,title:topicMeta.get(topicId)?.title});
      return signature(converted,hash)===qsig;
     }
     if(r.kind==='native-topic'&&topicId.includes('20260919')&&bundle.has(topicId))return false;
     return signature(p,hash)===qsig;
    });
    if(matching.length!==1)disposition='SOURCE_MATCH_NOT_UNIQUE';
    else{
     chosen=matching[0];
     const p=payloads.get(idKey(chosen)),accepted=q.answer?.accepted;
     // A selected runtime source is not necessarily semantically equivalent to copies.
     sameContent=variants.every(r=>{const z=payloads.get(idKey(r));return z&&z.prompt===q.prompt&&hash(z.answer)===hash(q.answer)&&z.format===q.format&&r.subject===chosen.subject&&r.year===chosen.year&&r.topicId===chosen.topicId;});
     if(scope.has(chosen.id))disposition='CURRICULUM_HOLD';
     else if(!supported.has(q.format)||!Array.isArray(accepted)||!accepted.length||accepted.some(a=>typeof a!=='string'||!a.trim())||q.answer?.manualReviewFallback||q.gradingRequires)disposition='UNIQUE_RUNTIME_SOURCE_COMPLEX_MARKING';
     else if(q.format==='mc_single'&&(!Array.isArray(q.options)||q.options.length<2||!accepted.every(a=>q.options.includes(a))))disposition='UNIQUE_RUNTIME_SOURCE_MC_OPTIONS_REVIEW';
     else{
      const probes=[...accepted.map(value=>({value,expected:true})),{value:'',expected:false},{value:'unrelated response 987zx',expected:false},...accepted.slice(0,3).map(value=>({value:value+'; unrelated response 987zx',expected:false}))];
      if(q.format==='mc_single')for(const value of q.options.filter(v=>!accepted.includes(v)))probes.push({value,expected:false});
      tests=probes.flatMap(t=>markers.map((mark,i)=>{try{const v=mark({...q,feedback:q.feedback||{short:''},stimulus:q.stimulus||{}},t.value,chosen.subject,{});const ok=v.ok===true&&!v.reviewOnly&&Number(v.score)>=Number(v.total||1);return {...t,marker:i,pass:ok===t.expected,ok};}catch(e){return {...t,marker:i,pass:false,error:String(e)};}}));
      disposition=tests.some(t=>!t.pass)?'UNIQUE_RUNTIME_SOURCE_MARKER_REVIEW':'UNIQUE_RUNTIME_SOURCE_MARKER_PROBED';
      // Never transfer historical credit or silently merge changed versions.
      // This is a standalone no-credit preview of the selected exact runtime payload.
      if(disposition==='UNIQUE_RUNTIME_SOURCE_MARKER_PROBED')preview.push({id:q.id,source:chosen.source,sourcePayloadSHA256:chosen.payloadSHA256,runtimePayloadSHA256:hash(q),subject:chosen.subject,year:chosen.year,topicId,format:q.format,question:q,tests,release:'HOLD',dailyEligible:false});
     }
     resolved.push({id:chosen.id,source:chosen.source,payloadSHA256:chosen.payloadSHA256,runtimePayloadSHA256:hash(q),topicId,subject:chosen.subject,year:chosen.year,disposition,historyTransfer:false,release:'HOLD'});
    }
   }
   rows.push({id:conflict.id,classification:conflict.classification,variantCount:variants.length,actualTopicOccurrences:actual.length,activeTopicOccurrences:active.length,topicIds,disposition,source:chosen?.source??null,payloadSHA256:chosen?.payloadSHA256??null,sameContent,probes:tests.length,failures:tests.filter(t=>!t.pass),release:'HOLD',historyTransfer:false});
  }
  return {rows,resolved,preview,summary:{loaderSHA256:sha(core),topicsRequested:topics.length,topicsLoaded:loaded.size,loadErrors,loaderErrors:errors,requests:requests.length,conflictIds:rows.length,byDisposition:count(rows,r=>r.disposition),uniqueRuntimeSourceMatched:resolved.length,markerProbedPreview:preview.length,previewBySubject:count(preview,r=>r.subject),probes:rows.reduce((n,r)=>n+r.probes,0),failedProbes:rows.reduce((n,r)=>n+r.failures.length,0),sameContent:rows.filter(r=>r.sameContent).length,release:0,scope:'Actual extracted CC/TC and exam converters executed with local read-only fetch, fixed date; no browser, alternate routes, learner records, historical ID equivalence or formal release.'}};
 }finally{globalThis.fetch=oldFetch;console.error=oldError;}
}
