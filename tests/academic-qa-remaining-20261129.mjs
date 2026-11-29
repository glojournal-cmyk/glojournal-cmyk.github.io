import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const assessment=[
 ['assessment/latin-conjugations-20260928.json',/-(a6|a7|a9|b1|b2|b4|b6|b8|b10|b11|b13|b14|b15|b18|b20|b21|b22|b23|b24|d1|d2|d3|d4)$/,23],
 ['assessment/latin-verbs-1.json',/-present-/,24],
 ['assessment/latin-creusa-1.json',/creusa-(1-(01|06|08|10)|2-(01|03|06|09)|3-(02|06|08)|4-(01|03|05))$/,14],
 ['assessment/french-school-1.json',/-(01|04|05|10|37|63|65|66)$/,8],
 ['assessment/chemistry-school-1.json',/^chem-school-1-(01|02|06|10|11|12|13|14|15|16|17|37|38|39|40|41|48|50|51|55|56|57|71|77|97|10[0-9]|11[0-9]|12[0-9]|130)$|^chem-aqa-20260930-(053|054|057|059|061)$/,61],
 ['assessment/chemistry-school-style-20260927.json',/^chem-schoolstyle-(201|204|205|207|212|214|217|219|222|223)$/,10],
 ['assessment/biology-cell-structure-20261003.json',/bio-cell-(20261003-(002|006|007|024|053|056|057|068|070)|20261114-(076|077|078|084|127|132))$/,15]
];
const english=[[1,'dystopian-genre',[1,2,3,4,5,6,7,8,9,10,11,12,13]],[1,'dystopian-writing',[1,2,3,4,5,6,7,14]],[2,'analysis-argument',[1,2,3,4,5,15]],[2,'othello-iago',[1,3,4,6,7,8,9,10,11,12,13,14]],[3,'northanger-essay',[1,2,3,4,5,6,15]],[3,'northanger-gothic',[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],[4,'journalism-rhetoric',[2,3,4,5,6,7,8]],[5,'ww1-poetry',[1,2,3,5,6,7,8,9]]];
const app=read('assessment/app-v2.js'),hot=read('assessment/marking-hotfix-v3.js'),bio=read('assessment/biology-marking-20261003.js');
const grade=new Function('window','state',app.slice(app.indexOf('function normal('),app.indexOf('function completeDescriptionQuestion('))+'\n'+hot+'\n'+bio+'\nreturn mark;')({}, {results:[]});
const core=read('assets/index-BLVOhKhN.core.js'),norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=read(p);return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim())});
let checks=0,count=0,review=0,dups=0;const shorts=new Map();
function ck(ok,label){checks++;assert.ok(ok,label)}
function assess(q,v,n){ck(Math.abs(grade(q,v).credit-n)<1e-9,q.id+' | '+v+' expected '+n)}
const mmIds=new Set([37,38,105,106,107,108,119,120,121,122,125,126,127,128].map(n=>'chem-school-1-'+n).concat('chem-schoolstyle-219'));
const extra={'creusa-4-01':[['I do not know',0]],'creusa-3-06':[['She tells him to surrender to grief',0],['She tells him not to continue his journey',0]],'bio-cell-20261003-002':[['The small rings are plasmids. The large loop is DNA.',0.5]],'bio-cell-20261003-024':[['It is an animal cell. It has a cell wall and plasmids.',1/3],['It is an animal cell. It does not have a cell wall. It does not have plasmids.',1],['It is a specialised animal cell. It has no mitochondria or ribosomes.',1],['It is an animal cell. It has no mitochondria but has ribosomes.',2/3],['It is an animal cell. It has mitochondria and ribosomes.',1/3]],'bio-cell-20261003-007':[['Plant cells have chloroplasts, cellulose cell walls and vacuoles; bacteria do not.',1],['Plant cells have a nucleus; bacteria have no mitochondria.',0]],'bio-cell-20261114-077':[['Cytoplasm and ribosomes.',1]],'bio-cell-20261114-084':[['Prokaryotic means genetic material is not inside a nucleus. Both have ribosomes and cytoplasm.',1]],'bio-cell-20261003-056':[['5.4 mm = 5400 µm, 5400/450 = 12 µm',1]],'bio-cell-20261003-053':[['12 mm = 12000 µm. Magnification = ×400',1]],'bio-cell-20261114-076':[['0.8 µm and 8×10⁻⁴ mm',1]],'bio-cell-20261003-068':[['6 doublings. 200 × 2⁶ = 12800 bacteria.',1],['6 doublings. 200 × 26 = 12800 bacteria.',2/3]],'chem-aqa-20260930-053':[['4.2/0.6 = 7 cm',1]],'chem-school-1-10':[['The method is filtration.',1],['I use distillation, not filtration',0]],'chem-school-1-02':[['Newlands used atomic mass, not atomic number',1],['Newlands used atomic number, not atomic mass',0]],'chem-school-1-39':[['30/50 = 0.6',1],['0.6 mm',0],['not equal to 0.6 = 0.6',0],['0.8 = 0.6',0]],'chem-schoolstyle-207':[['D, C and A',1],['A C D B',0]],'lv-audio-present-1s':[['I am listening',1],['they are listening',0]]};
for(const [p,re,n] of assessment){
 const j=JSON.parse(read(p)),qs=(j.questions||j.groups.flatMap(g=>g.questions)).filter(q=>re.test(q.id));assert.equal(qs.length,n,p);
 for(const q of qs){count++;assess(q,'entirely unrelated answer',0);assess(q,'I',0);for(const a of q.answer.accepted||[])assess(q,a,1);if(q.answer.mode==='exact_or_equivalent'){assess(q,'not '+q.answer.accepted[0],0);if(mmIds.has(q.id)){const v=Number(q.answer.accepted[0]);assess(q,v/10+' cm',1);assess(q,v+' cm',0)}}for(const [v,n] of extra[q.id]||[])assess(q,v,n)}
}
assert.equal(count,155);
for(const [u,name,nums] of english){
 const j=JSON.parse(read('content/topics/eng-y9-u'+u+'-'+name+'.json'));
 for(const q of j.questions){const n=Number(q.id.match(/-(\d{3})-/)?.[1]);if(nums.includes(n)){count++;shorts.set(q.id,q.answer.accepted);for(const f of markers){for(const a of q.answer.accepted)ck(f(q,a,'english',{}).ok,q.id+' | '+a);for(const a of ['entirely unrelated answer','I','This is definitely not '+q.answer.accepted[0]])ck(!f(q,a,'english',{}).ok,q.id+' | '+a)}}else if(q.format==='extended_response'){count++;review++;ck(q.formal===false,q.id+' | not formal');for(const f of markers)for(const a of [q.answer.modelAnswer,q.answer.markPoints.join('. '),'another student response']){const r=f(q,a,'english',{});ck(r.reviewOnly===true&&r.total===0&&r.score===0,q.id+' | review only')}}}
}
for(const q of JSON.parse(read('assessment/banks/english.json')).groups.flatMap(g=>g.questions)){if(!shorts.has(q.id))continue;dups++;ck(shorts.get(q.id).every(x=>q.answer.accepted.includes(x)),q.id+' | duplicate consistency')}
assert.equal(count,240);assert.equal(review,9);assert.equal(dups,76);console.log(JSON.stringify({unique:count,reviewOnly:review,assessmentDuplicates:dups,checks},null,2));

/* Additional source-preserving question and answer checks, 2026-11-29. */
const scienceFollowup=[
 ['chem-y9-c1','chem-y9-c1-modern-periodic-ordering-396cf06717-typed','chemistry',['atomic number','proton number','number of protons'],['mass number','relative atomic mass','atomic number is wrong']],
 ['bio-y9-b7','bio-y9-b7-three-base-code-254fdb09f6-typed','biology',['codon','base triplet','triplet'],['anticodon','gene','codon is wrong']],
 ['bio-y9-b11','bio-y9-b11-anaerobic-respiration-in-muscle-701c0d195d-typed','biology',['anaerobic respiration','anaerobic respiration in muscle'],['aerobic respiration','fermentation in yeast','anaerobic respiration is wrong']],
 ['bio-y9-b11','bio-y9-b11-aerobic-respiration-454bd56c1d-typed','biology',['aerobic respiration','glucose + oxygen → carbon dioxide + water','C6H12O6 + 6O2 → 6CO2 + 6H2O','C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O'],['anaerobic respiration','C6H12O6','C6H12O6+O2→CO2+H2O','aerobic respiration is wrong']],
 ['bio-y8-ber','bio-y8-ber-basal-energy-requirement-name','biology',['basal metabolic rate','BMR','basal energy requirement'],['active metabolic rate','BMI','BMR is wrong']]
];
const beforeFollowup=checks;
for(const [topic,id,subject,good,bad] of scienceFollowup){
 const q=JSON.parse(read('content/topics/'+topic+'.json')).questions.find(x=>x.id===id);
 assert.ok(q,id);
 for(const f of markers){for(const v of good)ck(f(q,v,subject,{}).ok,id+' | '+v);for(const v of bad)ck(!f(q,v,subject,{}).ok,id+' | '+v)}
}
const schoolChem=JSON.parse(read('assessment/chemistry-school-1.json'));
const scientist=(schoolChem.questions||schoolChem.groups.flatMap(g=>g.questions)).find(q=>q.id==='chem-aqa-20260930-061');
for(const v of scientist.answer.accepted)assess(scientist,v,1);
assess(scientist,'The scientist is Mendeleev',1);
for(const v of ['Mendeleev is wrong','Mendeleev. is wrong','not Mendeleev','Newlands','I','asdfgh'])assess(scientist,v,0);
console.log(JSON.stringify({followupQuestions:6,followupChecks:checks-beforeFollowup}));

