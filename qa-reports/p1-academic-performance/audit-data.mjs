import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Ot as FrenchVocabulary,bt as LatinVocabulary} from '../../assets/index-BLVOhKhN.core.js';
import {frenchY9PracticeVocab} from '../../assets/french-y9-practice-vocab.js';
import {year9DailyVocabulary} from '../../assets/daily-vocab-y9-20261021.js';
import {selectDailyVocabulary} from '../../assets/daily-vocab-20261003.js';
import {reviewedDailyQuestion,vocabularyIdentity} from '../../assets/daily-eligibility-20261230.js';
export const date='2027-01-05';
export const root=new URL('../../',import.meta.url);
export const load=path=>JSON.parse(fs.readFileSync(new URL(path,root),'utf8').replace(/^\uFEFF/,''));
export const legacyVocab={french:FrenchVocabulary,latin:LatinVocabulary};
export const subjects=['biology','chemistry','english','french','latin','maths','physics'];
export const dayAt=offset=>new Date(Date.parse(date)+offset*86400000).toISOString().slice(0,10);
export function vocabArguments(subject){
  return {subject,languageOnly:true,day:date,items:Object.values(load('assets/vocab-'+subject+'-20261231.json')).flat(),
    year9Items:year9DailyVocabulary(subject,frenchY9PracticeVocab),legacyVocabulary:legacyVocab[subject]};
}
export function vocabularyPool(subject){
  const args=vocabArguments(subject);
  const rows=selectDailyVocabulary({...args,evidencePoolOnly:true});
  return {args,rows,ids:[...new Set(rows.map(row=>vocabularyIdentity(subject,row.concept)))].sort()};
}
const canPlay=q=>q.status==='enabled'||q.ordinary===true||q.status==='preview';
export function curriculum(){
  const cat=load('content/catalog.json');
  const catalogue=new Map(cat.topics.map(topic=>[topic.topicId,{...topic}]));
  const raw=Array.from({length:12},(_,i)=>fs.readFileSync(new URL(
    'content/school-update-20260919/runtime-'+String(i).padStart(2,'0')+'.txt',root),'utf8')).join('');
  const bundle=JSON.parse(gunzipSync(Buffer.from(raw,'base64')));
  const banks=new Map();
  const sourceGaps=[];
  const add=(topicId,questions,meta,source,merge=true)=>{
    if(!catalogue.has(topicId))catalogue.set(topicId,{...meta,topicId,status:'enabled',enabled:0,questions:0});
    const prior=banks.get(topicId)||[];
    const rows=questions.map(q=>({...q,subject:q.subject||meta.subject,year:q.year||meta.year,
      topicId:q.topicId||topicId,source,manual:canPlay(q)&&catalogue.get(topicId).status==='enabled'}));
    banks.set(topicId,merge?[...prior,...rows]:rows);
  };
  for(const topic of bundle.t){
    add(topic.id,topic.q.map(q=>({id:q.i,conceptId:q.i,prompt:q.p,answer:q.a,stimulus:q.s,
      difficulty:q.d??2,format:q.f,status:q.teachingStage==='extension'?'preview':'enabled',
      formal:!(q.a?.reviewOnly||q.a?.practiceFeedbackOnly)})),
      {subject:topic.s,year:topic.y,title:topic.title},'2019-style school bundle (2026-09-19)');
  }
  for(const [topicId,meta] of catalogue){
    if(banks.has(topicId))continue;
    const path='content/topics/'+topicId+'.json';
    if(!fs.existsSync(new URL(path,root)))continue;
    const bank=load(path);
    add(topicId,bank.questions||[],meta,path);
  }
  const deltaPath='content/school-update-20260926/delta.json';
  for(const bank of load(deltaPath).topics)add(bank.topicId,bank.questions,bank,deltaPath);
  for(const [id,topic] of catalogue){
    if(!banks.has(id)&&topic.questions)sourceGaps.push({topicId:id,subject:topic.subject,year:topic.year,reported:topic.questions});
    if(banks.has(id)){
      topic.enabled=banks.get(id).filter(q=>q.status==='enabled').length;
      topic.questions=banks.get(id).length;
    }
  }
  const ordinary=[...banks.values()].flat();
  const reviewed=ordinary.filter(reviewedDailyQuestion);
  const getCatalog=(subject,year)=>[...catalogue.values()].filter(t=>t.subject===subject&&Number(t.year)===year);
  return {catalogue,banks,ordinary,reviewed,getCatalog,sourceGaps};
}
