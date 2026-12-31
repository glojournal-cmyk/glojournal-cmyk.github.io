// QA only. No I/O, clock, randomness, store writes, or learner-profile access.
import {cohort} from './open-index.js'
import {MASTERY_DAILY_SUPPLEMENT as extra} from './daily-mastery-published-supply-20261230.js'
import {holds} from './academic-review-holds.js'
// Depth and marking keys remain properties of the original versioned banks.
import {maths,standard,version} from './policy.js'
const mix=(a,b)=>{let h=2166136261;for(const ch of a+'|'+b)h=Math.imul(h^ch.charCodeAt(0),16777619);h^=h>>>16;return Math.imul(h,0x85ebca6b)>>>0}
const cmp=(a,b)=>a<b?-1:a>b?1:0
export const first='2027-01-05' // synthetic cutover only
export function paper(day){
 const offset=(Date.parse(day+'T00:00:00Z')-Date.parse(first+'T00:00:00Z'))/86400000
 if(!Number.isInteger(offset)||offset<0||new Date(day+'T00:00:00Z').toISOString().slice(0,10)!==day)return []
 return [0,1].flatMap(k=>maths.map((pool,j)=>pool[j===1?parseInt(standard[2*(offset%666)+k],36):(2*offset+k)%pool.length].slice()))
}
export function matches(day,card){
 if(card?.id!=='maths-daily'||card.planDate!==day||card.approvedQuestionIds?.length!==10)return false
 const p=paper(day)
 return p.length===10&&p.every(([id,key],j)=>card.approvedQuestionIds[j]===id&&card.approvedCorrectOptionByQuestion?.[id]===key)
}
// The original snapshot (not today's policy) is the authority on re-open.
// No change to the archive format, correction ledger, or Recovery writer.
const catalog=new Map(),expanded=new WeakMap()
function additions(subject,year,mastery){
 const key=subject+year+(mastery?'M':'')
 if(catalog.has(key))return catalog.get(key)
 const rows=new Map()
 for(const [topicId,list] of Object.entries(cohort[subject+year]||{}))
  for(const [id,c,f] of list){
   if(holds[id])continue
   rows.set(id,{topicId,conceptId:c||id,sessionFamily:f||c||id,ids:[id]})
  }
 if(year===8&&!mastery)for(const e of extra.filter(e=>e.subject===subject))
  for(const [conceptId,id] of e.concepts)if(!holds[id])rows.set(id,{topicId:e.topicId,conceptId,ids:[id]})
 catalog.set(key,rows)
 return rows
}
export function scopeVersion(task,part,day){
 if(day<first||task?.planDate!==day||!Array.isArray(part?.slots))return null
 const index=additions(part.subject,part.year,task.id.startsWith('y8-mastery-'))
 return part.slots.some(z=>index.has(z.questionId))?version:null
}
export function expandedScope(entry,mode,tag){
 if(!entry||tag!==version)return entry
 if(expanded.has(entry))return expanded.get(entry)
 const extra=additions(entry.subject,entry.year,mode==='daily-mastery')
 const ids=new Set(entry.concepts.flatMap(g=>g.ids))
 const add=[...extra.values()].filter(g=>!ids.has(g.ids[0]))
 const result=add.length?{...entry,concepts:entry.concepts.concat(add)}:entry
 expanded.set(entry,result);return result
}
// Only expose this to first issuance. Missing history is never an empty archive.
export function fresh(state,day,res,mathRows,assigned=Object.hasOwn(state.dailyLog||{},day)){
 return day>=first&&state.today===day&&res?.ready===true&&Array.isArray(state.daily)&&
  state.dailyLog&&typeof state.dailyLog==='object'&&!assigned&&
  !state.daily.some(t=>t.planDate===day)&&Array.isArray(state.formalAttemptLog)&&
  !state.formalAttemptLog.some(e=>e.day===day&&e.dailyTaskId)&&Array.isArray(mathRows)&&!mathRows.some(e=>e.day===day)
}
const family=g=>g.sessionFamily||g.conceptId
const pickOrder=(a,b)=>a.priority-b.priority||a.res-b.res||a.familyUses-b.familyUses||
 a.count-b.count||cmp(a.last,b.last)||a.tie-b.tie||cmp(a.id,b.id)
