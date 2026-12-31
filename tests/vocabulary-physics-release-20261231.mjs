// Technical acceptance only. Always use a fresh profile and a loopback static server.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const {chromium,webkit}=createRequire(import.meta.url)(process.env.SG_PLAYWRIGHT_MODULE||'playwright');
const engine=process.argv.includes('webkit')?webkit:chromium;
const base='http://127.0.0.1:8765';
const browser=await engine.launch(process.env.SG_BROWSER_EXECUTABLE?{executablePath:process.env.SG_BROWSER_EXECUTABLE}:{});
const day='2026-12-31';
async function open(width,height){
 const c=await browser.newContext({timezoneId:'Europe/London',hasTouch:true,serviceWorkers:'block',viewport:{width,height}});
 const p=await c.newPage();
 await c.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 p.setDefaultTimeout(45000);
 await p.clock.setFixedTime(new Date('2026-12-30T12:00Z'));
 await p.goto(base+'/');
 await p.waitForFunction(()=>window.__luxAppReady&&window.__luxStore?.getState().daily?.length===11);
 return {c,p};
}
try{
 const {c,p}=await open(834,1194);
 for(const subject of ['latin','french']){
 const proof=await p.evaluate(async subject=>{
  const {st,at,lt}=await import(document.querySelector('script[src*="/assets/index-BLVOhKhN.js"]').src);
  const {vocabularyQuestion,selectDailyVocabulary}=await import('/assets/daily-vocab-20261003.js');
  const {readVocabularyBanks}=await import('/assets/vocabulary-bank-read.js');
  const {readVocabularyRows}=await import('/assets/vocabulary-rows-20261231.js');
  const topics=st(subject,8),banks=await readVocabularyBanks(topics,at);
  const data=Object.fromEntries(banks.map((bank,i)=>{
   if(bank.topicId!==topics[i].topicId||bank.subject!==subject)throw Error('Bank scope mismatch');
   return [bank.topicId,lt(bank,{includePreview:true}).filter(q=>vocabularyQuestion(q,subject))];
  }));
  const raw=banks.flatMap(b=>lt(b,{includePreview:true}));
  const rows=await readVocabularyRows(subject,topics,()=>{throw Error('Index not used')},lt);
  if(JSON.stringify(rows)!==JSON.stringify(Object.values(data).flat()))throw Error('Projection content or order changed');
  for(const languageOnly of [true,false])for(const seed of ['A','B','2026-12-31']){
   const select=items=>selectDailyVocabulary({subject,day:'2026-12-31',seed,languageOnly,items});
   if(JSON.stringify(select(rows))!==JSON.stringify(select(raw)))throw Error('Selection drift');
  }
  return data;
 },subject);
 assert.deepEqual(proof,JSON.parse(fs.readFileSync('assets/vocab-'+subject+'-20261231.json','utf8')));
 console.log('SOURCE_PARITY',subject,Object.keys(proof).length,Object.values(proof).flat().length);
 }
 await p.route('**/assets/vocab-latin-20261231.json*',r=>r.fulfill({status:200,body:'{}'}));
 assert.equal(await p.evaluate(async()=>{
  const {readVocabularyRows}=await import('/assets/vocabulary-rows-20261231.js?corrupt-test');
  let count=0;
  const a=await readVocabularyRows('latin',[{topicId:'la-y8-core-verbs'}],async()=>{count++;return ['sentinel']},b=>b);
  return count===1&&a[0]==='sentinel';
 }),true);
 await c.close();
 for(const [width,height] of [[834,1194],[1194,834],[1844,936]]){
  const {c,p}=await open(width,height);
  const prepared=await p.evaluate(async day=>{
   const {issueMixedDailyTask}=await import('/assets/daily-subject-scope-20261230.js?runtime='+window.__luxPrimaryProgressCodec.release);
   const s=window.__luxStore.getState();
   const task=issueMixedDailyTask(s,{id:'year9-light',assignedSubject:'physics',target:15,dailyV3:true,planDate:day,progress:0},day,{ids:new Set(['physics-thermal-20261230-workbook-1-1']),concepts:new Set()});
   const slots=task.mixedDailySections[0].slots;
   const item=slots.find(x=>x.questionId.endsWith('workbook-1-2'));
   if(!item)throw Error('Missing 1.2');
   slots.splice(slots.indexOf(item),1);slots.unshift(item);
   const {buildDailyV3,V3_APPROVED}=await import('/assets/daily-tasks-v3-20261122.js?runtime='+window.__luxPrimaryProgressCodec.release);
   const tasks=buildDailyV3({...s,today:day,daily:[]},[],V3_APPROVED,{}).map(t=>t.id===task.id?task:t);
   return {href:task.href,tasks};
  },day);
  // Seed a never-issued day before the app opens it. Changing an already
  // issued task would deliberately conflict with its pinned vault record.
  await p.route('**/fixture-seed',r=>r.fulfill({contentType:'text/html',body:'<title>Isolated fixture</title>'}));
  await p.goto(base+'/fixture-seed');
  await p.clock.setFixedTime(new Date(day+'T12:00Z'));
  await p.evaluate(({day,tasks})=>{
   const k='lux-scholar-garden-v1',raw=JSON.parse(localStorage.getItem(k));
   if(raw.state.dailyLog[day]||tasks.length!==11)throw Error('Not a fresh fixture');
   raw.state={...raw.state,today:day,daily:tasks,dailyLog:{...raw.state.dailyLog,[day]:{date:day,tasks,total:11,done:0,complete:false}}};
   localStorage.setItem(k,JSON.stringify(raw));
  },{day,tasks:prepared.tasks});
  await p.goto(base+prepared.href);
  const card=p.locator('.sg-fixed'),fields=card.locator('[data-physics-field]');
  await fields.first().waitFor();
  assert.equal(await fields.count(),5);
  assert.match(await card.innerText(),/Physics · Workbook 1\.2 · Heat/);
  assert.equal(await fields.first().getAttribute('inputmode'),'decimal');
  assert.equal(await fields.last().getAttribute('inputmode'),'text');
  const measure=()=>card.evaluate(c=>{
   const r=c.getBoundingClientRect(),title=c.querySelector('h2'),paper=c.closest('.paper-wash');
   return {width:r.width,left:r.left,overflow:document.documentElement.scrollWidth-innerWidth,font:parseFloat(getComputedStyle(title).fontSize),bg:getComputedStyle(paper).backgroundImage};
  });
  const start=await measure();
  assert.ok(start.font>=21&&start.overflow<=1&&start.width<=840);
  await fields.first().fill('fwa');
  await card.getByText(/Check the number format/).waitFor();
  await card.locator('.sg-keyboard').tap();
  assert.equal(await fields.first().getAttribute('inputmode'),'text');
  for(const [i,v] of ['2.4 × 10^1','21','4','7','A'].entries())await fields.nth(i).fill(v);
  const submit=card.getByRole('button',{name:'Check answer',exact:true});
  if(width===1844)await submit.click();else await submit.tap();
  await card.getByText('Marks: 3 / 4',{exact:true}).waitFor();
  await card.locator('.sg-scheme').waitFor();
  assert.match(await card.innerText(),/Physics · Workbook 1\.2/);
  const end=await measure();
  assert.ok(Math.abs(start.width-end.width)<2&&Math.abs(start.left-end.left)<2&&end.overflow<=1,JSON.stringify({start,end}));
  assert.equal(start.bg,end.bg);
  const go=card.getByRole('button',{name:'Save & Continue',exact:true});
  const a=await go.boundingBox(),b=await card.getByRole('link',{name:'Return to Daily Tasks'}).boundingBox();
  assert.ok(a.height>=44&&b.height>=44&&Math.max(b.y-a.y-a.height,b.x-a.x-a.width)>=8);
  await go.tap();
  const next=card.locator('[data-slot-id]').first();await next.waitFor();
  const id=await next.getAttribute('data-question-id');assert.ok(id&&!id.endsWith('workbook-1-2'));
  await p.reload();await next.waitFor();assert.equal(await next.getAttribute('data-question-id'),id);
  console.log('SURFACE_PASS',engine.name(),width,height,start.width,end.width,start.font);
  await c.close();
 }
}finally{await browser.close()}
