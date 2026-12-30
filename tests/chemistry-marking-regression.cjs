'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.resolve(__dirname,'..');
const file=p=>fs.readFileSync(path.join(root,p),'utf8');
const questionBank=JSON.parse(file('assessment/chemistry-school-1.json')).questions;

function assessmentMarker(){
  const source=file('assessment/app-v2.js');
  const start=source.indexOf('function normal(');
  const end=source.indexOf('async function start(',start);
  assert.ok(start>=0&&end>start,'Assessment marking definitions found');
  const context=vm.createContext({
    window:{},document:{querySelector:()=>null},state:{results:[]},
    save:()=>{},grantWardrobe:()=>{}
  });
  vm.runInContext(source.slice(start,end)+'\n'+file('assessment/marking-hotfix-v3.js'),context,{timeout:10000});
  assert.equal(typeof context.mark,'function');
  return context.mark;
}
function practiceMarker(){
  const source=file('assets/quiz-session-y8fix-20260920.js');
  const start=source.indexOf('function A(e){');
  const end=source.indexOf('function V(e){',start);
  assert.ok(start>=0&&end>start,'Complete live Practice scoring definitions found');
  // Use the real point matcher R and model helper I, not only the typed-answer
  // fragment. This also tests Chemistry multi-mark partial-credit responses.
  const normalized=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
  const preserved=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ');
  const matcher=new Function('a','d','x','reviewedBiologyPointMark','reviewedMark',source.slice(start,end)+';return B;');
  return matcher(normalized,normalized,preserved,...['reviewedBiologyPointMark','reviewedMark'].map(k=>require('../assets/reviewed-marking.js')[k]));
}
const q=id=>{
  const found=questionBank.find(row=>row.id===id);
  assert.ok(found,'Known Chemistry question '+id);
  return found;
};
const marks=assessmentMarker(),practice=practiceMarker();

test('all 202 Chemistry model answers receive full credit',()=>{
  assert.equal(questionBank.length,202);
  for(const row of questionBank){
    assert.equal(marks(row,row.answer.accepted[0]).credit,1,row.id+' model answer');
  }
});
test('all 202 Chemistry model answers preceded by NOT are rejected',()=>{
  for(const row of questionBank){
    assert.equal(marks(row,'NOT '+row.answer.accepted[0]).credit,0,row.id+' negated answer');
  }
});
test('Chemistry accepts genuine equivalents without accepting negated science',()=>{
  const cases=[
    ['chem-school-1-01',' LAVOISIER. ',1],
    ['chem-school-1-01','not Lavoisier',0],
    ['chem-school-1-02','relative atomic mass',1],
    ['chem-school-1-02','atomic number not atomic mass',0],
    ['chem-school-1-02','Newlands used atomic mass, not atomic number',1],
    ['chem-school-1-39','0.6',1],
    ['chem-school-1-39','0.60',1],
    ['chem-school-1-39','0.8',0]
  ];
  for(const [id,answer,credit] of cases)
    assert.equal(marks(q(id),answer).credit,credit,id+': '+answer);
});
test('daily Chemistry pH scientific equivalents and wrong relationships',()=>{
  const question={id:'chem-y8-acids-indicators-ph-ph-categories-typed',format:'typed_exact',answer:{
    accepted:['Acid below 7; neutral 7; alkali above 7']
  }};
  const cases=[
    ['Acid below 7, neutral 7, alkali above 7',true],
    ['acid <7; neutral =7; alkali >7',true],
    ['pH less than 7 is acidic, pH 7 is neutral, pH greater than 7 is alkaline',true],
    ['pH < 7 is acidic, pH = 7 is neutral, pH > 7 is alkaline',true],
    ['Acidic pH below 7, neutral pH 7, alkaline pH above 7',true],
    ['Acidic is below pH 7; neutral is pH 7; alkaline is above pH 7',true],
    ['Acidic means pH lower than 7, neutral pH equals 7, basic pH higher than 7',true],
    ['Acid below 7 neutral 7 alkali above 7',true],
    ['acid greater than 7, neutral 7, alkali below 7',false],
    ['Acid below 7, neutral 7, alkali above 7, acid above 7',false],
    ['acid 7, neutral below 7, alkali above 7',false]
  ];
  for(const [answer,expected] of cases)
    assert.equal(practice(question,answer,'chemistry').ok,expected,answer);
});
test('daily Chemistry tolerates case, whitespace and chemical subscripts',()=>{
  const prose={id:'chem-regression-prose',format:'typed_exact',answer:{accepted:['a mixture of gases']}};
  assert.equal(practice(prose,' A MIXTURE   OF GASES. ','chemistry').ok,true);
  const formula={id:'chem-regression-formula',format:'typed_exact',answer:{accepted:['H₂O']}};
  for(const value of ['H2O','H₂O','H 2 O'])
    assert.equal(practice(formula,value,'chemistry').ok,true,value);
});

test('Chemistry rubric accepts declared NOT science, not bare answer denial',()=>{
  for(const id of ['chem-aqa-20260930-001','chem-aqa-20260930-004','chem-aqa-20260930-009']){
    const row=q(id);
    for(const point of row.answer.points){
      for(const alt of point.alternatives||[]){
        if(/^not\b/i.test(alt))assert.ok(marks(row,alt).matched>=1,id+': '+alt);
      }
    }
    assert.equal(marks(row,'NOT '+row.answer.accepted[0]).matched,0,id+' denied model');
  }
  assert.equal(marks(q('chem-aqa-20260930-001'),'not strict mass order').matched,1);
  assert.equal(marks(q('chem-aqa-20260930-009'),'not an element').matched,1);
});

test('full Chemistry model responses earn all marks even after punctuation changes',()=>{
 const q={id:'chem-canonical-multipoint',format:'mark_points',answer:{
  markPoints:['new evidence is found','scientists revise their model'],
  modelAnswer:'New evidence is found; scientists revise their model.',
  totalMarks:2,requireFullMarks:true
 }};
 for(const response of ['New evidence is found; scientists revise their model.',
   '  NEW EVIDENCE IS FOUND, SCIENTISTS REVISE THEIR MODEL. ']){
  const grade=practice(q,response,'chemistry');
  assert.equal(grade.ok,true,response);
  assert.equal(grade.score,2,response);
 }
 assert.equal(practice(q,'new evidence is found','chemistry').ok,false);
 assert.equal(practice(q,'NOT '+q.answer.modelAnswer,'chemistry').ok,false);
});
