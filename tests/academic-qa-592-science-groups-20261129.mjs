import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const b=JSON.parse(read('qa-reports/remaining-592-group-baseline-20261129.json'));
const groups=['PHY-P2-07','PHY-P2-08','CHEM-P2-12','CHEM-P2-19','PHY-P2-13'];
const ids=new Set(b.groups.filter(g=>groups.includes(g.group)).flatMap(g=>g.priorRegisterCandidateIds));
const paths=[...new Set([...ids].map(id=>'content/topics/'+id.match(/^(?:chem|phys)-y9-[cp]\d+/)[0]+'.json'))];
const core=read('assets/index-BLVOhKhN.core.js'),norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const markers=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'].map(p=>{const s=read(p);return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),t=>t.normalize('NFC').trim());});
const cases={
'rate-of-reaction-accc':[['amount of reactant used per second','amount of product formed per unit time','change in quantity of reactant or product per unit time'],['time per amount of product formed','amount of product formed']],
'mean-rate-equation-e0':[['mean rate = quantity of product formed / time taken','amount of product formed divided by time','rate=amount of product formed/time'],['rate=time/amount of product formed']],
'mass-change-rate-unit-ffc':[['g/s','g s⁻¹','grams per second'],['s/g','g']],
'gas-volume-rate-unit-9cf':[['cm³/s','cm³ s⁻¹','cubic centimetres per second'],['cm²/s','s/cm³']],
'successful-collision-b7':[['collision energy is at least the activation energy','particles must collide with sufficient energy to overcome the activation energy'],['collision energy is below the activation energy']],
'nitrogen-proportion-359':[['78%','about 78 percent'],['21%','78% is incorrect']],
'oxygen-proportion-ac5':[['21%','one fifth'],['78%']],
'greenhouse-gases-73':[['gases that absorb and re-emit infrared radiation','gases that absorb and emit infrared radiation'],['gases that do not absorb infrared radiation']],
'human-carbon-dioxide-sources-6f':[['burning fossil fuels and deforestation'],['photosynthesis']],
'sulfur-dioxide-source-97':[['burning fuels containing sulphur impurities'],['burning fuels without sulphur']],
'nitrogen-oxide-source-5f':[['nitrogen and oxygen react at high temperatures in engines'],['nitrogen and oxygen react at low temperatures in engines']],
'avoiding-complete-dryness-d962a4d08c-typed':[['crystallisation'],['distillation']],
'avoiding-complete-dryness-d962a4d08c-restore':[['allow it to cool'],['heat to dryness']],
'boyle-s-law-e23':[['pV=constant','p₁V₁=p₂V₂'],['p/V=constant']],
'kinetic-energy-equation-ea':[['Ek=0.5mv^2','Eₖ=½mv²','KE=1/2 mv²'],['Ek=mv','Ek=0.5mv']],
'gpe-equation-1a':[['Ep=mgh','Eₚ=mgΔh','GPE=mgh'],['Ep=mg/h']],
'hooke-s-law-340':[['F=ke','F=kx'],['F=k/e']],
'elastic-energy-equation-f9':[['Ee=0.5ke^2','Eₑ=½ke²','Ee=0.5kx^2'],['Ee=ke','Ee=0.5ke']],
'latent-heat-equation-1a':[['E=mL','E = mL'],['E=m/L']],
'kinetic-energy-unit-c84':[['J','joules'],['W']],
'kinetic-mass-unit-949':[['kg','kilograms'],['J']],
'kinetic-speed-unit-ab5':[['m/s','m s⁻¹'],['m/s²']],
'elastic-energy-unit-60':[['J','joule'],['N']],
'elastic-extension-unit-53':[['m','metres'],['m²']],
'latent-heat-unit-095':[['J/kg','J kg⁻¹'],['J/kg/K']],
'app-drying-factors':[['raising\nspreading it out\nincrease airflow\nhigher','higher\nspreading out\nlower humidity\nhigher kinetic energy'],['lowering\nfolding it tightly\nincrease humidity\nlower']]};
let checks=0;const evidence=[],seen=new Set();for(const path of paths){for(const q of JSON.parse(read(path)).questions.filter(q=>ids.has(q.id))){const key=Object.keys(cases).find(k=>q.id.includes(k));assert.ok(key,q.id);let n=0;for(const m of markers)for(const [inputs,expected] of [[cases[key][0],true],[cases[key][1],false]])for(const s of inputs){const a=m(q,s,q.id.startsWith('chem')?'chemistry':'physics');assert.ok(expected?(a.ok&&a.score===a.total):a.score===0,q.id+' | '+s+' expected '+expected+' got '+a.score+'/'+a.total);n++;checks++;}seen.add(q.id);evidence.push({questionId:q.id,groups:b.groups.filter(g=>g.priorRegisterCandidateIds.includes(q.id)&&groups.includes(g.group)).map(g=>g.group),passedChecks:n,source:path,disposition:'FINDING_RELATED_TARGETED_TEST_PASS_NOT_CONFIRMED_29NOV_MEMBERSHIP'});}}
assert.equal(seen.size,53);assert.equal(checks,364);fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/academic-qa-592-science-groups.json',JSON.stringify({questions:seen.size,checks,evidence},null,2)+'\n');console.log(JSON.stringify({questions:seen.size,checks}));
