import test from 'node:test';
import assert from 'node:assert/strict';
import {markBiologyV41Choice} from '../assets/biology-v41-exact-choice-20261206.js';

const pairs=[
  ['047','62.5%','6.25%'],['078','12 mm','1.2 mm'],['079','24 mm','2.4 mm'],
  ['080','1 : 32','1 : 3.2'],['082','1 : 45','1 : 4.5'],
  ['084','125 µm','12.5 µm'],['085','17 µm','1.7 µm'],
  ['122','37.5 %','3.75 %'],['124','-7,500 cells/h','7,500 cells/h'],
  ['126','25 %','2.5 %'],['128','-7,500 cells/h','7,500 cells/h'],
  ['130','37.5 %','3.75 %'],['132','-15,000 cells/h','15,000 cells/h'],
  ['136','-20,000 cells/h','20,000 cells/h'],['138','25 %','2.5 %'],
  ['140','-15,000 cells/h','15,000 cells/h']
];
const make=(id,correct,wrong)=>({id:'Y9BIO-CELLDNA-'+id,format:'mc_single',answer:{mode:'choice',accepted:[correct]},options:[correct,wrong,'synthetic A','synthetic B','synthetic C','synthetic D']});
for(const [id,correct,wrong] of pairs){
  test('V4.1 '+id+' preserves numerical punctuation and sign',()=>{
    const q=make(id,correct,wrong);
    for(const o of q.options){
      const r=markBiologyV41Choice(q,o,'biology');
      assert.equal(r.ok,o===correct);
      assert.equal(r.score,Number(o===correct));
    }
    assert.equal(markBiologyV41Choice(q,correct+' ','biology').ok,false);
    assert.equal(markBiologyV41Choice(q,'','biology').ok,false);
  });
}
test('unrelated subjects and existing items stay on the existing marker',()=>{
  const q=make('047','62.5%','6.25%');
  assert.equal(markBiologyV41Choice(q,'62.5%','french'),null);
  assert.equal(markBiologyV41Choice({...q,id:'bio-existing'},'62.5%','biology'),null);
});
test('invalid candidate data fails closed',()=>{
  const q=make('047','62.5%','6.25%');
  for(const bad of [{...q,options:q.options.slice(0,5)},{...q,options:[...q.options.slice(0,5),q.options[0]]},{...q,answer:{mode:'choice',accepted:['absent']}},{...q,answer:{mode:'choice',accepted:[q.options[0],q.options[1]]}}]){
    const r=markBiologyV41Choice(bad,q.options[0],'biology');
    assert.equal(r.ok,false);assert.equal(r.total,0);assert.equal(r.reviewOnly,true);
  }
});
