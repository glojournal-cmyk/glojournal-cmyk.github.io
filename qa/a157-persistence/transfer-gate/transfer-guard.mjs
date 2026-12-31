// Isolated read-only source check. Does not activate a receiver or authorize transfer.
export async function verifyCheckedSource(read,makeExport){
 const snapshot=async()=>{
  const rows=await read()
  if(!Array.isArray(rows))throw Error('Checked source unavailable')
  const seen=new Set()
  for(const row of rows){
   if(!row?.attemptId||seen.has(row.attemptId))throw Error('Invalid checked identity')
   seen.add(row.attemptId)
  }
  return rows
 }
 const before=await snapshot(),bytes=await makeExport(),after=await snapshot()
 if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Checked source changed')
 const history=JSON.parse(bytes).state.formalAttemptLog
 if(!Array.isArray(history))throw Error('History unavailable')
 const map=new Map()
 for(const row of history){
  if(!row.attemptId)continue
  if(map.has(row.attemptId))throw Error('Duplicate history identity')
  map.set(row.attemptId,row)
 }
 for(const row of before){
  const official=map.get(row.attemptId)
  if(!official||['day','subject','dailyTaskId','questionId','at','correct','given','selectedOptionId','recoveryFor'].some(k=>row[k]!==official[k]))throw Error('Missing or conflicting checked answer')
 }
 return {checked:before.length,history:history.length}
}
