// Only the transferred standalone single-choice packets have this contract.
// No free-text comparison, normalization, inference or rubric substitution.
export function exactPacket(q,answer){
 if(!q?.topicId?.startsWith('bankopen-')||q.format!=='mc_single')return null
 const options=q.options,keys=q.answer?.accepted
 if(!Array.isArray(options)||options.length<2||new Set(options).size!==options.length||
    !options.every(o=>typeof o==='string'&&o.trim())||!Array.isArray(keys)||keys.length!==1||
    !options.includes(keys[0])||q.answer.mode!=='choice'||q.answer.markPoints||q.answer.requiredGroups)
    throw Error('Invalid standalone option identity')
 const ok=options.includes(answer)&&answer===keys[0]
 return {ok,score:Number(ok),total:1,model:keys[0],accentOnly:false,errorKind:ok?'none':'wrong'}
}
