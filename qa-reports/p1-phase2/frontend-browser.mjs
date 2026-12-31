import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {assignment} from '../../assets/math-study/higher-daily-20261125.js';

const [engine='chromium',baselinePath='../p1-phase2-baseline']=process.argv.slice(2);
const {chromium,webkit}=createRequire(import.meta.url)(process.env.SG_PLAYWRIGHT_MODULE||'playwright');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
async function serverFor(checkout){
  const root=path.resolve(checkout);
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    let file=path.resolve(root,'.'+pathname);
    if(file!==root&&!file.startsWith(root+path.sep))return res.writeHead(403).end();
    if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html');
    if(!fs.existsSync(file)&&fs.existsSync(file+'.html'))file+='.html';
    if(!fs.existsSync(file))return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return {server,url:'http://127.0.0.1:'+server.address().port};
}
const [baseline,candidate]=await Promise.all([serverFor(baselinePath),serverFor('.')]);
const browser=await ({chromium,webkit})[engine].launch({headless:true,executablePath:process.env.SG_BROWSER_EXECUTABLE});
const checks=[];
async function contextFor(url,day){
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1024,height:768},hasTouch:true,timezoneId:'Europe/London'});
  await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
  const page=await context.newPage();
  await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
  page.setDefaultTimeout(18000);
  const requests=[],errors=[];
  page.on('request',req=>requests.push(req.url().replace(url,'')));
  page.on('pageerror',e=>errors.push(e.message));
  return {context,page,requests,errors};
}
const digest=obj=>createHash('sha256').update(JSON.stringify(obj)).digest('hex');
async function catalogue({url},oldCatalogue=false){
  const {context,page,requests,errors}=await contextFor(url,'2027-01-05');
  try{
    if(oldCatalogue){
      const old=fs.readFileSync(path.join(baselinePath,'content/catalog.json'),'utf8');
      await context.route('**/content/catalog.json',route=>route.fulfill({contentType:'application/json',body:old}));
    }
    await page.goto(url);
    await page.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11);
    await page.waitForLoadState('networkidle');
    const shared=requests.find(p=>p.startsWith('/assets/index-BLVOhKhN.core.js?'));
    assert(shared,'The browser loaded the real course module');
    const opening=requests.slice();
    const result=await page.evaluate(async shared=>{
      const mod=await import(shared);
      const names=['biology','chemistry','english','french','latin','physics'];
      const views=names.flatMap(subject=>[8,9].map(year=>[subject,year,mod.st(subject,year)]));
      const cards=window.__luxStore.getState().daily.map(t=>({
        id:t.id,target:t.target,subject:t.assignedSubject,year:t.assignedYear,href:t.href,
        ids:t.mixedDailySections?.map(part=>part.slots.map(slot=>slot.questionId))
      }));
      const ids=['exam-latin-verbs','exam-chemistry-school','chem-y9-c1','fr-y9-20260919-unit-1-holidays-and-opinions',
        'bio-y8-digestion-absorption'];
      const banks=[];
      for(const id of ids){
        const [a,b]=await Promise.all([mod.at(id),mod.at(id)]);
        if(a!==b||a.topicId!==id||!a.questions.length)throw Error('Bank read required exact reusable payload: '+id);
        banks.push([id,a.subject,a.year,a.questions.map(q=>[q.id,q.conceptId,q.status,q.answer]),Boolean(a.note)]);
      }
      return {views,cards,banks};
    },shared);
    assert.deepEqual(errors,[]);
    const relevant=p=>p.startsWith('/assessment/')||/school-update-202609(?:19|26)/.test(p);
    return {meta:digest(result.views),assignments:digest(result.cards),banks:digest(result.banks),
      catalogueRows:result.views.reduce((n,row)=>n+row[2].length,0),requestsAtHome:opening.filter(relevant),
      requestsAfterUse:requests.slice(opening.length).filter(relevant)};
  }finally{await context.close();}
}
try{
  const base=await catalogue(baseline);
  const target=await catalogue(candidate);
  const fallback=await catalogue(candidate,true);
  for(const result of [target,fallback]){
    assert.equal(result.meta,base.meta,'subjects, topic order, counts and metadata');
    assert.equal(result.assignments,base.assignments,'all eleven Daily assignments retain their scopes and pins');
    assert.equal(result.banks,base.banks,'exam, delta and curriculum released question IDs, keys and notes');
  }
  assert(base.requestsAtHome.length>15);
  assert.equal(target.requestsAtHome.length,0);
  assert(target.requestsAfterUse.some(p=>p.startsWith('/assessment/latin-verbs')));
  assert(target.requestsAfterUse.some(p=>p.includes('runtime-00.txt')));
  assert(fallback.requestsAtHome.length>15);
  checks.push({test:'catalogue, assignment and bank parity with legacy-index fallback',baseline:base,candidate:target,fallback});
  for(const day of ['2026-11-26','2026-12-20','2027-01-05']){
    const {context,page,errors}=await contextFor(candidate.url,day);
    try{
      await page.goto(candidate.url+'/study/maths/higher-practice/?daily=1');
      const card=page.locator('#questions article:visible');
      const first=assignment(day)[0];
      await card.locator('[data-choice="'+first[1]+'"]').waitFor();
      assert.equal(await card.getAttribute('data-question'),first[0]);
      assert.equal(await card.getAttribute('data-correct'),first[1]);
      assert.equal(await card.locator('button[data-choice]').count(),6);
      assert.deepEqual(errors,[]);
      assert.equal(await page.locator('#questions article').count(),1);
      checks.push({test:'original-date Maths player',day,id:first[0],key:first[1]});
    }finally{await context.close();}
  }
  const {context,page,errors}=await contextFor(candidate.url,'2027-01-05');
  try{
    await page.goto(candidate.url+'/study/maths/higher-practice/?topic=math-y9-indices');
    await page.locator('#questions article:visible [data-choice]').first().waitFor();
    assert.equal(await page.locator('#jump option').count(),200);
    await page.getByRole('button',{name:'Next question',exact:true}).tap();
    await page.locator('#questions article:visible').waitFor();
    for(const [view,title] of [['','Revision Notes'],['?view=workbook&unit=1','Workbook'],['?view=mock','Mock Paper']]){
      await page.goto(candidate.url+'/study/physics/thermal/'+view);
      await page.getByRole('heading',{level:1,name:'Thermal Physics '+title}).waitFor();
      await page.locator('main article').first().waitFor();
    }
    assert.deepEqual(errors,[]);
    checks.push({test:'manual Maths navigation and standalone Physics Notes, Workbook and Mock',status:'passed'});
  }finally{await context.close();}
}finally{
  fs.writeFileSync(new URL('frontend-regressions-'+engine+'.json',import.meta.url),JSON.stringify(checks,null,2)+'\n');
  await browser.close();
  baseline.server.close();
  candidate.server.close();
}
console.log(engine,checks.length,'scenarios passed');
