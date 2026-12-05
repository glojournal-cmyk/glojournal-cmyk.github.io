// Audit-only bridge from the exact marking ledger to the real marker functions.
// The preview cannot grant marks, credits, or mutate any production state.
import {selectDaily} from './eligibility-engine-20261205.mjs';
const identity=r=>JSON.stringify([r.id,r.source,r.payloadSHA256]);
const concept=r=>JSON.stringify([r.subject,r.year,r.conceptId||r.id]);
const result=status=>Object.freeze({status,formal:false,score:null,dailyCredit:0,xp:0,mp:0,masteryCredit:0,recoveryCredit:0});
export function createStructuredStandardPreview({register,inventory,payloads,hash,markers}){
 if(!Array.isArray(markers)||markers.length!==2)throw Error('Two marker versions required');
 const rowIndex=new Map(inventory.map(r=>[identity(r),r]));
 const eligible=register.filter(r=>r.scenarioReason==='HYPOTHETICAL_STRUCTURED_STANDARD_ONLY');
 if(new Set(eligible.map(r=>r.id)).size!==eligible.length)throw Error('Duplicate preview IDs');
 const refs=new Map();
 for(const e of eligible){
  const row=rowIndex.get(identity(e)),q=payloads.get(identity(e));
  if(!row||!q||hash(q)!==e.payloadSHA256||row.sourceSHA256!==e.sourceSHA256||e.technicalEvidencePayloadSHA256!==e.payloadSHA256||e.technicalEvidenceTier!=='EXISTING_STRUCTURED_MARKER_PROBED'||e.dailyEligible!==false||e.release!=='HOLD'||e.scenarioRoutes.length!==1||e.scenarioRoutes[0]!=='standard'||row.vocabSuppressed||row.guided||row.reviewOnly||!row.active||!row.formal)throw Error('Invalid preview source '+e.id);
  refs.set(e.id,{row:structuredClone(row),q:structuredClone(q)});
 }
 const pool=[...refs.values()].map(({row})=>({...row,eligibility:'ELIGIBLE',approvedRoutes:['standard']}));
 function select(slot,{day,history={},usedIds=[],usedConcepts=[]}={}){
  if(slot?.route!=='standard')throw Error('Preview is Standard only');
  return selectDaily(pool,slot,{day,history,usedIds,usedConcepts,rotation:'coverage'}).selected.map(r=>Object.freeze({id:r.id,source:r.source,payloadSHA256:r.payloadSHA256,topicId:r.topicId,subject:r.subject,year:r.year,conceptId:r.conceptId,format:r.format}));
 }
 function present(ref){
  const x=refs.get(ref?.id);
  if(!x||identity(x.row)!==identity(ref)||hash(x.q)!==ref.payloadSHA256)throw Error('Stale preview reference');
  const q=x.q;
  // Expose stimulus and prompt, not answer objects.
  return {id:q.id,prompt:q.prompt,format:q.format,stimulus:structuredClone(q.stimulus||{}),options:structuredClone(q.options||[]),formal:false,dailyEligible:false};
 }
 function evaluate(ref,input,extras={}){
  present(ref);
  const {q,row}=refs.get(ref.id);
  if(typeof input!=='string'||input.length>16384)return result('REVIEW');
  const v=markers.map(mark=>mark({...structuredClone(q),feedback:q.feedback||{short:''},stimulus:q.stimulus||{}},input,row.subject,structuredClone(extras)));
  const full=v.every(a=>a.ok===true&&!a.reviewOnly&&Number(a.score)>=Number(a.total||1));
  const zero=v.every(a=>a.ok!==true&&!a.reviewOnly&&a.score===0);
  return result(full?'PROVISIONAL_MATCH':zero?'NOT_MATCHED':'REVIEW');
 }
 return Object.freeze({select,present,evaluate,available:()=>pool.length});
}
export function replayStructuredPreview({register,inventory,payloads,hash,markers,extended}){
 const bridge=createStructuredStandardPreview({register,inventory,payloads,hash,markers});
 const selectedRows=register.filter(r=>r.scenarioReason==='HYPOTHETICAL_STRUCTURED_STANDARD_ONLY');
 const evidence=new Map(extended.rows.map(r=>[identity(r),r]));
 const groups=new Map();
 for(const r of selectedRows){const k=JSON.stringify([r.subject,r.year]);const a=groups.get(k)||[];a.push(r);groups.set(k,a);}
 let sessions=0,questions=0,attempts=0,negative=0,boundaries=0;
 const seen=new Set(),groupReport=[];
 for(const rows of groups.values()){
  const subject=rows[0].subject,year=rows[0].year,topicIds=[...new Set(rows.map(r=>r.topicId))],history=Object.create(null);
  let n=0,dayCount=0;
  while(n<rows.length&&dayCount<rows.length+1){
   const day=new Date(Date.UTC(2026,11,6+dayCount++)).toISOString().slice(0,10);
   const selected=bridge.select({subject,year,route:'standard',target:10,topicIds},{day,history});
   if(!selected.length)throw Error('Empty preview supply');
   const used=new Set();
   for(const ref of selected){
    if(used.has(concept(ref)))throw Error('Duplicate same-day concept');used.add(concept(ref));
    if(seen.has(ref.id))continue;
    const shown=bridge.present(ref);
    if(shown.formal||shown.dailyEligible||Object.hasOwn(shown,'answer'))throw Error('Preview data boundary');
    const e=evidence.get(identity(ref));if(!e)throw Error('No marker probe '+ref.id);
    const p=e.trials.find(t=>t.expected&&t.pass),bad=e.trials.find(t=>!t.expected&&t.pass);
    if(!p||!bad)throw Error('Missing positive or negative test '+ref.id);
    for(const [t,wanted] of [[p,true],[bad,false]]){
     const v=bridge.evaluate(ref,t.value,t.extra);
     if((v.status==='PROVISIONAL_MATCH')!==wanted||v.formal||v.score!==null||v.dailyCredit||v.xp||v.mp||v.masteryCredit||v.recoveryCredit)throw Error('Preview credit or scoring breach '+ref.id);
     attempts++;if(!wanted)negative++;
    }
    seen.add(ref.id);n++;questions++;
    history[ref.id]={attempts:1,lastDay:day,wrong:false,dueDay:day};
   }
   sessions++;
  }
  if(n!==rows.length)throw Error('Preview starvation '+subject+' '+year);
  groupReport.push({subject,year,questions:n,sessions:dayCount});
 }
 const first=selectedRows[0];
 if(first){
  for(const route of ['mastery','due','weakness','vocab','maths']){
   let blocked=false;try{bridge.select({subject:first.subject,year:first.year,route,target:10,topicIds:[first.topicId]},{day:'2026-12-06'})}catch{blocked=true;}
   if(!blocked)throw Error('Non-Standard route exposed');boundaries++;
  }
  let blocked=false;try{bridge.present({...first,payloadSHA256:'0'.repeat(64)})}catch{blocked=true;}
  if(!blocked)throw Error('Stale payload accepted');boundaries++;
  const group=groups.get(JSON.stringify([first.subject,first.year]));
  const noRepeat=bridge.select({subject:first.subject,year:first.year,route:'standard',target:10,topicIds:[...new Set(group.map(r=>r.topicId))]},{day:'2026-12-06',usedIds:[first.id],usedConcepts:[concept(first)]});
  if(noRepeat.some(r=>r.id===first.id||concept(r)===concept(first)))throw Error('Reservation bypass');boundaries++;
 }
 return {questions,sessions,attempts,negative,boundaries,groupReport,available:bridge.available(),productionCredit:0,scope:'Actual source payload, audit selector and both extracted live markers; no browser, production routing, storage, or formal marks'};
}
