// Technical evidence intake: exact identity, no production approval.
const identity=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const count=(rows,f)=>Object.fromEntries([...rows.reduce((m,r)=>m.set(f(r),(m.get(f(r))||0)+1),new Map())].sort());
const structured=new Set(['STRUCTURED_UI_MATCHING','STRUCTURED_UI_SORTING','STRUCTURED_UI_WORD_TILES']);
export function integrateMarkingEvidence({inventory,extended,repairs,plan,hash,markerVersions,guardVersion,repairVersion}){
 const inv=new Map(inventory.map(r=>[identity(r),r]));
 const pending=new Map(plan.records.map(r=>[r.id,r]));
 const results=new Map(repairs.rows.map(r=>[r.id,r]));
 if(results.size!==130||pending.size!==130||extended.rows.length!==2315||new Set(extended.rows.map(identity)).size!==2315)throw Error('Evidence cardinality drift');
 const records=[];
 for(const e of extended.rows){
  const row=inv.get(identity(e));if(!row)throw Error('Missing exact inventory identity '+e.id);
  const repair=results.get(e.id),proposal=pending.get(e.id);
  if((e.outcome==='TARGETED_PROBES_PASS')===!!repair)throw Error('Repair overlap or omission '+e.id);
  if(repair&&(!proposal||identity(proposal)!==identity(e)||repair.sourcePayloadSHA256!==e.payloadSHA256||repair.failures?.length))throw Error('Stale repair result '+e.id);
  let tier,previewRoutes=[],testedPayloadSHA256=e.payloadSHA256,requires=[];
  if(repair){
   if(repair.status==='MANUAL_HOLD_VERIFIED'){tier='MANUAL_HOLD';requires=['HUMAN_MARKING'];}
   else if(repair.status!=='TARGETED_REHEARSAL_PASS')throw Error('Unverified repair '+e.id);
   else if(repair.proposedQuestion){tier='REVISED_PAYLOAD_TESTED';testedPayloadSHA256=hash(repair.proposedQuestion);requires=['CONTENT_REVISION_APPROVAL','PREVIEW_ADAPTER_INSTALL'];}
   else if(repair.changed){tier='CUSTOM_ADAPTER_REHEARSAL';requires=['PREVIEW_ADAPTER_INSTALL','ADAPTER_REVIEW'];}
   else {tier='EXISTING_STRUCTURED_MARKER_PROBED';requires=['ACTUAL_UI_ROUTE_TEST'];}
  }else{
   if(e.failures.length||!e.probes)throw Error('Invalid pass '+e.id);
   if(structured.has(e.kind)){tier='EXISTING_STRUCTURED_MARKER_PROBED';requires=['ACTUAL_UI_ROUTE_TEST'];previewRoutes=['standard'];}
   else if(e.kind==='LISTEN_TYPE_MARKER_ONLY'){tier='LISTENING_TEXT_ONLY';requires=['AUDIO_CONTENT_AND_PLAYBACK_TEST'];}
   else if(e.kind.includes('NUMERIC')){tier='NUMERIC_SCHEMA_PROBED';requires=['UNIT_AND_MARK_TOTAL_REVIEW'];}
   else {tier='INDICATIVE_RUBRIC_PROBED';requires=['SEMANTIC_AND_PARTIAL_MARK_REVIEW'];}
  }
  // Only unchanged structured items enter the new hypothetical standard route.
  // Recognition is never independent Mastery evidence; audio and rubric items remain excluded.
  if(row.reviewOnly||row.guided||!row.active||!row.formal||row.status!=='enabled'||row.vocabSuppressed)previewRoutes=[];
  records.push({id:row.id,source:row.source,sourceSHA256:row.sourceSHA256,payloadSHA256:row.payloadSHA256,testedPayloadSHA256,subject:row.subject,year:row.year,topicId:row.topicId,conceptId:row.conceptId,format:row.format,tier,probeCount:repair?repair.tests.length:e.probes,markerVersions,guardVersion,repairVersion:repair?repairVersion:null,requires:[...requires,'INDEPENDENT_ACADEMIC_APPROVAL','TAUGHT_SCOPE_VERIFICATION','PRODUCTION_ROUTE_AND_DEVICE_ACCEPTANCE'],scenarioOnlyRoutes:previewRoutes,academic:'NOT_INDEPENDENTLY_RELEASE_VERIFIED',curriculum:'NOT_TAUGHT_VERIFIED',marking:'TARGETED_TEST_EVIDENCE_ONLY',runtime:'NOT_VERIFIED',dailyEligible:false,release:'HOLD'});
 }
 const ledger=new Map(records.map(r=>[identity(r),r]));
 const rows=inventory.map(r=>{
  const e=ledger.get(identity(r));return e?{...r,scenarioStructuredVerified:e.scenarioOnlyRoutes.includes('standard'),technicalEvidenceTier:e.tier,technicalEvidencePayloadSHA256:e.testedPayloadSHA256,technicalEvidenceProbes:e.probeCount}:r;
 });
 return {records,rows,summary:{linked:records.length,byTier:count(records,r=>r.tier),unchangedStructuredScenarioCandidates:records.filter(r=>r.scenarioOnlyRoutes.length).length,manualHolds:records.filter(r=>r.tier==='MANUAL_HOLD').length,changedPayloads:records.filter(r=>r.payloadSHA256!==r.testedPayloadSHA256).length,technicalOnly:records.filter(r=>r.dailyEligible===false).length,release:0}};
}
