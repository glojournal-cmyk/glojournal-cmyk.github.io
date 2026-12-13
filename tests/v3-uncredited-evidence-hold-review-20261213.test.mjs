import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {quickRulesReview,frenchVocabReview} from '../assets/v3-uncredited-evidence-hold-review-20261213.js';
const bank=JSON.parse(fs.readFileSync(new URL('../content/topics/fr-y8-s01-quick-rules.json',import.meta.url),'utf8'));
test('review shows only the twelve independently approved exact Quick Rules items',()=>{
 const before=JSON.stringify(bank),cards=quickRulesReview(bank);
 assert.equal(cards.length,12);
 assert.equal(new Set(cards.map(c=>c.id)).size,12);
 assert.equal(JSON.stringify(bank),before);
 for(const c of cards){const q=bank.questions.find(q=>q.id===c.id);assert.equal(c.prompt,q.prompt);assert.deepEqual(c.answers,q.answer.accepted)}
 const copy=structuredClone(bank);copy.questions.find(q=>q.id===cards[0].id).answer.accepted=['wrong key'];
 assert.equal(quickRulesReview(copy).length,11);
 assert.deepEqual(quickRulesReview({...bank,subject:'chemistry'}),[]);
});
const row=(year,i)=>({year,concept:'word-'+year+'-'+i,questionId:'id-'+year+'-'+i,topicId:'topic-'+year,question:{id:'id-'+year+'-'+i,topicId:'topic-'+year,format:'typed_exact',prompt:'Synthetic review item '+i,answer:{accepted:['answer']},status:'enabled',stimulus:{text:'word'}}});
test('vocabulary review needs five eligible distinct concepts from each learned year',()=>{
 const pool=[...Array.from({length:6},(_,i)=>row(8,i)),...Array.from({length:6},(_,i)=>row(9,i))];
 const before=JSON.stringify(pool);assert.equal(frenchVocabReview(pool).length,10);assert.equal(JSON.stringify(pool),before);
 assert.deepEqual(frenchVocabReview(pool.filter(p=>p.year===8)),[]);
 assert.deepEqual(frenchVocabReview(pool.map(p=>p.year===9?{...p,question:{...p.question,status:'preview'}}:p)),[]);
});
