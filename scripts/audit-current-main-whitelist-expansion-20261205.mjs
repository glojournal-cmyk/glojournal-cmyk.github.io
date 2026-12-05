// Source-pinned second-pass grammar and chemistry review; NOT a production whitelist.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {V3_ACADEMIC_WHITELIST as W} from '../assets/daily-v3-approved-content-20261122.js';
const entries=[...W.latin,...W.french,...W.y9];
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markerPaths=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const sha=b=>createHash('sha256').update(b).digest('hex');
const markers=markerPaths.map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim())});
const canonical=v=>String(v).normalize('NFC').replace(/[’‘]/g,"'").trim().toLowerCase();
const same=(a,b)=>JSON.stringify([...new Set(a.map(canonical))].sort())===JSON.stringify([...new Set(b.map(canonical))].sort());
const names=['first person singular','second person singular','third person singular','first person plural','second person plural','third person plural'];
const endings=['o','s','t','mus','tis','nt'];
const pronouns=[['je'],['tu'],['il','elle','on'],['nous'],['vous'],['ils','elles']];
const presentForms={jouer:['joue','joues','joue','jouons','jouez','jouent'],finir:['finis','finis','finit','finissons','finissez','finissent'],perdre:['perds','perds','perd','perdons','perdez','perdent'],attendre:['attends','attends','attend','attendons','attendez','attendent']};
const futureStems={finir:'finir',prendre:'prendr',rendre:'rendr',sentir:'sentir',envoyer:'enverr',recevoir:'recevr',savoir:'saur',venir:'viendr',voir:'verr',vouloir:'voudr',acheter:'achèter',essayer:['essaier','essayer']};
const futureEnds=['ai','as','a','ons','ez','ont'];
const sentences={
 349:["Nous ne prendrons pas le train."],352:["Nous ne nous promènerons pas."],353:["Je ne visiterai jamais cet endroit."],354:["Je ne voyagerai plus seul.","Je ne voyagerai plus seule."],355:["Je n’achèterai rien."],357:["S’il fait beau, nous sortirons.","Nous sortirons s’il fait beau."]
};
const chemDefinitions={
 'chemical formula':'a representation showing which elements are present and their atom ratio',
 'conservation of mass':'total mass staying constant in a closed system during a chemical reaction',
 'balanced equation':'an equation with the same number of atoms of each element on both sides',
 'coefficient':'a number placed before a formula to change the number of whole particles in an equation',
 'subscript':'a small number inside a chemical formula that must not be changed when balancing',
 'closed system':'a system from which matter cannot enter or leave during the reaction'
};
const reviewed=[],held=[];
for(const topicId of ['la-y8-present-person-and-number','fr-y8-s06-present-tense','fr-y9-oct17-future-tense-holidays','chem-y9-c7']){
 const entry=entries.find(e=>e.topicId===topicId),path='content/topics/'+topicId+'.json',b=fs.readFileSync(path),bank=JSON.parse(b);
 const blob=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 assert.equal(blob,entry.bankSourceSha);
 const oldIds=new Set(entry.concepts.flatMap(c=>c.ids)),oldConcepts=new Set(entry.concepts.map(c=>c.conceptId));
 const seenConcepts=new Set();
 for(const q of bank.questions){
  if(oldIds.has(q.id)||oldConcepts.has(q.conceptId)||q.status!=='enabled'||q.formal===false||q.answer?.reviewOnly||q.answer?.practiceFeedbackOnly||!Array.isArray(q.answer?.accepted))continue;
  const row={id:q.id,conceptId:q.conceptId,subject:entry.subject,year:entry.year,topicId,source:path,bankBlob:blob,payloadSHA256:sha(JSON.stringify(q)),prompt:q.prompt,stimulus:q.stimulus?.text||'',stored:q.answer.accepted,sourceScopeRef:entry.teacherSource};
  let expected=null,reason='',wrong=[];
  if(topicId.startsWith('la-')){
   const word=q.stimulus?.text?.split(' — ')[0],model=q.stimulus?.text?.match(/model: (\w+)/)?.[1];
   if(!['traho','audio'].includes(model)||!q.prompt.includes('present-tense form')){held.push({...row,reason:'Outside narrowly rederived paradigms'});continue;}
   const suffix=endings.map((v,i)=>[v,i]).sort((a,b)=>b[0].length-a[0].length).find(([v])=>word.endsWith(v));
   if(!suffix){held.push({...row,reason:'Unrecognised ending'});continue;}
   expected=[names[suffix[1]]];reason=word+' has present active personal ending -'+suffix[0];wrong=names.filter(n=>!expected.includes(n));
  }else if(topicId==='fr-y8-s06-present-tense'){
   const m=q.prompt.match(/Conjugate “(\w+)” in the present tense[\s\S]*Subject: (.+)$/);
   if(!m){held.push({...row,reason:'Underspecified recalled example; open valid sentence alternatives'});continue;}
   const idx=pronouns.findIndex(p=>p.join(' / ')===m[2]);
   const form=presentForms[m[1]]?.[idx];if(!form){held.push({...row,reason:'Unknown verb or person'});continue;}
   expected=[form,...pronouns[idx].map(p=>p==='je'&&/^[aeiouh]/.test(form)?"j'"+form:p+' '+form)];
   reason=m[1]+' present paradigm for '+m[2];
   wrong=[...new Set(presentForms[m[1]].filter(v=>v!==form)), 'nous '+form].filter(v=>!expected.includes(v));
  }else if(topicId.startsWith('fr-y9')){
   const m=q.prompt.match(/^Write the complete futur simple form of (.+?) with « (.+) »\.$/);
   if(m){
    const verb=m[1].replace(/ \([^)]*\)$/,''),p=m[2],idx=pronouns.findIndex(ps=>ps.includes(p)),e=futureEnds[idx];
    const stem=futureStems[verb];
    if(stem)expected=(Array.isArray(stem)?stem:[stem]).map(st=>p==='je'&&/^[aeiouh]/.test(st)?"j'"+st+e:p+' '+st+e);
    else if(verb==='s’amuser'&&p==='je')expected=["je m’amuserai"];
    else if(verb==='se reposer'&&p==='ils')expected=['ils se reposeront'];
    else if(verb==='se faire bronzer'&&['nous','je'].includes(p))expected=[p+(p==='nous'?' nous ferons bronzer':' me ferai bronzer')];
    reason=verb+' future stem, personal ending and reflexive placement';
    wrong=['je vais '+verb,p+' '+verb];
   }else{
    const n=Number(q.id.split('-').at(-1));expected=sentences[n];reason='Re-derived negative or si + present, future result from supplied sentence';
    if(expected)wrong=[q.prompt.split(/[:.] /).at(-1),'Je visiterai cet endroit.'].filter(v=>!expected.some(x=>canonical(x)===canonical(v)));
   }
   if(!expected){held.push({...row,reason:'Free correction or repeated recognition concept; not in bounded production expansion'});continue;}
  }else{
   if(q.format!=='mc_single'||!q.id.endsWith('-mc-term')||!Object.hasOwn(chemDefinitions,q.answer.accepted[0])||q.stimulus?.text!==chemDefinitions[q.answer.accepted[0]]){
    held.push({...row,reason:'Alternative format, overlapping concept, or less well-bounded definition'});continue;
   }
   expected=[q.answer.accepted[0]];reason='Definition checked against conservation of matter and chemical notation; one recognition item per concept';wrong=q.options.filter(v=>v!==expected[0]);
  }
  if(!same(expected,q.answer.accepted)){held.push({...row,expected,reason:'Stored answer set differs from re-derived forms: '+reason});continue;}
  if(seenConcepts.has(q.conceptId)){held.push({...row,reason:'Duplicate concept in expansion'});continue;}
  if(q.format==='mc_single'&&(!expected.every(v=>q.options.includes(v))||new Set(q.options).size!==q.options.length)){held.push({...row,reason:'Option inconsistency'});continue;}
  const probes=[...expected.map(value=>({value,expected:true})),...wrong.map(value=>({value,expected:false})),{value:'',expected:false},{value:'unrelated 987zx',expected:false},...expected.slice(0,2).map(value=>({value:value+'; unrelated 987zx',expected:false}))];
  const trials=probes.flatMap(p=>markers.map((mark,marker)=>{try{const v=mark({...q,feedback:q.feedback||{short:''},stimulus:q.stimulus||{}},p.value,entry.subject,{});const ok=v.ok===true&&!v.reviewOnly&&Number(v.score)>=Number(v.total||1);return {...p,marker,ok,pass:ok===p.expected};}catch(e){return {...p,marker,pass:false,error:String(e)};}}));
  if(trials.some(t=>!t.pass)){held.push({...row,expected,reason:'Current marker rejected a positive or accepted a negative',trials});continue;}
  seenConcepts.add(q.conceptId);
  reviewed.push({...row,expected,reason,trials,reviewStatus:'SECOND_PASS_CONTENT_AND_MARKER_CHECKED',academicQA:'pending-independent-signoff',taughtVerified:false,dailyEligible:false,masteryEligible:false});
 }
}
const count=(a,k)=>Object.fromEntries([...a.reduce((m,r)=>m.set(k(r),(m.get(k(r))||0)+1),new Map())]);
const summary={reviewed:reviewed.length,held:held.length,bySubjectYear:count(reviewed,r=>r.subject+' Y'+r.year),byTopic:count(reviewed,r=>r.topicId),holdReasons:count(held,r=>r.reason),probes:reviewed.reduce((n,r)=>n+r.trials.length,0),markerVersions:markerPaths.map(path=>({path,sha256:sha(fs.readFileSync(path))})),release:0,scope:'Independent derivation from the supplied prompt and established topic scope. No fresh original-teacher-source authentication, separate reviewer or production route signoff. Recognition not Mastery.'};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/current-main-whitelist-expansion-review.json',JSON.stringify({summary,reviewed,held},null,2));console.log('WHITELIST_EXPANSION_REVIEW '+JSON.stringify(summary));
for(const row of held.filter(r=>r.expected||r.trials))console.log('WHITELIST_REVIEW_HOLD '+JSON.stringify({id:row.id,stored:row.stored,expected:row.expected,reason:row.reason,failures:row.trials?.filter(t=>!t.pass)}));
