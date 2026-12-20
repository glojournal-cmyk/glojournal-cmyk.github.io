// Held Biology pilot only. This module cannot activate or award credit.
import {standardRotationContext,STANDARD_REVISIT_DAYS} from './daily-v3-standard-rotation-20261205.js';
export function eligibleBiologyPilotRows(rows,audit,state){
 const ctx=standardRotationContext(state);
 if(!Number.isFinite(ctx.today)||audit?.releaseAuthorized!==false||!Array.isArray(audit.evidence))return [];
 const entries=new Map(audit.evidence.map(e=>[e.id,e]));
 return rows.filter(q=>{
  const e=entries.get(q.id);
  if(!e||!Array.isArray(e.knownReleasedMatches)||!Array.isArray(q.rotationGroups)||
    JSON.stringify(e.originalRotationGroups)!==JSON.stringify(q.rotationGroups))return false;
  // Unmapped aliases are not proof of independent mastery. All rows remain held.
  const related=[q.id,...e.knownReleasedMatches.flatMap(x=>[...(x.ids||[]),...(x.originalIds||[])])];
  const concepts=[q.conceptId,...e.knownReleasedMatches.map(x=>x.conceptId)];
  if(concepts.some(c=>ctx.reservedConcepts.has(c)))return false;
  for(const id of new Set(related)){
    if(ctx.reservedIds.has(id)||(ctx.exposed.has(id)&&ctx.today-ctx.exposed.get(id)<STANDARD_REVISIT_DAYS))return false;
    const a=ctx.latest.get(id);
    // No new variant may mask a wrong result or an undated legacy correct.
    if(a?.correct===false||(ctx.seen.has(id)&&!a))return false;
  }
  return true;
 });
}

// Explicit QA adapter for the actual planner. It cannot return a live manifest
// or supply due/weakness/mastery routes; the bank and audit must both remain held.
export function prepareBiologyPilotManifest({bank,audit,nativeAudit,state,manifest,otherTasks=[],recoveryReservations=null}={}){
 if(!manifest||bank?.releaseAuthorized!==false||bank?.status!=='disabled'||audit?.releaseAuthorized!==false||
    !Array.isArray(bank.questions)||!Array.isArray(otherTasks)||!Array.isArray(audit.evidence)||
    nativeAudit?.releaseAuthorized!==false||!Array.isArray(nativeAudit.evidence)||
    nativeAudit.evidence.length!==bank.questions.length||new Set(nativeAudit.evidence.map(e=>e.id)).size!==bank.questions.length||
    (recoveryReservations&&recoveryReservations.ready!==true))return null;
 const day=state?.today;
 const combined={...state,daily:[...(state?.daily||[]),...otherTasks.map(t=>({...t,planDate:t.planDate||day}))]};
 const ctx=standardRotationContext(combined);
 const eligible=eligibleBiologyPilotRows(bank.questions,audit,combined).filter(q=>{
   const native=nativeAudit.evidence.find(e=>e.id===q.id);
   if(!native||!Array.isArray(native.matches)||native.matches.some(m=>!m.conceptId||!Array.isArray(m.ids)))return false;
   if(native.matches.some(m=>ctx.reservedConcepts.has(m.conceptId)||recoveryReservations?.concepts?.has(m.conceptId)||m.ids.some(id=>ctx.reservedIds.has(id)||recoveryReservations?.ids?.has(id)||(ctx.exposed.has(id)&&ctx.today-ctx.exposed.get(id)<STANDARD_REVISIT_DAYS)||ctx.latest.get(id)?.correct===false||(ctx.seen.has(id)&&!ctx.latest.get(id)))))return false;
   const e=audit.evidence.find(x=>x.id===q.id);
   if(!e)return false;
   const related=[q.id,...e.knownReleasedMatches.flatMap(x=>[...(x.ids||[]),...(x.originalIds||[])])];
   const concepts=[q.conceptId,...e.knownReleasedMatches.map(x=>x.conceptId)];
   return !related.some(id=>recoveryReservations?.ids?.has(id))&&!concepts.some(c=>recoveryReservations?.concepts?.has(c));
 });
 const conceptIds=new Set(),families=new Set(),groups=[];
 for(const q of eligible){
   if(!q.conceptId||!q.family||conceptIds.has(q.conceptId)||families.has(q.family))continue;
   conceptIds.add(q.conceptId);families.add(q.family);
   groups.push({conceptId:q.conceptId,ids:[q.id],label:q.prompt,expectedAnswer:q.answer.accepted[0],sessionFamily:q.family,rotationGroups:q.rotationGroups});
 }
 const entry={subject:'biology',year:9,topicId:bank.topicId,title:bank.title,academicQA:'approved',taughtVerified:true,qaHypothetical:true,concepts:groups};
 // Existing approved entries are unchanged. No fallback from the pilot if <10 remain.
 return {...manifest,year9Standard:[...(manifest.year9Standard||[]).filter(e=>e.topicId!==bank.topicId),...(groups.length>=10?[entry]:[])],
  year9Due:(manifest.year9Due||[]).filter(e=>e.topicId!==bank.topicId)};
}
