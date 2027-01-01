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
 }else if(v&&g.kind==='calculation'){
  const m=v.match(/^(\d+(?:\.\d+)?)\s*([*×x/÷])\s*(\d+(?:\.\d+)?)\s*=\s*([x×]?)\s*(\d+(?:\.\d+)?)\s*(.*)$/u)
  if(m){
   const decimal=n=>n.replace(/^0+(?=\d)/,'').replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')
   const op='×*x'.includes(m[2])?'*':'/'
   const unit=m[6].replace('μ','µ').replace(/^um$/,'µm').replace(/m(?:3|\^3)$/,'m³')
   ok=op===g.op&&decimal(m[1])===g.left&&decimal(m[3])===g.right&&decimal(m[5])===g.value&&
    (g.unit==='×'?!!m[4]&&!unit:!m[4]&&unit===g.unit)
  }
 }else if(v&&(g.kind==='listening'||g.kind==='passage')){
  ok=g.forms.some(s=>norm(s)===norm(v))
 }else if(v&&g.kind==='context'){
  ok=q.options.includes(text)&&text===g.key
 }
 return {ok,score:Number(ok),total:1,model:q.answer.modelAnswer,errorKind:ok?null:'precision',accentOnly:false}
}
