import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
const root=process.cwd(), dir='qa-staging/maths-academic-gate-20261129/';
const bank=JSON.parse(fs.readFileSync(dir+'bank.json','utf8')), schedule=JSON.parse(fs.readFileSync(dir+'schedule.json','utf8'));
const byId=new Map(bank.questions.map(q=>[q.sourceId,q]));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const f=path.resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
  if(!f.startsWith(root+path.sep))throw Error('outside');
  res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});
  res.end(fs.readFileSync(f));
 }catch{res.writeHead(404);res.end('not found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port, results=[];
try{
 for(const [name,engine] of Object.entries({chromium,webkit})){
  const browser=await engine.launch({headless:true});
  try{
   const context=await browser.newContext({viewport:{width:1024,height:1366},isMobile:true,hasTouch:true,timezoneId:'Europe/London'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const route=base+'/study/maths/academic-review/';
   await page.goto(route);assert.equal(await page.locator('#qa-preview').isHidden(),true);
   await page.evaluate(()=>localStorage.setItem('lux-scholar-garden-v1','QA-PRESERVE-SENTINEL'));
   await page.goto(route+'?qa=1&bank=upgraded');
   await page.getByRole('button',{name:'Load latest staged QA preview'}).waitFor();
   let total=0;
   for(const d of schedule.days){
    const rows=d.rows.map(r=>byId.get(r.sourceId));
    await page.locator('select').selectOption(d.day);
    await page.getByRole('button',{name:'Load latest staged QA preview'}).click();
    await page.waitForFunction(id=>window.__mathsQAReviewerState?.().rendered&&document.querySelector('#qa-question').dataset.questionId===id,rows[0].revisionId);
    await context.setOffline(true);
    const inspected=await page.evaluate(rows=>{
     for(const [i,q] of rows.entries()){
      const card=document.querySelector('#qa-question'),buttons=[...card.querySelectorAll('.choice')];
      if(card.dataset.questionId!==q.revisionId||buttons.length!==6)throw Error(q.sourceId);
      for(const b of buttons){const m=b.querySelector('math');if(!m||m.getBoundingClientRect().width<=0||m.getBoundingClientRect().height<=0)throw Error('Invisible '+q.sourceId);}
      const expect=i%2===0;
      buttons.find(b=>(b.dataset.optionId===q.correctOptionId)===expect).click();
      if(card.querySelector('#qa-result').textContent.startsWith('Correct option')!==expect||!buttons.every(b=>b.disabled)||card.querySelectorAll('#qa-solution li').length!==q.workedSolutionSteps.length)throw Error('Bad marking '+q.sourceId);
      card.querySelector('#qa-next').click();
     }
     if(!document.querySelector('#qa-question').hidden)throw Error('Incomplete QA set');
     return window.__mathsQAReviewerState().answers.length;
    },rows);
    assert.equal(inspected,10);total+=inspected;
    await context.setOffline(false);
   }
   assert.equal(total,100);
   await page.route('**/qa-staging/maths-academic-gate-20261129/bank.json',route=>route.fulfill({contentType:'application/json',body:'{"runtimeEligibleCount":200}'}));
   await page.getByRole('button',{name:'Load latest staged QA preview'}).click();
   await page.waitForFunction(()=>document.querySelector('#qa-message').textContent.includes('SHA256 mismatch'));
   assert.equal(await page.locator('#qa-question').isHidden(),true);
   assert.equal(await page.locator('#formal-maths').count(),0);
   assert.deepEqual(await page.evaluate(()=>({value:localStorage.getItem('lux-scholar-garden-v1'),keys:Object.keys(localStorage),session:Object.keys(sessionStorage)})),{value:'QA-PRESERVE-SENTINEL',keys:['lux-scholar-garden-v1'],session:[]});
   assert.deepEqual(errors,[]);
   results.push({browser:name,questions:total,tamperRejected:true,storageUnchanged:true});
   await context.close();
  }finally{await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve));}
console.log('MATHS_ISOLATED_REVIEW '+JSON.stringify(results));
