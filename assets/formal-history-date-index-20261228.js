// Read-only index for immutable formal history snapshots (never writes evidence).
const cache=new WeakMap();
export function historyForDay(history,day){
 if(!Array.isArray(history))return [];
 let entry=cache.get(history);
 if(!entry||entry.length!==history.length||entry.last!==history.at(-1)){
  const days=new Map();
  for(const row of history){const key=row?.day;if(!days.has(key))days.set(key,[]);days.get(key).push(row)}
  entry={length:history.length,last:history.at(-1),days};cache.set(history,entry);
 }
 return entry.days.get(day)||[];
}
