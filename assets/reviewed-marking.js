import {structuredMark} from './review-rule.js';
import '../assessment/biology-marking-20261003.js';
export function reviewedMark(q, input, model, phCategories, spokenRatios=true) {
 if(q.answer?.reviewRule)return structuredMark(q,input);
 const a = q.answer, text = input.trim();
 if (!text) return null;
 function mark(ok, partial = false) {
  return {ok, score: ok ? 1 : partial ? 0.5 : 0, total: 1, accentOnly: false,
   errorKind: ok ? 'none' : partial ? 'partial' : 'wrong', model};
 }
 const plain = s => s.normalize('NFKC').replace(/−/g, '-').replace(/[’‘]/g, "'").trim().replace(/[.!?]$/, '').trim();
 // Same one-mark school rubric as assessment. Keep the separately pinned Standard B item independent.
 if (q.id==='bio-school-20260927-011') {
  const canon=s=>s.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:–—-]+/g,' ').replace(/\s+/g,' ').trim()
  const response=canon(text)
  const reviewed=["The wall is strong because it contains cellulose","Its rigid cellulose wall resists changes in shape","The cellulose cell wall is rigid","The cell wall is rigid","The rigid cell wall supports the cell","The stiff cell wall maintains the cell's shape","Cellulose makes the wall strong and rigid","The strong cellulose wall prevents the cell from losing its shape","The wall resists deformation because it is rigid","The rigidity of the cellulose wall provides structural support","It is rigid and maintains the cell's shape"]
  const equivalent=/^(?:(?:the |its |a )?(?:plant )?(?:cell )?wall is (?:strong|rigid|stiff) because it (?:contains|is made (?:of|from)) cellulose|cellulose makes (?:the |a )?(?:plant )?(?:cell )?wall (?:strong|rigid|stiff)|(?:the |a |its )?(?:plant )?cell wall is (?:rigid|strong|stiff))$/
  return mark(reviewed.some(v=>canon(v)===response)||equivalent.test(response))
 }
 if(q.id!=='bio-school-20260927-011'&&q.answer?.mode==='keywords'){
  const school=globalThis[Symbol.for('scholar.school-keyword-rubric.v1')](q,text);
  if(school)return mark(school.credit===1);
 }
 if (a.reviewOnly) return {ok:false,score:0,total:0,reviewOnly:true,model:a.modelAnswer||model,errorKind:'review',accentOnly:false};

 // Narrowly scoped list marking: four different stores, or all four pathways.
 if (q.id==='phys-y8-energy-stores-transfers-store-list-typed'||q.id==='phys-y8-energy-stores-transfers-pathways-typed') {
  const stores=q.id.endsWith('store-list-typed');
  const aliases=stores?[
   ['kinetic'],['thermal','internal'],['chemical'],['gravitational potential','gravitational'],['elastic potential','elastic'],['magnetic'],['electrostatic'],['nuclear']
  ]:[['mechanically','mechanical','mechanical working','mechanical transfer','by mechanical working','mechanical work','by mechanical work'],['electrically','electrical','electrical working','electrical transfer','by electrical working','electrical work','by electrical work'],['heating','by heating','heat transfer'],['radiation','by radiation','radiative transfer']];
  const normal=s=>s.toLowerCase().normalize('NFKC').trim().replace(/\s+/g,' ').replace(stores?/\s+(?:energy(?:\s+stores?)?|stores?)$/:/\s+(?:energy\s+transfer|transfer pathway|pathway)$/,'').trim();
  const input=text.replace(/[.!?]+$/,'').trim();
  const pieces=input.split(/\s*(?:[,;\/|&]|\band\b|\r?\n)\s*/i).filter(s=>s.trim());
  const ids=pieces.map(s=>aliases.findIndex(group=>group.includes(normal(s))));
  return mark(ids.length===4&&ids.every(i=>i>=0)&&new Set(ids).size===4);
 }

 // Audited one-mark formulae, SI units and definitions. Match complete responses,
 // never a substring or a token-overlap score. Symbols retain their case.
 if (a.strictScienceForms) {
  const f=a.strictScienceForms;
  const supers={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
  const base=s=>String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,v=>'^'+[...v].map(c=>supers[c]).join('')).replace(/½/g,'1/2').normalize('NFKC').replace(/⁄/g,'/').replace(/[−–]/g,'-').replace(/[’‘]/g,"'").trim().replace(/[.!?]+$/,'').trim();
  const notation=s=>{let v=base(s).replace(/×|·|⋅/g,'*');return f.compact?v.replace(/\s+/g,''):v.replace(/\s+/g,' ').replace(/\s*\/\s*/g,'/');};
  const prose=s=>base(s).toLowerCase().replace(/[,;]/g,' ').replace(/\s+/g,' ').trim();
  return mark((f.notation||[]).some(x=>notation(x)===notation(text))||(f.prose||[]).some(x=>prose(x)===prose(text)));
 }
 if (a.reviewedParts) {
  const answers=text.split(/\r?\n|\|/).map(s=>s.replace(/^\s*\d+[.)]\s+/,'').trim()).filter(Boolean);
  const norm=s=>plain(s).replace(/[–−]/g,'-').replace(/\s+/g,' ').trim();
  const eq=(key,response)=>{const x=norm(key), y=norm(response);
   if (/^(?:[A-Z][a-z]?\d*){2,}$/.test(x)) return x===y;
   return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')===y.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  };
  const pointResults=a.reviewedParts.map((part,i)=>part.some(k=>eq(k,answers[i]||'')));
  const score=pointResults.filter(Boolean).length,total=pointResults.length,ok=score===total&&answers.length===total;
  return {ok,score:answers.length>total?0:score,total,pointResults:answers.length>total?pointResults.map(()=>false):pointResults,model,accentOnly:false,errorKind:ok?'none':score&&answers.length<=total?'partial':'wrong'};
 }
 if (a.reviewedEquivalents) {
  const canon=s=>plain(s).replace(/\s+/g,'').replace(/\^/g,'').replace(/[·⋅]/g,'');
  const phrases=s=>plain(s).toLowerCase().replace(/\s+/g,' ').trim();
  if([...a.reviewedEquivalents,...(a.accepted||[])].some(s=>canon(s)===canon(text)||(/^[a-z][a-z ',.-]+$/i.test(s)&&s.length>4&&phrases(s)===phrases(text)))) return mark(true);
  if (/^[A-Za-z0-9^=/*+().·⋅×÷−\s-]+$/.test(text)&&/[=/*+×÷−]/.test(text)&&a.reviewedEquivalents.some(s=>/[=/*+×÷−-]/.test(s))) return mark(false);
 }
 if (q.id==="chem-y8-acids-indicators-ph-ph-categories-typed") return mark(phCategories(text));
 if (a.phCategoriesCorrection) {
  const facts = text.replace(/^(?:(?:the|this|that|their) (?:claim|statement|student|answer) is (?:incorrect|wrong)|(?:this|that|it) is (?:incorrect|wrong))[,.:!\s]+/i, '');
  return mark(phCategories(facts));
 }
 if (a.exactScienceResponse) {
  const normal = s => plain(s).replace(/\s+/g,' ').trim();
  return mark(a.accepted.some(s => normal(s) === normal(text) ||
   (!/^[A-Z][a-z]?$/.test(s) && /^[A-Za-z][A-Za-z -]+$/.test(s) && normal(s).toLowerCase() === normal(text).toLowerCase())));
 }
 if (a.basePairing) {
  const terms = text.toLowerCase().replace(/[.,;]/g,' ').replace(/adenine/g,'a').replace(/thymine/g,'t')
   .replace(/cytosine/g,'c').replace(/guanine/g,'g').replace(/\b(?:the rule (?:is )?that|base|always|in dna)\b/g,' ')
   .trim().split(/\s+and\s+|\s*[,;]\s*/);
  const pairs = terms.map(s => s.trim().match(/^([atcg])\s+(?:pairs? with|bonds? (?:with|to)|is paired with)\s+([atcg])$/))
   .map(m => m ? [m[1],m[2]].sort().join('') : '');
  return mark(pairs.length === 2 && pairs.includes('at') && pairs.includes('cg'));
 }
 if (a.chemicalNotation || a.wordEquation) {
  const equation = s => {
   const sides = plain(s).replace(/\s+/g,'').split(/->|→|=/);
   return sides.map(side=>side.split('+').sort().join('+')).join('→');
  };
  const stripStates=s=>s.replace(/\((?:s|l|g|aq)\)/g,'');
  // When an item asks only for coefficients or a formula, optional states are outside its mark.
  const key = s => equation(a.wordEquation ? s.toLowerCase().replace(/\bgives\b|\bproduces\b/g,'→') : stripStates(s));
  return mark(a.accepted.some(s=>key(s)===key(text)));
 }
 if (a.numericFinalForms) {
  const final = text.split(/=|→/).pop().trim();
  const normal = s => plain(s).replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'').replace(/[μµ]/g,'u').replace(/\s+/g,'').toLowerCase();
  return mark(a.numericFinalForms.some(s=>normal(s)===normal(final)));
 }

 // Audited two-component questions: numeric magnitude and classification/direction.
 // Preserve their published mark totals and accept normal connecting prose.
 if (a.checkFinalQuantity && /^(?:chem-y8-energy-changes-(?:profile-exo-apply|bond-calculation-apply|challenge)|phys-y8-moments-levers-direction-apply)$/.test(q.id)) {
  const required=a.direction || (a.value<0?'exothermic':'endothermic');
  const source=plain(text);
  const qualifierPattern=/\b(?:exothermic|endothermic|anticlockwise|counterclockwise|clockwise)\b/gi;
  const qualifiers=[...source.matchAll(qualifierPattern)].map(m=>m[0].toLowerCase());
  const negated=/\b(?:not|never|isn't|isn’t|wrong|incorrect|false)\b/i.test(source);
  const qualifierOK=!negated && qualifiers.length>0 && qualifiers.every(w=>w===required);
  const terminal=/[\s,;:.]*(?:(?:so|therefore|hence)\s*,?\s*)?(?:(?:the\s+)?(?:reaction|moment|result|change)\s+is\s+)?(?:not\s+)?(?:exothermic|endothermic|clockwise|anticlockwise|counterclockwise)(?:\s+reaction)?[\s.!?]*$/i;
  const leading=/^(?:exothermic|endothermic|clockwise|anticlockwise|counterclockwise)(?:\s+reaction)?[\s,;:]+/i;
  const stripped=source.replace(terminal,'').replace(leading,'').trim();
  const last=plain(stripped.split(/=|→|\n/).pop()).replace(/^(?:final\s+)?(?:answer|change|moment|result)\s*(?:is|:)\s*/i,'').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'');
  const m=last.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*([A-Za-z·⋅\s]*)$/);
  const unit=s=>s.replace(/[·⋅\s]/g,'');
  let numericOK=false;
  if(m&&!/\b(?:wrong|incorrect|false)\b/i.test(source)){
   const u=unit(m[2]),n=Number(m[1]);
   const expected=a.units.map(unit);
   let factor=expected.includes(u)||(!u&&a.unitInPrompt)?1:null;
   if(a.units.includes('kJ')&&u==='J')factor=.001;
   if(a.units.includes('kJ')&&u==='MJ')factor=1000;
   if(a.units.includes('kJ')&&u==='kilojoules')factor=1;
   numericOK=factor!==null&&Math.abs(n*factor-a.value)<=Math.max(a.tolerance||0,1e-10);
   // Reject inconsistent equality of bare numbers, including quantities with the same unit.
   const segments=stripped.split('=').map(x=>x.trim());
   if(segments.length>1){
    const prior=segments.at(-2).match(/^([+-]?\d+(?:\.\d+)?)\s*([A-Za-z·⋅\s]*)$/);
    if(prior&&(!prior[2].trim()||unit(prior[2])===u)&&Number(prior[1])!==n)numericOK=false;
   }
  }
  const total=a.totalMarks||2, score=(numericOK?total-1:0)+(qualifierOK?1:0);
  return {ok:score===total,score,total,model,accentOnly:false,errorKind:score===total?'none':score?'partial':'wrong'};
 }
 if (!a.checkFinalQuantity) return null;
 const bareWords={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
 const wordAnswer=plain(text).toLowerCase().match(/^(one|two|three|four|five|six|seven|eight|nine|ten)(?:\s+times)?$/);
 if(spokenRatios&&wordAnswer){
  const spoken=bareWords[wordAnswer[1]];
  const spokenOK=[a.value,...(a.roundedValues||[])].some(expected=>Math.abs(spoken-expected)<=Math.max(1e-10,a.tolerance||0));
  return mark(spokenOK);
 }
 const last = plain(text.split(/=|→|\n/).pop()).replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'');
 const required = a.direction || (/classif/i.test(q.prompt) ? (a.value<0 ? 'exothermic' : 'endothermic') : '');
 const words = text.toLowerCase().match(/\b(?:exothermic|endothermic|clockwise|anticlockwise|counterclockwise)\b/g)||[];
 const qualifierOK = !required || (words.includes(required) && words.every(word=>word===required));
 const valueText = last.replace(/\b(?:exothermic|endothermic)(?:\s+reaction)?\b|\b(?:clockwise|anticlockwise|counterclockwise)\b/gi,'').trim();
 const match = valueText.match(/^([x×])?\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+|\s*[×x*]\s*10\s*\^\s*[+-]?\d+)?)\s*(.*?)\s*$/);
 if (!match) return mark(false);
 const value=Number(match[2].replace(/\s*[×x*]\s*10\s*\^\s*/,'e'));
 const units=a.units||[], unit=(match[1]||'')+match[3];
 const normU = s => plain(s).replace(/\^/g,'').replace(/[μµ]/g,'u').replace(/[·⋅]/g,'').replace(/\bper\b/gi,'/').replace(/\s+/g,'');
 const conversions = [
  {'J':1,'kJ':1e3,'MJ':1e6}, {'W':1,'kW':1e3}, {'g':1,'kg':1e3,'mg':.001},
  {'m':1,'cm':.01,'mm':.001,'um':1e-6,'nm':1e-9}, {'s':1,'min':60,'h':3600},
  {'Pa':1,'N/m2':1,'kPa':1e3}, {'m3':1,'cm3':1e-6,'mm3':1e-9,'mL':1e-6},
  {'kg/m3':1,'g/cm3':1e3}, {'J/kg':1,'kJ/kg':1e3,'MJ/kg':1e6},
  {'cm3/s':1,'cm3/min':1/60,'mL/s':1,'mL/min':1/60}
 ];
 const original = normU(unit);
 let factor = units.some(u=>normU(u)===original) || (!unit && (a.unitInPrompt || !units.length)) ? 1 : null;
 // "3 times" is a ratio, not a scientific unit. Do not treat it as a unit conversion.
 if (spokenRatios && factor===null && /^(?:times|time)$/.test(original) && (a.unitInPrompt || !units.length)) factor=1;
 if (factor===null && !a.requireRequestedUnit) {
  for (const conversion of conversions) {
   const target=units.map(normU).find(u=>Object.hasOwn(conversion,u));
   if (target && Object.hasOwn(conversion,original)) {factor=conversion[original]/conversion[target];break;}
  }
 }
 const correct = n=>[a.value,...(a.roundedValues||[])].some(expected=>Math.abs(n-expected)<=Math.max(1e-10,a.tolerance||0));
 const ok = factor!==null && correct(value*factor) && qualifierOK;
 return mark(ok,!ok && correct(value));
}

