import assert from 'node:assert/strict';
import fs from 'node:fs';

const out = name => new URL(name,import.meta.url);
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(Math.abs(a),Math.abs(b),1e-6);
const range=(start,end)=>Array.from({length:end-start+1},(_,i)=>i+start);
const sum=values=>values.reduce((a,b)=>a+b,0);
const square=n=>Number.isInteger(Math.sqrt(n));
const gcd=(a,b)=>b===0n?a:gcd(b,a%b);
const pairs=n=>n*(n-1)/2;
const precision=(n,p)=>Number(n.toPrecision(p));
const bruteIndices=range(1,8).map(n=>72n**BigInt(n)*50n**BigInt(9-n))
  .filter(n=>{const a=BigInt(Math.round(Math.cbrt(Number(n))));return a**3n===n;});
let common=bruteIndices.reduce(gcd);
let factors=0;
for(const p of [2n,3n,5n])while(common%p===0n){common/=p; factors++;}
assert.equal(common,1n);
const integerTriples=range(1,5).flatMap(a=>range(1,5).flatMap(b=>range(1,5)
  .filter(c=>3*2**a+2**b+5*2**c===96&&(3*2**a)**2+(2**b)**2===(5*2**c)**2)
  .map(c=>a+b+c)));
assert.equal(integerTriples.length,1);
const twiceExponents=range(1,42).map(i=>13-2*(i-1));
assert.equal(sum(twiceExponents.slice(0,4)),40);
assert.equal(sum(twiceExponents.slice(0,8)),48);
const indexSolutions={
  I01:factors,
  I02:((5+Math.sqrt(21))/2)**4-((5-Math.sqrt(21))/2)**4,
  I03:range(1,10000).find(k=>square(k*243/128)&&square(k*8/27)),
  I04:sum(range(1,40).filter(n=>sum(twiceExponents.slice(0,n))>=48)),
  I05:range(-100,100).map(n=>[n,Math.max(2**(2*n-3),4**(8-n)/2,2**(n+3))])
    .sort((a,b)=>a[1]-b[1])[0].reduce((a,b)=>a+b),
  I06:sum(range(1,65).filter(k=>range(1,10).filter(n=>4**n-k*2**n+64===0).length===2)),
  I07:(64/729)**(1/3)+216/108,
  I08:integerTriples[0],
  I09:sum(range(1,20).filter(n=>{const a=2**n*(2**(n+1)-1);return a%(96*7)===0&&a%2**15!==0;})),
  I10:range(1,15).flatMap(a=>range(a+1,15).flatMap(b=>range(b+1,15)
    .filter(c=>a+b+c===15&&2**a+2**c===5*2**(b-1)).map(c=>2**c-2**a)))[0]
};
const batch=range(1,32).reverse().find(b=>(1144-35*b)%24===0&&1144>35*b);
const original=range(1501,20000).find(n=>pairs(n)-pairs(n-1500)===16874250);
const stock=[200000,230000,272000];
while(stock.at(-1)<=400000)stock.push(1.4*(stock.at(-1)-stock.at(-2))+stock.at(-1));
const standardSolutions={
  S01:Math.floor((Math.ceil(4150000/7)*5-240000)/12000),
  S02:range(-12,4).map(n=>1164e-7/(100/3-1)/10**n).map((a,i)=>[a,i-12])
    .filter(([a])=>a>=3&&a<10).map(([a,n])=>a*10**n)[0],
  S03:(36e-4/27**(2/3))*19*(25e-3/0.95),
  S04:(1.12e-3-1.5e-4)/2+(1.5e-4)*(1e-3-3.6e-4)/(4.8e-4-3.6e-4),
  S05:(1144-35*batch)*1e4*5/6+35*batch*1e4*7/8,
  S06:pairs(original-1500),
  S07:precision(1000*0.9*0.75/(2*0.2*(2500000-1000)),3),
  S08:((p)=>Math.ceil((0.25*p+2*(98e6-0.45*p))/2.5e6)*2.5e6)((128e6-98e6)/(0.6-0.45)),
  S09:stock.at(-1),
  S10:Math.sqrt(1.8e8/(49/9*0.8))+Math.sqrt(8e7/(49/9*0.2))
};

