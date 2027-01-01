import {reviewed,files} from './register-index.js'
const packets=new Map()
export async function approvedPacket(subject,year,topicId,id){
 const row=additions(subject,year,true).get(id)
 if(!row?.registered||row.topicId!==topicId)return null
 const path=files[subject+year].find(([last])=>id<=last)?.[1]
 if(!path)throw Error('Unresolved registered question')
 if(!packets.has(path))packets.set(path,import('./'+path).then(m=>new Map(m.default.map(q=>[q.id,q]))).catch(e=>{packets.delete(path);throw e}))
 const q=(await packets.get(path)).get(id)
 if(!q||q.topicId!==topicId||q.subject!==subject||q.year!==year||q.conceptId!==row.conceptId)throw Error('Invalid question packet')
 return q
}
// QA only. No I/O, clock, randomness, store writes, or learner-profile access.
import {cohort,formerLow} from './open-index.js'
import {MASTERY_DAILY_SUPPLEMENT as extra} from './daily-mastery-published-supply-20261230.js'
import {holds} from './academic-review-holds.js'
// Depth and marking keys remain properties of the original versioned banks.
import {maths,standard,version} from './policy.js'
const oldLow=new Set(formerLow)
// Bind presentation, never correctness, to the exact existing ID. Stable on reload.
// Neither shuffle the stored question nor infer an answer from its position.
export function presentReviewed(question,subject,year){
 if(question.format!=='mc_single'||!additions(subject,year,true).has(question.id))return question
 const options=question.options.slice()
 for(let n=options.length-1;n>0;n--){
  const at=mix('v3-choice:'+n,question.id)%(n+1)
  ;[options[n],options[at]]=[options[at],options[n]]
 }
 return {...question,options}
}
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
  for(const [id,c,f,recognition] of list){
   if(holds[id])continue
   rows.set(id,{topicId,recognition,conceptId:c||id,sessionFamily:f||c||id,ids:[id]})
  }
 if(year===8&&!mastery)for(const e of extra.filter(e=>e.subject===subject))
  for(const [conceptId,id] of e.concepts)if(!holds[id])rows.set(id,{topicId:e.topicId,conceptId,ids:[id]})
 for(const [topicId,list] of Object.entries(reviewed[subject+year]||{}))
  for(const [id,c,f,recognition] of list){
   rows.set(id,{topicId,registered:true,recognition,conceptId:c||id,sessionFamily:f||c||id,ids:[id]})
  }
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
// At most one new stretch placement a day, only after five prior correct French responses.
const stretch=new Set(["fr-y8-src-fr-23-0228-my-school-is-a-girls-middle-school-in-king", "fr-y8-src-fr-23-0229-there-is-a-choir-and-an-orchestra-but-ther", "fr-y8-src-fr-23-0230-my-primary-school-was-smaller-and-quieter", "fr-y8-src-fr-23-0231-my-favourite-subject-is-history-because-it", "fr-y8-src-fr-23-0232-i-am-strong-in-music-but-i-do-not-understa", "fr-y8-src-fr-23-0233-in-biology-we-do-experiments-and-we-work-h", "fr-y8-src-fr-23-0234-yesterday-we-read-a-novel-and-listened-to", "fr-y8-src-fr-23-0235-this-morning-i-woke-up-at-six-thirty-and-g", "fr-y8-src-fr-23-0236-the-children-never-talk-because-the-teache", "fr-y8-src-fr-23-0237-we-did-not-write-anything-in-spanish", "fr-y8-src-fr-23-0238-after-finishing-my-homework-i-relaxed-in-t", "fr-y8-src-fr-29-0255-ask-a-girl-how-old-she-is-and-give-a-possi", "fr-y8-src-fr-29-0256-write-there-are-ninety-five-pencils-in-my", "fr-y8-src-fr-29-0258-translate-yesterday-they-girls-went-to-tow", "fr-y8-src-fr-29-0259-translate-we-did-not-write-anything-in-spa", "fr-y8-src-frv3-29-1006-mixed-fr-23-0228-my-school-is-a-girls-middle-school-in-kin", "fr-y8-src-frv3-29-1016-mixed-fr-23-0229-there-is-a-choir-and-an-orchestra-but-the", "fr-y8-src-frv3-29-1026-mixed-fr-23-0230-my-primary-school-was-smaller-and-quieter", "fr-y8-src-frv3-29-1036-mixed-fr-23-0231-my-favourite-subject-is-history-because-i", "fr-y8-src-frv3-29-1045-mixed-fr-23-0232-i-am-strong-in-music-but-i-do-not-underst", "fr-y8-src-frv3-29-1054-mixed-fr-23-0233-in-biology-we-do-experiments-and-we-work"])
const family=g=>g.sessionFamily||g.conceptId
const pickOrder=(a,b)=>a.priority-b.priority||a.res-b.res||a.familyUses-b.familyUses||
 a.count-b.count||cmp(a.last,b.last)||a.tie-b.tie||cmp(a.id,b.id)