// Opt-in reviewed Biology rubrics: complete scientific clauses, not unordered word overlap.
export function reviewedBiologyPointMark(q,input,model){
 const groups=q.answer?.reviewedBiologyPoints;if(!Array.isArray(groups)||!groups.length)return null;
 const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/→/g,' produces ').replace(/\+/g,' and ').replace(/[-‐‑–—]/g,' ').replace(/[,:;.!?]/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:a|an|the)\s+/,'');
 const text=String(input??'').trim(),whole=canon(text);
 const denial=/^(?:(?:(?:the|this|my) answer (?:is|was) (?:wrong|incorrect|false)|i disagree with (?:the|this|that) (?:statement|answer)|(?:wrong|incorrect|false) (?:answer|statement))\s*:|it is (?:not true|false|incorrect) that\b)/i.test(text);
 const clauses=denial?[]:text.split(/;|\n|\.(?!\d)/).map(canon).filter(Boolean);
 const candidates=groups.map(g=>new Set(g.map(canon)));
 const pointResults=candidates.map(g=>!denial&&(g.has(whole)||clauses.some(c=>g.has(c))));
 if(!denial&&whole&&whole===canon(q.answer.modelAnswer))pointResults.fill(true);
 const score=pointResults.filter(Boolean).length,total=groups.length,ok=score===total;
 return {ok,score,total,accentOnly:false,errorKind:ok?'none':score?'partial':text?'wrong':'blank',model,pointResults};
}
