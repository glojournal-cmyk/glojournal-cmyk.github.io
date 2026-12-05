import assert from 'node:assert/strict';
import {test} from 'node:test';
import {guardScienceMarker,hasExplicitDenial} from './science-denial-guard-20261205.mjs';
const question={id:'fixture',format:'mark_points',answer:{markPoints:['Oxygen moves by diffusion','There is a concentration gradient'],totalMarks:2}};
const accepted={ok:true,score:2,total:2,reviewOnly:false};
test('Explicit denials block automatic rubric credit even after positive statements',()=>{
 let calls=0;
 const marker=guardScienceMarker(()=>{calls++;return accepted});
 for(const input of ['It is not true that oxygen moves by diffusion.','IT IS FALSE THAT oxygen moves by diffusion','It isn’t correct that oxygen moves by diffusion','The gradient exists; it is not true that oxygen moves by diffusion.','I disagree with the statement: oxygen moves by diffusion.','Incorrect statement: oxygen moves by diffusion.','The answer is wrong: oxygen moves by diffusion.','I do not believe that oxygen moves by diffusion.']){
  for(const subject of ['biology','chemistry','physics']){const result=marker(question,input,subject,{});assert.equal(result.ok,false);assert.equal(result.score,0);assert.equal(result.reviewOnly,true);assert.equal(result.total,2);}
 }
 assert.equal(calls,0);
});
test('Ordinary scientific negatives and contrasts are not broadly blocked',()=>{
 const marker=guardScienceMarker(()=>accepted);
 for(const input of ['No oxygen is needed for anaerobic respiration.','Do not use the coarse focus at high power.','The cell wall does not control movement of substances.','There is no net movement.','Without a concentration gradient, net diffusion stops.','Not all metals react with water.','The temperature increases but pressure does not change.']){
  assert.equal(hasExplicitDenial(input),false);assert.equal(marker(question,input,'biology',{}),accepted);
 }
});
test('Non-science, simple numeric and finite answer routes unchanged',()=>{
 const marker=guardScienceMarker(()=>accepted),v='It is not true that this is the answer.';
 assert.equal(marker(question,v,'french',{}),accepted);
 assert.equal(marker({format:'calculation',answer:{value:10,units:['J']}},v,'physics',{}),accepted);
 assert.equal(marker({format:'typed_exact',answer:{accepted:['no oxygen']}},v,'biology',{}),accepted);
});