export function rotate({entry,mode,task,day,summary,state,base,ids,concepts,learning={},readyForStretch=false}){
 if(!base?.length||!entry?.concepts?.length)return base
 const budget=new Set(base.map(z=>z.topicId)).size, distinct=new Map(),used=new Map(),topicUses=new Map(),topics=new Map()
 const blocked=new Set()
 for(const g of entry.concepts){
  if(concepts.has(g.conceptId)||g.ids.some(i=>ids.has(i)||ids.has(g.originalById?.[i])))blocked.add(family(g))
 }
 const rows=[]
 const canStretch=entry.subject==='french'&&![...stretch].some(i=>ids.has(i))&&
   readyForStretch
 for(const g of entry.concepts){
  if(g.registered&&(learning[g.topicId]===false||entry.year===9&&learning[g.topicId]!==true))continue
  for(const id of g.ids){
   const stat=summary.get(id),rev=state.reviews?.[id]
   const count=Math.max(stat?.attempts||0,Number(state.seenCorrect?.[id])||0,Number(state.seenTotal?.[id])||0)
   const need=mode==='due'?rev?.due&&rev.due<=day:mode==='weak'?rev?.wrong===true:false
   const f=family(g),res=blocked.has(f)||concepts.has(f)?1:0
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
 const levelOneSeats=base.filter(x=>oldLow.has(x.questionId)).length
 // Spend the same number of topic reads. Reserve capacity for a full
 // assignment rather than greedily occupying the last slot with a tiny topic.
 const byTopic=new Map()
 for(const r of candidates){
  if(r.res||ids.has(r.id)||concepts.has(r.g.conceptId))continue
  const key=r.g.topicId
  if(!byTopic.has(key))byTopic.set(key,[])
  byTopic.get(key).push(r)
 }
 const picked=[],cc=new Set(),scope=new Set()
 const capacity=new Map()
 for(const [key,items] of byTopic){
  const count=items.filter(x=>!x.g.recognition).length
  capacity.set(key,Math.min(items.length,count+levelOneSeats))
 }
 let potential=0
 for(const [key,items] of byTopic){
  if(scope.size>=budget)break
  const free=budget-scope.size-1
  const left=[...capacity].filter(([k])=>k!==key&&!scope.has(k)).map(([,v])=>v).sort((a,b)=>b-a)
  if(potential+capacity.get(key)+left.slice(0,free).reduce((a,b)=>a+b,0)<base.length)continue
  scope.add(key);potential+=capacity.get(key)
 }
 for(const r of candidates){
  if(!scope.has(r.g.topicId)||r.res||ids.has(r.id)||concepts.has(r.g.conceptId)||cc.has(r.g.conceptId))continue
  if(r.g.recognition&&picked.filter(x=>x.g.recognition||oldLow.has(x.id)).length>=levelOneSeats)continue
  if(stretch.has(r.id)&&(!canStretch||picked.some(x=>stretch.has(x.id))))continue
  cc.add(r.g.conceptId);picked.push(r)
  if(picked.length===base.length)break
 }
 if(picked.length<base.length)return base
 const wants=id=>mode==='weak'?state.reviews?.[id]?.wrong===true:mode==='due'&&state.reviews?.[id]?.due<=day
 if(picked.filter(r=>!r.priority).length<base.filter(q=>wants(q.questionId)).length||
    picked.filter(r=>r.res).length>base.filter(q=>blocked.has(q.family)).length)return base
 return picked.map(({id,g,f})=>({questionId:id,conceptId:g.conceptId,family:f,subject:entry.subject,year:entry.year,topicId:g.topicId,slotId:id,presentation:1,repeated:false}))
}
