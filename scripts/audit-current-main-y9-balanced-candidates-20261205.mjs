// Year 9 second-pass answer derivation on exact current source. No production approval.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const sha=b=>createHash('sha256').update(b).digest('hex');
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markerPaths=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const markers=markerPaths.map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim())});
const P=['1sg','2sg','3sg','1pl','2pl','3pl'];
const tenses=['present','imperfect','future','perfect','pluperfect'];
const regular={
 porto:{present:'porto portas portat portamus portatis portant',imperfect:'portabam portabas portabat portabamus portabatis portabant',future:'portabo portabis portabit portabimus portabitis portabunt',stem:'portav'},
 moneo:{present:'moneo mones monet monemus monetis monent',imperfect:'monebam monebas monebat monebamus monebatis monebant',future:'monebo monebis monebit monebimus monebitis monebunt',stem:'monu'},
 traho:{present:'traho trahis trahit trahimus trahitis trahunt',imperfect:'trahebam trahebas trahebat trahebamus trahebatis trahebant',future:'traham trahes trahet trahemus trahetis trahent',stem:'trax'},
 audio:{present:'audio audis audit audimus auditis audiunt',imperfect:'audiebam audiebas audiebat audiebamus audiebatis audiebant',future:'audiam audies audiet audiemus audietis audient',stem:'audiv'},
 sum:{present:'sum es est sumus estis sunt',imperfect:'eram eras erat eramus eratis erant',future:'ero eris erit erimus eritis erunt',stem:'fu'},
 possum:{present:'possum potes potest possumus potestis possunt',imperfect:'poteram poteras poterat poteramus poteratis poterant',future:'potero poteris poterit poterimus poteritis poterunt',stem:'potu'},
 eo:{present:'eo is it imus itis eunt',imperfect:'ibam ibas ibat ibamus ibatis ibant',future:'ibo ibis ibit ibimus ibitis ibunt',stem:'iv'}
};
const endings={perfect:'i isti it imus istis erunt'.split(' '),pluperfect:'eram eras erat eramus eratis erant'.split(' ')};
function latinForms(v,t,i){
 if(regular[v][t])return [regular[v][t].split(' ')[i]];
 const end=endings[t][i];
 if(v==='eo')return ['i'+end,'iv'+end];
 return [regular[v].stem+end];
}
const science={
'bio-y9-b1':{
'cell-ed8cc4f425-typed':['cell'],'eukaryotic-cell-57fcf093ee-typed':['eukaryotic cell','eukaryote'],'prokaryotic-cell-c3c1b22fa6-typed':['prokaryotic cell','prokaryote'],'nucleus-14d84707fa-typed':['nucleus'],'cytoplasm-03ce98071c-typed':['cytoplasm'],'cell-membrane-fae9fbdf9d-typed':['cell membrane'],'mitochondrion-bd24164e26-typed':['mitochondrion','mitochondria'],'ribosome-c7ecda93cd-typed':['ribosome','ribosomes'],'cellulose-cell-wall-1017a99d4a-typed':['cellulose cell wall','cell wall'],'chloroplast-2c5a2a3188-typed':['chloroplast','chloroplasts'],'permanent-vacuole-6840460f86-typed':['permanent vacuole','vacuole'],'circular-dna-loop-24e6ed41f0-typed':['circular DNA loop'],'plasmid-07b37e41b0-typed':['plasmid','plasmids'],'cellulose-6e711e5223-typed':['cellulose']},
'bio-y9-b3':{'light-microscope-6c7b48ceb4-typed':['light microscope'],'electron-microscope-5f87582637-typed':['electron microscope'],'magnification-d0a4022604-typed':['magnification'],'resolution-cc67fd4da1-typed':['resolution'],'lowest-power-objective-first-21793960f8-restore':['low magnification','low','lower magnification'],'coverslip-c50d9d0723-typed':['coverslip'],'biological-drawing-a57e497ac4-typed':['biological drawing'],'standard-form-99966c5886-typed':['standard form']},
'bio-y9-b5':{'chromosome-24d3935ce9-typed':['chromosome'],'cell-cycle-53a73b9506-typed':['cell cycle'],'organelle-increase-efb6d9431d-restore':['organelles','cell organelles'],'dna-replication-9dc1960672-typed':['DNA replication'],'mitosis-c63cb23efd-typed':['mitosis'],'daughter-cells-54f4ca1584-typed':['daughter cells']},
'bio-y9-b7':{'dna-7dd22c54cd-typed':['DNA'],'gene-c1bdd1d72a-typed':['gene'],'genome-cda60f34a4-typed':['genome'],'polymer-583dbdfbe2-typed':['polymer'],'double-helix-96d36e2255-typed':['double helix'],'nucleotide-0c238b1c8c-typed':['nucleotide'],'sugar-phosphate-backbone-f7778bca0b-typed':['sugar-phosphate backbone'],'three-base-code-254fdb09f6-typed':['codon','base triplet','triplet','triplet of bases','three-base code','triplet code'],'complementary-base-pairing-a6fec43799-typed':['complementary base pairing']},
'phys-y9-p1':{'particle-model-ce721589c6-typed':['particle model'],'temperature-and-particles-2500953b54-typed':['kinetic']},
'phys-y9-p2':{'density-a971f05e28-typed':['density'],'regular-solid-volume-e1026d5eb2-typed':['24','24 cm³','24 cm3'],'irregular-solid-volume-73af562dd0-typed':['7','7 cm³','7 cm3'],'liquid-mass-c32440d74c-typed':['55','55 g'],'parallax-error-742e1f2661-typed':['parallax error'],'density-particle-explanation-971c2e9b1c-typed':['greater mass','greater','the one with greater mass']},
'phys-y9-p8':{'power-3034b1043f-typed':['power'],'watt-640f72fd22-typed':['watt','W'],'joule-per-second-51c9f57a4f-typed':['joule per second','J/s']},
'phys-y9-p14':{'kinetic-energy-e6ed044a57-typed':['kinetic energy'],'speed-squared-dependence-9fd5293e83-typed':['2','two','second','the second power'],'doubling-speed-ad2f6d8923-typed':['4','four','fourfold']}
};
const calculations={
'bio-y9-b3':{'app-magnification-1':[40/.05,'40 / 0.05 = 800'],'app-real-size-1':[30/600*1000,'30 / 600 mm = 50 micrometres'],'aqa-exam-20261024-microscopy-units-calc':[50000/25,'50000 / 25 = 2000']},
'phys-y9-p2':{'app-density-calc':[540/200,'540/200'],'app-density-si':[1.2/.0005,'1.2/0.0005'],'gcse-oct20-001':[156/20,'156/20'],'gcse-oct20-002':[.600/.00024,'0.600/0.00024'],'gcse-oct20-003':[63/(74-50),'63/(74-50)'],'gcse-oct20-004':[250*.8,'250*0.8'],'gcse-oct20-005':[81/2.7,'81/2.7'],'gcse-oct20-006':[1.5*1000,'1.5*1000'],'gcse-oct20-007':[240/(5*3*2),'240/(5*3*2)'],'gcse-oct20-008':[(325-85)/300,'(325-85)/300'],'aqa-exam-20261024-density-conversion-calc':[.270/(90e-6),'0.270/(90*10^-6)']},
'phys-y9-p8':{'app-power-calc':[3600/30,'3600/30'],'app-power-time':[15000/500,'15000/500']},
'phys-y9-p14':{'app-ke-calc':[.5*4*3**2,'0.5*4*3^2'],'app-ke-speed':[Math.sqrt(2*100/2),'sqrt(2*100/2)']}
};
const canonical=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const same=(a,b)=>JSON.stringify([...new Set(a.map(canonical))].sort())===JSON.stringify([...new Set(b.map(canonical))].sort());
const rows=[],topics=['la-y9-s01-regular-verbs','la-y9-s01-irregular-verbs',...Object.keys(science)];
const topicCoverage=[];
for(const topic of topics){
 const path='content/topics/'+topic+'.json',b=fs.readFileSync(path),bank=JSON.parse(b),blob=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 const candidates=bank.questions.filter(q=>topic.startsWith('la-')?q.format==='typed_exact':Object.hasOwn(science[topic]||{},q.id.slice(topic.length+1))||Object.hasOwn(calculations[topic]||{},q.id.slice(topic.length+1)));
 const seen=new Set();
 for(const q of candidates){
  const row={id:q.id,topicId:topic,subject:bank.subject,year:9,source:path,bankBlob:blob,payloadSHA256:sha(JSON.stringify(q)),conceptId:q.conceptId,prompt:q.prompt,stimulus:q.stimulus,format:q.format,stored:q.answer,academicQA:'PENDING_SEPARATE_SIGNOFF',taughtVerified:false,dailyEligible:false,masteryEligible:false};
  let expected=[],wrong=[],reason='',hold=null,scope='YEAR9_CURRICULUM_ONLY_TAUGHT_UNVERIFIED';
  if(q.status!=='enabled'||q.formal===false||q.guided||q.answer?.reviewOnly||q.answer?.practiceFeedbackOnly)hold='SOURCE_NOT_FORMAL';
  if(topic.startsWith('la-')){
   const m=q.id.match(/-verb-(\w+)-(present|imperfect|future|perfect|pluperfect)-(1sg|2sg|3sg|1pl|2pl|3pl)-type$/);
   assert.ok(m&&regular[m[1]]);
   const [,verb,tense,person]=m,i=P.indexOf(person);
   expected=latinForms(verb,tense,i);
   const personText=['1st singular','2nd singular','3rd singular','1st plural','2nd plural','3rd plural'][i];
   if(!q.prompt.includes('Write the '+personText+' '+tense+' of '+verb+' '))hold='PROMPT_ID_MISMATCH';
   wrong=[...new Set(tenses.flatMap(t=>P.flatMap((_,i)=>latinForms(verb,t,i))))].filter(v=>!expected.includes(v));
   reason=verb+' '+tense+' indicative active, '+personText+'; independently derived paradigm';
   scope=['present','imperfect'].includes(tense)?'NOVEMBER_REVISION_TOPIC_MATCH_PENDING_ORIGINAL_SOURCE':'TENSE_PRODUCTION_SCOPE_HOLD';
   // Perfect -ere alternatives and contracted perfect forms can be legitimate.
   // Keep school paradigm keys as tested; do not certify all possible Latin variants.
  }else if(calculations[topic]?.[q.id.slice(topic.length+1)]){
   const [v,derivation]=calculations[topic][q.id.slice(topic.length+1)],units=q.answer.units||[];
   reason=derivation+' = '+v;
   if(Math.abs(q.answer.value-v)>1e-9)hold='NUMERIC_KEY_MISMATCH';
   if(!units.length||!q.prompt.includes('A number on its own will be read in'))hold='UNIT_POLICY_REVIEW';
   expected=[String(q.answer.value),...units.map(u=>q.answer.value+' '+u)];
   wrong=[String(v+Math.max(1,Math.abs(v)*.1))+' '+units[0],String(v)+' invalidunit',String(v)+' '+units[0]+'; 987654'];
   if(q.id.endsWith('gcse-oct20-003'))expected.push('2.6','2.63');
   if(/\(\d+ marks?\)/.test(q.prompt))hold=hold||'METHOD_MARK_ALLOCATION_HOLD';
  }else{
   expected=science[topic][q.id.slice(topic.length+1)];
   reason='Scientific term/quantity independently matched to supplied definition or direct numerical cue';
   wrong=Object.values(science[topic]).flat().filter(v=>!expected.some(a=>canonical(a)===canonical(v))).slice(0,8);
   // A bacterial plasmid and the main circular chromosome are distinct;
   // the generic "small ring of DNA" alone is not uniquely identifying.
   if(q.id.includes('plasmid-'))hold=hold||'STEM_NEEDS_ADDITIONAL_DNA_QUALIFIER';
   if(q.id.includes('daughter-cells-'))hold=hold||'STEM_NEEDS_MITOTIC_CONTEXT_REVIEW';
   if(q.id.includes('three-base-code-'))hold=hold||'CURRICULUM_EXTENSION_MRNA_REVIEW';
  }
  if(q.format!=='calculation'&&!same(expected,q.answer.accepted||[]))hold=hold||'ANSWER_SET_MISMATCH';
  if(!q.conceptId||seen.has(q.conceptId))hold=hold||'DUPLICATE_OR_MISSING_CONCEPT';
  seen.add(q.conceptId);
  const probes=[...expected.map(value=>({value,want:true})),...wrong.map(value=>({value,want:false})),{value:'',want:false},{value:'unrelated 987zx',want:false},...expected.slice(0,1).map(value=>({value:value+'; unrelated 987zx',want:false}))];
  const tests=probes.flatMap(p=>markers.map((mark,marker)=>{try{const v=mark({...q,feedback:q.feedback||{short:''},stimulus:q.stimulus||{}},p.value,bank.subject,{});const got=v.ok===true&&!v.reviewOnly&&Number(v.score)>=Number(v.total||1);return {...p,marker,got,pass:got===p.want};}catch(e){return {...p,marker,pass:false,error:String(e)}}}));
  if(tests.some(t=>!t.pass))hold=hold||'MARKER_PROBE_FAILURE';
  rows.push({...row,expected,reason,scope,hold,tests,status:hold?'HOLD':'CONTENT_AND_TARGETED_MARKER_PASS'});
 }
 topicCoverage.push({topic,bankBlob:blob,bankQuestions:bank.questions.length,reviewed:candidates.length,pass:rows.filter(r=>r.topicId===topic&&!r.hold).length});
}
const count=(a,k)=>Object.fromEntries([...a.reduce((m,r)=>m.set(k(r),(m.get(k(r))||0)+1),new Map())]);
const passed=rows.filter(r=>!r.hold),held=rows.filter(r=>r.hold);
const summary={reviewed:rows.length,passed:passed.length,held:held.length,bySubject:count(passed,r=>r.subject),reviewedBySubject:count(rows,r=>r.subject),byScope:count(passed,r=>r.scope),holdReasons:count(held,r=>r.hold),probes:rows.reduce((n,r)=>n+r.tests.length,0),failedProbes:rows.reduce((n,r)=>n+r.tests.filter(t=>!t.pass).length,0),topicCoverage,markerVersions:markerPaths.map(path=>({path,sha256:sha(fs.readFileSync(path))})),release:0,scope:'Second-pass source-key derivation and finite marker probes. Does not certify all valid alternative Latin forms, method marking, current learner taught scope, independent approval or live runtime.'};
fs.mkdirSync('test-results',{recursive:true});
fs.writeFileSync('test-results/current-main-y9-balanced-candidates.json',JSON.stringify({summary,rows},null,2));
console.log('YEAR9_BALANCED_REVIEW '+JSON.stringify(summary));
for(const r of held)console.log('YEAR9_HOLD '+JSON.stringify({id:r.id,hold:r.hold,stored:r.stored,expected:r.expected,failed:r.tests.filter(t=>!t.pass).slice(0,6)}));
