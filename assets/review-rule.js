// Structured, opt-in rubrics. No question IDs select marking logic.
// Unrecognised prose is never a final first mark.
export function validReviewRule(q){
 const r=q?.answer?.reviewRule;
 if(!r||r.version!=='review-20261219.1'||r.id!==q.id||r.format!==q.format||
    !Number.isSafeInteger(r.total)||r.total<1||r.total!==q.answer.totalMarks)return false;
 const groups=Array.isArray(r.groups)&&r.groups.length&&r.groups.every(a=>Array.isArray(a)&&a.length&&a.every(s=>typeof s==='string'&&s.trim()));
 if(r.kind==='clauses')return !!groups&&r.groups.length>=r.total&&
  ['mark_points','extended_response','typed_short'].includes(q.format);
 if(r.kind==='method')return r.total===2&&q.format==='calculation'&&r.unit==='J'&&r.value===q.answer.value&&
   Number.isFinite(r.value)&&r.tolerance===q.answer.tolerance&&r.tolerance===0.001&&
   Array.isArray(r.factors)&&r.factors.length===3&&r.factors.every(v=>Number.isFinite(v)&&v>0)&&
   r.factors[0]*r.factors[1]*r.factors[2]**2===r.value;
 if(r.total!==1)return false;
 if(r.kind==='set')return !!groups&&['typed_exact','typed_short'].includes(q.format);
 if(!['typed_exact','typed_short','mc_single'].includes(q.format))return false;
 if(q.format==='mc_single')return r.kind==='choice'&&r.values?.length===1&&q.options?.includes(r.values[0]);
 if(r.kind==='number')return Number.isFinite(r.value);
 if(['case','word','ordered'].includes(r.kind))return Array.isArray(r.values)&&r.values.length>0&&
  (r.kind!=='ordered'||r.values.length===2);
 return ['unit','symbol'].includes(r.kind);
}

// Read a bounded calculation without evaluating JavaScript. Retain the
// explicit substitution so a bare final value cannot earn the method mark.
function energyExpression(raw, factors) {
 const text=raw.replace(/\b(?:J|joules?)$/i,'').trim();
 const tokens=text.match(/\d+(?:\.\d+)?|[*/^()]/g)||[];
 if(!tokens.length||tokens.length>40||tokens.join('')!==text.replace(/\s/g,''))return null;
 let i=0;
 const [half,mass,speed]=factors;
 const product=(depth=0)=>{
  if(depth>8)throw Error('nested expression');
  const atom=()=>{
   let node;
   const token=tokens[i++];
   if(token==='('){
    node=product(depth+1);
    if(tokens[i++]!==')')throw Error('unclosed group');
   }else{
    if(!token||!/^\d/.test(token))throw Error('expected number');
    node={value:Number(token),terms:[Number(token)]};
   }
   if(tokens[i]==='^'){
    i++;
    if(tokens[i++]!=='2')throw Error('expected square');
    node={value:node.value**2,terms:[...node.terms,...node.terms]};
   }
   return node;
  };
  let node=atom();
  while(tokens[i]==='*'||tokens[i]==='/'){
   const op=tokens[i++],right=atom();
   if(op==='/'){
    if(!right.value)throw Error('zero divisor');
    // Normalize 1/2 and equivalent placements of the factor /2.
    const terms=node.terms.slice();
    if(right.terms.length===1&&right.value===1/half){
     const one=terms.indexOf(1);
     if(one>=0)terms.splice(one,1);
     terms.push(half);
    }else terms.splice(0,terms.length,NaN);
    node={value:node.value/right.value,terms};
   }else node={value:node.value*right.value,terms:[...node.terms,...right.terms]};
  }
  return node;
 };
 try{
  const node=product();
  if(i!==tokens.length||!Number.isFinite(node.value))return null;
  const expected=[half,mass,speed,speed].sort((a,b)=>a-b),terms=node.terms.sort((a,b)=>a-b);
  return {value:node.value,substitution:terms.length===4&&terms.every((v,i)=>v===expected[i])};
 }catch{return null}
}

