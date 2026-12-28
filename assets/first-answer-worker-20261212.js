import {readJournalRows,saveFirstApprovedDailySlot,saveFirstPinnedRecoveryAnswer,
 saveFirstMathsAnswer,saveFirstMathsRecoveryAnswer} from './durable-study-evidence-20261018.js?runtime=3d252bedc0210001';
if(new URL(import.meta.url).searchParams.get('runtime')!=='3d252bedc0210001')
 throw Error('The answer journal worker version does not match this release.');

self.onmessage=async ({data:{operation,entry,prefixes}})=>{
 try{
   let value;
   if(operation==='read')value=await readJournalRows(prefixes??null);
   else if(operation==='insert'){
     if(entry.subject==='maths')
       value=await (entry.recoveryFor?saveFirstMathsRecoveryAnswer:saveFirstMathsAnswer)(entry);
     else
       value=await (entry.recoveryFor?saveFirstPinnedRecoveryAnswer:saveFirstApprovedDailySlot)(entry);
   }else throw Error('Unknown answer journal operation');
   self.postMessage({value});
 }catch(error){self.postMessage({error:error.message||'Answer journal unavailable'})}
};