/* Second follow-up: four quantity/classification questions and 26 French items. */
const followup2Start=checks;
const followupChem=JSON.parse(read('content/topics/chem-y8-energy-changes.json')).questions.filter(q=>q.answer.checkFinalQuantity&&/classif/i.test(q.prompt));
const followupMoment=JSON.parse(read('content/topics/phys-y8-moments-levers.json')).questions.find(q=>q.id==='phys-y8-moments-levers-direction-apply');
assert.equal(followupChem.length,3);
for(const q of [...followupChem,followupMoment]){
 const physics=q.id.startsWith('phys'), subject=physics?'physics':'chemistry',v=q.answer.value,u=physics?'N m':'kJ',qual=physics?'clockwise':'exothermic',wrong=physics?'anticlockwise':'endothermic',total=q.answer.totalMarks;
 const cases=[[v+' '+u+' '+qual,total],[v+' '+u+', '+qual,total],[v+' '+u+'\n'+qual,total],[qual+': '+v+' '+u,total],[v+' '+u+', so the reaction is '+qual,total],[v+' '+u+' '+wrong,total-1],[v+' '+u+' not '+qual,total-1],[v+' '+u,total-1],[(v+1)+' '+u+' '+qual,1],['asdfgh',0],[v+' '+u+' '+qual+' is wrong',0],[(v+1)+' = '+v+' '+u+' '+wrong,0]];
 const work=physics?'4 + 4 = 8 N m, clockwise':v===-150?'250 - 400 = -150 kJ, so the reaction is exothermic':v===-120?'920 - 1040 = -120 kJ, so the reaction is exothermic':'1250 - 1470 = -220 kJ, so the reaction is exothermic';
 cases.push([work,total]);
 for(const f of markers)for(const [input,expected] of cases){const a=f(q,input,subject,{});ck(a.score===expected&&a.total===total,q.id+' | '+input)}
}
const followupFrench=JSON.parse(read('content/topics/fr-y9-oct17-future-tense-holidays-reading-translation.json')).questions.filter(q=>!/-358$|-363$/.test(q.id));
assert.equal(followupFrench.length,26);
for(const q of followupFrench)for(const f of markers){
 for(const input of q.answer.accepted)ck(f(q,input,'french',{}).ok,q.id+' | '+input);
 for(const input of ['asdfgh',"I don't know",'je ne sais pas'])ck(!f(q,input,'french',{}).ok,q.id+' | '+input);
}
const solenoid=JSON.parse(read('content/topics/phys-y8-electromagnets.json')).questions.find(q=>q.id==='phys-y8-electromagnets-solenoid-typed');
for(const f of markers){
 for(const input of solenoid.answer.accepted)ck(f(solenoid,input,'physics',{}).ok,solenoid.id+' | '+input);
 for(const input of ['a coil of wire','a magnetic field','a coil of wire that does not produce a magnetic field','a plastic block that produces a magnetic field','a coil of wire that produces a magnetic field without a current','asdfgh'])ck(!f(solenoid,input,'physics',{}).ok,solenoid.id+' | '+input);
}
console.log(JSON.stringify({followup2Questions:31,followup2Checks:checks-followup2Start}));

/* Third follow-up: exact science response forms. */
const followup3Start=checks;
const followup3Bad={
 'latent-heat-equation-1abf9bc930':['E=m/L','E=m+L','E=mc'],
 'latent-heat-unit-0951e88072':['J','J/g','j/kg','J kg'],
 'boyle-equation-6bdf61e9d7':['p1/V1=p2/V2','p1V2=p2V1','pV=variable'],
 'kinetic-energy-equation-ea2bdb3a01':['Ek=mv^2','Ek=0.5mv','Ek=0.5m^2v','Ek=1/2mv'],
 'kinetic-energy-unit-c84327c1b7':['j','W','N','kg'],
 'kinetic-mass-unit-949fca3eff':['g','KG','J','kg/m^3'],
 'kinetic-speed-unit-ab5bedddf9':['m','m/s^2','ms^-1','km/h'],
 'gpe-equation-1a276c8629':['Ep=mg/h','Ep=mh','Ep=mv^2'],
 'elastic-energy-equation-f9f142681a':['Ee=ke^2','Ee=0.5ke','Ee=0.5k^2e','Ee=ke'],
 'elastic-energy-unit-60a124937b':['j','N/m','N','W'],
 'elastic-extension-unit-53fed74547':['m^2','cm','N','M'],
 'rate-of-reaction-accc7a76af':['amount of product formed','time taken for a reaction','amount of reactant used up per unit time is wrong'],
 'mean-rate-equation-e0ea07b427':['time / quantity of product','quantity of product multiplied by time','quantity of product formed'],
 'mass-change-rate-unit-ffc1caabda':['g','s/g','g/s^2','G/s'],
 'gas-volume-rate-unit-9cf02f0806':['cm/s','cm^2/s','s/cm^3','cm^3']
};
let followup3Questions=0;
for(const topic of ['phys-y9-p9','phys-y9-p11','phys-y9-p14','phys-y9-p15','phys-y9-p17','chem-y9-c13']){
 const subject=topic.startsWith('phys')?'physics':'chemistry';
 for(const q of JSON.parse(read('content/topics/'+topic+'.json')).questions.filter(q=>q.answer.strictScienceForms)){
  const key=Object.keys(followup3Bad).find(k=>q.id.includes(k));if(!key)continue;
  followup3Questions++;
  const {notation,prose,compact}=q.answer.strictScienceForms,good=[...notation,...prose];
  if(compact&&notation.length)good.push(notation[0].replace(/=/g,' = '));
  if(key.includes('kinetic-energy-equation'))good.push('Eₖ = ½mv²');
  if(key.includes('elastic-energy-equation'))good.push('Eₑ = ½ke²');
  if(key.includes('boyle-equation'))good.push('p₁V₁ = p₂V₂');
  if(key.includes('gas-volume-rate-unit'))good.push('cm³ s⁻¹');
  for(const f of markers){
   for(const input of good)ck(f(q,input,subject,{}).ok,q.id+' | '+input);
   for(const input of [...followup3Bad[key],'asdfgh',"I don't know",good[0]+' is wrong'])ck(!f(q,input,subject,{}).ok,q.id+' | '+input);
  }
 }
}
assert.equal(followup3Questions,30);
assert.equal(checks-followup3Start,860);
console.log(JSON.stringify({followup3Questions,followup3Checks:checks-followup3Start}));

/* Fourth follow-up: optional correctly placed Latin macrons and missing Mastery assets. */
const followup4Latin=JSON.parse(read('assessment/latin-conjugations-20260928.json'));
const followup4Qs=(followup4Latin.questions||followup4Latin.groups.flatMap(g=>g.questions)).filter(q=>/-(a6|a7|a9|b1|b2|b4|b6|b8|b10|b11|b13|b14|b15|b18|b20|b21|b22|b23|b24|d1|d2|d3|d4)$/.test(q.id));
assert.equal(followup4Qs.length,23);
const followup4Start=checks;
for(const q of followup4Qs){
 const first=q.answer.accepted[0];
 for(const input of q.answer.accepted)assess(q,input,1);
 for(const input of ['asdfgh','I',first+'x',first+' is wrong',first.replace(/.$/,'z')])assess(q,input,0);
}
assert.equal(checks-followup4Start,298);
const followup4Mastery=JSON.parse(read('content/physics-gcse-mastery-v21/bank.json')).groups.flatMap(g=>g.questions);
assert.equal(followup4Mastery.length,90);
const followup4Diagrams=followup4Mastery.filter(q=>q.diagram);
assert.equal(followup4Diagrams.length,10);
assert.equal(new Set(followup4Diagrams.map(q=>q.diagram)).size,8);
for(const q of followup4Diagrams){
 assert.ok(q.diagram.startsWith('/content/physics-gcse-mastery-v21/figures/'),q.id);
 const source=read(q.diagram.slice(1));
 assert.ok(source.startsWith('<svg')&&source.trimEnd().endsWith('</svg>'),q.id);
}
console.log(JSON.stringify({followup4Latin:23,followup4Checks:checks-followup4Start,masteryDiagramQuestions:10,masteryAssets:8}));

