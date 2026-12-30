// Load the same Year 8 topic banks, learned-word settings, legacy word lists
// and taught Year 9 selector as ordinary Daily Vocabulary. Fail closed on
// a missing bank: a partial download must never become a new fixed plan.
import {st as getTopicCatalog,at as readTopic,lt as questionsForTopic,Ot as frenchLegacy,bt as latinLegacy} from './index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b&runtime=a138202612300001';
import {readVocabularyBanks} from './vocabulary-bank-read.js';
import {selectDailyVocabulary} from './daily-vocab-20261003.js?runtime=a138202612300001';
import {year9DailyVocabulary} from './daily-vocab-y9-20261021.js';
import {frenchY9PracticeVocab as FY9} from './french-y9-practice-vocab.js?ux=20261013-corrections2';
// Bound read-only question loading; no partial plans on timeout.
export async function loadV3VocabRecoveryPool(subject,day,{languageOnly=false}={}){
 let timer;
 try{
  return await Promise.race([loadCompletePool(subject,day,languageOnly),new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error('Vocabulary question loading timed out')),45000);
  })]);
 }finally{clearTimeout(timer)}
}
async function loadCompletePool(subject,day,languageOnly){
 if(!['latin','french'].includes(subject))throw Error('Unsupported vocabulary subject');
 // A standalone Practice navigation reloads the catalogue asynchronously.
 // The Home page having a ready catalogue does not prove the new page does.
 let topics;
 for(let attempt=0;attempt<120;attempt++){
  topics=getTopicCatalog(subject,8);
  if(Array.isArray(topics)&&topics.length&&document.readyState!=='loading'){
   // The app's full catalogue includes both language years and all sciences.
   const ready=['latin','french','biology','chemistry','physics'].every(s=>[8,9].every(y=>getTopicCatalog(s,y)?.length));
   if(ready)break;
  }
  topics=null;
  await new Promise(resolve=>setTimeout(resolve,250));
 }
 if(!Array.isArray(topics)||!topics.length)throw Error('Vocabulary catalogue is not ready');
 let topicLearning={};
 try{if(!languageOnly)topicLearning=JSON.parse(localStorage.getItem('lux-topic-learning-v1')||'{}')}
 catch{throw Error('Could not verify learned vocabulary settings')}
 const selected=topics.filter(t=>t?.topicId&&topicLearning[t.topicId]!==false);
 const items=[];
 // Limit simultaneous network work on iPad. Never silently skip a failed
 // taught topic, since its concepts may be needed to verify old credits.
 for(const bank of await readVocabularyBanks(selected,readTopic)){
  const rows=questionsForTopic(bank,{includePreview:true});
  if(!Array.isArray(rows))throw Error('Invalid vocabulary bank');
  items.push(...rows);
 }
 return selectDailyVocabulary({subject,items,year9Items:year9DailyVocabulary(subject,FY9),day,
  legacyVocabulary:subject==='french'?frenchLegacy:latinLegacy,topicLearning,languageOnly,recoveryQuestionPoolOnly:true});
}
