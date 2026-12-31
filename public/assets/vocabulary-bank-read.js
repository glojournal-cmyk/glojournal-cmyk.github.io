// Daily and Recovery use the same bounded reader for the learned vocabulary
// banks. Return the whole requested set, or surface the failed read.
export async function readVocabularyBanks(topics,readTopic,{timeout=36000}={}){
 const ids=[...new Set(topics.map(t=>t?.topicId).filter(Boolean))];
 if(!ids.length)throw Error('Vocabulary catalogue is not ready');
 let timer,expired=false;
 const read=async()=>{
  const banks=[];
  for(let first=0;first<ids.length&&!expired;first+=4){
   const batch=await Promise.all(ids.slice(first,first+4).map(async id=>{
    let error;
    for(let attempt=0;attempt<2&&!expired;attempt++){
     try{
      const bank=await readTopic(id);
      if(!bank)throw Error('Assigned vocabulary bank unavailable: '+id);
      return bank;
     }catch(cause){error=cause;if(cause?.name==='AbortError')throw cause}
    }
    throw error||Error('Vocabulary bank read expired');
   }));
   banks.push(...batch);
  }
  return banks;
 };
 try{
  return await Promise.race([read(),new Promise((_,reject)=>{
   timer=setTimeout(()=>{expired=true;reject(Error('Vocabulary question loading timed out'))},timeout);
  })]);
 }finally{clearTimeout(timer)}
}