/* Fifth follow-up: 32 November Physics calculation questions, original point totals. */
const nov26Start=checks;
const nov26Qs=JSON.parse(read('assessment/physics-nov26-20261113.json')).groups.flatMap(g=>g.questions).filter(q=>q.answer.methodRules);
assert.equal(nov26Qs.length,32);
for(const q of nov26Qs){
 const model=q.answer.accepted[0];
 const alt=model.replace(/Density\s*(?:=|equals)\s*mass\s*(?:\/|÷|divided by)\s*volume/gi,'ρ=m/V')
 .replace(/Mass\s*(?:=|equals)\s*density\s*(?:×|multiplied by)\s*volume/gi,'m=ρV')
 .replace(/Volume\s*(?:=|equals)\s*mass\s*(?:\/|÷|divided by)\s*density/gi,'V=m/ρ')
 .replace(/g\/cm³/g,'g cm⁻³').replace(/kg\/m³/g,'kg m⁻³').replace(/°C\/min/g,'degrees C/min');
 for(const [input,expected] of [[model,q.marks],[alt,q.marks],['asdfgh',0],['I',0]]){
  ck(grade(q,input).matched===expected,q.id+' | '+input);
 }
 for(const m of model.matchAll(/(?<![\d.])(\d+(?:\.\d+)?)\s*(kg\/m³|g\/cm³|°C\/min|cm³|m³|kg|g|°C)/g)){
  ck(grade(q,m[0]+' is wrong').matched===0,q.id+' | denied '+m[0]);
 }
}
assert.equal(checks-nov26Start,176);
console.log(JSON.stringify({nov26Questions:32,nov26Checks:checks-nov26Start}));

const french5Start=checks;
const french5Jobs=[
 ['fr-y8-s02-weather-activities-and-opinions',/0350-c-est$/,['it was','these are']],
 ['fr-y8-s05-town-time-and-aller',/0606-au-college$/,['at university','in primary school']],
 ['fr-y8-s03-home-family-and-descriptions',/(0381-where-do-you-live|0060-ou-habites-tu-restore)$/,['Où habitez-tu ?','Où habite-vous ?']],
 ['fr-y8-s24-numbers-and-age',/(1215-how-old-are-you|0477-quel-age-as-tu-restore)$/,['Quel âge avez-tu ?','Quel âge as-vous ?']],
 ['fr-y8-s11-master-vocabulary',/(0923-did-you-return-there|0331-vous-etes-retournes-la-bas-restore)$/,['Tu as retourné là-bas ?','Vous est retourné là-bas ?']],
 ['fr-y9-a1-five-tense-checkpoint',/024-translate-into-french-next-year-i-will-vis$/,["Je visitais Paris l'année prochaine.","J'ai visité Paris l'année prochaine."]],
 ['fr-y9-a1-five-tense-checkpoint',/030-translate-into-french-she-used-to-do-her-h$/,["Elle fait ses devoirs après l'école.","Elle fera ses devoirs après l'école."]]
];
let french5Count=0;
for(const [topic,re,bad] of french5Jobs){
 for(const q of JSON.parse(read('content/topics/'+topic+'.json')).questions.filter(q=>re.test(q.id))){
  french5Count++;
  for(const f of markers){
   for(const input of q.answer.accepted)ck(f(q,input,'french',{}).ok,q.id+' | '+input);
   for(const input of [...bad,'asdfgh'])ck(!f(q,input,'french',{}).ok,q.id+' | '+input);
  }
 }
}
assert.equal(french5Count,10);
assert.equal(checks-french5Start,228);
console.log(JSON.stringify({french5Count,french5Checks:checks-french5Start}));

/* Sixth follow-up: ten chromatography calculations and five science definitions. */
const sixthStart=checks;
const sixthBank=JSON.parse(read('assessment/chemistry-school-1.json'));
const sixthRf=(sixthBank.questions||sixthBank.groups.flatMap(g=>g.questions)).filter(q=>/^chem-aqa-20260930-0(?:5[1-9]|60)$/.test(q.id));
assert.equal(sixthRf.length,10);
const sixthWork={'051':'40 / 80','052':'36 / 80','053':'42 / 0.60','054':'9 + 32','055':'(0.41 + 0.42 + 0.43) / 3','056':'21 / 60','057':'90 - 54','058':'0.70 - 0.25','059':'4.8 / 0.80','060':'29 / 64'};
for(const q of sixthRf){
 const v=q.answer.value,dist=q.answer.units.length>0,final=v+(dist?' mm':''),work=sixthWork[q.id.slice(-3)];
 const cases=[[q.answer.modelAnswer,2],[work+' = '+final,2],[final,1],[final+' is wrong',0],['asdfgh',0],['I do not know',0],[work+' is wrong',0],[work+' = '+final+' is wrong',0],[work+' = '+(v+1)+(dist?' mm':''),1],[(v+1)+(dist?' mm':''),0],[v+(dist?' kg':' mm'),0],[work+'\nFinal answer: '+final,2]];
 if(dist)cases.push([v/10+' cm',1],[work+' = '+v/10+' cm',2]);
 for(const [input,n] of cases)ck(grade(q,input).matched===n,q.id+' | '+input);
}
assert.equal(checks-sixthStart,128);
const sixthDefStart=checks;
const sixthDefJobs=[
 ['chem-y8-acids-indicators-ph',/litmus-typed$/,['acid turns red litmus blue','blue litmus turns red in acid','red litmus turns blue in acid and blue litmus turns red in alkali']],
 ['chem-y9-c13',/successful-collision-b7fec833d1-(typed|explain)$/,['particles must collide with energy below the activation energy','particles collide','activation energy','the collision energy must be less than the activation energy']],
 ['chem-y9-c13',/activation-energy-969e822111-explain$/,['the maximum energy needed for a reaction','the energy released by a reaction','energy','the average kinetic energy of particles']],
 ['chem-y9-c1',/modern-periodic-ordering-396cf06717-explain$/,['in order of increasing atomic mass','decreasing atomic number','by neutron number','by mass number']]
];
let sixthDefCount=0;
for(const [topic,re,bad] of sixthDefJobs)for(const q of JSON.parse(read('content/topics/'+topic+'.json')).questions.filter(q=>re.test(q.id))){
 sixthDefCount++;
 for(const f of markers){
  for(const input of q.answer.accepted)ck(f(q,input,'chemistry',{}).ok,q.id+' | '+input);
  for(const input of [...bad,'asdfgh',q.answer.accepted[0]+' is wrong'])ck(!f(q,input,'chemistry',{}).ok,q.id+' | '+input);
 }
}
assert.equal(sixthDefCount,5);
assert.equal(checks-sixthDefStart,136);
console.log(JSON.stringify({sixthRf:10,sixthDefinitions:5,sixthChecks:checks-sixthStart}));

/* Seventh follow-up: independently marked full-sentence responses. */
const seventhStart=checks;
const seventhJobs=[
 ['bio-y9-b10','bio-y9-b10-app-root-minerals',['the soil','down the concentration gradient','photosynthesis']],
 ['bio-y9-b11','bio-y9-b11-app-anaerobic-less',['carbon dioxide','glucose is completely broken down','more energy']],
 ['bio-y9-b8','bio-y9-b8-app-oxygen-direction',['incoming blood','only towards the blood','osmosis']],
 ['bio-y9-b8','bio-y9-b8-app-size-exchange',['the ratio increases','the distance decreases','nitrogen','digestive system']],
 ['phys-y9-p13','phys-y9-p13-app-used-up-error',['temperature','energy is destroyed','chemical energy store']],
 ['chem-y9-c10','chem-y9-c10-app-bromine-observation',['colourless','orange','carbon-carbon single bond']],
 ['phys-y8-light-reflection-refraction','phys-y8-light-reflection-refraction-challenge',['34°','34 degrees']]
];
for(const [topic,id,bad] of seventhJobs){
 const q=JSON.parse(read('content/topics/'+topic+'.json')).questions.find(q=>q.id===id);
 const parts=q.answer.reviewedParts,base=parts.map(p=>p[0]),subject=topic.startsWith('bio')?'biology':topic.startsWith('phys')?'physics':'chemistry';
 for(const f of markers)for(let i=0;i<parts.length;i++){
  for(const a of parts[i]){const v=[...base];v[i]=a;ck(f(q,v.join('\n'),subject,{}).ok,id+' | '+v.join(' | '))}
  for(const a of [bad[i],'asdfgh',base[i]+' is wrong']){const v=[...base];v[i]=a;const z=f(q,v.join('\n'),subject,{});ck(!z.ok&&z.score===parts.length-1,id+' | '+v.join(' | '))}
 }
}
assert.equal(checks-seventhStart,426);
console.log(JSON.stringify({seventhQuestions:seventhJobs.length,seventhChecks:checks-seventhStart}));

