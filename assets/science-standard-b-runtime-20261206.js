// Science Standard B integration. No ordinary-practice fallback and no storage writes.
import {RELEASED_SCIENCE_STANDARD_B} from './science-standard-b-release-20261206.js';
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
const fail=issue=>({applicable:true,items:[],required:10,issue});
const sha=async q=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(q))))).map(n=>n.toString(16).padStart(2,'0')).join('');
export async function loadScienceStandardBOverlay({dailyLocked,taskId,assignment,subject,year,topicId,day,recovery=false}={},entries=RELEASED_SCIENCE_STANDARD_B){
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
  if(!Array.isArray(ids)||ids.length!==10||new Set(ids).size!==10||Object.keys(concepts).length!==10||
    new Set(ids.map(id=>concepts[id])).size!==10)return fail('invalid-science-pinned-ids');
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
      if(families.has(family))return fail('science-semantic-repeat');
      families.add(family);chosen.push(q);
    }
    return {applicable:true,items:chosen,required:10,issue:null};
  }catch{return fail('science-bank-integrity-or-load-error');}
}
