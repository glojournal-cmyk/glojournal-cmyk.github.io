import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mathsRichTextHTML,mathsOptionHTML} from '../assets/math-study/math-v31-native-mathml.js';
const bank=JSON.parse(readFileSync(new URL('../qa-staging/maths-academic-gate-20261129/bank.json',import.meta.url),'utf8'));
assert.equal(bank.questions.length,200);
let stems=0,options=0,steps=0;const errors=[];
for(const q of bank.questions){
 for(const [kind,values,render] of [['stem',[q.stem],mathsRichTextHTML],['option',q.options,mathsOptionHTML],['step',q.workedSolutionSteps,mathsRichTextHTML]]){
  for(const [i,v] of values.entries()){
   try {const html=render(v);assert.ok(html.length>0);assert.ok(!/<script|<iframe|<img/i.test(html));if(kind==='option'){assert.match(html, /^<math /);options++;}else if(kind==='stem')stems++;else steps++;}
   catch(e){errors.push(q.sourceId+' '+kind+' '+(i+1)+': '+e.message);}
  }
 }
}
console.log(JSON.stringify({stems,options,steps,errors},null,2));
assert.equal(errors.length,0);assert.equal(stems,200);assert.equal(options,1200);