const seventhPhysicsStart=checks;
const seventhPhysicsJobs=[
 ['phys-y9-p11','phys-y9-p11-boyle-s-law-e238f342c8-explain',['pressure is directly proportional to volume at constant temperature','pressure is inversely proportional to volume','pressure multiplied by volume is constant at constant pressure','pV is constant for a gas at changing temperature']],
 ['phys-y9-p16','phys-y9-p16-hooke-s-law-340f4d536f-explain',['extension is inversely proportional to force','force is proportional to extension beyond the limit of proportionality','force equals spring constant divided by extension','force is proportional to extension at all forces']],
 ['phys-y9-p9','phys-y9-p9-specific-latent-heat-586f5dbf6e-explain',['energy needed to increase the temperature of one kilogram by one degree','energy required to change the state of a substance','energy required to change the temperature of a substance','energy transferred per gram during a change of state']],
 ['phys-y9-p9','phys-y9-p9-latent-heat-of-fusion-fb852420ef-explain',['energy required to boil 1 kg of a liquid','energy needed to raise the temperature of a solid','energy to melt a solid','energy required to change a liquid into a gas']],
 ['phys-y9-p9','phys-y9-p9-latent-heat-of-vaporisation-a9ef354c1a-explain',['energy required to melt a kilogram of solid','energy required to raise the temperature of a liquid','energy to boil a liquid','energy transferred per gram when a liquid boils']],
 ['phys-y9-p15','phys-y9-p15-gravitational-field-strength-7130ea4def-explain',['mass per unit weight','force multiplied by mass','energy per unit mass','the mass of a body']]
];
for(const [topic,id,bad] of seventhPhysicsJobs){
 const q=JSON.parse(read('content/topics/'+topic+'.json')).questions.find(q=>q.id===id);
 const good=q.answer.strictScienceForms.prose;
 for(const f of markers){
  for(const input of good)ck(f(q,input,'physics',{}).ok,id+' | '+input);
  for(const input of [...bad,'asdfgh',good[0]+' is wrong'])ck(!f(q,input,'physics',{}).ok,id+' | '+input);
 }
}
assert.equal(checks-seventhPhysicsStart,162);
console.log(JSON.stringify({seventhPhysicsDefinitions:6,seventhPhysicsChecks:checks-seventhPhysicsStart}));

/* Eighth follow-up: Biology calculations, school variants and cell structures. */
const eighthStart=checks;
const eighthBank=JSON.parse(read('assessment/biology-cell-structure-20261003.json'));
const eighthQs=eighthBank.questions||eighthBank.groups.flatMap(g=>g.questions);
const eighthCases={"006":[["2 µm; 2 × 10⁻⁶ m",2],["12 µm; 12 × 10^-6 m",0],["2 µm; 2 × 10^-6 kg",1],["2 µm; 0.000002 m",1]],"053":[["12 mm = 12000 µm; ×400",2],["12000 kg; 400 kg",0],["0.03 millimeters; 400",2]],"056":[["5.4 mm = 5400 μm. 5400 / 450 = 12 μm.",3],["12 micrometres is wrong",0],["5400 micrometers / 450 = 12 micrometers",3]],"057":[["400 µm; 400 / 10 = 40 µm",3],["400 kg; 40 kg",0]],"068":[["6 doublings. 200 × 2⁶ = 12800 bacteria.",3],["6 doublings. 200 × 26 = 12800 bacteria.",2],["6 doublings. 200 × 2^6 = 12800 bacteria is wrong",1]],"070":[["Radius 6 mm. 3.142 × 6² = 113.1 mm²",3],["6 mm²; 113.1 mm",0]],"076":[["0.8 µm and 8×10⁻⁴ mm",2],["0.8 kg; 0.0008 kg",0]],"078":[["5000 nanometers; 5 × 10⁻⁶ m",2],["5000 nm; 5 × 10⁻⁶ kg",1]],"127":[["9000 µm / 300 = 30 µm. 0.03 mm",3],["0.03 kg; 30 kg",0]],"132":[["0.002 mm; 2 µm; 2000 nanometers",3],["0.002 kg; 12 µm; 12000 nm",0]]};
for(const q of eighthQs.filter(q=>/^bio-cell-(?:20261003-(?:006|053|056|057|068|070)|20261114-(?:076|078|127|132))$/.test(q.id))){
 for(const [v,n] of [[q.answer.accepted[0],q.marks],['asdfgh',0],['I',0],...eighthCases[q.id.slice(-3)]])ck(grade(q,v).matched===n,q.id+' | '+v);
}
assert.equal(checks-eighthStart,55);
const eighthSchoolStart=checks;
const eighthSchool=JSON.parse(read('assessment/biology-school-20260927.json'));
const eighthSchoolBad={"013":["0.75 kg","0.075 mm","0.75 mm is wrong"],"014":["4 mm","40 nm","4 nm is wrong"],"055":["256","7 rounds","8 rounds is wrong","2^7 = 256 so 7 rounds"]};
for(const q of (eighthSchool.questions||eighthSchool.groups.flatMap(g=>g.questions)).filter(q=>/-(013|014|055)$/.test(q.id))){
 for(const v of q.answer.accepted)assess(q,v,1);
 for(const v of [...eighthSchoolBad[q.id.slice(-3)],'asdfgh','I'])assess(q,v,0);
}
assert.equal(checks-eighthSchoolStart,42);
const eighthCellStart=checks;
const eighthCellCases={"bio-cell-20261003-002":[["The small rings are plasmids and contain DNA.",2],["Plasmids is wrong.",0],["The small rings are plasmids. The large loop is DNA.",1],["The small rings are not plasmids.",0],["Plasmids",1],["Plasmids contain genes",2],["The small rings are plasmids. They contain genetic material.",2],["The small rings are plasmids. They do not contain DNA.",1],["asdfgh",0]],"bio-cell-20261114-077":[["Cytoplasm and ribosomes.",2],["No cytoplasm or ribosomes.",0],["Both have DNA and a nucleus.",1],["Both have cell membranes and DNA.",2],["Both have no cell membrane.",0],["Ribosomes. No DNA.",1],["Both have a nucleus and chloroplasts.",0],["asdfgh",0]]};
for(const [id,cases] of Object.entries(eighthCellCases)){
 const q=eighthQs.find(q=>q.id===id);
 for(const [v,n] of [[q.answer.accepted[0],q.marks],...cases])ck(grade(q,v).matched===n,id+' | '+v);
}
assert.equal(checks-eighthCellStart,19);
console.log(JSON.stringify({eighthQuestions:15,eighthChecks:checks-eighthStart}));

/* Ninth follow-up: periodic-table explanations and crystallisation. */
const ninthStart=checks;
const ninthConfig=JSON.parse(hot.match(/const reviewedPeriodic=(\{[^\n]+\});/)[1]);
const ninthBank=JSON.parse(read('assessment/chemistry-school-1.json'));
const ninthQs=(ninthBank.questions||ninthBank.groups.flatMap(g=>g.questions)).filter(q=>Object.hasOwn(ninthConfig,q.id));
assert.equal(ninthQs.length,12);
for(const q of ninthQs){
 const c=ninthConfig[q.id];
 const cases=[[q.answer.accepted[0],q.marks],[q.answer.accepted[0]+" This is wrong.",0],[c.good.join(". "),q.marks],[c.bad.join(". "),0],["asdfgh",0],["I",0]];
 for(let i=0;i<c.points.length;i++){
  cases.push([c.good[i],1],[c.bad[i],0],[c.good[i]+" is wrong",0]);
  for(const v of c.points[i])cases.push([v,1]);
  cases.push([c.good.map((v,j)=>i===j?c.bad[j]:v).join(". "),q.marks-1]);
 }
 for(const [v,n] of cases)ck(grade(q,v).matched===n,q.id+' | '+v);
}
assert.equal(checks-ninthStart,293);
const ninthDryStart=checks;
const ninthDry=JSON.parse(read('content/topics/chem-y9-c3.json')).questions.find(q=>q.id.endsWith("avoiding-complete-dryness-d962a4d08c-explain"));
const ninthBad=["the salt evaporates with the water","the solvent may evaporate","heating makes the salt more soluble","the salt cannot decompose","the salt may decompose is wrong","asdfgh"];
for(const f of markers){
 for(const v of ninthDry.answer.strictScienceForms.prose)ck(f(ninthDry,v,'chemistry',{}).ok,ninthDry.id+' | '+v);
 for(const v of ninthBad)ck(!f(ninthDry,v,'chemistry',{}).ok,ninthDry.id+' | '+v);
}
assert.equal(checks-ninthDryStart,38);
console.log(JSON.stringify({ninthQuestions:13,ninthChecks:checks-ninthStart}));

