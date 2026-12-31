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
const advanced=new Set(["fr-y8-src-fr-23-0228-my-school-is-a-girls-middle-school-in-king","fr-y8-src-fr-23-0229-there-is-a-choir-and-an-orchestra-but-ther","fr-y8-src-fr-23-0230-my-primary-school-was-smaller-and-quieter","fr-y8-src-fr-23-0231-my-favourite-subject-is-history-because-it","fr-y8-src-fr-23-0232-i-am-strong-in-music-but-i-do-not-understa","fr-y8-src-fr-23-0233-in-biology-we-do-experiments-and-we-work-h","fr-y8-src-fr-23-0234-yesterday-we-read-a-novel-and-listened-to","fr-y8-src-fr-23-0235-this-morning-i-woke-up-at-six-thirty-and-g","fr-y8-src-fr-23-0236-the-children-never-talk-because-the-teache","fr-y8-src-fr-23-0237-we-did-not-write-anything-in-spanish","fr-y8-src-fr-23-0238-after-finishing-my-homework-i-relaxed-in-t","fr-y8-src-fr-29-0255-ask-a-girl-how-old-she-is-and-give-a-possi","fr-y8-src-fr-29-0256-write-there-are-ninety-five-pencils-in-my","fr-y8-src-fr-29-0258-translate-yesterday-they-girls-went-to-tow","fr-y8-src-fr-29-0259-translate-we-did-not-write-anything-in-spa","fr-y8-src-frv3-29-1006-mixed-fr-23-0228-my-school-is-a-girls-middle-school-in-kin","fr-y8-src-frv3-29-1016-mixed-fr-23-0229-there-is-a-choir-and-an-orchestra-but-the","fr-y8-src-frv3-29-1026-mixed-fr-23-0230-my-primary-school-was-smaller-and-quieter","fr-y8-src-frv3-29-1036-mixed-fr-23-0231-my-favourite-subject-is-history-because-i","fr-y8-src-frv3-29-1045-mixed-fr-23-0232-i-am-strong-in-music-but-i-do-not-underst","fr-y8-src-frv3-29-1054-mixed-fr-23-0233-in-biology-we-do-experiments-and-we-work"])
function challengeBudget(state,entry,n){
 if(entry.subject!=='french')return n
 let recent=0,pass=0,strong=0
 for(let j=state.formalAttemptLog.length-1;j>=0&&recent<20&&j>=state.formalAttemptLog.length-210;j--){
  const r=state.formalAttemptLog[j]
  if(r.subject!=='french'||r.formal!==true||r.assisted||r.repair||r.hintUsed||r.scaffolded||typeof r.correct!=='boolean')continue
  recent++
  if(r.correct){pass++;if(advanced.has(r.questionId))strong++}
 }
 if(recent<10||pass/recent<0.7)return 0
 return Math.min(n,1+Math.floor(strong/3))
}
const family=g=>g.sessionFamily||g.conceptId
const pickOrder=(a,b)=>a.res-b.res||a.priority-b.priority||a.familyUses-b.familyUses||
 a.count-b.count||cmp(a.last,b.last)||a.tie-b.tie||cmp(a.id,b.id)
export function rotate({entry,mode,task,day,summary,state,base,ids,concepts}){
 if(!base?.length||!entry?.concepts?.length)return base
 const budget=new Set(base.map(z=>z.topicId)).size, distinct=new Map(),used=new Map(),topicUses=new Map(),topics=new Map()
 const blocked=new Set()
 for(const g of entry.concepts){
  if(concepts.has(family(g))||concepts.has(g.conceptId)||g.ids.some(i=>ids.has(i)||ids.has(g.originalById?.[i])))blocked.add(family(g))
 }
 const rows=[],challenge=challengeBudget(state,entry,base.length)
 const wrong=id=>state.reviews?.[id]?.wrong===true
 const floor=base.filter(q=>wrong(q.questionId)).length
 const missing=!state.seenCorrect||!state.reviews
 if(missing)return base
 for(const g of entry.concepts){
  for(const id of g.ids){
   const stat=summary.get(id),rev=state.reviews?.[id]
   const count=Math.max(stat?.attempts||0,Number(state.seenCorrect?.[id])||0,Number(state.seenTotal?.[id])||0)
   const need=mode==='due'?rev?.due&&rev.due<=day:mode==='weak'?rev?.wrong===true:false
   const f=family(g),res=blocked.has(f)?1:0
   used.set(f,(used.get(f)||0)+count)
   rows.push({id,g,f,count,last:stat?.lastAt||'',priority:need?0:wrong(id)&&rev.due<=day?1:2,res,tie:mix(day+'|'+task,id)})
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
 const compare=(a,b)=>a.res-b.res||a.priority-b.priority||a.familyUses-b.familyUses||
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
 candidates.sort((a,b)=>a.res-b.res||a.priority-b.priority||a.familyUses-b.familyUses||a.again-b.again||compare(a,b))
 const picked=[],scope=new Set(),cc=new Set()
 let hard=0
 for(const r of candidates){
  if(advanced.has(r.id)&&hard>=challenge&&r.priority===2)continue
  if(cc.has(r.g.conceptId)||(!scope.has(r.g.topicId)&&scope.size>=budget))continue
  if(advanced.has(r.id))hard++
  scope.add(r.g.topicId);cc.add(r.g.conceptId);picked.push(r)
  if(picked.length===base.length)break
 }
 if(picked.length<base.length||picked.filter(r=>wrong(r.id)).length<floor)return base
 const wants=id=>mode==='weak'?state.reviews?.[id]?.wrong===true:mode==='due'&&state.reviews?.[id]?.due<=day
 if(picked.filter(r=>!r.priority).length<base.filter(q=>wants(q.questionId)).length||
    picked.filter(r=>r.res).length>base.filter(q=>blocked.has(q.family)).length)return base
 return picked.map(({id,g,f})=>({questionId:id,conceptId:g.conceptId,family:f,subject:entry.subject,year:entry.year,topicId:g.topicId,slotId:id,presentation:1,repeated:false}))
}
