// Resolve supply against real, dated answer evidence before mounting the quiz.
export async function loadFrenchRecoveryBank({catalog,topicId,needed,readTopic,pick,active}){
 const eligible=catalog.filter(t=>t.subject==='french'&&Number(t.year)===8&&
   t.status==='enabled'&&!t.gated&&t.topicId);
 const assigned=eligible.find(t=>t.topicId===topicId);
 // A pinned lesson must be present in the enabled Year 8 catalogue.
 if(topicId&&!assigned)return {rows:[],failed:false};
 const others=eligible.filter(t=>t!==assigned).sort((a,b)=>a.questions-b.questions||
   a.topicId.localeCompare(b.topicId));
 const queue=assigned?[assigned,...others]:others;
 const rows=[];
 let failed=false;
 for(let start=0;start<queue.length&&active();){
   const batch=queue.slice(start,start+(start===0&&assigned?1:3));
   start+=batch.length;
   const results=await Promise.allSettled(batch.map(t=>readTopic(t.topicId)));
   if(!active())break;
   for(const [index,result] of results.entries()){
     const bank=result.value;
     if(result.status!=='fulfilled'||bank?.subject!=='french'||Number(bank.year)!==8||
       bank.topicId!==batch[index].topicId||!Array.isArray(bank.questions)){
       failed=true;
       continue;
     }
     rows.push(...bank.questions.filter(q=>q?.id&&q.topicId===bank.topicId&&
       q.status==='enabled'&&!q.preview&&q.formal!==false&&!q._repair&&
       q.dailyEligible!==false&&!q.scaffolded&&!q.assisted&&
       !q.answer?.practiceFeedbackOnly&&!q.answer?.reviewOnly));
   }
   if(pick(rows).length>=needed)break;
 }
 return {rows,failed};
}
