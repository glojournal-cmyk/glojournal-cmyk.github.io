// Independent academic cross-check by Grok Bot (2026-12-06).
// Exercises the REAL Practice scorer B() from BOTH bundles (quiz-session-rWAnuDVj.js,
// used by session routes; quiz-session-y8fix-20260920.js, used by Practice, Daily locked
// tasks, Mastery and markPinnedRecoveryQuestion) on every in-scope auto-marked Year 8
// Mastery question. Synthetic inputs only; no learner state, localStorage or rewards.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const here=path.dirname(new URL(import.meta.url).pathname);
const ROOT=process.env.QA_ROOT?path.resolve(process.env.QA_ROOT):path.resolve(here,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const fixture=JSON.parse(fs.readFileSync(process.env.QA_FIXTURE||path.join(here,'fixtures/y8-mastery-crosscheck-cases-20261206.json'),'utf8'));
const core=read('assets/index-BLVOhKhN.core.js');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const bundles=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const markers=bundles.map(p=>{const s=read(p);return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
const banks={};
const bank=f=>banks[f]??=JSON.parse(read(f)).questions;
const strip=v=>v.normalize('NFD').replace(/\p{M}/gu,'');
const full=(B,q,v,subj)=>{const k=B(q,v,subj,{});return !!(k.ok&&(k.score||0)/(k.total||1)>=.999)};
const results=[];let failures=0;
for(const c of fixture.cases){
  const q=c.question??bank(c.bank).find(x=>x.id===c.id);
  assert.ok(q,'missing question '+c.id);
  const pos=[...c.P];
  if(c.fromAccepted){for(const v of q.answer.accepted){pos.push(v);if(c.subject==='french'){pos.push(strip(v).toLowerCase());pos.push('  '+v.toUpperCase().replace(/\s+/g,'   ')+'  ');}}}
  const neg=[...c.N];
  if(c.autoDenial&&q.answer.accepted?.length){const a0=q.answer.accepted[0];neg.push(c.target==='fr'?a0+' Mais ce n’est pas vrai.':a0+' — but that is not true.');neg.push(c.target==='fr'?'bonjour':'hello');}
  for(const [i,B] of markers.entries()){
    for(const v of pos){const got=full(B,q,v,c.subject);const pass=got===true;if(!pass)failures++;results.push({id:c.id,bundle:bundles[i],kind:'positive',input:v,expected:true,got,pass});}
    for(const v of neg){const got=full(B,q,v,c.subject);const pass=got===false;if(!pass)failures++;results.push({id:c.id,bundle:bundles[i],kind:'negative',input:v,expected:false,got,pass});}
  }
}
const summary={ids:new Set(results.map(r=>r.id)).size,trials:results.length,positive:results.filter(r=>r.kind==='positive').length,negative:results.filter(r=>r.kind==='negative').length,failures};
if(process.env.QA_OUT)fs.writeFileSync(process.env.QA_OUT,JSON.stringify({summary,results},null,1));
console.log(JSON.stringify(summary));
if(!process.env.QA_REPORT_ONLY)assert.equal(failures,0,'marking failures: '+failures);
