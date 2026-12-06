// Regression for the exact French Year 8 translation repairs; no learner writes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const bank=p=>JSON.parse(read('content/topics/fr-y8-'+p+'.json')).questions;
const core=read('assets/index-BLVOhKhN.core.js');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=read(p);return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
const target=bank('s23-targeted-practice').filter(q=>q.difficulty===4&&q.id.startsWith('fr-y8-src-fr-23-'));
const mixed=bank('s29-mixed-assessment').filter(q=>q.difficulty>=4&&q.format==='controlled_translation');
const wrong=["Mon école n’est pas un collège de filles à Kingston qui s’appelle Tiffin.","Il y a une chorale et un orchestre, mais il y a un internat.","Mon école primaire était plus grande et plus tranquille.","Ma matière préférée est l’histoire parce que c’est ennuyeux.","Je suis forte en musique, mais je comprends tout en français.","En biologie, on fait des expériences mais on travaille dur.","Hier, on a lu un roman mais on a écouté le prof.","Ce matin, je me suis réveillé à six heures trente et je me suis habillée tout de suite.","Les enfants parlent toujours car le prof est trop sévère.","Nous avons écrit en espagnol.","Avant de finir mes devoirs, je me suis détendue le soir."];
assert.equal(target.length,22);
assert.equal(mixed.length,10);
const mixedWrong=['Dans mon sac il y a quatre-vingt-quinze stylos et des crayons.','Hier, elles sont allées en ville, mais ce n’est pas vrai.',wrong[9],...wrong.slice(0,6)];
let positives=0,negatives=0;
const full=(B,q,v)=>{const k=B(q,v,'french',{});return k.ok&&(k.score||0)/(k.total||1)>=.999};
function check(q,bad){assert.equal(q.answer.mode,'exact_or_equivalent',q.id);assert.ok(q.answer.accepted.length,q.id);for(const B of markers){for(const v of q.answer.accepted)for(const w of [v,v.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()]){assert.ok(full(B,q,w),q.id+' rejects '+w);positives++;}for(const w of [bad,q.answer.accepted[0]+' Mais ce n’est pas vrai.','bonjour']){assert.ok(!full(B,q,w),q.id+' accepts '+w);negatives++;}}}
target.forEach((q,i)=>check(q,wrong[i%11]));
mixed.slice(1).forEach((q,i)=>check(q,mixedWrong[i]));
check(mixed[0], 'Quel âge as-tu ? J’ai un ans.');
for(const B of markers)for(const bad of ['Quel âge as-tu ? J’ai deux an.','Quel âge as-tu ? Je suis treize ans.','Quel âge as-tu ? Je n’ai pas treize ans.','Quel âge as-tu ? J’ai vingt chats et deux ans de travail.','Quel âge as-tu ? J’ai trente ans.','J’ai treize ans.','Quel âge as-tu ? J’ai 0 ans.']){assert.ok(!full(B,mixed[0],bad),mixed[0].id+' accepts '+bad);negatives++;}
for(let i=0;i<11;i++)assert.deepEqual(target[i].answer,target[i+11].answer);
for(let i=0;i<6;i++)assert.deepEqual(mixed[i+4].answer,target[i].answer);
const reading=bank('s28-french-speaking-school-life-reading');
for(let i=0;i<15;i++){const p=reading[[15,28,41][Math.floor(i/5)]].stimulus.text.split('\nStatement:')[0];assert.ok(reading[i].prompt.includes(p)&&reading[i].stimulus.text.includes(p),reading[i].id);}
console.log(JSON.stringify({positives,negatives,reading:15,translationIds:32,ageItem:mixed[0].id}));