function methodAndFinal(text,r){
 const normalized=text.replace(/²/g,'^2').replace(/½/g,'0.5').replace(/×|·|⋅|\bx\b/gi,'*')
  .replace(/\*\*/g,'^').replace(/−/g,'-').replace(/^(?:E[kₖ]|KE)\s*=\s*/i,'');
 const steps=normalized.split(/[=\n;]/).map(x=>x.trim()).filter(Boolean);
 const last=steps.at(-1)||'';
 const final=last.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*([A-Za-z]*)$/);
 if(final)steps.pop();
 const result=!!final&&/^(?:J|[Jj]oules?)?$/.test(final[2])&&
   Math.abs(Number(final[1])-r.value)<=r.tolerance+1e-12;
 if(!final&&steps.length>1&&energyExpression(steps.at(-1),r.factors))steps.pop();
 const work=steps.map(step=>energyExpression(step,r.factors));
 const manual=steps.some((step,i)=>!work[i]&&(!/^[0-9.*^()/\s]+$/.test(step)))||
  (steps.length>0&&steps.every(step=>/^[+-]?\d+(?:\.\d+)?\s*[A-Za-z]*$/.test(step)));
 const method=!manual&&work.length>0&&work.some(step=>step?.substitution)&&
   work.every(step=>step&&Math.abs(step.value-r.value)<=1e-10);
 return {score:manual?0:Number(method)+Number(result),pointResults:[method,result],manual};
}

function reviewClauses(text,r){
 const canon=s=>{
  let v=s.normalize('NFKC').replace(/[’‘]/g,"'").replace(/[‐‑–—-]/g,' ').replace(/[,!?]|:(?!\d)/g,' ')
   .replace(/\.$/,'').replace(/\s+/g,' ').trim();
  if(!r.caseSensitive)v=v.toLowerCase();
  return v.replace(/^(?:[Aa]n? |[Tt]he )/,'');
 };
 const phrases=new Map(),opposites=new Map();
 const add=(term,points)=>phrases.set(canon(term),points);
 r.groups.forEach((group,i)=>{
  for(const alias of group){
   if(!/^[+-](?:protein|starch|lipid|reducing sugar)$/.test(alias)){add(alias,[i]);continue}
   const name=alias.slice(1);
   for(const n of name==='lipid'?['fat','lipid','fats','lipids']:name==='reducing sugar'?[name,name+'s']:[name]){
    const negative=alias.startsWith('-');
    for(const verb of ['','is ','was ','were ','are ']){
     for(const state of negative?['absent','not detected','not present']:['present','detected'])add(n+' '+verb+state,[i]);
     if(negative&&['','was ','were '].includes(verb))add('no '+n+' '+verb+'detected',[i]);
     for(const word of negative?['present','detected']:['absent','not present','not detected'])
       opposites.set(canon(n+' '+verb+word),i);
     if(!negative){opposites.set('no '+n,i);opposites.set('no '+n+' detected',i)}
    }
    if(negative)add('no '+n,[i]);
   }
  }
 });
 for(const [index,phrasesToExclude]of r.conflicts||[]){
  for(const phrase of phrasesToExclude)opposites.set(canon(phrase),index??r.groups.length);
 }
 for(const [phrase,indices]of r.compound||[])add(phrase,indices);
 const pieces=text.split(/;|\n|\.(?!\d)/).map(v=>v.trim()).filter(Boolean);
 function parse(s,depth=0){
  const key=canon(s);
  if(key.endsWith(' not absent')&&opposites.has(key.slice(0,-11)))return [-1-opposites.get(key.slice(0,-11))];
  if(opposites.has(key))return [-1-opposites.get(key)];
  const found=phrases.get(key);
  if(found)return found;
  if(depth>3)return null;
  for(const m of s.matchAll(/\s*,?\s+\b(?:and|but|while|then|before|because|since|so(?: that)?|as|in a)\b\s+|\s*,\s*|\s*=\s*/gi)){
   const left=parse(s.slice(0,m.index),depth+1);
   if(!left)continue;
   const right=parse(s.slice(m.index+m[0].length),depth+1);
   if(right)return [...left,...right];
  }
  return null;
 }
 const ids=[],unknown=[];
 // Some individual points contain a pair of linked clauses, e.g. two formula ratios.
 for(let i=0;i<pieces.length;i++){
  const linked=i+1<pieces.length?canon(pieces[i]+'; '+pieces[i+1]):null;
  const pair=opposites.has(linked)?[-1-opposites.get(linked)]:phrases.get(linked);
  if(pair){ids.push(...pair);i++;continue}
  const points=parse(pieces[i]);
  if(points)ids.push(...points);else unknown.push(pieces[i]);
 }
 const unique=[...new Set(ids.filter(i=>i>=0&&!ids.includes(-1-i)))];
 if(ids.includes(-1-r.groups.length)&&unique.length)unknown.push('conflict');
 const pointResults=r.groups.map((_,i)=>unique.includes(i));
 if(r.ordered&&unique[0]!==0)return {score:0,pointResults:pointResults.map(()=>false),manual:unknown.length>0};
 const score=r.requireAll?Number(pointResults.every(Boolean)):Math.min(unique.length,r.total);
 // Extra unparsed assertions could contradict an otherwise correct answer.
 return {score:unknown.length&&score===r.total?0:score,pointResults,manual:unknown.length>0};
}

