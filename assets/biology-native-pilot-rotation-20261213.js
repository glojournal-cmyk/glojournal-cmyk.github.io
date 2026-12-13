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
