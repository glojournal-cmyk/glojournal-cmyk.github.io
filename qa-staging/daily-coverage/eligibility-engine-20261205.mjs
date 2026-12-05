// Audit-only eligibility and rotation prototype. NOT imported by the production app.
const SHA=/^[a-f0-9]{64}$/;
const SUBJECTS=new Set(['latin','french','biology','chemistry','physics','english','maths']);
const ROUTES=new Set(['vocab','standard','mastery','weakness','due','maths']);
const isHash=x=>typeof x==='string'&&SHA.test(x);
const key=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const concept=r=>JSON.stringify([r.subject,r.year,r.conceptId||r.id]);
const validDay=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
export function classifyEligibility(rows,evidence=[],{resolvedSources=[],conflictingIds=[]}={}){
 const byEvidence=new Map(),resolved=new Set(resolvedSources.map(key)),conflicts=new Set(conflictingIds);
 const out=[];
 for(const e of evidence){const k=key(e),v=byEvidence.get(k)||[];v.push(e);byEvidence.set(k,v);}
 const groups=new Map();
 for(const r of rows){const v=groups.get(r.id)||[];v.push(r);groups.set(r.id,v);}
 for(const r of rows){
  let reason=null,e=null;
  if(!r.id||!r.source||!isHash(r.payloadSHA256)||!isHash(r.sourceSHA256)||!SUBJECTS.has(r.subject)||![7,8,9].includes(r.year)||!r.topicId||!r.conceptId)reason='INVALID_IDENTITY_OR_SCOPE';
  else if(r.active!==true||r.formal!==true||r.status!=='enabled')reason='INACTIVE_OR_NONFORMAL';
  else if(conflicts.has(r.id))reason='UNRESOLVED_VERSION_CONFLICT';
  else if(!resolved.has(key(r)))reason='RUNTIME_SOURCE_UNVERIFIED';
  else if(groups.get(r.id).filter(x=>resolved.has(key(x))&&x.active===true).length!==1)reason='AMBIGUOUS_RUNTIME_ID';
  else {
   const hits=byEvidence.get(key(r))||[];
   if(hits.length!==1)reason=hits.length?'AMBIGUOUS_EVIDENCE':'MISSING_EXACT_APPROVAL';
   else{
    e=hits[0];
    if(e.sourceSHA256!==r.sourceSHA256||e.subject!==r.subject||e.year!==r.year||e.topicId!==r.topicId||e.conceptId!==r.conceptId)reason='STALE_OR_MISMATCHED_EVIDENCE';
    else if(e.academic!=='INDEPENDENT_PASS'||!e.academicRef||!e.reviewer||e.independent!==true)reason='ACADEMIC_HOLD';
    else if(e.curriculum!=='CONFIRMED_TAUGHT'||!e.curriculumRef)reason='CURRICULUM_HOLD';
    else if(e.marking!=='AUTOMATED_VERIFIED'||!e.markingRef||e.manualReview===true||e.assisted===true)reason='MARKING_HOLD';
    else if(!Array.isArray(e.routes)||!e.routes.length||e.routes.some(x=>!ROUTES.has(x))||!e.routeRef||e.runtime!=='VERIFIED')reason='ROUTE_HOLD';
    else if(e.routes.includes('maths')&&(r.subject!=='maths'||r.year!==9)||e.routes.includes('vocab')&&!['latin','french'].includes(r.subject))reason='ROUTE_SCOPE_MISMATCH';
   }
  }
  out.push({...r,eligibility:reason?'HOLD':'ELIGIBLE',eligibilityReason:reason||'EXACT_EVIDENCE_AND_ROUTE_VERIFIED',approvedRoutes:reason?[]:[...new Set(e.routes)]});
 }
 return out;
}
// Explicit scope groups only; never mix subject/year or invent an approval.
// A learner can see different variants on later days; concepts cannot repeat across today's slots.
export function selectDaily(pool,slot,{day,history={},usedIds=[],usedConcepts=[],rotation='legacy'}={}){
 if(!validDay(day)||!slot||!SUBJECTS.has(slot.subject)||![7,8,9].includes(slot.year)||!ROUTES.has(slot.route)||!Number.isInteger(slot.target)||slot.target<1||!Array.isArray(slot.topicIds)||!slot.topicIds.length)throw Error('Invalid daily slot');
 const ids=new Set(usedIds), concepts=new Set(usedConcepts),topics=new Set(slot.topicIds);
 const candidates=pool.filter(r=>r.eligibility==='ELIGIBLE'&&r.approvedRoutes.includes(slot.route)&&r.subject===slot.subject&&r.year===slot.year&&topics.has(r.topicId)&&!ids.has(r.id)&&!concepts.has(concept(r))&&history[r.id]?.lastDay!==day);
 const due=r=>validDay(history[r.id]?.dueDay)&&history[r.id].dueDay<=day;
 const wrong=r=>history[r.id]?.wrong===true;
 const attempted=r=>Number(history[r.id]?.attempts)||0;
 const last=r=>history[r.id]?.lastDay||'';
 const filtered=candidates.filter(r=>slot.route==='due'?due(r):slot.route==='weakness'?wrong(r)&&due(r):!wrong(r)||due(r));
 // Cache ranks once per candidate. Review routes retain due-only semantics.
 const review=slot.route==='due'||slot.route==='weakness';
 if(!['legacy','coverage'].includes(rotation))throw Error('Invalid rotation policy');
 const ranked=filtered.map(r=>({r,due:due(r),wrong:wrong(r),attempts:attempted(r),last:last(r),dueDay:history[r.id]?.dueDay||''}));
 const tie=(a,b)=>a.attempts-b.attempts||a.last.localeCompare(b.last)||a.r.id.localeCompare(b.r.id);
 const oldRank=(a,b)=>Number(b.wrong&&b.due)-Number(a.wrong&&a.due)||Number(b.due)-Number(a.due)||tie(a,b);
 const selected=[];
 const append=(rows,limit=slot.target)=>{
  let n=0;
  for(const {r} of rows){if(selected.length>=slot.target||n>=limit)break;if(ids.has(r.id)||concepts.has(concept(r)))continue;selected.push(r);ids.add(r.id);concepts.add(concept(r));n++;}
 };
 if(rotation==='legacy')append(ranked.sort(oldRank));
 else if(review)append(ranked.sort((a,b)=>Number(b.wrong)-Number(a.wrong)||a.dueDay.localeCompare(b.dueDay)||tie(a,b)));
 else{
  // Reserve a bounded portion for overdue wrong answers; do not let repeated
  // correct reviews consume the entire ordinary learning allocation.
  const repairs=ranked.filter(a=>a.wrong&&a.due).sort((a,b)=>a.dueDay.localeCompare(b.dueDay)||tie(a,b));
  append(repairs,Math.max(1,Math.floor(slot.target*.2)));
  append(ranked.filter(a=>a.attempts===0).sort(tie));
  append(ranked.filter(a=>a.attempts>0).sort(oldRank));
 }
 return {selected,completeSupply:selected.length===slot.target,shortfall:slot.target-selected.length,usedIds:[...ids],usedConcepts:[...concepts]};
}
