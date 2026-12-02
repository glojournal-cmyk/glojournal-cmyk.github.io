// Exact-byte intake for the 29 Nov upgraded Maths bank. QA only; no learner storage.
const SHA=Object.freeze({bank:'ac5c99ea839b4b7d5d4b1c0eb3ec08cb1427b14ad2a59b5a6e18699997278724',manifest:'7269d4d86c4158a5b80cbc9e6dca2ae0714bae9705bf433445713be32f9e6c47',schedule:'08a9f4674e14e7e38e9ba5bd15bff1d831be1800862bc4a753b310f43227eadc'});
const TOPICS=['math-y9-indices','math-y9-standard-form','math-y9-changing-subject','math-y9-straight-line-graphs','math-y9-simultaneous-equations'];
const need=(ok,message)=>{if(!ok)throw Error(message)};
const count=(rows,key,value)=>rows.filter(r=>r[key]===value).length;
const locked=r=>r.dailyEligible===false&&r.masteryEligible===false&&r.mpEligible===false;
async function readExact(bytes,key){
  need(bytes instanceof ArrayBuffer&&bytes.byteLength>0&&bytes.byteLength<1000000,'Invalid '+key+' bytes');
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  need(hash===SHA[key],key+' SHA256 mismatch');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export async function loadUpgradedMathsPreview({bank,manifest,schedule,day}={}){
  const [b,m,s]=await Promise.all([readExact(bank,'bank'),readExact(manifest,'manifest'),readExact(schedule,'schedule')]);
  need(b.questions.length===200&&m.items.length===200&&m.bankSHA256===SHA.bank&&s.bankSHA256===SHA.bank,'Bank/manifest mismatch');
  need(m.formalIndependentApprovalCount===0&&m.runtimeEligibleCount===0&&m.candidateCount===174,'Unexpected release status');
  const byId=new Map(),candidates=new Map(),revisions=new Set();
  for(const q of b.questions){
    need(q.dailyEligible===false&&!byId.has(q.sourceId)&&!revisions.has(q.revisionId),'Duplicate or unlocked question');
    need(TOPICS.includes(q.topicId)&&q.options.map(o=>o.id).join('')==='ABCDEF'&&q.options.filter(o=>o.id===q.correctOptionId&&o.latex===q.correctAnswerLatex).length===1,'Invalid options');
    byId.set(q.sourceId,q);revisions.add(q.revisionId);
  }
  need(TOPICS.every(t=>count(b.questions,'topicId',t)===40),'Wrong topic counts');
  const seen=new Set();
  for(const r of m.items){
    const q=byId.get(r.sourceId);
    need(q&&!seen.has(r.sourceId)&&q.revisionId===r.revisionId&&q.topicId===r.topicId&&locked(r),'Invalid manifest row');
    seen.add(r.sourceId);
    if(r.dailyCandidate===true){need(r.classification==='INTERNAL_ACADEMIC_PASS_G7_PLUS_ESTIMATE','Unapproved candidate');candidates.set(r.sourceId,r);}
  }
  need(candidates.size===174,'Incorrect candidate count');
  const used=new Set();let previous=new Set();const dates=new Set();let selected;
  for(const d of s.days){
    need(!dates.has(d.day)&&d.previewOnly===true&&d.dailyCredit===0&&d.masteryCredit===0&&d.mpCredit===0,'Unsafe schedule');dates.add(d.day);
    need(d.rows.length===10&&d.questionIds.length===10&&new Set(d.questionIds).size===10,'Invalid daily size');
    need(TOPICS.every(t=>count(d.rows,'topicId',t)===2)&&count(d.rows,'previewBand','G7')===4&&count(d.rows,'previewBand','G8')===4&&count(d.rows,'previewBand','G8-9')===2,'Invalid preview mix');
    const families=new Set();
    for(const r of d.rows){
      const c=candidates.get(r.sourceId);
      need(c&&locked(r)&&c.revisionId===r.revisionId&&c.questionSHA256===r.questionSHA256&&c.topicId===r.topicId&&d.questionIds.includes(r.sourceId)&&!used.has(r.sourceId),'Invalid or repeated scheduled candidate');
      need(r.previewFamily&&!families.has(r.previewFamily)&&!previous.has(r.previewFamily),'Repeated preview family');
      used.add(r.sourceId);families.add(r.previewFamily);
    }
    previous=families;if(d.day===day)selected=d;
  }
  need(s.days.length===10&&used.size===100&&selected,'No verified preview for requested day');
  return {status:'QA_ONLY_NO_CREDIT',day,questions:selected.rows.map(r=>({...byId.get(r.sourceId),id:r.revisionId,previewBand:r.previewBand,previewFamily:r.previewFamily,academicQA:'pending',dailyEligible:false,masteryEligible:false,mpEligible:false,mathDailyEnabled:false,taughtVerified:false,independentGradeCalibrated:false})),runtimeEligibleCount:0};
}