export function structuredMark(q,input){
 const r=q.answer.reviewRule,total=r.total,model=q.answer.modelAnswer;
 if(!validReviewRule(q))return {ok:false,manual:true,errorKind:'review',score:0,total,model};
 const text=String(input??'').trim().replace(/[.]$/,'').trim();
 const lower=text.toLowerCase();
 let evidence={},correct=false;
 if(!text||text.length>2000||text.split(/\s+/).length>240)evidence={manual:true,score:0};
 else switch(r.kind){
  case 'clauses': evidence=reviewClauses(text,r);break;
  case 'method': evidence=methodAndFinal(text,r);break;
  case 'set':{
   let list=lower.replace(/\band\/or\b/g,' ').replace(/[,;/+&]|\b(?:and|or)\b/g,' ').replace(/\s+/g,' ').trim();
   const terms=r.groups.flatMap((g,i)=>g.map(s=>({s,i}))).sort((a,b)=>b.s.length-a.s.length);
   const seen=new Set();
   while(list){
    const term=terms.find(t=>list===t.s||list.startsWith(t.s+' '));
    if(!term||seen.has(term.i))break;
    seen.add(term.i);list=list.slice(term.s.length).trim();
   }
   correct=!list&&seen.size===r.groups.length;break;
  }
  case 'ordered':{
   // Optional macrons mark vowel length but do not change the requested form.
   const response=r.caseNumber?lower.normalize('NFD').replace(/\u0304/g,'').normalize('NFC'):lower;
   const pair=response.split(/\s*(?:,|;|\/|\band\b)\s*/);
   const label=pair[1]?.trim();
   const labelOK=r.caseNumber?[r.values[1],r.values[1]+' '+r.caseNumber,r.caseNumber+' '+r.values[1]].includes(label):label===r.values[1];
   correct=pair.length===r.values.length&&pair[0]===r.values[0]&&labelOK;break;
  }
  case 'case':correct=r.values.includes(lower.replace(/^the /,'').replace(/ case$/,''));break;
  case 'choice':correct=q.options.includes(text)&&r.values.includes(text);break;
  case 'word':correct=r.values.includes(lower);break;
  case 'number':correct=/^\d+(\.\d+)?$/.test(text)&&Number(text)===r.value;break;
  case 'unit':correct=text==='J'||/^joules?$/i.test(text);break;
  case 'symbol':correct=/^O[2₂]$/.test(text);break;
 }
 const score=evidence.score??Number(correct),ok=!evidence.manual&&score===total;
 return {...evidence,score,total,ok,model,accentOnly:false,errorKind:evidence.manual?'review':ok?'none':score?'partial':'wrong'};
}
