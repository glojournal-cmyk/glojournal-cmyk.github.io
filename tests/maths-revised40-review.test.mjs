import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {mathsRichTextHTML,mathsOptionHTML,latexMathML} from '../assets/math-study/math-v31-native-mathml.js';
const dir='qa-staging/maths-academic-gate-20261129/';
const read=name=>JSON.parse(fs.readFileSync(dir+name,'utf8'));
const original=read('bank.json'),bank=read('bank-revised40-review.json'),patch=read('40-repairs-integrated.json'),register=read('revised40-review-register.json');
const changed=new Map(patch.items.map(x=>[x.number,x]));
const hash=x=>createHash('sha256').update(x).digest('hex');
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),sum=a=>a.reduce((s,x)=>s+x,0);
const near=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b));
function numeric(s){
 s=s.trim();
 let m=s.match(/^(-?)\\(?:dfrac|frac)\{(-?\d+)\}\{(-?\d+)\}$/);
 if(m)return (m[1]?-1:1)*Number(m[2])/Number(m[3]);
 m=s.match(/^(-?\d+(?:\.\d+)?)\\times10\^\{?(-?\d+)\}?$/);
 if(m)return Number(m[1])*10**Number(m[2]);
 if(/^-?\d+(\.\d+)?$/.test(s))return Number(s);
 throw Error('Unexpected numeric option '+s);
}
// Direct enumeration or algebraic calculations, not the displayed answer strings.
const expected={
 4:sum(seq(1,20).filter(n=>2**n>4&&2**n<=1024&&(23-n)%3===0)),
 7:(()=>{const n=seq(1,12).find(n=>2**(2*n-2)-7*2**(n-1)===8);return 2**n+n})(),
 9:(()=>{const x=seq(1,5).find(x=>2**(2*x)+2**(2*(6-x))===272);return x*(6-x)})(),
 10:6*2,
 12:sum(seq(0,3).map(n=>48/(.5**2)*.5**n)),
 15:2**2+(.25)**2,
 24:sum(seq(1,20).filter(n=>2**(2*n-10)>=.25&&2**(2*n-10)<64)),
 31:(()=>{const y=3,x=2*y+3;return 2**(x-2*y)+3**(y-2)})(),
 32:sum(seq(-10,20).filter(x=>3**(7-x)>=1/9&&3**(7-x)<81&&x*x-8*x<0)),
 37:sum(seq(-10,10).filter(a=>2*10**(a+4)>=2e5&&2*10**(a+4)<2e8).map(a=>a*(3-a))),
 39:sum(seq(1,20).map(x=>5*x-10).filter(k=>k>0&&k<20)),
 41:(()=>{const a=seq(1,7).find(a=>.8*10**(2*a-8)>1&&.8*10**(2*a-8)<=1000);return 4*10**a-5*10**(8-a)})(),
 48:2000*(4500/500)**1.5*.75*2.4/1000,
 49:3.2e-3*(1.25e-4/8e-6)**(2/3),
 59:sum(seq(1,12).filter(n=>n%3===0&&4.1209*10**(2*n)>4e8&&4.1209*10**(2*n)<4.2e12)),
 60:(()=>{const n=seq(1,8).find(n=>2*n-(9-n)===6);return 3.95*10**n-7.9*10**(9-n)})(),
 123:2*(1/3)**2,
 124:4*3-4-1.5-1.5,
 135:(8-1.5)*((8-1.5)/2.5)/2,
 136:((4-2)/2)*((-4-2)/2),
 145:(6*3/2)/(4*8/2),
 146:(9/3)*9/2,
 160:(3-2)/3,
 169:(16*19+5*27)/17,
 171:(()=>{const roots=seq(-10,10).filter(k=>(k+1)*(k-2)===10);return roots.find(k=>5/(k+1)*6!==6)})(),
 173:(()=>{const k=seq(1,10).find(k=>(k+1)*(k-1)===24);return k+12*8/(k+1)})(),
 174:(()=>{const k=seq(1,10).find(k=>k*(k+1)===12);return k+k})(),
 175:(14+3*2)/7,
 176:(8+2*(-1))/5,
 183:10/(6-1),
 187:85/((48/2+30/3)/2)+70/(30/3),
 188:(.38-.2)*7/(.5-.2)
};
const symbolic={
 83:{key:String.raw`x=\left(\frac{3}{y-2}-1\right)^2-5,\quad 2<y\le5`,ys:[2.1,3,4,5],inverse:y=>(3/(y-2)-1)**2-5,forward:x=>2+3/(1+Math.sqrt(x+5))},
 84:{key:String.raw`x=\frac{5-y}{2(y+1)},\quad y\ne-1,1`,ys:[-5,-2,0,2,4],inverse:y=>(5-y)/(2*(y+1)),forward:x=>{let u=(x+2)/(x-1);return (u-3)/(u+1)}},
 85:{key:String.raw`\dfrac{- y - 1}{3 y - 5}`,ys:[-3,0,2,4],inverse:y=>(-y-1)/(3*y-5),forward:x=>1+2/(3+4/(x-1))},
 86:{key:String.raw`\dfrac{5 \left(4 - y\right)}{y - 7}`,ys:[-3,0,3,8],inverse:y=>5*(4-y)/(y-7),forward:x=>2+5/(1+3/(x+2))},
 87:{key:String.raw`x=\left(\frac{y+\sqrt{y^2+8y}}{2}\right)^2-2`,ys:[.1,1,2,5],inverse:y=>((y+Math.sqrt(y*y+8*y))/2)**2-2,forward:x=>(x+2)/(Math.sqrt(x+2)+2)},
 88:{key:String.raw`x=\frac{2(1-y)}{y^2}`,ys:[.1,.3,.5,.9],inverse:y=>2*(1-y)/(y*y),forward:x=>(Math.sqrt(2*x+1)-1)/x},
 100:{key:String.raw`x=-1-\sqrt{\frac{7y-4}{1-y}}`,ys:[4/7,.6,.8,.99],inverse:y=>-1-Math.sqrt((7*y-4)/(1-y)),forward:x=>(x*x+2*x+5)/(x*x+2*x+8)},
 102:{key:String.raw`x=\frac{2(1-\sqrt{y})}{1+\sqrt{y}},\quad 0<y<1`,ys:[.01,.1,.5,.9],inverse:y=>2*(1-Math.sqrt(y))/(1+Math.sqrt(y)),forward:x=>((x-2)/(x+2))**2}
};
test('integrated bank has exactly forty replacements, 160 unchanged items, five topics of forty, no credit',()=>{
 assert.equal(hash(fs.readFileSync(dir+'bank.json')),'3de2caea862cc2f370635781a384714957747eeec6bfde3c533c0ecae0627cd0');
 assert.equal(changed.size,40);assert.equal(bank.questions.length,200);
 assert.equal(new Set(bank.questions.map(q=>q.sourceId)).size,200);assert.equal(new Set(bank.questions.map(q=>q.revisionId)).size,200);
 const counts={};
 for(const [i,q] of bank.questions.entries()){
  const old=original.questions[i],replacement=changed.get(i+1);
  assert.equal(q.sourceId,old.sourceId);assert.equal(q.topicId,old.topicId);
  if(replacement){assert.deepEqual(q,replacement.question);assert.notEqual(q.revisionId,old.revisionId);}
  else assert.deepEqual(q,old);
  assert.equal(q.dailyEligible,false);counts[q.topicId]=(counts[q.topicId]||0)+1;
  assert.equal(q.options.length,6);assert.equal(new Set(q.options.map(o=>o.id)).size,6);
  assert.equal(new Set(q.options.map(o=>o.latex)).size,6);
  assert.equal(q.options.find(o=>o.id===q.correctOptionId).latex,q.correctAnswerLatex);
 }
 assert.deepEqual(Object.values(counts),[40,40,40,40,40]);
 assert.equal(bank.review.formalApproval,false);
 assert.equal(register.records.length,200);
 for(const [i,a] of register.records.entries()){assert.equal(a.revisionId,bank.questions[i].revisionId);assert.equal(a.reviewStatus,'PENDING');assert.equal(a.dailyEligible,false)}
 assert.equal(register.records.filter(a=>a.previouslyCandidate).length,174);
});
test('all 200 stems, 1200 options, solutions and correct answers render offline',()=>{
 for(const [i,q] of bank.questions.entries()){
  try{
   assert.ok(mathsRichTextHTML(q.stem));
   for(const o of q.options)assert.match(mathsOptionHTML(o),/^<math xmlns=/);
   for(const s of q.workedSolutionSteps)assert.ok(mathsRichTextHTML(s));
   assert.match(latexMathML(q.correctAnswerLatex),/^<math xmlns=/);
  }catch(e){throw Error('Q'+(i+1)+': '+e.message)}
 }
});
test('32 revised numerical keys recalculated; all numerical distractors differ; 8 inverse formula keys checked and round-tripped',()=>{
 assert.equal(Object.keys(expected).length,32);assert.equal(Object.keys(symbolic).length,8);
 for(const [n,a] of changed){
  const q=a.question;
  if(Object.hasOwn(expected,n)){
   const values=q.options.map(o=>numeric(o.latex)),answer=expected[n];
   assert.ok(near(numeric(q.correctAnswerLatex),answer),'Q'+n+' incorrect key');
   assert.equal(values.filter(v=>near(v,answer)).length,1,'Q'+n+' multiple correct options');
   for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)assert.ok(!near(values[i],values[j]),'Q'+n+' numeric equivalent options');
  }else{
   const s=symbolic[n];assert.ok(s,'Missing symbolic Q'+n);
   assert.equal(q.correctAnswerLatex,s.key,'Q'+n+' inverse formula changed');
   for(const y of s.ys)assert.ok(near(s.forward(s.inverse(y)),y),'Q'+n+' round-trip');
  }
  assert.equal(q.options.filter(o=>o.id!==q.correctOptionId&&typeof o.errorPath==='string'&&o.errorPath.trim()).length,5);
 }
 console.log('MATHS_REVISED40_QA '+JSON.stringify({bankSHA256:hash(fs.readFileSync(dir+'bank-revised40-review.json')),questions:200,changed:40,numericKeys:32,numericWrongOptions:160,symbolicKeys:8,symbolicRoundTrips:Object.values(symbolic).reduce((a,s)=>a+s.ys.length,0),formalApproval:false}));
});
