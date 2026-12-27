import test from 'node:test'
import assert from 'node:assert/strict'
import {dailyVocabReservations,dailySubmissionReservation,replaceReservedDailySlot} from '../assets/recovery-cross-plan-reservations-20261206.js'
const day='2026-12-15'
const id='la-y8-src-16aug-perfect-02'
const vocab={planDate:day,id:'latin-vocab',dailyV3:true}
const pair={planDate:day,id:'languages-standard',dailyV3:true,languageSplit:{latin:{approvedQuestionIds:[id],approvedConceptByQuestion:{[id]:'perfect2'}}}}
const state={daily:[vocab,pair]}
const storage={getItem:()=>null}
const question={id,_dailyVocab:'latin',_vocabConcept:'verb',_dailyYear8:true,answer:{accepted:['x']}}
const base={storage,state,day,taskId:vocab.id,question}
test('Latin Vocab can use a separately scoped presentation without replacing issued Standard pins',()=>{
 const held=dailyVocabReservations(storage,day,'latin',state)
 assert(!held.ids.has(id)&&!held.concepts.has('perfect2'))
 assert(!dailyVocabReservations(storage,day,'french',state).ids.has(id))
 assert.equal(dailySubmissionReservation(base).allowed,true)
 assert.equal(dailySubmissionReservation({...base,question:{...question,id:id+'@1'}}).allowed,true)
 assert.equal(dailySubmissionReservation({...base,question:{...question,id:'unused'}}).allowed,true)
 assert.equal(dailySubmissionReservation({...base,taskId:pair.id,question:{id}}).allowed,true)
 const alt={...question,id:'other',_vocabConcept:'other'}
 const req={...base,base:[question],candidates:[question,alt]}
 assert.equal(replaceReservedDailySlot(req).replaced,false)
 assert.equal(replaceReservedDailySlot({...req,checked:true}).replaced,false)
 assert.equal(req.base[0],question)
})
test('same-day evidence never excludes an independent vocabulary sitting',()=>{
 const row={questionId:id,day,dailyTaskId:pair.id,formal:true,subject:'latin'}
 for(const [entry,held] of [[row,false],[{...row,day:'2026-12-14'},false],[{...row,dailyTaskId:vocab.id},false],[{...row,repair:true},false],[{...row,formal:false},false]]){
 const s={daily:[vocab],formalAttemptLog:[entry]}
 assert.equal(dailyVocabReservations(storage,day,'latin',s).ids.has(id),held)
 }
})