export function rotate({entry,mode,task,day,summary,state,base,ids,concepts}){
 if(!base?.length||!entry?.concepts?.length)return base
 const budget=new Set(base.map(z=>z.topicId)).size, distinct=new Map(),used=new Map(),topicUses=new Map(),topics=new Map()
 const blocked=new Set()
 for(const g of entry.concepts){
  if(concepts.has(g.conceptId)||g.ids.some(i=>ids.has(i)||ids.has(g.originalById?.[i])))blocked.add(family(g))
 }
 const rows=[]
 for(const g of entry.concepts){
  for(const id of g.ids){
   const stat=summary.get(id),rev=state.reviews?.[id]
   const count=Math.max(stat?.attempts||0,Number(state.seenCorrect?.[id])||0,Number(state.seenTotal?.[id])||0)
   const need=mode==='due'?rev?.due&&rev.due<=day:mode==='weak'?rev?.wrong===true:false
   const f=family(g),res=blocked.has(f)?1:0
   used.set(f,(used.get(f)||0)+count)
   rows.push({id,g,f,count,last:stat?.lastAt||'',priority:need?0:1,res,tie:mix(day+'|'+task,id)})
  }
 }
 // Compete across all topic variants of a family, not the first concept occurrence.
 for(const row of rows){
  row.familyUses=used.get(row.f)
  const prev=distinct.get(row.f)
  if(!prev||pickOrder(row,prev)<0)distinct.set(row.f,row)
 }
 const candidates=[...distinct.values()]
 if(candidates.length<base.length)return base
 for(const row of candidates){
  let t=row.g.topicId;topicUses.set(t,(topicUses.get(t)||0)+row.familyUses);topics.set(t,(topics.get(t)||0)+1)
 }
 const compare=(a,b)=>a.priority-b.priority||a.res-b.res||a.familyUses-b.familyUses||
   a.count-b.count||topicUses.get(a.g.topicId)/topics.get(a.g.topicId)-topicUses.get(b.g.topicId)/topics.get(b.g.topicId)||
   cmp(a.last,b.last)||a.tie-b.tie||cmp(a.id,b.id)
 candidates.sort(compare)
 // Keep genuine weak and due evidence first. Within the same exposure tier,
 // give different topics a first turn before filling a second seat.
 const firstInTier=new Set()
 for(const row of candidates){
  const key=JSON.stringify([row.priority,row.res,row.familyUses,row.g.topicId])
  row.again=Number(firstInTier.has(key));firstInTier.add(key)
 }
 candidates.sort((a,b)=>a.priority-b.priority||a.res-b.res||a.familyUses-b.familyUses||a.again-b.again||compare(a,b))
 const picked=[],scope=new Set(),cc=new Set()
 for(const r of candidates){
  if(cc.has(r.g.conceptId)||(!scope.has(r.g.topicId)&&scope.size>=budget))continue
  scope.add(r.g.topicId);cc.add(r.g.conceptId);picked.push(r)
  if(picked.length===base.length)break
 }
 if(picked.length<base.length)return base
 const wants=id=>mode==='weak'?state.reviews?.[id]?.wrong===true:mode==='due'&&state.reviews?.[id]?.due<=day
 if(picked.filter(r=>!r.priority).length<base.filter(q=>wants(q.questionId)).length||
    picked.filter(r=>r.res).length>base.filter(q=>blocked.has(q.family)).length)return base
 return picked.map(({id,g,f})=>({questionId:id,conceptId:g.conceptId,family:f,subject:entry.subject,year:entry.year,topicId:g.topicId,slotId:id,presentation:1,repeated:false}))
}
