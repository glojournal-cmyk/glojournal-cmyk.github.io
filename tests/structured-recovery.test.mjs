import {test} from 'node:test'
import assert from 'node:assert/strict'
import {structuredMark,validReviewRule} from '../assets/review-rule.js'
import {supportsRecovery} from '../assets/academic-registry.js'
import {submitRecovery} from '../assets/recovery-core.js'
import {reservedFamilies} from '../assets/recovery-cross-plan-reservations-20261206.js'
function sample(format,rule){
 const id='unit-fixture'
 return {id,format,answer:{totalMarks:rule.total,reviewRule:{version:'review-20261219.1',id,format,...rule}}}
}
const points={kind:'clauses',total:2,groups:[['+protein'],['-starch']]}
test('Format support requires a matching versioned rubric, no global unblocking',()=>{
 for(const format of ['mark_points','extended_response']){
  const q=sample(format,points)
  assert(supportsRecovery(q,{}))
  assert(!supportsRecovery({...q,id:'other'},{}))
  assert(!supportsRecovery({...q,answer:{totalMarks:2}},{}))
  assert(!validReviewRule(sample(format,{...points,total:3})))
 }
 assert(!supportsRecovery(sample('calculation',points),{}))
})
test('Distinct claims bind to the analyte and a contradiction cancels only that point',()=>{
 const q=sample('mark_points',points)
 for(const [text,expected]of [['protein present; no starch',2],['protein absent; starch present',0],
  ['protein present; protein detected',1],['protein present; protein absent; starch absent',1]]){
  const m=structuredMark(q,text)
  assert.equal(m.score,expected);assert.equal(m.ok,expected===2);assert.equal(m.manual,false)
 }
 assert.equal(structuredMark(q,'protein present; no starch; actually the opposite').manual,true)
})
test('Substitution and final answer have independent ceilings',()=>{
 const q=sample('calculation',{kind:'method',unit:'J',total:2,tolerance:0.001,factors:[0.5,4,2],value:8})
 Object.assign(q.answer,{value:8,tolerance:0.001})
 for(const [text,score]of [['0.5 × 4 × 2² = 8 J',2],['8',1],['0.5*4*2^2=7 J',1],['8 W',0],['0.5*4*2^2=8 W',1],['8.002',0]]){
  const m=structuredMark(q,text);assert.equal(m.score,score);assert.equal(m.ok,score===2)
 }
})
test('No writer runs for disabled questions or malformed review receipts',async()=>{
 const q=sample('extended_response',points)
 let writes=0
 const args={input:{date:'2026-12-15',today:'2026-12-18'},answer:'unrecognised',now:'2026-12-18T12:00:00Z',createdAt:'2026-12-18T11:00:00Z',
 markQuestion:structuredMark,saveFirstAnswer(){writes++}}
 assert.equal((await submitRecovery({...args,q:{...q,status:'disabled'}})).reason,'ineligible-bank-question')
 assert.equal((await submitRecovery({...args,q})).reason,'invalid-review-receipt')
 assert.equal(writes,0)
})
test('Existing reservations cover a new surface ID for the same concept',()=>{
 const r=reservedFamilies([{approvedConceptByQuestion:{choice:'one'},languageSplit:{latin:{approvedConceptByQuestion:{typed:'two'}}}}])
 assert.deepEqual([...r.reservedConcepts],['one','two'])
})

test('Unverified storage does not acknowledge an uncertain first answer',async()=>{
 const q=sample('extended_response',points);
 Object.assign(q,{prompt:'Give the two results.',subject:'biology'});
 const args={input:{date:'2026-12-15',today:'2026-12-18'},q,taskId:'y8-mastery-a',subject:'biology',
  scope:{year:8,topicId:'food-tests',mode:'mastery'},answer:'An unfamiliar response with original wording. ',
  now:'2026-12-18T12:00:00Z',createdAt:'2026-12-18T11:00:00Z',markQuestion:structuredMark};
 let received;
 const out=await submitRecovery({...args,saveFirstAnswer(row){received=row;throw Error('unavailable')}});
 assert.deepEqual(out,{saved:false,reason:'answer-not-durably-saved'});
 assert.equal(received.response,args.answer);
 assert.equal(received.correct,null);
 assert.equal(received.marksEarned,undefined);
})
