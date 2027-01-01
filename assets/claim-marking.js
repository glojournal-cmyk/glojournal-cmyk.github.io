// Daily-only constrained responses. No stemming or substring credit:
// the frame fixes polarity, roles, units and the order of causal steps.
function clean(v){
 return v.normalize('NFC').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().replace(/\.$/,'').trim()
}
function completeSet(parts,groups){
 if(parts.length!==groups.length||new Set(parts).size!==parts.length)return false
 function place(i,used){
  if(i===parts.length)return true
  return groups.some((alts,j)=>!(used&(1<<j))&&alts.some(a=>clean(a).toLowerCase()===parts[i])&&place(i+1,used|(1<<j)))
 }
 return place(0,0)
}
export function markClaim(q,response){
 const c=q._claim, value=clean(String(response)),fold=v=>clean(v).toLowerCase()
 let ok=false
 if(value&&c.kind==='set'){
  ok=completeSet(value.split(/[,;\n]/).map(fold),c.groups)
 }else if(value&&c.kind==='restore'){
  ok=c.forms.some(s=>c.literal?clean(s)===value:fold(s)===fold(value))
 }else if(value&&c.kind==='frame'){
  const parts=value.split(';').map(fold)
  // Full sentences are compared intact, including scientific case and signs.
  ok=value===clean(q.answer.modelAnswer)||(parts.length===c.slots.length&&
    parts.every((v,i)=>v===fold(c.slots[i])))
 }
 return {ok,score:Number(ok),total:1,errorKind:ok?null:'precision',model:q.answer.modelAnswer,accentOnly:false}
}
