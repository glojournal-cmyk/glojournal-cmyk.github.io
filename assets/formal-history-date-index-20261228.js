// Read-only index for immutable formal history snapshots (never writes evidence).
const cache=new WeakMap();
const compareTime=(a,b)=>String(a?.at||'').localeCompare(String(b?.at||''));
const current=(entry,h)=>entry&&entry.length===h.length&&entry.last===h.at(-1)&&entry.first===h[0];
function index(history){
 if(!Array.isArray(history))return null;
 let entry=cache.get(history);
 if(!current(entry,history)){
  const days=new Map(),tasks=new Map(),recovered=new Map(),recoveryRows=[];
  function add(map,k,row){if(!map.has(k))map.set(k,[]);map.get(k).push(row)}
  let sorted=true,prev;
  for(const row of history){
   if(prev&&sorted&&compareTime(prev,row)>0)sorted=false;
   prev=row;
   add(days,row?.day,row);
   if(!row)continue;
   const recovery=!!row.recoveryFor,buckets=recovery?recovered:tasks,date=recovery?row.recoveryFor:row.day;
   if(recovery)recoveryRows.push(row);
   if(!buckets.has(date))buckets.set(date,new Map());
   add(buckets.get(date),row.dailyTaskId,row);
  }
  entry={sorted,length:history.length,first:history[0],last:history.at(-1),days,tasks,recovered,recoveryRows};
  cache.set(history,entry);
 }
 return entry;
}
// Index narrows candidates only. Original plan/slot, attempt order and
// assistance checks remain in the subject scorers, never in this cache.
export function historyForDay(history,day){return index(history)?.days.get(day)||[]}
export function historyForTask(history,date,id,recovery=false){
 const source=index(history);
 return (recovery?source?.recovered:source?.tasks)?.get(date)?.get(id)||[];
}
export function recoveryHistory(history){return index(history)?.recoveryRows||[]}

// Only a caller creating this exact new array may reuse its predecessor.
// Never infer ancestry from length, endpoint IDs or a matching timestamp.
// Grade edits, restored snapshots and cross-tab replacements have no parent.
export function appendIndexed(history,rows,chronological=false){
 if(!Array.isArray(history)||!Array.isArray(rows)||rows.some(r=>!r||typeof r!=='object'))
  throw Error('History unavailable; cannot append evidence');
 const next=history.concat(rows);
 const prior=cache.get(history);
 if(rows.length!==1||!current(prior,history))
  return chronological?next.sort(compareTime):next;
 const row=rows[0];
 const sorted=prior.sorted&&(!history.length||compareTime(prior.last,row)<=0);
 if(chronological&&!sorted)return next.sort(compareTime);
 // Copy just the affected branch. No changes to earlier snapshots or
 // their bucket arrays; no scoring, deduplication or grade logic here.
 const days=new Map(prior.days);
 days.set(row.day,(days.get(row.day)||[]).concat([row]));
 const recovery=!!row.recoveryFor,day=recovery?row.recoveryFor:row.day;
 const field=recovery?'recovered':'tasks';
 const buckets=new Map(prior[field]),byTask=new Map(buckets.get(day));
 byTask.set(row.dailyTaskId,(byTask.get(row.dailyTaskId)||[]).concat([row]));
 buckets.set(day,byTask);
 cache.set(next,{...prior,sorted,length:next.length,first:next[0],last:row,days,[field]:buckets,
  recoveryRows:recovery?prior.recoveryRows.concat([row]):prior.recoveryRows});
 return next;
}
