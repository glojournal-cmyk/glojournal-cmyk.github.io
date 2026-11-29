import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const bank=JSON.parse(readFileSync(new URL('../qa-staging/math-graphs-q157-160-diagnostic-v2-20261129.json',import.meta.url),'utf8'));
function value(s){s=s.replace(/\s/g,'');const f=s.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/);if(f)return (f[1]?-1:1)*Number(f[2])/Number(f[3]);const root=s.match(/^\\sqrt\{(\d+)\}$/);return root?Math.sqrt(Number(root[1])):Number(s);}
test('Q157–160 independent geometry and diagnostic option arithmetic; no credit',()=>{
assert.equal(bank.status,'QA_ONLY_HOLD');
assert.equal(bank.questions.length,4);
for(let i=0;i<4;i++){
 const q=bank.questions[i], A=[1,2+i],B=[5,4+i], M=A.map((v,k)=>(v+B[k])/2);
 const m=-(B[0]-A[0])/(B[1]-A[1]), c=M[1]-m*M[0], n=i+1,d=[3,-2,-9,-18][i];
 const x=(c-d)/(n-m),y=n*x+d;
 assert.equal((x-A[0])**2+(y-A[1])**2,(x-B[0])**2+(y-B[1])**2);
 const expected=[ [x+y,Math.hypot(x,y),x*x+y*y,y*y-x*x,(x+y)**2,(y-x)**2], [x*y,x*y/2,x,y,(x+y)/2,x*x/2], [M[1]-y,x-M[0],y,-M[1],M[0]-x,y-M[1]], [x/y,-y/x,y,m,(B[1]-A[1])/(B[0]-A[0]),y/x] ][i];
 const actual=q.options.map(o=>value(o.latex));
 assert.equal(new Set(actual).size,6);
 actual.forEach((v,k)=>assert.ok(Math.abs(v-expected[k])<1e-10,q.sourceId+' '+q.options[k].id));
 assert.equal(q.correctOptionId,['C','B','F','F'][i]);
 assert.equal(q.dailyEligible,false);
 assert.equal(q.options.filter(o=>o.errorPath).length,5);
}
});
