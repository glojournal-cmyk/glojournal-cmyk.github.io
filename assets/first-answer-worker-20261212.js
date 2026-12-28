import {readJournalRows,saveFirstApprovedDailySlot,saveFirstPinnedRecoveryAnswer,
 saveFirstMathsAnswer,saveFirstMathsRecoveryAnswer} from './durable-study-evidence-20261018.js?runtime=a128202612280001&mathsdiag=maths-ipad-20261228d';
if(new URL(import.meta.url).searchParams.get('runtime')!=='a128202612280001')
 throw Error('The answer journal worker version does not match this release.');

self.onmessage=async ({data:{operation,entry,prefixes,mathsDiagnostic}})=>{
 if(mathsDiagnostic===true){
   self.__luxMathsDailyDiagnostic=(operation,detail,error)=>{
     try{self.postMessage({mathsDiagnostic:{operation,detail,error}})}catch{}
   };
   self.__luxMathsDailyDiagnostic("Worker module ready",{workerBuild:"maths-ipad-20261228d",runtime:new URL(import.meta.url).searchParams.get('runtime')});
 }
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
 }catch(error){self.__luxMathsDailyDiagnostic?.('Worker operation failed',{operation},{name:error.name,message:error.message});self.postMessage({error:error.message||'Answer journal unavailable'})}
};
