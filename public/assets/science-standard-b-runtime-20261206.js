// Science Standard B integration. No ordinary-practice fallback and no storage writes.
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
import {validateApprovedDailySlots} from './daily-approved-slot-evidence-20261206.js?runtime=a165202612310001';
import {standardRotationContext,rankStandardGroups,STANDARD_REVISIT_DAYS} from './daily-v3-standard-rotation-20261205.js';

export function scienceStandardGroups(entry,state,entries,quota=10,reserved=new Set()){
  if(!entry?.scienceStandardB||reserved.has(entry.topicId))return [];
  const ctx=standardRotationContext(state);
  const excluded=new Set();
  const families=new Map();
  for(const e of entries||[]){
    if(e.scienceStandardB!==true)continue;
    for(const g of e.concepts||[]){
      if(!families.has(g.conceptId))families.set(g.conceptId,new Set());
      const aliases=families.get(g.conceptId);
      for(const id of g.ids||[]){aliases.add(id);if(g.originalById?.[id])aliases.add(g.originalById[id]);}
    }
  }
  for(const g of entry.concepts||[]){
    const own=new Set(g.ids);
    for(const id of families.get(g.conceptId)||[]){
      if(own.has(id))continue;
      const seen=ctx.exposed.get(id);
      const attempt=ctx.latest.get(id);
      // A different topic or older version cannot bypass the seven-day interval.
      if(ctx.reservedIds.has(id)||(Number.isFinite(seen)&&ctx.today-seen<STANDARD_REVISIT_DAYS)||
        (attempt&&attempt.correct===false&&id!==g.originalById?.[g.ids[0]])){
        excluded.add(g.conceptId);break;
      }
    }
  }
  const ranked=rankStandardGroups(entry,ctx,excluded,{allowDueWrong:true});
  const usedFamilies=new Set(),chosen=[];
  for(const g of ranked){
    const family=g.sessionFamily||g.conceptId;
    if(usedFamilies.has(family))continue;
    usedFamilies.add(family);chosen.push(g);
    if(chosen.length===quota)break;
  }
  return chosen.length===quota?chosen:[];
}
// Only the actual published release can use the parent-approved shortage fallback.
// Keep the exact runtime payload pins, same-day alias/family reservations and
// distinct session families. The usual seven-day rotation remains first choice.
export function reuseReleasedScienceGroups(entries,state,quota=10,reserved=new Set(),last=new Map()){
 const ctx=standardRotationContext(state);
 if(!Number.isFinite(ctx.today))return null;
 const families=new Map(),aliases=new Map();
 for(const entry of RELEASED_SCIENCE_STANDARD_B)for(const g of entry.concepts||[]){
  if(!families.has(g.conceptId))families.set(g.conceptId,new Set());
  const ids=families.get(g.conceptId);
  for(const id of g.ids||[]){ids.add(id);if(g.originalById?.[id])ids.add(g.originalById[id]);}
  if(!aliases.has(g.sessionFamily||g.conceptId))aliases.set(g.sessionFamily||g.conceptId,new Set());
  aliases.get(g.sessionFamily||g.conceptId).add(g.conceptId);
 }
 const choices=[];
 for(const entry of entries||[]){
  const published=RELEASED_SCIENCE_STANDARD_B.find(e=>e.topicId===entry.topicId&&e.subject===entry.subject&&e.releaseId===entry.releaseId);
  if(!published||entry.scienceStandardB!==true||entry.academicQA!=='approved'||entry.taughtVerified!==true||reserved.has(entry.topicId))continue;
  const ranked=[];
  for(const g of entry.concepts||[]){
   const source=published.concepts.find(x=>x.conceptId===g.conceptId);
   if(!source||JSON.stringify(source)!==JSON.stringify(g)||!g.ids?.length)continue;
   const family=g.sessionFamily||g.conceptId;
   const related=aliases.get(family)||new Set([g.conceptId]);
   const ids=[...new Set([...related].flatMap(c=>[...(families.get(c)||[])]))];
   if([...related].some(c=>ctx.reservedConcepts.has(c))||ids.some(id=>ctx.reservedIds.has(id)))continue;
   const count=id=>Math.max(ctx.counts.get(id)||0,Number(state.seenCorrect?.[id])||0);
   const ordered=[...g.ids].sort((a,b)=>Number(ctx.seen.has(a))-Number(ctx.seen.has(b))||count(a)-count(b)||a.localeCompare(b));
   ranked.push({...g,ids:ordered,fresh:!ids.some(id=>ctx.seen.has(id)),attempts:ids.reduce((n,id)=>n+count(id),0),lastExposure:Math.max(...ids.map(id=>ctx.exposed.get(id)??-Infinity))});
  }
  ranked.sort((a,b)=>Number(b.fresh)-Number(a.fresh)||a.attempts-b.attempts||a.lastExposure-b.lastExposure||a.conceptId.localeCompare(b.conceptId));
  const groups=[],usedFamilies=new Set(),usedIds=new Set();
  for(const g of ranked){
   const family=g.sessionFamily||g.conceptId;
   if(usedFamilies.has(family)||g.ids.some(id=>usedIds.has(id)))continue;
   groups.push(g);usedFamilies.add(family);for(const id of g.ids)usedIds.add(id);
   if(groups.length===quota)break;
  }
  if(groups.length===quota)choices.push({entry,groups,reused:true,fresh:groups.filter(g=>g.fresh).length,attempts:groups.reduce((n,g)=>n+g.attempts,0)});
 }
 return choices.sort((a,b)=>b.fresh-a.fresh||a.attempts-b.attempts||(last.get(a.entry.topicId)||'').localeCompare(last.get(b.entry.topicId)||'')||a.entry.topicId.localeCompare(b.entry.topicId))[0]||null;
}
const fail=issue=>({applicable:true,items:[],required:10,issue});
const sha=async q=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(q))))).map(n=>n.toString(16).padStart(2,'0')).join('');
export async function loadScienceStandardBOverlay({dailyLocked,taskId,assignment,subject,year,topicId,day,recovery=false,ordinarySlots=false}={},entries=RELEASED_SCIENCE_STANDARD_B){
  if(assignment?.scienceStandardB!==true)return {applicable:false,items:[],required:0,issue:null};
  if(dailyLocked!==true||taskId!=='y8-standard-b'||recovery||assignment.id!==taskId||
     assignment.dailyV3!==true||assignment.supplyBlocked===true||assignment.planDate!==day||
     assignment.assignedSubject!==subject||assignment.assignedTopic!==topicId||
     Number(year)!==9||Number(assignment.assignedYear)!==9||Number(assignment.target)!==10)
     return fail('invalid-science-standard-b-assignment');
  const e=entries.find(x=>x.scienceStandardB===true&&x.academicQA==='approved'&&x.taughtVerified===true&&
    x.topicId===topicId&&x.subject===subject&&x.releaseId===assignment.scienceReleaseId);
  if(!e)return fail('science-release-not-authorised');
  const ids=assignment.approvedQuestionIds,concepts=assignment.approvedConceptByQuestion||{};
  const fixed=ordinarySlots===true&&assignment.approvedSlotVersion===1;
  if(assignment.approvedSlotVersion!=null&&!fixed)return fail('invalid-science-slot-route');
  if(fixed){
    // Only actual published release entries, never a caller-provided candidate
    // manifest, can supply a repeated-slot session.
    if(entries!==RELEASED_SCIENCE_STANDARD_B||!validateApprovedDailySlots({entry:e,slots:assignment.approvedSlots,target:10}))return fail('invalid-science-slot-assignment');
    const projected=[...new Set(assignment.approvedSlots.map(q=>q.questionId))];
    if(!Array.isArray(ids)||JSON.stringify(ids)!==JSON.stringify(projected)||Object.keys(concepts).length!==ids.length||
       assignment.approvedSlots.some(q=>concepts[q.questionId]!==q.conceptId))return fail('invalid-science-slot-projection');
  }else if(!Array.isArray(ids)||ids.length!==10||new Set(ids).size!==10||Object.keys(concepts).length!==10||
    new Set(ids.map(id=>concepts[id])).size!==10)return fail('invalid-science-pinned-ids');
  return verifySciencePayloads(e,ids,concepts,{allowFamilyRepeat:fixed});
}
// Recovery receives an already verified dated ledger allocation, not URL IDs.
// Match the original release and re-check every runtime/source hash.
export async function loadScienceStandardBRecovery({task,date,items}={}){
 if(task?.id!=='y8-standard-b'||task.dailyV3!==true||task.planDate!==date||
    task.scienceStandardB!==true||task.supplyBlocked===true||Number(task.assignedYear)!==9||Number(task.target)!==10||
    !Array.isArray(items)||!items.length)return fail('invalid-science-recovery-assignment');
 const e=RELEASED_SCIENCE_STANDARD_B.find(x=>x.scienceStandardB===true&&x.academicQA==='approved'&&x.taughtVerified===true&&
    x.topicId===task.assignedTopic&&x.subject===task.assignedSubject&&x.releaseId===task.scienceReleaseId);
 if(!e)return fail('science-release-not-authorised');
 const pins=new Map();
 for(const q of items){
  if(q?.subject!==e.subject||Number(q.year)!==9||q.topicId!==e.topicId||
     !['missing-credit','extra-practice'].includes(q.purpose)||
     !e.concepts.some(g=>g.conceptId===q.conceptId&&g.ids.includes(q.questionId))||
     (pins.has(q.questionId)&&pins.get(q.questionId)!==q.conceptId))return fail('invalid-science-recovery-pin');
  pins.set(q.questionId,q.conceptId);
 }
 return verifySciencePayloads(e,[...pins.keys()],Object.fromEntries(pins),{allowFamilyRepeat:true});
}
export async function loadReviewedScienceDailyQuestions(subject,year,topicId,pins){
 const entry=RELEASED_SCIENCE_STANDARD_B.find(row=>row.subject===subject&&row.year===year&&row.topicId===topicId&&row.academicQA==='approved');
 if(!entry||!pins.size)return fail('science-release-not-authorised');
 return verifySciencePayloads(entry,[...pins.keys()],Object.fromEntries(pins),{allowFamilyRepeat:true});
}
async function verifySciencePayloads(e,ids,concepts,{allowFamilyRepeat=false}={}){
 const {topicId,subject}=e;
  try{
    const [{SCIENCE_STANDARD_B_INDEX:index},{SCIENCE_STANDARD_B_PAYLOADS:payloads}]=await Promise.all([
      import('./science-standard-b-candidate-index-20261206.js'),
      import('./science-standard-b-candidate-payloads-20261206.js')
    ]);
    const byId=new Map(index.items.map(row=>[row.runtimeId,row]));
    const chosen=[],families=new Set();
    for(const id of ids){
      const g=e.concepts.find(x=>x.conceptId===concepts[id]&&x.ids.includes(id)),row=byId.get(id),q=payloads[id];
      if(!g||!row||!q||q.id!==id||q.topicId!==topicId||row.topicId!==topicId||row.subject!==subject||
        row.cluster!==g.conceptId||g.originalById[id]!==row.id||
        row.runtimePayloadSHA256!==g.runtimeHashById[id]||row.sourcePayloadSHA256!==g.sourceHashById[id]||
        q.status!=='enabled'||q.formal===false||await sha(q)!==row.runtimePayloadSHA256)
        return fail('science-payload-mismatch');
      const family=g.sessionFamily||g.conceptId;
      if(!allowFamilyRepeat&&families.has(family))return fail('science-semantic-repeat');
      families.add(family);chosen.push(q);
    }
    return {applicable:true,items:chosen,required:10,issue:null};
  }catch{return fail('science-bank-integrity-or-load-error');}
}
