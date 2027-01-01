// Controlled selects, never a free-text approximation. Preserve the original
// order of prompts and record one stable response for the whole question.
export function structuredAnswer({jsx,q,disabled,submit}){
 const {jsx:h,jsxs:hs}=jsx
 const {labels,options,kind}=q._structured
 const key=q.slotId||q.id
 const fields=labels.map((label,i)=>hs('label',{style:{display:'grid',gap:6,margin:'12px 0'},children:[
  h('span',{children:label}),hs('select',{required:true,disabled,defaultValue:'',name:'part'+i,style:{display:'block',width:'100%',minHeight:46,padding:9,fontSize:16,background:'#fff',color:'#112e28',border:'1px solid #477167',borderRadius:8},
   children:[h('option',{value:'',disabled:true,children:'Choose…'}),...options.map((s,j)=>h('option',{value:String(j),children:String.fromCharCode(65+j)+' · '+s},j))]})
 ]},key+':'+i))
 return hs('form',{onSubmit:e=>{
  e.preventDefault()
  if(disabled||!e.currentTarget.isConnected)return
  const a=labels.map((_,i)=>e.currentTarget.elements.namedItem('part'+i)?.value)
  if(a.some(v=>!/^\d+$/.test(v)||Number(v)>=options.length))return
  void submit(JSON.stringify(a.map(Number)))
 },children:[
  h('p',{children:kind==='sorting'?'Choose one category for each item.':kind==='word_tiles'?'Choose the steps in order. Use each option once.':'Choose the correct match for each item.'}),
  h('ol',{type:'A',style:{listStyleType:'upper-alpha',paddingLeft:30,whiteSpace:'normal'},children:options.map((s,i)=>h('li',{children:s},i))}),
  ...fields,h('button',{type:'submit',className:'btn-primary',disabled,style:{minHeight:48,touchAction:'manipulation'},children:'Check answer'})
 ]},key)
}
export function markStructured(q,value){
 const {labels,options}=q._structured
 const input=JSON.parse(value)
 if(!Array.isArray(input)||input.length!==labels.length||!input.every(x=>Number.isInteger(x)&&x>=0&&x<options.length))throw Error('Incomplete structured answer')
 const ok=JSON.stringify(input)===q.answer.accepted[0]
 return {ok,score:Number(ok),total:1,errorKind:ok?null:'choice',model:q.answer.modelAnswer,accentOnly:false}
}
