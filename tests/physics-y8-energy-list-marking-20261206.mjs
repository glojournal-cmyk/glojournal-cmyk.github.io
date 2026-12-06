import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const core=read('assets/index-BLVOhKhN.core.js');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=read(p);return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
const qs=JSON.parse(read('content/topics/phys-y8-energy-stores-transfers.json')).questions;
const perms=a=>a.length<=1?[a]:a.flatMap((v,i)=>perms(a.filter((_,k)=>k!==i)).map(p=>[v,...p]));
const comb=(a,n)=>n===0?[[]]:a.flatMap((v,i)=>comb(a.slice(i+1),n-1).map(p=>[v,...p]));
const st=['kinetic','thermal','chemical','gravitational potential','elastic potential','magnetic','electrostatic','nuclear'];
const cases=[
['store-list-typed',[...comb(st,4).flatMap(perms).map(a=>a.join(', ')),'kinetic energy store / thermal energy store / chemical energy store / nuclear energy store','KINETIC; thermal; elastic; gravitational','kinetic, thermal, chemical and nuclear'],['kinetic, thermal, chemical','kinetic, thermal, chemical, nuclear, magnetic','kinetic, kinetic energy store, thermal, chemical','kinetic, thermal, chemical, light','kinetic, thermal, chemical, electricity','kinetic, thermal, chemical, nuclear, not really','Any four of kinetic, thermal, chemical, gravitational potential, elastic potential, magnetic, electrostatic and nuclear.']],
['pathways-typed',[...perms(['mechanically','electrically','by heating','by radiation']).map(a=>a.join(', ')),'radiation, heating, electrical, mechanical','mechanically, electrically, by heating and by radiation','electrical / mechanical / heating / radiation'],['mechanical, electrical, heating','mechanical, electrical, heating, heating','mechanical, electrical, heating, chemical','mechanical, electrical, heating, radiation, sound','mechanical, electrical, heating, radiation, not really']]
];
let positive=0,negative=0;
for(const [suffix,yes,no] of cases){const q=qs.find(q=>q.id.endsWith(suffix));assert.ok(q);for(const B of markers){for(const v of yes){assert.equal(B(q,v,'physics',{}).ok,true,q.id+' '+v);positive++;}for(const v of no){assert.equal(B(q,v,'physics',{}).ok,false,q.id+' '+v);negative++;}}}
console.log(JSON.stringify({positive,negative}));
