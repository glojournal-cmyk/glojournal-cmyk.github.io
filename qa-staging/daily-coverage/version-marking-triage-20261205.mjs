// Read-only reconciliation. Source preference is not proof of semantic equivalence.
const key=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const core=new Set(['native-topic','school-bundle','school-delta','released-assessment','math-revised']);
const count=(xs,k)=>Object.fromEntries([...xs.reduce((m,x)=>m.set(k(x),(m.get(k(x))||0)+1),new Map())].sort());
export function reconcileVersions({inventory,idGroups,conflicts,payloads,bundleMap,deltaMap,releasedMap,hash}){
 const rows=[],resolved=[];
 for(const c of conflicts.filter(c=>c.rawVariants>1)){
  const all=idGroups.get(c.id)||[];
  const primary=all.filter(r=>core.has(r.kind)&&r.active&&r.formal);
  const loaded=primary.filter(r=>{
   if(r.kind==='native-topic')return !(r.topicId?.includes('20260919')&&bundleMap.has(r.topicId));
   if(r.kind==='school-bundle')return r.topicId?.includes('20260919')&&bundleMap.has(r.topicId);
   if(r.kind==='school-delta')return deltaMap.has(r.topicId);
   if(r.kind==='released-assessment')return releasedMap.get(r.topicId)?.has(r.id);
   return r.kind==='math-revised';
  });
  // Preserve full answer (including modelAnswer), options, task, stimulus and feedback;
  // these may influence grading even when the earlier reduced fingerprints match.
  const signatures=all.map(r=>{
   const q=payloads.get(key(r));
   return q?hash({prompt:q.prompt??q.question??q.stem??null,answer:q.answer??null,format:r.format,stimulus:q.stimulus??null,options:q.options??q.choices??null,diagram:q.diagram??null,task:q.task??null,feedback:q.feedback??null,gradingRequires:q.gradingRequires??null,answerSupport:q.answerSupport??null,scope:r.scopeSHA256,policy:r.policySHA256}):null;
  });
  const exactMarkerInput=signatures.every(Boolean)&&new Set(signatures).size===1;
  const chosen=loaded.length===1?loaded[0]:null;
  const safe=!!chosen&&exactMarkerInput&&all.every(r=>r.active&&r.formal&&!r.guided&&!r.reviewOnly);
  const disposition=safe?'EXACT_MARKER_INPUT_SINGLE_LOADED_SOURCE':loaded.length>1?'MULTIPLE_CORE_LOAD_OCCURRENCES':!chosen?'NO_UNIQUE_CORE_LOADED_SOURCE':!exactMarkerInput?'CONTENT_OR_MARKING_DIFF_REVIEW':'POLICY_REVIEW';
  if(safe)resolved.push(chosen);
  rows.push({id:c.id,classification:c.classification,disposition,occurrences:all.length,coreActive:primary.length,loadedCore:loaded.length,exactMarkerInput,sourceCandidate:chosen?{source:chosen.source,payloadSHA256:chosen.payloadSHA256}:null,resolvedForHypothetical:safe,locations:c.locations,release:'HOLD'});
 }
 return {rows,resolved,summary:{differentVersionIds:rows.length,byDisposition:count(rows,r=>r.disposition),singleCoreSourceCandidates:rows.filter(r=>r.loadedCore===1).length,exactMarkerInput:rows.filter(r=>r.exactMarkerInput).length,resolvedHypothetical:resolved.length,release:0}};
}
// Reconstruct a legal tile arrangement from the actual finite tile multiset.
// No answer generation, no reordering beyond the stored key.
const tileCompact=v=>String(v).normalize('NFKC').replace(/\s+/g,'');
const tileCompare=v=>tileCompact(v).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function reconstructTiles(tiles,key){
 if(!Array.isArray(tiles)||!tiles.length||tiles.length>150||tiles.some(v=>typeof v!=='string'))return null;
 const target=tileCompact(key);
 if(tiles.map(tileCompact).join('').length!==target.length)return null;
 const groups=new Map(),blanks=[];
 for(const v of tiles){const t=tileCompact(v);if(!t){blanks.push(v);continue;}const a=groups.get(t)||[];a.push(v);groups.set(t,a);}
 let visits=0;const out=[];
 const walk=offset=>{
  if(++visits>10000)return false;
  if(offset===target.length)return out.length===tiles.length-blanks.length;
  for(const [t,remaining] of groups){
   if(!remaining.length||!target.startsWith(t,offset))continue;
   const v=remaining.pop();out.push(v);
   if(walk(offset+t.length))return true;
   out.pop();remaining.push(v);
  }
  return false;
 };
 return walk(0)?[...out,...blanks]:null;
}
export function auditMarkingRules({targetRows,payloads,markers,existingCases,unitPolicy='legacy',structuredUI=false}){
 const rows=[],numericPass=[];
 const numericPolicy=[];
 if(!['legacy','schema-aware'].includes(unitPolicy))throw Error('Invalid unit policy');
 const judge=(q,subject,value,expected,extra={},label='')=>markers.map((mark,i)=>{try{
  const v=mark({...q,feedback:q.feedback||{short:''},stimulus:q.stimulus||{}},String(value),subject,extra);
  const full=v.ok===true&&!v.reviewOnly&&Number(v.score)>=Number(v.total||1);
  const pass=expected?full:v.ok!==true&&!full;
  return {marker:i,value:String(value),extra,label,expected,ok:v.ok===true,score:v.score??null,total:v.total??null,reviewOnly:!!v.reviewOnly,pass};
 }catch(e){return {marker:i,value:String(value),label,expected,pass:false,error:e.message};}});
 for(const r of targetRows){
  const q=payloads.get(key(r)),a=q?.answer||{},trials=[];
  const curated=existingCases[r.id];
  const finiteNumeric=q?.format==='calculation'&&typeof a.value==='number'&&Number.isFinite(a.value)&&!a.requiredGroups?.length&&!a.markPoints?.length&&(!a.units||Array.isArray(a.units)&&a.units.every(v=>typeof v==='string'));
  let kind='UNSUPPORTED_OR_OPEN_RESPONSE';
  const probe=(v,yes,extra={},label='')=>trials.push(...judge(q,r.subject,v,yes,extra,label));
  if(q&&curated){kind='EXISTING_CURATED_REGRESSION';for(const v of curated.pos||[])probe(v,true,{},'curated positive');for(const v of curated.neg||[])probe(v,false,{},'curated negative');}
  if(q&&finiteNumeric){
   kind=curated?'NUMERIC_PLUS_CURATED':'NUMERIC_SCHEMA';
   const unit=a.units?.[0]||'',p=String(a.value)+(unit?' '+unit:'');
   numericPolicy.push({id:r.id,source:r.source,prompt:q.prompt,units:a.units||[],unitInPrompt:a.unitInPrompt===true,requireRequestedUnit:a.requireRequestedUnit===true,checkFinalQuantity:a.checkFinalQuantity===true,unitlessExpectedBySchema:a.unitInPrompt===true});
   const delta=Math.max(1,Math.abs(a.value)*.1,(Number(a.tolerance)||0)*4,0.001);
   const wrong=String(a.value+delta)+(unit?' '+unit:'');
   probe(p,true,{},'exact stored number/unit');probe(wrong,false,{},'outside tolerance');
   probe('',false,{},'blank');probe('not a number',false,{},'non-numeric');
   if(unit){probe(String(a.value)+' invalidunit',false,{},'wrong unit');probe(String(a.value),unitPolicy==='schema-aware'&&a.unitInPrompt===true,{},'missing unit');}
   // Two contradictory values are not an unambiguous final response.
   probe(p+'; '+wrong,false,{},'contradictory two values');
   probe('not '+p,false,{},'negated answer');
  }else if(q&&a.requiredGroups?.length&&a.requiredGroups.every(g=>Array.isArray(g.alternatives)&&typeof g.alternatives[0]==='string')){
   kind=curated?'GROUPS_PLUS_CURATED':'REQUIRED_GROUPS';
   const parts=a.requiredGroups.map(g=>g.alternatives[0]);
   const sep=q.format==='unordered_set'?'; ':'\n';
   probe(parts.join(sep),true,{},'all stored groups');
   probe('',false,{},'blank');probe('unrelated answer 987zx',false,{},'junk');
   if(parts.length>1)for(let i=0;i<parts.length;i++)probe(parts.filter((_,j)=>i!==j).join(sep),false,{},'missing group '+i);
   probe(parts.join(sep)+sep+'unrelated answer 987zx',false,{},'extraneous answer');
  }else if(q&&a.markPoints?.length&&a.markPoints.every(v=>typeof v==='string')){
   kind=curated?'RUBRIC_PLUS_CURATED':'SEMANTIC_RUBRIC';
   probe(a.markPoints.join('; '),true,{},'stored rubric points');
   probe('',false,{},'blank');probe('unrelated answer 987zx',false,{},'junk');
   // Negating the exact stored points is an adversarial diagnostic, not a new answer key.
   if(a.markPoints.every(p=>!/\b(no|not|never|without|cannot|can't)\b/i.test(p)))probe(a.markPoints.map(v=>'It is not true that '+v).join('; '),false,{},'negated rubric');
  }else if(q&&!curated){
   if(a.pairs?.length)kind='MATCHING_UI_ROUTE';
   else if(a.labelMap)kind='DIAGRAM_UI_ROUTE';
   else if(a.categories)kind='SORTING_UI_ROUTE';
   else if(a.modelAnswer)kind='MODEL_ANSWER_REVIEW';
  }
  // Marker-level replay of legal structured selections; not browser acceptance.
  if(structuredUI&&q&&!trials.length){
   let pairs=null;
   if(q.format==='matching'&&Array.isArray(a.pairs)&&a.pairs.length&&a.pairs.every(p=>typeof p.left==='string'&&typeof p.right==='string')&&new Set(a.pairs.map(p=>p.left)).size===a.pairs.length)pairs=Object.fromEntries(a.pairs.map(p=>[p.left,p.right]));
   if(q.format==='diagram_label'&&a.labelMap&&Object.values(a.labelMap).every(v=>typeof v==='string'))pairs={...a.labelMap};
   if(q.format==='sorting'&&a.categories&&Object.values(a.categories).every(v=>Array.isArray(v)&&v.every(w=>typeof w==='string'))){
    const entries=Object.entries(a.categories).flatMap(([c,v])=>v.map(w=>[w,c]));
    if(new Set(entries.map(e=>e[0])).size===entries.length)pairs=Object.fromEntries(entries);
   }
   if(pairs&&Object.keys(pairs).length){
    const keys=Object.keys(pairs),values=Object.values(pairs);
    kind='STRUCTURED_UI_'+q.format.toUpperCase();
    probe('',true,{pairs},'all structured selections');
    probe('',false,{pairs:{}},'empty structured selections');
    for(const k of keys){const omit={...pairs};delete omit[k];probe('',false,{pairs:omit},'missing structured selection');}
    for(const k of keys){const other=values.find(v=>v!==pairs[k]);if(other!==undefined)probe('',false,{pairs:{...pairs,[k]:other}},'wrong structured selection');}
   }
  }
  if(structuredUI&&q&&!trials.length&&q.format==='word_tiles'){
   kind='WORD_TILE_RECONSTRUCTION_REQUIRED';
   const tiles=reconstructTiles(q.stimulus?.tiles,a.accepted?.[0]);
   if(tiles&&a.accepted?.length){
    kind='STRUCTURED_UI_WORD_TILES';
    const submit=(ts,yes,label)=>probe(ts.join(''),yes,{tiles:ts},label);
    submit(tiles,true,'correct complete tile arrangement');
    submit([],false,'empty tile arrangement');
    const ix=tiles.findIndex(t=>/[\p{L}\p{N}]/u.test(t));
    if(ix>=0){
     const omitted=tiles.filter((_,i)=>i!==ix);
     if(!a.accepted.some(v=>tileCompare(v)===tileCompare(omitted.join(''))))submit(omitted,false,'missing tile');
    }
    let wrong=null;
    for(let i=0;i<tiles.length&&!wrong;i++)for(let j=i+1;j<tiles.length;j++){
     if(tileCompare(tiles[i])===tileCompare(tiles[j]))continue;
     const swapped=[...tiles];[swapped[i],swapped[j]]=[swapped[j],swapped[i]];
     if(!a.accepted.some(v=>tileCompare(v)===tileCompare(swapped.join('')))){wrong=swapped;break;}
    }
    if(wrong)submit(wrong,false,'incorrect tile order');
   }
  }
  if(structuredUI&&q&&!trials.length&&q.format==='listen_type'&&Array.isArray(a.accepted)&&a.accepted.length&&a.accepted.every(v=>typeof v==='string'&&v.trim())){
   kind='LISTEN_TYPE_MARKER_ONLY';
   for(const v of a.accepted)probe(v,true,{},'stored listening transcription');
   probe('',false,{},'blank listening transcription');
   probe('unrelated answer 987zx',false,{},'wrong listening transcription');
  }
  const failures=trials.filter(t=>!t.pass),outcome=!trials.length?'NO_EXECUTABLE_PROBE':failures.length?'PROBE_NEEDS_REVIEW':'TARGETED_PROBES_PASS';
  // Never auto-release from generated tests. Numeric tests can support a
  // hypothetical pool only after all probes pass, and exact academic QA is still absent.
  if(finiteNumeric&&outcome==='TARGETED_PROBES_PASS')numericPass.push(r);
  rows.push({id:r.id,source:r.source,payloadSHA256:r.payloadSHA256,subject:r.subject,year:r.year,topicId:r.topicId,format:r.format,answerKeys:Object.keys(a).sort(),kind,outcome,curatedCase:!!curated,probes:trials.length,failures,trials,release:'HOLD'});
 }
 return {rows,numericPass,numericPolicy,summary:{unitPolicy,structuredUI,unitInPromptRows:numericPolicy.filter(r=>r.unitInPrompt).length,targetOccurrences:rows.length,uniqueIds:new Set(rows.map(r=>r.id)).size,byKind:count(rows,r=>r.kind),byOutcome:count(rows,r=>r.outcome),curatedOccurrences:rows.filter(r=>r.curatedCase).length,probes:rows.reduce((n,r)=>n+r.probes,0),failedProbes:rows.reduce((n,r)=>n+r.failures.length,0),failureByLabel:count(rows.flatMap(r=>r.failures),r=>r.label),numericHypotheticalPass:numericPass.length,release:0}};
}