const graphSolutions={
  G01:[8+Math.sqrt(32),8-Math.sqrt(32)].map(a=>{assert(near(2/a+3/(48/a),1));return a;}).reduce((a,b)=>a+b),
  G02:((x1,x2)=>{
    const ordinate=x=>x*x-6*x+11;
    const gradient=x=>(ordinate(x)-2)/x;
    for(const x of [x1,x2])assert(near(ordinate(x+1)-(2+(x+1)*gradient(x)),1));
    return Math.abs((gradient(x1)-gradient(x2))*16/2);
  })(3,-3),
  G03:sum(range(0,7999).map(i=>{const x=(i+0.5)/1000;
    return Math.max(0,Math.min(5,10-x)-Math.max(1,3-2*x,x-3))/1000;})),
  G04:((x)=>{const f=t=>t*t-6*t+7;return 2*f(x)+f(2-x);})(1),
  G05:2*Math.sqrt(((2.5+1)**2+(2.5-3)**2)-2.5**2),
  G06:((a,b)=>{assert(near((3/(2-a))*(3/(2-b)),-1)&&b-a===10&&a>0);return a+b;})(1,11),
  G07:((t)=>{assert(near((t+2)**2+(2*t-1)**2,2*((t-4)**2+(2*t-3)**2)));
    return Math.abs((-2)*(3-2*t)+4*(2*t-1)+t*(1-3))/2;})(4-Math.sqrt(7)),
  G08:Math.abs(((-2)*16)-(4*4))/2,
  G09:((d)=>{const num=t=>48-Math.abs(48-(18*(t-d)))-Math.abs(48-12*t);
    assert(near(num(5),0));return 12*((48+18*d)/30);})(1/3),
  G10:((a,b)=>(a-b)**2+(12/a-12/b)**2)(1+Math.sqrt(7),1-Math.sqrt(7))
};
const inventories=range(1,38).flatMap(a=>range(1,39-a).map(b=>[a,b,40-a-b]))
  .filter(([a,b,c])=>a+3*b+5*c===104&&square(c)&&b>a);
