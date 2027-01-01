// Standalone synthetic regression only. Run from the app root on a disposable Node process.
// No app writes, student data, live URLs or migration. Test the checked-out code, not a copy.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const asset=name=>import(pathToFileURL(resolve('assets',name+'.js')).href)
const clock=await asset('recovery-policy')
const {reconcileV3VocabRecoveryHistory}=await asset('daily-v3-vocab-recovery-ledger-20261206')
const {dailyVocabTotal}=await asset('daily-vocab-total-20261020')
function run(api, setClock) {
 const {opens,expiry,london}=api.clock
 const iso=t=>new Date(t).toISOString(), stats={},examples={}
 function check(group,expected,observed,detail){
   const rec=stats[group]??={cases:0,failures:0}
   rec.cases++
   if(observed.some(row=>JSON.stringify(row)!==JSON.stringify(expected))){
     rec.failures++
     examples[group]??={detail,expected,observed}
   }
 }
 function fixture(date,subject,offset,delay,mask,order,flip,patch,late=false){
   const end=expiry(date),at=end+offset,now=end+delay
   setClock(now)
   const today=london(now),taskId=subject+'-vocab',topicId='fixture'
   const concepts=Array.from({length:29},(_,i)=>subject+'-vocab-word'+i).sort()
   const q={year:8,topicId,questionId:'q30',slotId:'q30',concept:subject+'-y8-vocab-final',purpose:'missing-credit',presentation:1,repeated:false}
   const task={id:taskId,dailyV3:true,eligibilityVersion:1,progress:29,target:30,done:false,vocabularyBaseline:{concepts,progress:29}}
   const days=late?[date]:[date,'2027-01-02'],plans={},dailyLog={}
   for(const d of days){
     const t=opens(d)+1000
     plans[d+'|'+subject]={date:d,version:1,subject,createdAt:iso(t),createdOn:london(t),originalCorrect:29,originalConcepts:concepts,eligibilityVersion:1,extraItems:0,items:[q]}
     dailyLog[d]={date:d,tasks:[{...task,planDate:d}]}
   }
   const rows=[...days,today].map((d,i)=>({
     subject,formal:true,repair:false,assisted:false,hintUsed:false,scaffolded:false,mode:'y8vocab',
     day:london(at),at:iso(at),dailyTaskId:taskId,year:8,questionId:q.questionId,vocabConcept:q.concept,topicId,
     attemptId:i===days.length?'daily':'v3-pinned-recovery:'+d+':'+taskId+':q30',
     ...(i===days.length?{dailyVocab:subject}:{recoveryFor:d}),correct:!!(mask&(1<<i))
   }))
   const log=patch==='none'?[]:patch==='firstWrong'?[{...rows[0],correct:false,at:iso(at-200)},rows[0]]:
     patch?[{...rows[0],...patch}]:order.map(i=>rows[i])
   const state={today,daily:[{...task,planDate:today}],dailyLog,formalAttemptLog:log}
   const storage={getItem:k=>k==='lux-v3-vocab-recovery-plans-v1'?JSON.stringify(plans):null}
   function reconcile(){
     for(const d of flip?[...days].reverse():days){
       state.dailyLog=api.reconcileV3VocabRecoveryHistory({state,date:d,today,subject,pool:[q],storage})
     }
     return [...days.map(d=>state.dailyLog[d].tasks[0].progress),api.dailyVocabTotal(state,subject,today).progress]
   }
   return [reconcile(),reconcile()]
 }
 for(const subject of ['french','latin']){
   for(const date of ['2027-01-01','2027-03-27','2027-10-30']){
     for(const [offset,delay,patch,want] of [[-1000,-500,null,30],[-1000,1000,null,30],[-1000,86401000,null,30],[-1000,-500,'none',29],[-1000,-500,'firstWrong',29],[0,1000,null,29]]){
       check(want===30&&delay>0?'timelyProofAfterExpiry':'deadlineControls',[want,29],fixture(date,subject,offset,delay,1,[0],false,patch,true),{date,subject,offset,delay,patch})
     }
   }
   const test=(...args)=>fixture('2027-01-01',subject,-43200000,-43100000,...args)
   for(let mask=0;mask<8;mask++)for(const order of ['012','021','102','120','201','210'])for(const flip of [true,false]){
     check('independentDates',[0,1,2].map(i=>29+Number(!!(mask&(1<<i)))),test(mask,[...order],flip),{subject,mask,order,flip})
   }
   for(const patch of [{slotId:'q30#2'},{slotId:'other'},{attemptId:'v3-pinned-recovery:2027-01-02:'+subject+'-vocab:q30'},{dailyTaskId:'other'},{questionId:'wrong'},{vocabConcept:'wrong'},{topicId:'other'},{recoveryFor:'2027-01-03'},{assisted:true},{hintUsed:true},{scaffolded:true},{repair:true},{formal:false},{year:9},{slotId:'q30#2',attemptId:'v3-pinned-recovery:2027-01-01:'+subject+'-vocab:q30#2'}]){
     check('mismatchedEvidence',[29,29,29],test(1,[0],false,patch),{subject,patch})
   }
 }
 return {stats,examples}
}
const realNow=Date.now
try{
 const report=run({clock,reconcileV3VocabRecoveryHistory,dailyVocabTotal},t=>{Date.now=()=>t})
 console.log(JSON.stringify(report,null,2))
 if(Object.values(report.stats).some(x=>x.failures))process.exitCode=1
}finally{Date.now=realNow}

