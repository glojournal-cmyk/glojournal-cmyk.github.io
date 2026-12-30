import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
const root=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(name.endsWith('/'))name+='index.html';
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep))throw Error('outside root');
  const served=fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
  res.writeHead(200,{'content-type':mime[path.extname(served)]||'application/octet-stream','cache-control':'no-store'});
  res.end(fs.readFileSync(served));
 }catch{res.writeHead(404);res.end('Not Found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=process.env.QA_BASE_URL||'http://127.0.0.1:'+server.address().port;
const date='2026-12-12',today='2026-12-13';
const snapshot=page=>page.evaluate(date=>{
 const s=window.__luxStore.getState();
 return {row:s.dailyLog?.[date]||null,today:s.today,daily:s.daily.map(t=>[t.id,t.target,t.progress,!!t.done,t.assignedTopic,t.href]),xp:s.xp,mp:s.mp,attempts:(s.formalAttemptLog||[]).length};
},date);
async function ready(page){
 await page.waitForFunction(today=>{
  const s=window.__luxStore?.getState();
  return window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false&&s.today===today&&s.daily?.length===11&&s.daily.every(t=>t.planDate===today);
 },today,{timeout:60000});
}
async function openRecovery(page){
 const control=page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'});
 await control.waitFor({state:'visible',timeout:15000});
 // Exercise a real press with a scheduled Home repaint between down/up.
 // Do not retry a missed opening or mask the failure with a DOM click.
 // Force a genuine visible-state repaint before the press. The exact
 // navigation node must remain connected, not just be re-created.
 await page.evaluate(async()=>{
   const root=document.getElementById('lux-rpg-live-home'),nav=root.querySelector('.rpg-nav-live');
   const button=nav.querySelector('[data-lux-open-recovery]'),oldRail=root.querySelector('.rpg-rail-live');
   const store=window.__luxStore,xp=store.getState().xp;
   store.setState({xp:xp+1});
   try{
     const deadline=performance.now()+5000;
     while(root.querySelector('.rpg-rail-live')===oldRail&&performance.now()<deadline)await new Promise(resolve=>requestAnimationFrame(resolve));
     if(root.querySelector('.rpg-rail-live')===oldRail)throw Error('Expected visible Home repaint did not occur');
     if(!button.isConnected||nav!==root.querySelector('.rpg-nav-live')||button!==nav.querySelector('[data-lux-open-recovery]'))throw Error('Recovery nav was detached by Home repaint');
   }finally{store.setState({xp});}
 });
 await control.tap();
 await page.locator('#lux-recovery-date').waitFor({state:'visible',timeout:15000});
 await page.locator('#lux-recovery-date').selectOption(date);
}
try{
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:process.env.ORIENTATION==='portrait'?{width:834,height:1194}:{width:1194,height:834},hasTouch:true,isMobile:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  await context.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  let page;const errors=[];
  async function reopen(route='/'){if(page)await page.close();page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date(today+'T12:00:00Z'));await page.goto(origin+route,{waitUntil:'domcontentloaded'});await ready(page);}
  try{
   await reopen();
   await page.evaluate(({date})=>{
     const tasks=[
      {id:'weakness-review',title:'Quick Rules evidence hold fixture',dailyV3:true,planDate:date,planVersion:3,target:10,progress:9,done:false,assignedSubject:'french',assignedYear:8,assignedTopic:'fr-y8-s01-quick-rules',href:'/study/french/practise?daily=1&locked=1&year=8&mode=weak&task=weakness-review&topic=fr-y8-s01-quick-rules'},
      {id:'french-vocab',title:'French vocab evidence hold fixture',dailyV3:true,vocabSplit:true,correctOnlyEvidence:true,planDate:date,planVersion:3,target:30,progress:12,done:false,href:'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab'}
     ];
     const store=window.__luxStore,state=store.getState();
     store.setState({dailyLog:{...state.dailyLog,[date]:{date,tasks,total:2,done:0,complete:false}},formalAttemptLog:(state.formalAttemptLog||[]).filter(e=>e.day!==date)});
   },{date});
   await reopen();await openRecovery(page);
   const baseline=await snapshot(page);
   const key='lux-french-separate-reassessment-v1';
   const ledger=()=>page.evaluate(()=>['lux-v3-practice-recovery-plans-v1','lux-v3-vocab-recovery-plans-v1'].map(k=>localStorage.getItem(k)));
   const beforePlans=await ledger();
   for(const [id,title,count] of [['weakness-review','Quick Rules evidence hold fixture',15],['french-vocab','French vocab evidence hold fixture',35]]){
    const source=await page.evaluate(async({date,id})=>{
      const {reassessmentQuestions}=await import('/assets/v3-french-separate-reassessment-20261213.js');
      const task=window.__luxStore.getState().dailyLog[date].tasks.find(t=>t.id===id);
      const pool=id==='french-vocab'?await (await import('/assets/daily-v3-vocab-recovery-pool-20261206.js')).loadV3VocabRecoveryPool('french',date):undefined;
      const bank=id==='weakness-review'?await (await fetch('/content/topics/fr-y8-s01-quick-rules.json')).json():undefined;
      return reassessmentQuestions({task,pool,bank}).map(r=>({slot:r.slot,format:r.question.format,answer:r.question.answer.accepted[0]}));
    },{date,id});
    assert.equal(source.length,count);
    const item=()=>page.locator('#lux-recovery-quests .lux-recovery-item').filter({hasText:title});
    const open=async()=>{
      await item().waitFor({state:'visible',timeout:30000});
      if(id==='french-vocab')await item().getByRole('button',{name:'Prepare or continue french vocabulary Recovery',exact:true}).tap();
      const b=item().getByRole('button',{name:'Start or continue separate French reassessment',exact:true});
      await b.waitFor({state:'visible',timeout:90000});await b.tap();
    };
    const area=()=>item().locator('[data-lux-french-reassessment]');
    await open();
    for(let n=0;n<count;n++){
      const q=source[n];
      if(q.format==='mc_single')await area().getByRole('button',{name:q.answer,exact:true}).tap({timeout:45000});
      else{
        const input=area().getByLabel('Reassessment answer',{exact:true});
        await input.waitFor({state:'visible',timeout:45000});await input.fill(q.answer);
        await area().getByRole('button',{name:'Check reassessment answer',exact:true}).tap();
      }
      await area().getByRole('status').filter({hasText:/^Correct\./}).waitFor({state:'visible',timeout:45000});
      const record=await page.evaluate(({key,date,id})=>JSON.parse(localStorage.getItem(key))[date+'|'+id],{key,date,id});
      assert.equal(record.answers.length,n+1);assert.equal(record.answers.at(-1).slot,q.slot);assert.equal(record.answers.at(-1).correct,true);
      if(n===3){await reopen();await openRecovery(page);await open()}
      else await area().getByRole('button',{name:'Continue reassessment',exact:true}).tap();
    }
    await area().getByText('Separate reassessment passed. Original record unchanged.',{exact:true}).waitFor({state:'visible'});
    assert.deepEqual(await snapshot(page),baseline);assert.deepEqual(await ledger(),beforePlans);
    await reopen();await openRecovery(page);await open();
    await area().getByText('Separate reassessment passed. Original record unchanged.',{exact:true}).waitFor({state:'visible'});
    assert.deepEqual(await snapshot(page),baseline);
    console.log('FRENCH_REASSESSMENT_PASS',id,count,engine.name());
   }
   // Exercise the real application export/import transaction, not only helpers.
   const result=await page.evaluate(async()=>{
     const store=window.__luxStore,key='lux-french-separate-reassessment-v1';
     const before=localStorage.getItem(key);
     const exported=JSON.parse(store.getState().exportProgress());
     if(JSON.stringify(exported.v3RecoveryPlans.frenchReassessment)!==before)throw Error('Export omitted reassessment evidence');
     localStorage.removeItem(key);
     const restored=store.getState().importProgress(JSON.stringify(exported));
     if(!restored?.ok||localStorage.getItem(key)!==before)throw Error('Actual import did not restore reassessments: '+JSON.stringify(restored));
     const older=structuredClone(exported);delete older.v3RecoveryPlans.frenchReassessment;
     if(!store.getState().importProgress(JSON.stringify(older))?.ok||localStorage.getItem(key)!==before)throw Error('Legacy import erased reassessments');
     const conflict=structuredClone(exported);
     const records=conflict.v3RecoveryPlans.frenchReassessment;
     const record=records[Object.keys(records)[0]];
     record.answers[0].answer='conflicting first answer';
     const rejected=store.getState().importProgress(JSON.stringify(conflict));
     if(rejected?.ok||localStorage.getItem(key)!==before)throw Error('Conflicting import was not refused');
     return {records:Object.keys(records).length,firstAnswers:Object.values(records).reduce((sum,r)=>sum+r.answers.length,0)};
   });
   assert.equal(result.records,2);assert.equal(result.firstAnswers,50);
   console.log('PORTABLE_REASSESSMENT_REAL_STORE_PASS',engine.name(),JSON.stringify(result));
   assert.deepEqual(errors,[]);
  }catch(e){console.error('FRENCH_REASSESSMENT_FAIL',page?.url(),(await page?.locator('body').innerText().catch(()=>''))?.slice(0,7000),errors);throw e}
  finally{await context.close();await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
