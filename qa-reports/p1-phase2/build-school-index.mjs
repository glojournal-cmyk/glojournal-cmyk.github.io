import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';

const root=new URL('../../',import.meta.url);
const readFile=name=>fs.readFileSync(new URL(name,root),'utf8');
const readJson=name=>JSON.parse(readFile(name));
const base='content/catalog.json';
const text=Array.from({length:12},(_,i)=>readFile('content/school-update-20260919/runtime-'+
  String(i).padStart(2,'0')+'.txt')).join('');
const formatCounts=(questions,getFormat)=>Object.fromEntries(Object.entries(Object.groupBy(questions,getFormat))
  .map(([format,rows])=>[format,rows.length]));
const year9=JSON.parse(gunzipSync(Buffer.from(text,'base64')).toString('utf8')).t.map(t=>({
  topicId:t.id,subject:t.s,year:t.y,title:t.title,questionCount:t.q.length,formats:formatCounts(t.q,q=>q.f)
}));
const delta=readJson('content/school-update-20260926/delta.json').topics.map(({topicId,subject,year,title,questions})=>{
  const enabled=questions.filter(q=>q.status==='enabled').length;
  const preview=questions.filter(q=>q.status==='preview').length;
  return {topicId,subject,year,title,counts:{questions:questions.length,enabled,preview,
    disabled:questions.length-enabled-preview,formats:formatCounts(questions,q=>q.format)}};
});
const papers=[
  ['exam-latin-creusa','assessment/latin-creusa-1.json',true],
  ['exam-latin-verbs','assessment/latin-verbs-1.json',false],
  ['exam-chemistry-school','assessment/chemistry-school-1.json',false],
  ['exam-french-school','assessment/french-school-1.json',false]
];
const releasedExams=Object.fromEntries(papers.map(([topic,path,grouped])=>{
  const bank=readJson(path);
  const raw=grouped?(bank.groups||[]).flatMap(g=>g.questions||[]):bank.questions||[];
  const questions=raw.filter(q=>q&&q.prompt&&q.answer);
  return [topic,{questionCount:questions.length,formats:formatCounts(questions,q=>
    (q.options||[]).filter(Boolean).length>1||q.answer.mode==='choice'?'mc_single':q.format||'typed_exact')}];
}));
const schoolOverlays={version:1,year9,delta,releasedExams};
const catalog=readJson(base);
if(process.argv.includes('--check')){
  assert.deepEqual(catalog.schoolOverlays,schoolOverlays);
}else{
  // Keep generated metadata inside the existing catalogue URL for warmed
  // offline readers and older app builds. Existing catalogue rows are intact.
  fs.writeFileSync(new URL(base,root),JSON.stringify({...catalog,schoolOverlays},null,2)+'\n');
}
console.log('Catalogue index matches',year9.length,'school topics,',delta.length,'delta topics and',
  Object.keys(releasedExams).length,'released assessment banks');
