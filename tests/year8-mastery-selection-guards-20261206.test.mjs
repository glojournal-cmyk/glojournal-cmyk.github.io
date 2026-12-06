import assert from 'node:assert/strict';
import {enforceDistinctYear8MasteryAfterRetry as guard,fillDailyLockedQuestions as fill} from '../assets/daily-locked-question-fallback-20261021.js';
import {otherYear8DailyReservations as reserve} from '../assets/daily-question-reservations-20261101.js';
const opt={locked:true,year:8,mode:'mastery'};
const mk=(id,c=id,extra={})=>({id,conceptId:c,topicId:'fixture-topic',status:'enabled',year:8,subject:'physics',...extra});
const a=mk('a','one'),av=mk('a-v','one'),b=mk('b','two'),c=mk('c','three');
const cases=[
 ['distinct',[a,av,b,c],[a,av,b,c],opt,['a','b','c']],
 ['correct family',[a,av,b],[a,av,b],{...opt,seenCorrect:{a:1}},['b']],
 ['history suffix',[a,av,b],[a,av,b],{...opt,seenCorrect:{'a@attempt':1}},['b']],
 ['receipt suffix',[a,av,b],[a,av,b],{...opt,creditedIds:['a@attempt']},['b']],
 ...[{status:'disabled'},{status:'proposed'},{preview:true},{status:'preview'},{formal:false},{_repair:true},{expansion:{chatgptReview:{capacityCreditAuthorized:false}}},{status:undefined}].map((x,i)=>{const q=mk('invalid'+i,'invalid'+i,x);return ['invalid '+i,[a,q,b],[a,q,b],opt,['a','b']]}),
 ['authorized expansion',[a,mk('approved','new',{expansion:{chatgptReview:{capacityCreditAuthorized:true}}}),b],[a,mk('approved','new',{expansion:{chatgptReview:{capacityCreditAuthorized:true}}}),b],opt,['a','approved','b']],
 ['missing source',[a,mk('unknown'),b],[a,b],opt,['a','b']],
 ['wrong source family',[{...a,conceptId:'fake'},b],[a,b],opt,['b']],
 ['wrong source topic',[{...a,topicId:'elsewhere'},b],[a,b],opt,['b']],
 ...[{mode:'standard'},{locked:false},{year:9}].map((x,i)=>{const q=mk('proposed','other',{status:'proposed'});return ['non-target '+i,[a,q,b],[a,q,b],{...opt,...x},['a','proposed','b']]})
];
for(const [name,items,bank,options,want] of cases)assert.deepEqual(guard(items,bank,options).map(q=>q.id),want,name);
const day='2026-12-06',topicId='fixture-topic',subject='physics',A='y8-mastery-a',B='y8-mastery-b';
let count=0;
for(const n of [19,20,25,40,45,60])for(const reverse of [false,true]){
 const bank=Array.from({length:n},(_,i)=>mk('q'+i));
 const make=id=>({id,planDate:day,assignedSubject:subject,assignedYear:8,assignedTopic:topicId,target:20});
 const state={today:day,daily:[make(A),make(B)]};
 const rank=(rows,s,n)=>(reverse?rows.slice().reverse():rows.slice()).slice(0,n);
 const choose=id=>fill([],bank,{locked:true,mode:'mastery',size:20,topicId,subject,requireDistinctConcepts:true,reservedIds:reserve(state,bank,{day,taskId:id,subject,year:8,topicId})},rank,(rows,m,n)=>rows.slice(0,n));
 const x=choose(A),y=choose(B);
 assert.equal(x.length,Math.min(n,20));assert.equal(y.length,Math.min(Math.max(n-20,0),20));
 assert.equal(x.filter(q=>y.some(v=>v.conceptId===q.conceptId)).length,0);
 count++;
}
console.log('PASS '+cases.length+' guard cases, '+count+' reservation cases');
