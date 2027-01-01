import {guided as claims} from '../../assets/guided-index.js'
const packets=new Map(claims.filter(z=>process.env.EXTRA==='1'?z[5]==='guided-extra.js':process.env.EXTRA==='0'?z[5]!=='guided-extra.js':true).map(([id,subject,year,topicId,conceptId])=>[id,{id,subject,year,topicId,conceptId}]))
import {reviewed} from '../../assets/register-index.js'
import {resolveMixedDailyTask} from '../../assets/daily-subject-scope-20261230.js'
import fs from 'node:fs'
const tests={}
let n=0
for(const sy of [...new Set([...packets.values()].map(q=>q.subject+q.year))]){
 const supply=[...packets.values()].filter(q=>q.subject+q.year===sy)
 const {subject,year}=supply[0]
 while(supply.length){
  const day=new Date(Date.UTC(2027,0,5+n++)).toISOString().slice(0,10),id=year===9?'y8-standard-b':'y8-standard-a'
  const family=new Set(),slots=[],focus=[]
  function add(key,topicId,c,f){
   if(slots.length>=10||family.has(c)||family.has(f||c))return false
   family.add(c);family.add(f||c)
   slots.push({questionId:key,topicId,conceptId:c,family:f||c,subject,year,slotId:key,presentation:1,repeated:false})
   return true
  }
  for(const q of [...supply])if(focus.length<5&&add(q.id,q.topicId,q.conceptId)){focus.push(q.id);supply.splice(supply.indexOf(q),1)}
  for(const [topicId,rows] of Object.entries(reviewed[sy]))for(const [key,c,f] of rows)add(key,topicId,c||key,f)
  const task={id,dailyV3:true,planVersion:3,eligibilityVersion:1,progress:0,done:false,supplyBlocked:false,planDate:day,assignedSubject:subject,assignedYear:year,target:10,href:'/study/'+subject+'/practise?daily=1&locked=1&year='+year+'&mode=standard&task='+id+'&v3slots=1',mixedDailySections:[{subject,year,target:10,slots}]}
  if(!resolveMixedDailyTask(task,day,subject)){console.log(slots.map(q=>[q.questionId,q.family,q.conceptId]));throw Error('invalid '+sy+day)}
  for(const key of focus)tests[key]={day,task}
 }
}
fs.writeFileSync('examples.json',JSON.stringify(tests))
console.log('prepared',Object.keys(tests).length,n)
