// Read-only index for immutable formal history snapshots (never writes evidence).
const cache=new WeakMap();
function index(history){
 if(!Array.isArray(history))return null;
 let entry=cache.get(history);
 if(!entry||entry.length!==history.length||entry.last!==history.at(-1)||entry.first!==history[0]){
  const days=new Map(),tasks=new Map(),recovered=new Map(),recoveryRows=[];
  function add(map,k,row){if(!map.has(k))map.set(k,[]);map.get(k).push(row)}
  for(const row of history){
   add(days,row?.day,row);
   if(!row)continue;
   const recovery=!!row.recoveryFor,buckets=recovery?recovered:tasks,date=recovery?row.recoveryFor:row.day;
   if(recovery)recoveryRows.push(row);
   if(!buckets.has(date))buckets.set(date,new Map());
   add(buckets.get(date),row.dailyTaskId,row);
  }
  entry={length:history.length,first:history[0],last:history.at(-1),days,tasks,recovered,recoveryRows};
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
