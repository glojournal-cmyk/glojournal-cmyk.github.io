import fs from 'node:fs'
import assert from 'node:assert/strict'
import {subjectDailyEntry,issueMixedDailyTask} from '../../assets/daily-subject-scope-20261230.js'
import {buildApprovedDailySlots} from '../../assets/daily-approved-slot-evidence-20261206.js'
import {holds} from '../../assets/academic-review-holds.js'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const bank=read('qa/reserve-y8-science/bank.json'),taught=read('qa/expansion/taught.json')
assert.equal(bank.approvedForIssue,false)
const questions=[],examples={},probes={},fam=new Set(),sources=new Map(),edits=[]
let i=0
for(const q of bank.items){
 const {subject,year,topicId,conceptId,family,id,format,correct,scopeFile:f,scopeReference:key}=q
 if(!sources.has(f)){
 const mod=f.endsWith('.json')?read(f):await import('../../'+f)
 sources.set(f,new Map((mod.questions||mod.default||[...mod.packets.values()]).map(x=>[x.id,x])))
 }
 const ref=sources.get(f).get(key)
 assert.ok(ref,key)
 assert.equal(ref.conceptId,conceptId,id)
 assert.equal(ref.topicId,topicId,id)
 assert.equal(family,conceptId)
 assert.ok(!holds[id]&&!holds[key]&&taught[topicId]===true&&ref.status==='enabled',id)
 const fix=(prompt,explanation,options)=>{edits.push(id);Object.assign(q,{prompt:prompt||q.prompt,explanation:explanation||q.explanation,options:options||q.options})}
 const label=subject[0]+id.slice(-2)
 if(label==='p16')fix('Four forces act at right angles to their spanners. Which combination produces the greatest moment about the nut?','12 N × 0.30 m gives 3.6 N m. Each other combination gives 3.0 N m.')
 if(label==='p18')fix('A horizontal beam balances about a pivot. A 12 N force acts downwards 0.25 m to the left. What downward force acts 0.60 m to the right? Ignore the beam’s weight.')
 if(label==='p15')fix('On an ideal lever, the effort arm doubles. The same load stays at the same distance from the pivot. For the same small turn, how do the perpendicular effort and distance moved by the effort point change?')
 if(label==='p41')fix('An observer on Earth sees a total solar eclipse. What is the order of the three bodies starting at the Sun?')
 if(label==='p32')fix('A metal wire gets hot while a pupil varies its length to investigate resistance. Why let it cool between readings?')
 if(label==='c19')fix(null,'Two X atoms supply 2 × 3 = 6 units of combining capacity and three Y atoms supply 3 × 2 = 6. The smallest ratio is 2:3.')
 if(label==='c07')fix(null,null,q.options.map(x=>x.includes('occupied electron')?'The ratio of electrons to protons':x))
 if(label==='c43')fix(null,'In CaCl₂, each calcium ion is balanced by two chloride ions. The 2 applies to Cl only.')
 if(label==='c45')fix(null,null,q.options.map(x=>x.startsWith('C₂O')?'C₂O (two carbon atoms and one oxygen atom)':x))
 const {prompt,options,explanation}=q
 assert.equal(new Set(options).size,4);assert.ok(options.includes(correct))
 fam.add(family)
 const difficulty=['p47','p22','p26','p15','p40','c42','c35','c39','c19','c20'].includes(label)?3:/^(p(01|02|03|07|16|17|18|19|21|25|27|28|29|31|33|34|35|36|46|50)|c(02|03|04|10|11|12|13|16|17|18|21|25|27|32|33|38|40|44|48|50))$/.test(label)?2:1
 questions.push({id,subject,year,topicId,conceptId,format,prompt,options,topic:ref.topic||topicId,difficulty,status:'enabled',formal:true,preview:false,_registerDaily:true,stimulus:{},answer:{mode:'choice',accepted:[correct]},feedback:{short:explanation,steps:[explanation],remember:explanation}})
 probes[id]=[correct,correct,...options.filter(x=>x!==correct)]
}
const lazy=(await import('../../assets/y8-reserve-20270102.js')).default
assert.deepEqual(lazy,questions)
assert.equal(fam.size,96)
assert.equal(new Set(questions.map(q=>q.id)).size,100)
const stress=[]
for(const subject of ['physics','chemistry']){
 for(const id of ['y8-standard-a','y8-mastery-a','y8-mastery-b']){
 const mastery=id.includes('mastery'),target=mastery?20:10,mode=mastery?'mastery':'standard'
 const day=new Date(Date.UTC(2027,0,6+i++)).toISOString().slice(0,10)
 const selected=bank.items.filter(x=>x.subject===subject&&x.exampleTask===id)
 const slots=selected.map(({id,topicId,family,conceptId})=>({questionId:id,slotId:id,subject,year:8,topicId,family,conceptId,repeated:false,presentation:1}))
 assert.equal(new Set(slots.map(x=>x.family)).size,target)
 const task={id,dailyV3:true,planVersion:3,eligibilityVersion:1,progress:0,done:false,supplyBlocked:false,planDate:day,assignedSubject:subject,assignedYear:8,target,href:'/study/'+subject+'/practise?daily=1&locked=1&year=8&mode='+mode+'&task='+id+'&v3slots=1',mixedDailySections:[{subject,year:8,target,slots}]}
 for(const q of selected)examples[q.id]={day,task}
 const base=subjectDailyEntry(subject,8,mastery?'daily-mastery':null)
 const extra=questions.filter(q=>q.subject===subject&&taught[q.topicId]===true).map(q=>({topicId:q.topicId,conceptId:q.conceptId,sessionFamily:q.conceptId,ids:[q.id]}))
 const topics=[...new Set([...base.concepts,...extra].map(x=>x.topicId))]
 for(const removed of [null,...topics]){
 const count=gs=>{const concepts=gs.filter(g=>g.topicId!==removed&&taught[g.topicId]!==false)
 const r=buildApprovedDailySlots({entry:{...base,concepts},state:{today:day,formalAttemptLog:[]},target,mode,distinct:mastery})
 return [new Set(concepts.map(g=>g.sessionFamily||g.conceptId)).size,new Set(r?.map(x=>x.family)||[]).size]}
 stress.push({subject,id,removed,old:count(base.concepts),trial:count([...base.concepts,...extra])})
 }
 }}
for(const [k,v] of Object.entries({examples,probes,questions,stress,edits}))fs.writeFileSync(k+'.json',JSON.stringify(v))
console.log(stress.length,stress.filter(x=>x.trial[1]<(x.id.includes('mastery')?20:10)),stress.filter(x=>x.old[0]<20&&x.id.endsWith('mastery-a')))