/* Tenth follow-up: separation techniques; each proposition independently marked. */
const tenthStart=checks;
const tenthCfg=JSON.parse(hot.match(/const reviewedSeparation=(\{[^\n]+\});/)[1]);
const tenthBank=JSON.parse(read('assessment/chemistry-school-1.json'));
const tenthQs=(tenthBank.questions||tenthBank.groups.flatMap(g=>g.questions)).filter(q=>Object.hasOwn(tenthCfg,q.id));
assert.equal(tenthQs.length,18);
for(const q of tenthQs){
 const c=tenthCfg[q.id],good=c.map(x=>x.yes[0]),bad=c.map(x=>x.no);
 assert.equal(c.length,q.marks);
 const cases=[[q.answer.accepted[0],q.marks],[q.answer.accepted[0]+" This is wrong.",0],[good.join(". "),q.marks],[bad.join(". "),0],["asdfgh",0],["I",0]];
 for(let i=0;i<c.length;i++){
  cases.push([bad[i],0],[good[i]+" is wrong",0]);
  for(const v of c[i].yes)cases.push([v,1]);
  cases.push([good.map((v,j)=>i===j?bad[j]:v).join(". "),q.marks-1]);
  cases.push([good.join(". ")+". "+bad[i],q.marks-1]);
 }
 for(const [v,n] of cases)ck(grade(q,v).matched===n,q.id+' | '+v);
}
assert.equal(checks-tenthStart,458);
console.log(JSON.stringify({tenthQuestions:18,tenthChecks:checks-tenthStart}));

/* Eleventh follow-up: reviewed chromatography propositions. */
const eleventhStart=checks;
const eleventhCfg=JSON.parse(hot.match(/const reviewedChromatography=(\{[^\n]+\});/)[1]);
const eleventhBank=JSON.parse(read('assessment/chemistry-school-1.json'));
const eleventhQs=(eleventhBank.questions||eleventhBank.groups.flatMap(g=>g.questions)).filter(q=>Object.hasOwn(eleventhCfg,q.id));
assert.equal(eleventhQs.length,23);
for(const q of eleventhQs){
 const c=eleventhCfg[q.id],good=c.map(x=>x.yes[0]),bad=c.map(x=>x.no);
 assert.equal(c.length,q.marks);
 const cases=[[q.answer.accepted[0],q.marks],[q.answer.accepted[0]+" This is wrong.",0],[good.join(". "),q.marks],[bad.join(". "),0],["asdfgh",0],["I",0]];
 for(let i=0;i<c.length;i++){
  cases.push([bad[i],0],[good[i]+" is wrong",0]);
  for(const v of c[i].yes)cases.push([v,1]);
  cases.push([good.map((v,j)=>i===j?bad[j]:v).join(". "),q.marks-1]);
  cases.push([good.join(". ")+". "+bad[i],q.marks-1]);
 }
 for(const [v,n] of cases)ck(grade(q,v).matched===n,q.id+' | '+v);
}
assert.equal(checks-eleventhStart,508);
console.log(JSON.stringify({eleventhQuestions:23,eleventhChecks:checks-eleventhStart}));

/* Twelfth follow-up: French equivalents, case/accent policy and semantic negatives. */
const twelfthStart=checks;
const twelfthNegatives={"fr-school-1-02":["la meilleure chose est quand","la pire chose était quand"],"fr-school-1-03":["la pire chose est quand","la meilleure chose était quand"],"fr-school-1-06":["c’est","ce n’était pas"],"fr-school-1-07":["c’était","ce n’est pas"],"fr-school-1-11":["rarement","pas vraiment"],"fr-school-1-12":["trop","très peu"],"fr-school-1-14":["pas du tout","trop"],"fr-school-1-15":["trop","un peu"],"fr-school-1-18":["un peu","pas du tout"],"fr-school-1-20":["délicieux","agréable"],"fr-school-1-21":["reposant","agréable"],"fr-school-1-22":["passionnant","ennuyé"],"fr-school-1-27":["bruyant","agité"],"fr-school-1-34":["mort","ennuyeux"],"fr-school-1-36":["désagréable","déplaisant"],"fr-school-1-38":["dégoûtant","insipide"],"fr-school-1-39":["médiocre","mauvais"],"fr-school-1-40":["ordinaire","banal"],"fr-school-1-41":["affreux","horrible"],"fr-school-1-42":["ennuyeux","inintéressant"],"fr-school-1-50":["insipide","dégoûtant"],"fr-school-1-51":["un vrai problème","un réel déplaisir"],"fr-school-1-64":["en avion","à cheval"],"fr-school-1-67":["en voiture","en bateau"],"fr-school-1-68":["en train","à pied"]};
const twelfthQs=JSON.parse(read('assessment/french-school-1.json')).questions.filter(q=>Object.hasOwn(twelfthNegatives,q.id));
assert.equal(twelfthQs.length,25);
for(const q of twelfthQs){
 for(const a of q.answer.accepted)for(const v of [a,a.toUpperCase(),a.normalize("NFD").replace(/[\u0300-\u036f]/g,"")])assess(q,v,1);
 for(const v of [...twelfthNegatives[q.id],"asdfgh","I"])assess(q,v,0);
}
assert.equal(checks-twelfthStart,529);
console.log(JSON.stringify({twelfthQuestions:25,twelfthChecks:checks-twelfthStart}));

