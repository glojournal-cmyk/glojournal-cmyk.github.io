import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {gzipSync} from 'node:zlib';
import {performance} from 'node:perf_hooks';
import vm from 'node:vm';
import {dayAt,vocabArguments,vocabularyPool} from '../p1-academic-performance/audit-data.mjs';
import {selectDailyVocabulary} from '../../assets/daily-vocab-20261003.js';

const [variant,engineName,checkout='.',onlyVolume,tag='']=process.argv.slice(2);
assert(['baseline','candidate'].includes(variant));
assert(['chromium','webkit'].includes(engineName));
assert(/^[a-z0-9-]*$/.test(tag));
const root=path.resolve(checkout);
const {chromium,webkit}=createRequire(import.meta.url)(process.env.SG_PLAYWRIGHT_MODULE||'playwright');
const dataCache=new Map();
const requests=[];
const formats={'.html':'text/html','.json':'application/json','.js':'text/javascript','.css':'text/css',
  '.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.txt':'text/plain',
  '.webmanifest':'application/manifest+json'};
const host=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.hostname!=='127.0.0.1')return res.writeHead(403).end();
  let file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(file!==root&&!file.startsWith(root+path.sep))return res.writeHead(403).end();
  if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)&&fs.existsSync(file+'.html'))file+='.html';
  if(!fs.existsSync(file)){requests.push({url:req.url,status:404,bytes:0});return res.writeHead(404).end();}
  if(!dataCache.has(file)){
    const ext=path.extname(file),raw=fs.readFileSync(file);
    const encode=/^\.(?:html|css|js|json|svg|txt|webmanifest)$/.test(ext);
    const bytes=encode?gzipSync(raw):raw;
    dataCache.set(file,{bytes,headers:{'Content-Type':formats[ext]||'application/octet-stream',
      'Content-Length':bytes.length,'Cache-Control':'public, max-age=3600, immutable',
      ...(encode?{'Content-Encoding':'gzip'}:{})}});
  }
  const {bytes,headers}=dataCache.get(file);
  requests.push({url:req.url,status:200,bytes:bytes.length});
  res.writeHead(200,headers).end(bytes);
});
host.on('connect',(_req,socket)=>socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'));
await new Promise(resolve=>host.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+host.address().port;
const browser=await ({chromium,webkit})[engineName].launch({headless:true,executablePath:process.env.SG_BROWSER_EXECUTABLE,
  proxy:{server:origin,bypass:'127.0.0.1,localhost'},
  ...(engineName==='chromium'?{args:['--enable-precise-memory-info']}:{})});
const languages=['french','latin'];
const pools=Object.fromEntries(languages.map(subject=>[subject,vocabularyPool(subject).rows]));
const questionBank=new Map(languages.flatMap(subject=>selectDailyVocabulary({
  ...vocabArguments(subject),recoveryQuestionPoolOnly:true
}).map(row=>[row.questionId,row.question])));
const date='2027-01-05';
const instant=date+'T12:00:00Z';
const volumes=onlyVolume?[Number(onlyVolume)]:[3000,20000];
const science=[
  ['biology','bio-y8-balanced-diet','bio-y8-balanced-diet-balanced-diet-mc'],
  ['chemistry','chem-y8-chemical-analysis','chem-y8-chemical-analysis-filtration-mc'],
  ['physics','phys-y8-energy-stores-transfers','phys-y8-energy-stores-transfers-energy-chain-mc']
];
const history=length=>Array.from({length},(_,i)=>{
  const day=dayAt(-Math.ceil((length-i)/150));
  const clock=String(8+Math.floor((i%150)/10)).padStart(2,'0')+':'+String((i%10)*6).padStart(2,'0')+':00.000Z';
  const language=i%5<2?languages[i%5]:null;
  const row=language?pools[language][(i*13)%pools[language].length]:null;
  const [subject,topicId,questionId]=row?[language,row.topicId,row.questionId]:science[(i*11)%science.length];
  return {attemptId:'synthetic-'+i,subject,topicId,questionId,year:row?.year??8,day,at:day+'T'+clock,
    formal:true,correct:i%7!==0,...(row?{dailyTaskId:subject+'-vocab',dailyVocab:subject,vocabConcept:row.concept}:{})};
});
const results=[];
const round=n=>Math.round(n*10)/10;
const codecContext=vm.createContext({TextEncoder,TextDecoder});
vm.runInContext(fs.readFileSync(path.join(root,'assets/primary-progress-compact-20261226.js'),'utf8'),codecContext);
const sessions=new WeakMap();
async function metrics(page){
  const result=await page.evaluate(()=>({
    nodes:document.querySelectorAll('*').length,answers:document.querySelectorAll('[data-choice]').length,
    articleCreations:window.__phase2ArticleCreations||0,
    jsHeapBytes:performance.memory?.usedJSHeapSize??null
  }));
  if(engineName==='chromium'){
    if(!sessions.has(page)){
      const cdp=await page.context().newCDPSession(page);
      await cdp.send('Performance.enable');
      sessions.set(page,cdp);
    }
    const {metrics:rows}=await sessions.get(page).send('Performance.getMetrics');
    result.jsHeapBytes=rows.find(row=>row.name==='JSHeapUsedSize')?.value??null;
  }
  return result;
}
function resources(previous){
  const records=requests.slice(previous).filter(r=>r.status===200);
  return {requestCount:records.length,bytes:records.reduce((n,row)=>n+row.bytes,0),
    vocabulary:records.filter(r=>/vocab-(?:latin|french)-20261231\.json/.test(r.url)).map(r=>({url:r.url,bytes:r.bytes})),
    catalogue:records.filter(r=>/\/content\/(?:catalog\.json|school-update-202609(?:19|26)\/)/.test(r.url))
      .map(r=>({url:r.url,bytes:r.bytes}))};
}
const languagesLink=subject=>'/study/'+subject+'/practise?daily=1&locked=1&year=8&mode=y8vocab&task='+subject+'-vocab';
const vocabCard=page=>page.locator('.lux-practice-view [data-question-id]').first();
const mathsCard=page=>page.locator('#questions article:visible');
const mathsRoute='/study/maths/higher-practice/?daily=1';
const readMaths=async page=>{
  const card=mathsCard(page);
  await card.locator('[data-choice]').first().waitFor();
  assert.equal(await card.locator('[data-choice]').count(),6);
  return card.getAttribute('data-question');
};
async function opening(page,name,route,ready){
  const before=requests.length,start=performance.now();
  assert.equal((await page.goto(origin+route,{waitUntil:'domcontentloaded'})).status(),200);
  const value=await ready(page);
  const ms=round(performance.now()-start);
  await page.waitForLoadState('networkidle');
  return {name,ms,value,...resources(before),...await metrics(page)};
}
async function feedbackAndNext(page,card,answer,next,current,idAttribute){
  const pressed=performance.now();
  await answer();
  const tapMs=round(performance.now()-pressed);
  const feedback=card.locator('.result:visible').first();
  if(idAttribute==='data-question')await feedback.waitFor();
  else await page.getByText(/^(?:Well done!|Correct — watch the accents\.)$/).first().waitFor();
  const feedbackMs=round(performance.now()-pressed);
  await next.waitFor();
  const continued=performance.now();
  await next.tap();
  await page.waitForFunction(({idAttribute,current})=>{
    const el=document.querySelector(idAttribute==='data-question'?'#questions article:not([hidden])':'.lux-practice-view [data-question-id]');
    return el&&el.getAttribute(idAttribute)!==current;
  },{current,idAttribute});
  return {feedbackMs,tapMs,continueMs:round(performance.now()-continued),nextId:await card.getAttribute(idAttribute)};
}
try{
 for(const count of volumes){
  const row={count,measurements:[],errors:[],pageErrors:[]};
  results.push(row);
  const profile=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  const page=await profile.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>row.pageErrors.push(e.message));
  await page.clock.setFixedTime(new Date(instant));
  const logical=JSON.stringify({version:10,state:{
    year:9,today:date,daily:[],dailyLog:{},topicStats:{},formalAttemptLog:history(count),seenCorrect:{},reviews:{}
  }});
  const physical=codecContext.__luxPrimaryProgressCodec.pack(logical);
  assert.equal(codecContext.__luxPrimaryProgressCodec.unpack(physical),logical);
  row.fixture={logicalBytes:Buffer.byteLength(logical),physicalCharacters:physical.length};
  await page.addInitScript(physical=>{
    if(location.hostname!=='127.0.0.1')return;
    if(!localStorage.getItem('sg-phase2-synthetic-fixture')){
      localStorage.setItem('lux-scholar-garden-v1',physical);
      localStorage.setItem('sg-phase2-synthetic-fixture','true');
    }
    globalThis.__phase2ArticleCreations=0;
    const original=document.createElement.bind(document);
    document.createElement=function(tag,...args){
      if(tag.toLowerCase()==='article'&&location.pathname.includes('/higher-practice/'))globalThis.__phase2ArticleCreations++;
      return original(tag,...args);
    };
  },physical);
  try{
    const home=await opening(page,'home:cold','/',async page=>{
      await page.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11);
      return page.evaluate(()=>{
        const state=window.__luxStore.getState();
        return {history:state.formalAttemptLog.length,
          quotas:state.daily.map(t=>[t.id,t.target]),
          grammar:state.daily.find(t=>t.id==='languages-standard').target};
      });
    });
    row.measurements.push(home);
    assert.equal(home.value.history,count);
    assert.equal(home.value.grammar,10);
    for(const subject of ['biology','physics']){
      const ready=async page=>{
        const heading=page.getByRole('heading',{name:new RegExp(subject+' · Practise','i')}).first();
        await heading.waitFor();
        return heading.textContent();
      };
      for(const temperature of ['first','warm'])row.measurements.push(await opening(page,
        subject+':'+temperature,'/study/'+subject+'/practise/',ready));
    }
    for(const subject of languages){
      const card=vocabCard(page);
      const ready=async page=>{
        await vocabCard(page).waitFor();
        return vocabCard(page).getAttribute('data-question-id');
      };
      const first=await opening(page,subject+':first',languagesLink(subject),ready);
      row.measurements.push(first);
      const question=questionBank.get(first.value);
      assert(question?.answer?.accepted?.[0],first.value);
      await card.getByRole('textbox').fill(question.answer.accepted[0]);
      const response=await feedbackAndNext(page,card,()=>page.locator('.lux-practice-view button[type=submit]').first().tap(),
        page.locator('.lux-practice-view [data-lux-quiz-next]').first(),first.value,'data-question-id');
      row.measurements.push({name:subject+':response',...response});
      const warm=await opening(page,subject+':warm',languagesLink(subject),ready);
      row.measurements.push(warm);
      assert.equal(warm.value,response.nextId,subject+' deterministic continuation');
    }
    const maths=await opening(page,'maths:first',mathsRoute,readMaths);
    row.measurements.push(maths);
    const card=mathsCard(page);
    const answer=async()=>card.locator('[data-choice="'+await card.getAttribute('data-correct')+'"]').tap();
    const response=await feedbackAndNext(page,card,answer,page.locator('#next'),maths.value,'data-question');
    row.measurements.push({name:'maths:response',...response});
    const warm=await opening(page,'maths:warm',mathsRoute,readMaths);
    row.measurements.push(warm);
    assert.equal(warm.value,response.nextId);
    if(engineName==='chromium'||typeof profile.setOffline==='function'){
      await profile.setOffline(true);
      const networkBlocked=await page.evaluate(async()=>{
        try{await fetch('/'+Date.now()+'.no-cache',{cache:'no-store'});return false;}catch{return true;}
      });
      assert(networkBlocked,'Offline fixture should block uncached resources');
      const offline=await feedbackAndNext(page,card,answer,page.locator('#next'),warm.value,'data-question');
      row.measurements.push({name:'maths:offline-response',...offline,networkBlocked});
    }
  }catch(error){
    row.errors.push(error.message);
    console.log(variant,engineName,count,'FAILED',error.message.split('\n')[0]);
  }finally{
    console.log(variant,engineName,count,row.measurements.map(m=>m.name+'='+(m.ms??m.feedbackMs)).join(' '));
    await profile.close();
  }
 }
}finally{
 await browser.close();
 host.close();
}
fs.writeFileSync(new URL('operations-'+variant+'-'+engineName+(onlyVolume?'-'+onlyVolume:'')+(tag?'-'+tag:'')+'.json',import.meta.url),
  JSON.stringify(results,null,2)+'\n');
if(results.some(row=>row.errors.length||row.pageErrors.length))process.exitCode=1;
