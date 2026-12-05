// Exact source-bound repair rehearsal. Never imported by production.
import {hasExplicitDenial} from './science-denial-guard-20261205.mjs';
const idKey=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const norm=s=>String(s??'').normalize('NFC').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const flat=s=>norm(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[.,;:!?]/g,' ').replace(/\s+/g,' ').trim();
const literal=s=>norm(s).replace(/\s+/g,'');
const review=(q,why)=>({ok:false,score:0,total:q.answer.totalMarks||q.answer.markPoints?.length||1,reviewOnly:true,errorKind:'review',model:q.answer.modelAnswer||'',reason:why});
const orderedInput=s=>String(s??'').split(/\r?\n|\||;/).map(x=>x.trim()).filter(Boolean);
const sorted=x=>[...x].map(literal).sort().join('\u0000');
function legalTiles(tiles,key){
 const remaining=[...tiles],order=[];
 for(const c of [...literal(key)]){
  const i=remaining.findIndex(t=>literal(t)===c);
  if(i<0)throw Error('Missing required tile '+c);order.push(remaining.splice(i,1)[0]);
 }
 if(remaining.length)throw Error('Unused tiles');return order;
}
function finiteAnswers(p){
 let a=[...p.answers];
 if(p.age){
  const words=['un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf','vingt'];
  for(const q of ['Quel âge as-tu','Tu as quel âge','Quel âge avez-vous','Vous avez quel âge']){
   for(let n=1;n<=120;n++){
    for(const v of [String(n),...(n<=20?[words[n-1]]:[])])a.push(q+" ? J'ai "+v+(n===1?' an':' ans'));
   }
  }
 }
 return [...new Set(a)];
}
function finiteKey(p,s){
 // The genotype is case-sensitive even though surrounding English prose is not.
 if(p.caseSensitiveGenotype){
  if(!/\bTt\b/.test(s)||/\b(?:TT|tt|tT)\b/.test(s))return null;
  return flat(s);
 }
 return flat(s);
}
export function rehearseRemaining({plan,inventory,payloads,markers}){
 const index=new Map(inventory.map(r=>[idKey(r),r]));
 const rows=[];
 for(const p of plan.records){
  const row=index.get(idKey(p)),original=payloads.get(idKey(p));
  if(!row||!original||row.payloadSHA256!==p.payloadSHA256)throw Error('Stale repair '+p.id);
  let q=structuredClone(original);q.stimulus??={};q.feedback??={short:''};
  let tests=[],note='',changed=false,scorer=markers;
  const probe=(value,expected,extra={},label='',expectReview=false)=>tests.push({value,expected,extra,label,expectReview});
  if(p.kind==='tile'){
   q.prompt=p.newPrompt;q.answer.accepted=[p.newKey];q.stimulus.tiles=p.newTiles;changed=true;
   const order=legalTiles(p.newTiles,p.newKey);
   scorer=markers.map(mark=>(question,input,subject,extra)=>{
    if(!Array.isArray(extra?.tiles)||sorted(extra.tiles)!==sorted(question.stimulus.tiles)||literal(extra.tiles.join(''))!==literal(question.answer.accepted[0]))return {ok:false,score:0,total:1,errorKind:'wrong'};
    return mark(question,input,subject,extra);
   });
   probe(order.join(''),true,{tiles:order},'full correct order');
   probe('',false,{tiles:[]},'empty');
   for(let i=0;i<order.length;i++){const rest=order.filter((_,j)=>i!==j);probe(rest.join(''),false,{tiles:rest},'missing tile '+i);}
   for(let i=1;i<order.length;i++){if(order[i]===order[0])continue;const swap=[...order];[swap[0],swap[i]]=[swap[i],swap[0]];probe(swap.join(''),false,{tiles:swap},'wrong order');break;}
   note='Exact complete tile multiset plus underlying marker; revised punctuation or feminine prompt remains unapproved.';
  }else if(p.kind==='numeric_method'){
   q.prompt=p.prompt;q.format='mark_points';q.answer={mode:'ordered_parts',reviewedParts:p.parts,totalMarks:2,modelAnswer:p.model,manualReviewFallback:true};changed=true;
   const key=value=>{const v=norm(value).replace(/[−–]/g,'-').replace(/×/g,'x').replace(/[.!?]$/,'').replace(/\s*([=+*/-])\s*/g,'$1');return /\d/.test(v)?v:v.toLowerCase();};
   const partKeys=p.parts.map(part=>new Set(part.map(key)));
   scorer=markers.map(()=> (_q,input)=>{const fields=orderedInput(input);if(fields.length!==partKeys.length)return review(q,'TWO_EXPLICIT_FIELDS_REQUIRED');const flags=partKeys.map((keys,i)=>keys.has(key(fields[i]))),score=flags.filter(Boolean).length;return {ok:score===2,score,total:2,reviewOnly:score!==2,pointResults:flags,errorKind:score===2?'none':'review'};});
   const full=p.parts.map(v=>v[0]);probe(p.model,true,{},'derived model');
   for(let i=0;i<2;i++)for(const v of p.parts[i]){const fields=[...full];fields[i]=v;probe(fields.join('\n'),true,{},'valid field alternative');}
   for(let i=0;i<2;i++){const fields=[...full];fields[i]='unrelated response 987zx';probe(fields.join('\n'),false,{},'incorrect field',true);probe(full.filter((_,j)=>i!==j).join('\n'),false,{},'missing field',true);}
   probe('',false,{},'blank',true);probe([...full,'wrong extra'].join('\n'),false,{},'extra field',true);probe([...full].reverse().join('\n'),false,{},'reversed fields',true);
   if(p.id==='phys-y8-moments-levers-direction-apply'){probe('8 nm\nclockwise',false,{},'incorrect SI symbol',true);probe('8 N m\nanticlockwise',false,{},'wrong direction',true);}
   if(p.id.includes('oxidation-mass'))probe('1.6 g\nOxygen did not combine with the metal',false,{},'contradiction',true);
   note='Two-field finite prototype with case-sensitive numeric notation; unrecognised methods defer for review, not general algebra or prose grading.';
  }else if(p.kind==='ordered'||p.kind==='existing_ordered'){
   if(p.kind==='ordered'){
    q.answer={...q.answer,mode:'ordered_parts',reviewedParts:p.parts,modelAnswer:p.model};changed=true;
    // Object-form mark points are not consumed by the legacy semantic matcher.
    delete q.answer.markPoints;
    // This rehearsal retains the source's fallback policy; no production approval.
   }
   const full=p.parts.map(x=>x[0]);
   if(p.kind==='ordered')scorer=markers.map(mark=>(question,input,subject,extra)=>mark(question,orderedInput(input).join('\n'),subject,extra));
   probe(p.model,true,{},'specified model');
   for(let i=0;i<p.parts.length;i++)for(const x of p.parts[i]){
    const v=[...full];v[i]=x;probe(v.join('\n'),true,{},'accepted field alternative');
   }
   for(let i=0;i<full.length;i++){
    const v=[...full];v[i]='unrelated response 987zx';probe(v.join('\n'),false,{},'incorrect field '+i);
    probe(full.filter((_,j)=>i!==j).join('\n'),false,{},'missing field '+i);
   }
   probe('',false,{},'blank');probe([...full,'extra'].join('\n'),false,{},'extra field');
   if(p.kind==='ordered')probe(full.join('; '),true,{},'semicolon fields');
   note='Exact structured answer fields; negative may legitimately earn partial marks.';
  }else if(p.kind==='finite_groups'){
   const answers=finiteAnswers(p),keys=new Set(answers.map(s=>finiteKey(p,s)).filter(Boolean));
   scorer=markers.map(()=> (_q,input)=>{
    if(keys.has(finiteKey(p,input)))return {ok:true,score:p.total,total:p.total,reviewOnly:false};
    return review(q,'UNRECOGNISED_COMPLETE_RESPONSE');
   });changed=true;
   for(const v of answers)probe(v,true,{},'complete valid alternative');
   for(const v of p.negative)probe(v,false,{},'known incorrect',true);
   probe('',false,{},'blank',true);
   probe(p.answers[0]+'; unrelated answer 987zx',false,{},'unrelated extra',true);
   probe(p.answers[0]+'; '+p.negative[0],false,{},'contradictory extra',true);
   note='Finite complete positive recognition; unlisted valid alternatives require review. No substring acceptance.';
  }else if(p.kind==='denial'){
   scorer=markers.map(mark=>(question,input,subject,extra)=>hasExplicitDenial(input)?review(question,'EXPLICIT_DENIAL'):mark(question,input,subject,extra));changed=true;
   const model=q.answer.markPoints.join('; ');
   probe(model,true,{},'original rubric');
   probe(q.answer.markPoints.map(v=>'It is not true that '+v).join('; '),false,{},'explicit denial',true);
   probe('',false,{},'blank');
   probe('unrelated answer 987zx',false,{},'junk');
   note='English and Latin targeted denial guard; genuine alternate interpretations need review.';
  }else if(p.kind==='numeric_sort'){
   const pairs=Object.fromEntries(Object.entries(q.answer.categories).flatMap(([cat,vals])=>vals.map(v=>[String(v),cat])));
   probe('',true,{pairs},'full pH classification');
   for(const k of Object.keys(pairs)){const missing={...pairs};delete missing[k];probe('',false,{pairs:missing},'missing pH value');probe('',false,{pairs:{...pairs,[k]:pairs[k]==='neutral'?'acidic':'neutral'}},'wrong pH category');}
   probe('',false,{pairs:{}},'empty sorting');note='String selection keys mirror browser object properties.';
  }else if(p.kind==='manual_hold'){
   scorer=markers.map(()=>question=>review(question,'SOURCE_MANUAL_FALLBACK'));changed=true;
   for(const v of [q.answer.markPoints.map(p=>p.text).join('; '),'unrelated response',''])probe(v,false,{},'manual route no automatic credit',true);
   note='Manual fallback explicitly retained; not an automatic marking pass.';
  }else if(p.kind==='numeric_method_hold'){
   const results=markers.map(mark=>{try{return mark(q,p.model,row.subject,{})}catch(e){return {error:e.message}}});
   rows.push({id:p.id,kind:p.kind,status:'HOLD_MARK_TOTAL_OR_METHOD',sourceTotal:q.answer.totalMarks,model:p.model,actualResults:results,tests:[],note:p.reason});continue;
  }else throw Error('Unknown repair');
  const trials=tests.flatMap(t=>scorer.map((mark,i)=>{
   try{const v=mark(q,t.value,row.subject,t.extra);const full=v.ok===true&&!v.reviewOnly&&Number(v.score)>=Number(v.total||1);
    const pass=t.expected?full:!full&&v.ok!==true&&(!t.expectReview||v.reviewOnly===true);
    return {...t,marker:i,ok:v.ok,score:v.score,total:v.total,reviewOnly:!!v.reviewOnly,pass};
   }catch(e){return {...t,marker:i,pass:false,error:e.message};}
  }));
  const failures=trials.filter(t=>!t.pass);
  rows.push({id:p.id,kind:p.kind,status:failures.length?'TEST_NEEDS_REVIEW':p.kind==='manual_hold'?'MANUAL_HOLD_VERIFIED':'TARGETED_REHEARSAL_PASS',changed,sourcePayloadSHA256:p.payloadSHA256,proposedQuestion:changed&&['tile','ordered','numeric_method'].includes(p.kind)?q:null,tests:trials,failures,note});
 }
 const count=(xs,key)=>Object.fromEntries([...xs.reduce((m,x)=>m.set(key(x),(m.get(key(x))||0)+1),new Map())].sort());
 return {rows,summary:{rows:rows.length,byKind:count(rows,r=>r.kind),byStatus:count(rows,r=>r.status),tests:rows.reduce((n,r)=>n+r.tests.length,0),failures:rows.reduce((n,r)=>n+(r.failures?.length||0),0),failuresByKind:count(rows.filter(r=>r.status==='TEST_NEEDS_REVIEW'),r=>r.kind),release:0,scope:'Isolated source-bound proposals and targeted marker replays; no production scores, no independent approval or real device verification.'}};
}