/* Thirteenth follow-up: Year 9 French controlled translations, both practice markers. */
const thirteenthStart=checks;
const thirteenthConfigs=[{"fr-y9-a1-five-tense-checkpoint-021-translate-into-french-i-visit-paris-every-":["Je visiterai Paris tous les ans.","Je visite Paris tous les mois."],"fr-y9-a1-five-tense-checkpoint-022-translate-into-french-yesterday-i-visited-":["Hier, je visite Paris.","Demain, j'ai visité Paris."],"fr-y9-a1-five-tense-checkpoint-023-translate-into-french-tomorrow-i-am-going-":["Demain, je visiterai Paris.","Hier, je vais visiter Paris."],"fr-y9-a1-five-tense-checkpoint-024-translate-into-french-next-year-i-will-vis":["L'année prochaine, je vais visiter Paris.","L'année dernière, je visiterai Paris."],"fr-y9-a1-five-tense-checkpoint-025-translate-into-french-when-i-was-younger-i":["Quand j'étais plus jeune, j'ai visité Paris chaque été.","Quand je serai plus jeune, je visitais Paris chaque été."],"fr-y9-a1-five-tense-checkpoint-026-translate-into-french-she-is-doing-her-hom":["Elle a fait ses devoirs maintenant.","Il fait ses devoirs maintenant."],"fr-y9-a1-five-tense-checkpoint-027-translate-into-french-she-did-her-homework":["Elle faisait ses devoirs hier.","Elle a fait mes devoirs hier."],"fr-y9-a1-five-tense-checkpoint-028-translate-into-french-she-is-going-to-do-h":["Elle fera ses devoirs ce soir.","Elle va faire ses devoirs demain."],"fr-y9-a1-five-tense-checkpoint-029-translate-into-french-she-will-do-her-home":["Elle va faire ses devoirs demain.","Il fera ses devoirs demain."],"fr-y9-a1-five-tense-checkpoint-030-translate-into-french-she-used-to-do-her-h":["Elle a fait ses devoirs après l'école.","Elle faisait ses devoirs avant l'école."],"fr-y9-a1-five-tense-checkpoint-031-translate-into-french-we-go-out-at-the-wee":["Nous sortirons le week-end.","Nous sortons le lundi."],"fr-y9-a1-five-tense-checkpoint-032-translate-into-french-we-went-out-last-sat":["Nous sommes sorti samedi dernier.","Nous sortirons samedi dernier."],"fr-y9-a1-five-tense-checkpoint-033-translate-into-french-we-are-going-to-go-o":["Nous sortirons ce soir.","Nous allons sortir demain."],"fr-y9-a1-five-tense-checkpoint-034-translate-into-french-we-will-go-out-next-":["Nous allons sortir le week-end prochain.","Nous sortirons le week-end dernier."],"fr-y9-a1-five-tense-checkpoint-035-translate-into-french-we-used-to-go-out-ev":["Nous sortons tous les week-ends.","Nous sortions tous les jours."],"fr-y9-a1-five-tense-checkpoint-036-identify-the-tense-j-avais":["perfect","present"],"fr-y9-a1-five-tense-checkpoint-038-identify-the-tense-j-aurai":["near future","conditional"],"fr-y9-a1-five-tense-checkpoint-039-identify-the-tense-je-vais-avoir":["simple future","present"],"fr-y9-a1-five-tense-checkpoint-040-identify-the-tense-j-ai":["perfect","imperfect"]},{"fr-y9-oct17-future-tense-holidays-358":["L'année prochaine, je vais aller en France.","L'année prochaine, j'irai en Espagne."],"fr-y9-oct17-future-tense-holidays-359":["Demain nous allons visiter un monument célèbre.","Demain nous visiterons un musée célèbre."],"fr-y9-oct17-future-tense-holidays-360":["Ils prennent beaucoup de photos.","Ils prendront peu de photos."],"fr-y9-oct17-future-tense-holidays-361":["Nous allons voyager en train.","Nous voyagerons en avion."],"fr-y9-oct17-future-tense-holidays-362":["Tu achèteras des souvenirs.","Vous achetez des souvenirs."],"fr-y9-oct17-future-tense-holidays-363":["Je vais rendre visite à ma grand-mère.","Je rendrai visite à mon grand-père."],"fr-y9-oct17-future-tense-holidays-364":["Nous allons à l'office de tourisme pour trouver un plan de la ville.","Nous irons à l'office de tourisme pour acheter des souvenirs."],"fr-y9-oct17-future-tense-holidays-365":["S'il fait beau, nous allons bronzer.","S'il pleut, nous bronzerons."],"fr-y9-oct17-future-tense-holidays-366":["Elle se détend au bord de la mer.","Elle se détendra à la montagne."],"fr-y9-oct17-future-tense-holidays-367":["C'était agréable parce que j'aime l'histoire.","Ce sera agréable parce que je déteste l'histoire."],"fr-y9-oct17-future-tense-holidays-368":["Je me coucherai tard.","Je ne vais pas me coucher tard."],"fr-y9-oct17-future-tense-holidays-369":["Mon frère fait du vélo près de la rivière le week-end prochain.","Ma sœur fera du vélo près de la rivière le week-end prochain."],"fr-y9-oct17-future-tense-holidays-370":["Nous allons envoyer une carte postale.","Nous enverrons une lettre."],"fr-y9-oct17-future-tense-holidays-371":["Vous goûterez un nouveau plat.","Tu goûtes un nouveau plat."],"fr-y9-oct17-future-tense-holidays-372":["Je vais voir un spectacle.","Je verrai un film."],"fr-y9-oct17-future-tense-holidays-373":["Ils s'amusent.","Ils ne s'amuseront pas."]}];
const thirteenthPaths=["content/topics/fr-y9-a1-five-tense-checkpoint.json","content/topics/fr-y9-oct17-future-tense-holidays-reading-translation.json"];
for(let i=0;i<thirteenthPaths.length;i++){
 const j=JSON.parse(read(thirteenthPaths[i]));
 for(const q of j.questions.filter(q=>Object.hasOwn(thirteenthConfigs[i],q.id)))for(const f of markers){
  for(const s of q.answer.accepted)for(const v of [s,s.toUpperCase(),s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")])ck(f(q,v,'french',{}).ok,q.id+' | '+v);
  for(const v of [...thirteenthConfigs[i][q.id],'asdfgh','I'])ck(!f(q,v,'french',{}).ok,q.id+' | '+v);
 }
}
assert.equal(checks-thirteenthStart,1402);
console.log(JSON.stringify({thirteenthQuestions:35,thirteenthChecks:checks-thirteenthStart}));

/* Fourteenth follow-up: remaining foundation chemistry rubric questions. */
const fourteenthStart=checks;
const fourteenthCases={"chem-aqa-20260930-062":[["Increasing atomic number.",1],["Increasing atomic number. This is wrong.",0],["Increasing atomic number",1],["Increasing atomic mass",0],["asdfgh",0],["I",0],["Increasing atomic mass",0],["Increasing atomic number is wrong",0],["Increasing atomic number",1],["Atomic number",1],["Proton number",1],["Number of protons",1],["Increasing proton number",1],["Increasing number of protons",1],["Increasing atomic mass",0],["Increasing atomic number. Increasing atomic mass",0]],"chem-aqa-20260930-063":[["Similar properties repeated every eighth element. This was called the law of octaves.",2],["Similar properties repeated every eighth element. This was called the law of octaves. This is wrong.",0],["Similar properties repeated every eighth element. Law of octaves",2],["Similar properties repeated every seventh element. Law of conservation of mass",0],["asdfgh",0],["I",0],["Similar properties repeated every seventh element",0],["Similar properties repeated every eighth element is wrong",0],["Similar properties repeated every eighth element",1],["Every eighth element had similar properties",1],["Similar properties repeated every 8 elements",1],["Properties repeated every eighth element",1],["Every eighth element had similar chemical properties",1],["Similar properties repeated every seventh element. Law of octaves",1],["Similar properties repeated every eighth element. Law of octaves. Similar properties repeated every seventh element",1],["Law of conservation of mass",0],["Law of octaves is wrong",0],["Law of octaves",1],["The law of octaves",1],["This was called the law of octaves",1],["Newlands' law of octaves",1],["Similar properties repeated every eighth element. Law of conservation of mass",1],["Similar properties repeated every eighth element. Law of octaves. Law of conservation of mass",1]],"chem-aqa-20260930-064":[["The gap represented an undiscovered element. He used the properties of elements in the same group to predict its properties.",2],["The gap represented an undiscovered element. He used the properties of elements in the same group to predict its properties. This is wrong.",0],["The gap represented an undiscovered element. He used the properties of elements in the same group to predict its properties",2],["The gap represented a compound. He predicted its properties from elements in a different group at random",0],["asdfgh",0],["I",0],["The gap represented a compound",0],["The gap represented an undiscovered element is wrong",0],["The gap represented an undiscovered element",1],["An undiscovered element",1],["An element not yet discovered",1],["The gap was for an element that had not been discovered",1],["The gap represented a compound. He used the properties of elements in the same group to predict its properties",1],["The gap represented an undiscovered element. He used the properties of elements in the same group to predict its properties. The gap represented a compound",1],["He predicted its properties from elements in a different group at random",0],["He used the properties of elements in the same group to predict its properties is wrong",0],["He used the properties of elements in the same group to predict its properties",1],["He predicted its properties from other elements in the same group",1],["He used similar chemical properties of neighbouring group members",1],["He looked at the properties of other elements in the same group",1],["The gap represented an undiscovered element. He predicted its properties from elements in a different group at random",1],["The gap represented an undiscovered element. He used the properties of elements in the same group to predict its properties. He predicted its properties from elements in a different group at random",1]],"chem-aqa-20260930-065":[["Filtration.",1],["Filtration. This is wrong.",0],["Filtration",1],["Distillation",0],["asdfgh",0],["I",0],["Distillation",0],["Filtration is wrong",0],["Filtration",1],["Filtering",1],["Filter the mixture",1],["Use filtration",1],["Use a filter",1],["Distillation",0],["Filtration. Distillation",0]],"chem-aqa-20260930-066":[["The filtrate.",1],["The filtrate. This is wrong.",0],["The filtrate",1],["Residue",0],["asdfgh",0],["I",0],["Residue",0],["The filtrate is wrong",0],["The filtrate",1],["Filtrate",1],["It is called the filtrate",1],["Residue",0],["The filtrate. Residue",0]],"chem-aqa-20260930-067":[["Sand particles are trapped by the filter paper. Water passes through the filter paper.",2],["Sand particles are trapped by the filter paper. Water passes through the filter paper. This is wrong.",0],["Sand particles are trapped by the filter paper. Water passes through the filter paper",2],["Sand passes through the filter paper. Water is trapped by the filter paper",0],["asdfgh",0],["I",0],["Sand passes through the filter paper",0],["Sand particles are trapped by the filter paper is wrong",0],["Sand particles are trapped by the filter paper",1],["Sand is retained by the filter paper",1],["The sand particles are too large to pass through the pores",1],["Sand remains on the filter paper",1],["Sand passes through the filter paper. Water passes through the filter paper",1],["Sand particles are trapped by the filter paper. Water passes through the filter paper. Sand passes through the filter paper",1],["Water is trapped by the filter paper",0],["Water passes through the filter paper is wrong",0],["Water passes through the filter paper",1],["Water passes through the pores",1],["The water flows through the filter",1],["Water is collected as the filtrate",1],["Sand particles are trapped by the filter paper. Water is trapped by the filter paper",1],["Sand particles are trapped by the filter paper. Water passes through the filter paper. Water is trapped by the filter paper",1]],"chem-aqa-20260930-068":[["Simple distillation. The condenser cools water vapour so it condenses to liquid water.",2],["Simple distillation. The condenser cools water vapour so it condenses to liquid water. This is wrong.",0],["Simple distillation. The condenser cools water vapour so it condenses to liquid water",2],["Filtration. The condenser turns liquid water into vapour",0],["asdfgh",0],["I",0],["Filtration",0],["Simple distillation is wrong",0],["Simple distillation",1],["Distillation",1],["Use simple distillation",1],["Filtration. The condenser cools water vapour so it condenses to liquid water",1],["Simple distillation. The condenser cools water vapour so it condenses to liquid water. Filtration",1],["The condenser turns liquid water into vapour",0],["The condenser cools water vapour so it condenses to liquid water is wrong",0],["The condenser cools water vapour so it condenses to liquid water",1],["The condenser condenses steam into water",1],["Water vapour is cooled and becomes liquid",1],["It cools the vapour so it condenses",1],["It changes water vapour into liquid water",1],["Simple distillation. The condenser turns liquid water into vapour",1],["Simple distillation. The condenser cools water vapour so it condenses to liquid water. The condenser turns liquid water into vapour",1]],"chem-aqa-20260930-071":[["Rf = 24 / 60 = 0.40.",2],["24 mm / 60 mm = 0.4",2],["24 ÷ 60",2],["0.4",1],["0.40 mm",0],["24/60 = 0.6",1],["60/24 = 2.5",0],["124/60 = 0.4",1],["24/600 = 0.4",1],["24/60 = 0.40. This is wrong.",0],["Rf is 0.4",1],["24/60 = 0.4 cm",1],["asdfgh",0],["I",0]]};
const fourteenthQs=JSON.parse(read('assessment/chemistry-school-1.json')).questions.filter(q=>Object.hasOwn(fourteenthCases,q.id));
assert.equal(fourteenthQs.length,8);
for(const q of fourteenthQs)for(const [v,n] of fourteenthCases[q.id])ck(grade(q,v).matched===n,q.id+' | '+v);
assert.equal(checks-fourteenthStart,147);
console.log(JSON.stringify({fourteenthQuestions:8,fourteenthChecks:checks-fourteenthStart}));

/* Fifteenth follow-up: Year 8 weather, activities, town and time translation equivalents. */
const fifteenthStart=checks;
const fifteenthConfigs=[{"fr-y8-src-fr-02-0263-what-is-the-weather-like":["Quelle heure est-il ?","Quel âge as-tu ?"],"fr-y8-src-fr-02-0266-il-fait-chaud":["It's cold","It was hot"],"fr-y8-src-fr-02-0269-the-weather-is-bad":["Il fait beau","Il faisait mauvais"],"fr-y8-src-fr-02-0270-il-fait-mauvais":["The weather is nice","The weather was bad"],"fr-y8-src-fr-02-0271-it-is-grey":["Il fait beau","Il faisait gris"],"fr-y8-src-fr-02-0273-the-weather-is-nice":["Il fait mauvais","Il faisait beau"],"fr-y8-src-fr-02-0275-it-is-windy":["Il y a du soleil","Il y avait du vent"],"fr-y8-src-fr-02-0277-it-is-sunny":["Il neige","Il y avait du soleil"],"fr-y8-src-fr-02-0278-il-y-a-du-soleil":["It's raining","It was sunny"],"fr-y8-src-fr-02-0282-il-neige":["It's raining","It was snowing"],"fr-y8-src-fr-02-0286-il-gele":["It's boiling","It was freezing"],"fr-y8-src-fr-02-0291-i-think":["Je sais","Je pensais"],"fr-y8-src-fr-02-0294-je-danse":["I sing","I danced"],"fr-y8-src-fr-02-0298-je-chante":["I dance","I sang"],"fr-y8-src-fr-02-0301-i-stay-at-home":["Je vais chez moi","Je suis resté chez moi"],"fr-y8-src-fr-02-0303-i-tidy-my-room":["Je range ta chambre","J'ai rangé ma chambre"],"fr-y8-src-fr-02-0305-i-surf-the-internet":["Je regarde la télévision","J'ai surfé sur Internet"],"fr-y8-src-fr-02-0306-je-surfe-le-net":["I watch television","I surfed the Internet"],"fr-y8-src-fr-02-0307-i-watch-tv":["J'écoute la radio","J'ai regardé la télé"],"fr-y8-src-fr-02-0313-i-phone-my-friends":["Je téléphone à tes amis","J'ai téléphoné à mes amis"],"fr-y8-src-fr-02-0314-je-telephone-a-mes-amis":["I phone my parents","I phoned my friends"],"fr-y8-src-fr-02-0315-i-chat-with-my-friends":["Je discute avec tes amis","J'ai discuté avec mes amis"],"fr-y8-src-fr-02-0317-i-meet-my-friends":["Je retrouve mes parents","J'ai retrouvé mes amis"],"fr-y8-src-fr-02-0345-i-think-that":["Je sais que","Je pensais que"],"fr-y8-src-fr-02-0346-je-pense-que":["I know that","I thought that"],"fr-y8-src-fr-02-0347-because":["Mais","Donc"],"fr-y8-src-fr-02-0349-it-is":["C'était","Ce n'est pas"]},{"fr-y8-src-fr-05-0605-to-school":["À la maison","De l'école"],"fr-y8-src-fr-05-0607-to-the-ice-cream-shop":["À la boulangerie","Chez le boucher"],"fr-y8-src-fr-05-0611-to-the-corner-shop":["Au supermarché","À la piscine"],"fr-y8-src-fr-05-0621-to-the-clothes-shop":["À la librairie","Au magasin de chaussures"],"fr-y8-src-fr-05-0631-to-the-grocery-shop":["À la poissonnerie","À la pharmacie"],"fr-y8-src-fr-05-0638-le-matin":["In the evening","At night"],"fr-y8-src-fr-05-0641-then":["Avant","D'abord"],"fr-y8-src-fr-05-0642-puis":["Before","First"],"fr-y8-src-fr-05-0643-next":["Avant","D'abord"],"fr-y8-src-fr-05-0645-normally":["Jamais","Rarement"],"fr-y8-src-fr-05-0646-normalement":["Never","Rarely"],"fr-y8-src-fr-05-0647-usually":["Jamais","Rarement"],"fr-y8-src-fr-05-0649-from-time-to-time":["Toujours","Jamais"],"fr-y8-src-fr-05-0650-de-temps-en-temps":["Always","Never"],"fr-y8-src-fr-05-0651-first":["Finalement","Ensuite"],"fr-y8-src-fr-05-0653-however":["Donc","Parce que"],"fr-y8-src-fr-05-0654-cependant":["Therefore","Because"],"fr-y8-src-fr-05-0655-however-yet":["Donc","Parce que"],"fr-y8-src-fr-05-0657-finally":["D'abord","Premièrement"],"fr-y8-src-fr-05-0658-finalement":["At first","First"],"fr-y8-src-fr-05-0661-moreover":["Cependant","Parce que"],"fr-y8-src-fr-05-0662-de-plus":["However","Because"]}];
const fifteenthPaths=["content/topics/fr-y8-s02-weather-activities-and-opinions.json","content/topics/fr-y8-s05-town-time-and-aller.json"];
for(let i=0;i<fifteenthPaths.length;i++){
 const j=JSON.parse(read(fifteenthPaths[i]));
 for(const q of j.questions.filter(q=>Object.hasOwn(fifteenthConfigs[i],q.id)))for(const f of markers){
  for(const s of q.answer.accepted)for(const v of [s,s.toUpperCase(),s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")])ck(f(q,v,'french',{}).ok,q.id+' | '+v);
  for(const v of [...fifteenthConfigs[i][q.id],'asdfgh','I'])ck(!f(q,v,'french',{}).ok,q.id+' | '+v);
 }
}
assert.equal(checks-fifteenthStart,1268);
console.log(JSON.stringify({fifteenthQuestions:49,fifteenthChecks:checks-fifteenthStart}));

/* Sixteenth follow-up: Year 8 home, family and descriptions. */
const sixteenthStart=checks;
const sixteenthConfig={"fr-y8-src-fr-03-0382-ou-habites-tu":["Where were you living?","Where does he live?"],"fr-y8-src-fr-03-0383-i-live":["Il habite","J'habitais"],"fr-y8-src-fr-03-0387-i-would-like-to-live":["Je veux habiter","Je voudrais visiter"],"fr-y8-src-fr-03-0394-dans-une-ville":["In a village","In the countryside"],"fr-y8-src-fr-03-0397-in-the-mountains":["À la mer","À la campagne"],"fr-y8-src-fr-03-0398-a-la-montagne":["By the sea","In the countryside"],"fr-y8-src-fr-03-0399-by-the-sea":["À la montagne","À la campagne"],"fr-y8-src-fr-03-0401-in-the-countryside":["En ville","À la mer"],"fr-y8-src-fr-03-0402-a-la-campagne":["In town","By the sea"],"fr-y8-src-fr-03-0407-near":["Loin de","Derrière"],"fr-y8-src-fr-03-0409-next-to":["Loin de","En face de"],"fr-y8-src-fr-03-0410-a-cote-de":["Far from","Behind"],"fr-y8-src-fr-03-0414-dans":["Outside","Under"],"fr-y8-src-fr-03-0438-aux-etats-unis":["In Canada","In the UK"],"fr-y8-src-fr-03-0443-in-my-family-there-are-people":["Il y a … animaux dans ma famille","Dans ta famille il y a … personnes"],"fr-y8-src-fr-03-0446-mon-pere-ma-mere":["My uncle / my aunt","Your father / your mother"],"fr-y8-src-fr-03-0457-i-am-an-only-child":["J'ai un frère","Je suis le seul fils de ma famille mais j'ai une sœur"],"fr-y8-src-fr-03-0458-je-suis-fils-fille-unique":["I have a brother","I was an only child"],"fr-y8-src-fr-03-0459-a-male-friend":["Une copine","Un frère"],"fr-y8-src-fr-03-0461-a-female-friend":["Un copain","Une sœur"],"fr-y8-src-fr-03-0462-une-copine-une-amie":["A male friend","A sister"],"fr-y8-src-fr-03-0465-my-best-friend":["Mon pire ennemi","Ton meilleur ami"],"fr-y8-src-fr-03-0474-bavard-e":["Quiet","Shy"],"fr-y8-src-fr-03-0478-enerve-e":["Annoying","Irritating"],"fr-y8-src-fr-03-0479-nice-kind":["Méchant","Méprisable"],"fr-y8-src-fr-03-0485-happy":["Triste","Malheureux"],"fr-y8-src-fr-03-0486-heureux-heureuse":["Sad","Unhappy"],"fr-y8-src-fr-03-0490-mechant-e":["Kind","Nice"],"fr-y8-src-fr-03-0491-cute":["Moche","Méchant"],"fr-y8-src-fr-03-0493-ugly":["Beau","Belle"],"fr-y8-src-fr-03-0497-funny":["Ennuyeux","Triste"],"fr-y8-src-fr-03-0503-relaxing":["Fatigant","Stressante"],"fr-y8-src-fr-03-0506-enervant-e":["Annoyed","Irritated"],"fr-y8-src-fr-03-0523-sometimes":["Toujours","Jamais"],"fr-y8-src-fr-03-0529-my-mum-s-mum":["Ma grand-mère paternelle","La sœur de ma mère"],"fr-y8-src-fr-03-0530-la-mere-de-ma-mere":["My father's mother","My mother's sister"],"fr-y8-src-fr-03-0531-dad-s-armchair":["Le fauteuil de ma mère","Le marteau de papa"],"fr-y8-src-fr-03-0533-mum-s-favourite-vase":["Le vase préféré de mon père","Le vase de maman"],"fr-y8-src-fr-03-0534-le-vase-prefere-de-maman":["Dad's favourite vase","Mum's favourite chair"],"fr-y8-src-fr-03-0535-dad-s-hammer":["Le marteau de ma mère","Le fauteuil de papa"],"fr-y8-src-fr-03-0539-treasure-box":["Une boîte à lettres","Une boîte à outils"]};
const sixteenthQs=JSON.parse(read("content/topics/fr-y8-s03-home-family-and-descriptions.json")).questions.filter(q=>Object.hasOwn(sixteenthConfig,q.id));
assert.equal(sixteenthQs.length,41);
for(const q of sixteenthQs)for(const f of markers){
 for(const s of q.answer.accepted)for(const v of [s,s.toUpperCase(),s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")])ck(f(q,v,'french',{}).ok,q.id+' | '+v);
 for(const v of [...sixteenthConfig[q.id],'asdfgh','I'])ck(!f(q,v,'french',{}).ok,q.id+' | '+v);
}
assert.equal(checks-sixteenthStart,1168);
console.log(JSON.stringify({sixteenthQuestions:41,sixteenthChecks:checks-sixteenthStart}));

/* Seventeenth follow-up: Year 8 master vocabulary, numbers and ages. */
const seventeenthStart=checks;
const seventeenthConfigs=[{"fr-y8-src-fr-11-0899-i-am-called":["J'appelais","Il s'appelle"],"fr-y8-src-fr-11-0902-j-ai-oublie":["I forget","I will forget"],"fr-y8-src-fr-11-0906-j-ai-fini":["I finish","I haven't finished"],"fr-y8-src-fr-11-0907-my-exercise-book":["Ton cahier","Mon stylo"],"fr-y8-src-fr-11-0911-my-pencil-case":["Mon crayon","Ta trousse"],"fr-y8-src-fr-11-0917-i-have-a-music-lesson":["J'avais un cours de musique","J'ai un cours de maths"],"fr-y8-src-fr-11-0918-j-ai-une-lecon-de-musique":["I had a music lesson","I have a maths lesson"],"fr-y8-src-fr-11-0919-may-i-open-the-door-please":["Puis-je fermer la porte, s'il vous plaît ?","Peux-tu ouvrir la porte, s'il te plaît ?"],"fr-y8-src-fr-11-0922-tu-as-fini-ton-travail":["You finish your work","You finished my work"],"fr-y8-src-fr-11-0925-i-came-into-the-room":["J'ai entré dans la salle","Je suis sorti de la salle"],"fr-y8-src-fr-11-0926-je-suis-entre-dans-la-salle":["I left the room","I enter the room"],"fr-y8-src-fr-11-0933-we-arrived-this-morning":["Nous avons arrivé ce matin","Nous sommes arrivés hier matin"],"fr-y8-src-fr-11-0934-nous-sommes-arrives-ce-matin":["We arrived yesterday morning","They arrived this morning"]},{"fr-y8-src-fr-24-1214-mille":["100","10000"],"fr-y8-src-fr-24-1217-i-am-thirteen-years-old":["Je suis treize ans","J'ai quatorze ans"],"fr-y8-src-fr-24-1218-j-ai-treize-ans":["I am thirty","I was thirteen"],"fr-y8-src-fr-24-1219-how-old-is-he":["Quel âge a-t-elle ?","Quel âge avais-tu ?"],"fr-y8-src-fr-24-1221-he-is-nine-years-old":["Il est neuf ans","Il a dix ans"],"fr-y8-src-fr-24-1222-il-a-neuf-ans":["She is nine","He was nine"],"fr-y8-src-fr-24-1223-how-old-is-she":["Quel âge a-t-il ?","Quel âge as-tu ?"],"fr-y8-src-fr-24-1225-she-is-fifteen-years-old":["Elle est quinze ans","Elle a seize ans"],"fr-y8-src-fr-24-1226-elle-a-quinze-ans":["He is fifteen","She was fifteen"]}];
const seventeenthPaths=["content/topics/fr-y8-s11-master-vocabulary.json","content/topics/fr-y8-s24-numbers-and-age.json"];
for(let i=0;i<seventeenthPaths.length;i++){
 const j=JSON.parse(read(seventeenthPaths[i]));
 for(const q of j.questions.filter(q=>Object.hasOwn(seventeenthConfigs[i],q.id)))for(const f of markers){
  for(const s of q.answer.accepted)for(const v of [s,s.toUpperCase(),s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")])ck(f(q,v,'french',{}).ok,q.id+' | '+v);
  for(const v of [...seventeenthConfigs[i][q.id],'asdfgh','I'])ck(!f(q,v,'french',{}).ok,q.id+' | '+v);
 }
}
assert.equal(checks-seventeenthStart,674);
console.log(JSON.stringify({seventeenthQuestions:22,seventeenthChecks:checks-seventeenthStart}));

/* Eighteenth follow-up: Rf substitution with dimensionally consistent distance conversions. */
const eighteenthStart=checks;
const eighteenthQ=JSON.parse(read('assessment/chemistry-school-1.json')).questions.find(q=>q.id==='chem-aqa-20260930-071');
for(const [v,n] of [["2.4 cm / 6 cm = 0.4",2],["24 mm / 6 cm = 0.4",2],["2.4 cm / 60 mm = 0.4",2],["2.4 / 6 = 0.4",2],["24 mm / 60 cm = 0.4",1],["24 kg / 60 kg = 0.4",1],["24 mm / 60 kg = 0.4",1],["24 mm / 60 cm",0],["24 mm / 60 mm",2],["24 / 60 = 0.40",2],["24/600 = 0.4",1],["124/60 = 0.4",1],["0.4",1],["0.4 mm",0],["24 / 60 = 0.4 cm",1],["24 / 60 = 0.4. This is wrong.",0],["24 / 60 = 0.6",1],["60 / 24 = 2.5",0],["Rf = 24 divided by 60 = 0.4",2],["24 millimetres / 60 millimetres = 0.4",2],["24 / 60 kg",0],["2.4cm/6cm",2],["2.4cm/6",0],["24 / 60 mm",2],["24 mm / 6 cm",2],["24mm/60cm = 0.04",0],["24/60 = 0.4 and 0.6",1],["24 / 60 = 0.4. Wrong.",0]])ck(grade(eighteenthQ,v).matched===n,eighteenthQ.id+' | '+v);
assert.equal(checks-eighteenthStart,28);
console.log(JSON.stringify({eighteenthQuestions:1,eighteenthChecks:checks-eighteenthStart}));
