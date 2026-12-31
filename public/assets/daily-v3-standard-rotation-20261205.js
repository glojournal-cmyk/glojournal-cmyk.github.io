// V3 Standard rotation; never broadens the approved manifest or mutates history.
// Old undated correct evidence remains excluded. Only dated independent attempts
// establish permission to revisit; assignment history alone is not achievement.
const dayOf=x=>String(x??'').slice(0,10);
const dayNumber=x=>{const s=dayOf(x);if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;const n=Date.parse(s+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n/86400000:NaN;};
const idOf=x=>String(x??'').split('@')[0];
const validId=x=>typeof x==='string'&&x.trim()!=='';
export const STANDARD_REVISIT_DAYS=7;
export const STANDARD_ERROR_REPAIR_MIN_DAYS=2;
export function standardRotationContext(state={}){
 const today=dayNumber(state.today),latest=new Map(),exposed=new Map(),counts=new Map(),seen=new Set(),reservedIds=new Set(),reservedConcepts=new Set();
 for(const [id,n] of Object.entries(state.seenCorrect||{}))if(Number(n)>0)seen.add(idOf(id));
 const touch=(id,d)=>{if(validId(id)&&Number.isFinite(d)){exposed.set(id,Math.max(exposed.get(id)??-Infinity,d));}};
 for(const a of state.formalAttemptLog||[]){
  const id=idOf(a?.questionId);if(!id||a.formal===false)continue;
  seen.add(id);
  const d=dayNumber(a.day);touch(id,d);
  if(d===today){reservedIds.add(id);if(validId(a.conceptId))reservedConcepts.add(a.conceptId);}
  if(!Number.isFinite(d)||d>=today||a.formal!==true||a.repair||a.recoveryFor||a.assisted||a.hintUsed||a.scaffolded||typeof a.correct!=='boolean')continue;
  counts.set(id,(counts.get(id)||0)+1);
  const prev=latest.get(id);
  // First independent submission of a day wins; a later same-day retry
  // must not erase a wrong result. Historical ordering is preserved.
  if(!prev||d>prev.day)latest.set(id,{day:d,correct:a.correct,subject:a.subject,topicId:a.topicId,year:a.year});
 }
 const scan=(task,d)=>{
  if(!task||task.supplyBlocked||!Number.isFinite(d))return;
  for(const part of [task,...Object.values(task.languageSplit||{})]){
   for(const id of part.approvedQuestionIds||[]){if(!validId(id))continue;touch(id,d);if(d===today){reservedIds.add(id);const c=part.approvedConceptByQuestion?.[id];if(validId(c))reservedConcepts.add(c);}}
  }
 };
 for(const [date,row] of Object.entries(state.dailyLog||{}))for(const task of row?.tasks||[])scan(task,dayNumber(date));
 for(const task of state.daily||[])scan(task,dayNumber(task.planDate));
 return {today,latest,exposed,counts,seen,reservedIds,reservedConcepts,reviews:state.reviews||{}};
}
export function rankStandardGroups(entry,ctx,excluded=new Set(),{allowDueWrong=false}={}){
 if(entry?.academicQA!=='approved'||entry.taughtVerified!==true||!Array.isArray(entry.concepts)||!Number.isFinite(ctx.today))return [];
 const groups=new Map(),usedIds=new Set();
 for(const g of entry.concepts){
  if(!validId(g?.conceptId)||!Array.isArray(g.ids)||!g.ids.length||g.ids.some(id=>!validId(id))||new Set(g.ids).size!==g.ids.length)continue;
  if(excluded.has(g.conceptId)||ctx.reservedConcepts.has(g.conceptId)||g.ids.some(id=>ctx.reservedIds.has(id))||groups.has(g.conceptId)||g.ids.some(id=>usedIds.has(id)))continue;
  const lastExposure=Math.max(...g.ids.map(id=>ctx.exposed.get(id)??-Infinity));
  const dueValues=g.ids.map(id=>ctx.reviews[id]?.due).filter(v=>v!=null).map(dayNumber);
  if(dueValues.some(d=>!Number.isFinite(d)||d>ctx.today)||lastExposure>=ctx.today)continue;
  const fresh=g.ids.every(id=>!ctx.seen.has(id));
  let repairIds=[];
  if(!fresh){
   const known=g.ids.filter(id=>ctx.seen.has(id));
   if(known.some(id=>!ctx.latest.has(id)))continue;
   const history=known.map(id=>ctx.latest.get(id));
   if(history.some(a=>a.subject!==entry.subject||a.topicId!==entry.topicId||Number(a.year)!==Number(entry.year)))continue;
   const last=Math.max(lastExposure,...history.map(a=>a.day));
   repairIds=known.filter(id=>ctx.latest.get(id).correct===false);
   if(repairIds.length){
    // Wrong answers return ONLY with explicit dated due evidence and a minimum
    // two-day interval. A different variant cannot bypass the unresolved error.
    if(!allowDueWrong||ctx.today-last<STANDARD_ERROR_REPAIR_MIN_DAYS||
       repairIds.some(id=>{const d=dayNumber(ctx.reviews[id]?.due);return !Number.isFinite(d)||d>ctx.today;}))continue;
   }else if(ctx.today-last<STANDARD_REVISIT_DAYS)continue;
  }
  const ids=[...g.ids].sort((a,b)=>Number(repairIds.includes(b))-Number(repairIds.includes(a))||(ctx.counts.get(a)||0)-(ctx.counts.get(b)||0)||(ctx.exposed.get(a)??-Infinity)-(ctx.exposed.get(b)??-Infinity)||a.localeCompare(b));
  groups.set(g.conceptId,{...g,ids,fresh,dueRepair:repairIds.length>0,lastExposure,attempts:g.ids.reduce((n,id)=>n+(ctx.counts.get(id)||0),0)});
  for(const id of g.ids)usedIds.add(id);
 }
 return [...groups.values()].sort((a,b)=>Number(a.dueRepair)-Number(b.dueRepair)||Number(b.fresh)-Number(a.fresh)||a.attempts-b.attempts||a.lastExposure-b.lastExposure||a.conceptId.localeCompare(b.conceptId));
}
export function chooseRotatingStandard(entries,ctx,quota,reservedTopics,lastUse,year,subject){
 const choices=(entries||[]).filter(e=>Number(e.year)===year&&(!subject||e.subject===subject)&&!reservedTopics.has(e.topicId)).map(entry=>{
  const groups=rankStandardGroups(entry,ctx,new Set(),{allowDueWrong:true});
  return {entry,groups:groups.slice(0,quota),fresh:groups.slice(0,quota).filter(g=>g.fresh).length,repairs:groups.slice(0,quota).filter(g=>g.dueRepair).length};
 }).filter(x=>x.groups.length===quota);
 return choices.sort((a,b)=>a.repairs-b.repairs||b.fresh-a.fresh||(lastUse.get(a.entry.topicId)||'').localeCompare(lastUse.get(b.entry.topicId)||'')||a.entry.topicId.localeCompare(b.entry.topicId))[0]||null;
}
export function reserveStandardPick(ctx,pick){
 if(!pick)return;
 for(const g of pick.groups){ctx.reservedConcepts.add(g.conceptId);for(const id of g.ids)ctx.reservedIds.add(id);}
}
