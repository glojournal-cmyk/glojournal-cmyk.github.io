// Explicit whole responses only. Numeric signs, order and internal punctuation matter.
const clean=s=>s.normalize('NFC').trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.!?…]+$/u,'').trim()
export function markGuided(q,text){
 const g=q._guided
 const v=clean(String(text))
 const norm=s=>g.literal?clean(s):clean(s).toLowerCase()
 let ok=false
 if(v&&g.kind==='rubric'){
  const parts=v.split(';').map(s=>s.trim())
  ok=parts.length===g.keys.length&&parts.every((p,i)=>norm(p)===norm(g.keys[i]))
 }else if(v&&g.kind==='listening'){
  ok=g.forms.some(s=>norm(s)===norm(v))
 }else if(v&&g.kind==='context'){
  ok=q.options.includes(text)&&text===g.key
 }
 return {ok,score:Number(ok),total:1,model:q.answer.modelAnswer,errorKind:ok?null:'precision',accentOnly:false}
}