const pairMatch=range(7,12).find(n=>pairs(n)+pairs(12-n)===34);
const systemSolutions={
  E01:Math.min(...inventories.map(([,b])=>b)),
  E02:sum(range(1,7).flatMap(x=>range(x,7).filter(y=>x*x+y*y===52&&(x+2)*(y+2)===48)
    .map(y=>x**3+y**3))),
  E03:(50*0.28+25*0.44)/(50+25),
  E04:Math.hypot(17/3+5,7/3+3)**2,
  E05:((a,b)=>range(0,b).find(t=>(a+t)/(a+b)>0.6))(...range(6,100)
    .flatMap(a=>range(4,100).filter(b=>2*(a-5)===b+5&&4*(a+3)===3*(b-3))
      .map(b=>[a,b]))[0]),
  E06:sum(range(0,8).filter(k=>range(3,5).filter(x=>x*x===2*k*x-k*k+1).length===1)),
  E07:sum(range(1,30).flatMap(k=>range(1,35).map(x=>[x,Math.round((36-2*x)/3),k]))
    .filter(([x,y,k])=>y>0&&2*x+3*y===36&&x-k*y===3).map(([x])=>x)),
  E08:pairs(pairMatch)/34,
  E09:sum(range(1,21).flatMap(x=>range(1,21)
    .filter(y=>[x+y===10,2*x-y===5,x*y===21].filter(Boolean).length===2).map(y=>(x-y)**2))),
  E10:[(10-4*Math.sqrt(5))/3,(10+4*Math.sqrt(5))/3]
    .map(t=>{assert(near(2*Math.sqrt(25-((3*t-10)/Math.sqrt(5))**2),6));return t;}).reduce((a,b)=>a+b)
};
const numeric={...indexSolutions,...standardSolutions,...graphSolutions,...systemSolutions};
const samples={
  C01:[[2,7],[3,4],[0.5,3]].map(([a,x])=>[{a,y:(Math.sqrt(x+a)-Math.sqrt(x-a))/(Math.sqrt(x+a)+Math.sqrt(x-a))},[x]]),
  C02:[[1,3,6],[-4,5,2],[5,1.8,8]].map(([a,b,x])=>[{a,b,y:x+b/(x-a)},[x]]),
  C03:[[3,4,9],[7,2,11],[0.5,1,2.5]].map(([x,w,r])=>[{w,y:2*Math.sqrt(r*r-x*x),
    z:2*Math.sqrt(r*r-(x+w)**2)},[x]]),
  C04:[4,9,25,1.21].map(x=>[{y:2/(Math.sqrt(x)-1)+3/(Math.sqrt(x)+1)},[x]]),
  C05:[[2,7],[1,8],[3,15]].map(([a,y])=>[{a,y},[2*a-y,2*a+y]]),
  C06:[[5,3],[13,12],[4,0.5]].map(([x,a])=>{const u=Math.sqrt(Math.sqrt(x*x-a*a));return [
    {p:Math.sqrt(x+a)-Math.sqrt(x-a),r:u-1/u},[x]];}),
  C07:[[1.1,1.7],[2,5],[3,5]].map(([t,u])=>[{y:t*u,z:t+u},[1/(u*u-1)]]),
  C08:[1.25,2,8].map(x=>[{y:(x+1/x-2)/(x+1/x+2)},[x]]),
  C09:[[5,2],[10,0.2],[6,3]].map(([p,q])=>[{y:p+q,d:Math.sqrt((p+q)**2-4*p*q)},[(2*p+q)/(p-q)]]),
  C10:[[3,4,5],[5,12,13],[8,15,17]].map(([x,other,h])=>[{s:2*x+other,b:h-x},[x]])
};
function formulaValue(option,variables){
  const source=option.replaceAll('−','-').replaceAll('²','^2').replace(/√([a-z])/g,'√($1)')
    .replace(/([a-z0-9)])√/g,'$1*√')
    .replace(/(\d)([a-z(])/g,'$1*$2').replace(/\)([a-z(])/g,')*$1')
    .replace(/([a-z])\(/g,'$1*(').replace(/([a-z])(?=[a-z])/g,'$1*').replaceAll('√','sqrt')
    .replace(/\^/g,'**');
  assert(/^[0-9a-z +*/.()-]+$/.test(source),source);
  return Function(...Object.keys(variables),'sqrt','return ('+source+');')(...Object.values(variables),Math.sqrt);
}
function numericValue(option){
  const s=option.replace(/ km$/,'').replaceAll('−','-').replace(/×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,match)=>
    'e'+[...match].map(c=>'⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)-1===-1?'-':'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''))
    .replace(/(\d+)?√(\d+)/g,(_,a,b)=>String(Number(a??1)*Math.sqrt(Number(b))));
  if(s.includes('/')){
    const [a,b]=s.split('/').map(Number);
    return a/b;
  }
  if(Number.isFinite(Number(s)))return Number(s);
  const parts=s.match(/^(-?[\d.]+)([+-])([\d.]+)$/);
  if(parts)return Number(parts[1])+(parts[2]==='+'?1:-1)*Number(parts[3]);
  throw Error('Invalid numeric option: '+option);
}
const letters='ABCDEF';
const topics={
  Indices:'indices','Standard Form':'standard-form','Changing the Subject':'changing-subject',
  Graphs:'straight-line-graphs','Simultaneous Equations':'simultaneous-equations'
};
const slug=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const questions=[];
let topic='';
for(const line of fs.readFileSync(out('challenge-source.txt'),'utf8').trim().split(/\r?\n/)){
  if(line.startsWith('# ')){topic=line.slice(2);continue;}
  const [shortId,conceptFamily,stem,raw,workedSolution,difficultyJustification]=line.split('|');
  assert(shortId&&topic&&stem&&workedSolution&&difficultyJustification,line);
  const choices=raw.split(';');
  assert.equal(new Set(choices).size,6,shortId);
  let accepted;
  let verification;
  if(samples[shortId]){
    const domains=samples[shortId];
    const outputs=choices.map(option=>domains.map(([variables])=>option.split(' and ')
      .map(term=>formulaValue(term,variables)).sort((a,b)=>a-b)));
    assert(outputs.flat(2).every(Number.isFinite),shortId);
    accepted=outputs.map((cases,i)=>cases.every((values,j)=>values.length===domains[j][1].length&&
      values.every((v,k)=>near(v,domains[j][1][k])))?i:-1).filter(i=>i>=0);
    assert.equal(new Set(outputs.map(x=>JSON.stringify(x))).size,6,shortId);
    verification={method:'Substitution into the original relation and branch checks on admissible witnesses',cases:domains,optionEvaluations:outputs};
  }else{
    const reference=numeric[shortId];
    assert(Number.isFinite(reference),shortId);
    const values=choices.map(numericValue);
    for(let a=0;a<values.length;a++)for(let b=a+1;b<values.length;b++)assert(!near(values[a],values[b]),shortId);
    accepted=values.map((value,i)=>near(value,reference)?i:-1).filter(i=>i>=0);
    verification={method:'Independent arithmetic, direct substitution or finite enumeration; see verifier',
      reference,optionEvaluations:values};
  }
  assert.equal(accepted.length,1,shortId+' '+JSON.stringify(verification));
  // Spread the keys across all six positions without including an answer-order hint.
  const offset=((questions.length*5+Math.floor(questions.length/6))%6-accepted[0]+6)%6;
  const indices=Array.from({length:6},(_,i)=>(i-offset+6)%6);
  const options=indices.map((j,i)=>({id:letters[i],text:choices[j]}));
  const correctOptionId=letters[(accepted[0]+offset)%6];
  verification.optionEvaluations=Object.fromEntries(indices.map((j,i)=>[letters[i],verification.optionEvaluations[j]]));
  const topicKey=topics[topic];
  questions.push({id:'SG-P1-G9-'+shortId,subject:'maths',year:9,format:'mc_single',topic,
    topicKey,conceptFamily,conceptFamilyId:'challenge-'+topicKey+'-'+slug(conceptFamily),
    proposedGrade:9,approvalStatus:'pending-parent-review',dailyEligible:false,taughtVerified:false,
    stem,options,correctOptionId,workedSolution:workedSolution.split(/(?<=\.) (?=[A-Z])/),
    difficultyJustification,verification});
}
assert.equal(questions.length,50);
assert.equal(new Set(questions.map(q=>q.id)).size,50);
for(const topic of new Set(questions.map(q=>q.topic)))assert.equal(questions.filter(q=>q.topic===topic).length,10);
fs.writeFileSync(out('challenge-bank-50.json'),JSON.stringify({schemaVersion:1,status:'unapproved-review-only',questions},null,2)+'\n');
const md=['# GCSE Higher Maths Challenge Bank','', 'Parent review copy. Options A–F and worked answers appear together.',''];
let last='';
for(const q of questions){
  if(q.topic!==last){md.push('## '+q.topic,'');last=q.topic;}
  md.push('### '+q.id,'',q.stem,'',...q.options.map(o=>'- **'+o.id+'** '+o.text),'',
    '**Answer '+q.correctOptionId+'** · '+q.options.find(o=>o.id===q.correctOptionId).text,'',
    ...q.workedSolution.map((step,i)=>(i+1)+'. '+step),'','**Concept family** · '+q.conceptFamily,'',
    '**Difficulty justification** · '+q.difficultyJustification,'');
}
fs.writeFileSync(out('challenge-bank-50.md'),md.join('\n'));
console.log('50 stems, 300 options, unique keys and five sets of ten verified');
