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
const date='2026-12-11',today='2026-12-13';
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
     if(root.querySelector('.rpg-rail-live')===oldRail)throw Error('Expected visible Home repaint did not occur '+JSON.stringify({trace:window._trace,hidden:document.hidden,ready:window.__luxAppReady,now:performance.now(),xp,actual:store.getState().xp,hydrated:store.persist.hasHydrated(),sameRoot:root===document.getElementById('lux-rpg-live-home'),connected:root.isConnected}));
     if(!button.isConnected||nav!==root.querySelector('.rpg-nav-live')||button!==nav.querySelector('[data-lux-open-recovery]'))throw Error('Recovery nav was detached by Home repaint');
   }finally{store.setState({xp});}
 });
 await control.scrollIntoViewIfNeeded();
 const box=await control.boundingBox();assert.ok(box);
 const x=box.x+box.width/2,y=box.y+box.height/2;
 await page.mouse.move(x,y);await page.mouse.down();
 await page.evaluate(()=>window.dispatchEvent(new Event('scholar:pet-changed')));
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.mouse.up();
 await page.locator('#lux-recovery-date').waitFor({state:'visible',timeout:15000});
 await page.locator('#lux-recovery-date').selectOption(date);
}
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:process.env.ORIENTATION==='portrait'?{width:834,height:1194}:{width:1194,height:834},hasTouch:true,isMobile:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  await context.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
  let page;const errors=[];
  async function reopen(route='/'){if(page)await page.close();page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date(today+'T12:00:00Z'));await page.goto(origin+route,{waitUntil:'domcontentloaded'});await ready(page);}
  try{
   await reopen();
   const baseline=await snapshot(page);
   await page.evaluate(async({date,today})=>{
    const {HISTORICAL_FRENCH_RECOVERY_APPROVED:approved}=await import('/assets/historical-french-recovery-approved-20261213.js');
    const {V3_ACADEMIC_WHITELIST}=await import('/assets/daily-v3-approved-content-20261122.js');
    const quick=V3_ACADEMIC_WHITELIST.french.find(e=>e.topicId==='fr-y8-s01-quick-rules');
    const mk=(id,topic,target,mode,progress=0)=>({id,title:id+' · '+topic.title,dailyV3:true,planDate:date,planVersion:3,target,progress,done:false,assignedSubject:'french',assignedYear:8,assignedTopic:topic.topicId,href:'/study/french/practise?daily=1&locked=1&year=8&mode='+mode+'&task='+id+'&topic='+topic.topicId});
    const tasks=[mk('y8-mastery-a',approved[0],20,'mastery'),mk('y8-mastery-b',approved[1],20,'mastery'),mk('y8-standard-a',quick,10,'standard',1)];
    const archived={questionId:quick.concepts[0].ids[0],subject:'french',year:8,topicId:quick.topicId,day:date,at:date+'T12:00:00Z',dailyTaskId:'y8-standard-a',mode:'standard',formal:true,repair:false,correct:true,attemptId:'historical-fixture-original'};
    // Only isolated synthetic evidence. No learner data.
    localStorage.setItem('lux-marked-answer-fallback-v1',JSON.stringify([archived]));
    const store=window.__luxStore,state=store.getState();
    store.setState({dailyLog:{...state.dailyLog,[date]:{date,tasks,total:3,done:0,complete:false}},formalAttemptLog:(state.formalAttemptLog||[]).filter(e=>e.day!==date)});
   },{date,today});
   const row=(await snapshot(page)).row;
   assert.equal(row.tasks.length,3);
   for(const task of row.tasks){
    await reopen();await openRecovery(page);
    const item=page.locator('#lux-recovery-quests .lux-recovery-item').filter({hasText:task.title});
    await item.waitFor({state:'visible',timeout:30000});
    if(task.progress){
     const restore=item.getByRole('button',{name:'Check saved answer evidence',exact:true});
     // Startup may have independently reconciled the exact archive first.
     if(await restore.isVisible())await restore.tap();
    }
    const prepare=item.getByRole('button',{name:'Prepare fixed Recovery',exact:true});
    await prepare.waitFor({state:'visible',timeout:45000});
    if(task===row.tasks[0]){
      // Isolated synthetic duplicate, not the learner's backup. Fail the
      // actual Recovery plan write until the verified duplicate is reclaimed.
      await page.evaluate(async()=>{
        const {AUTO_KEY,putBackup}=await import('/assets/backup-vault-20261011.js?v=20261011-vault2&ux=20261013-corrections2');
        const backup={savedAt:new Date().toISOString(),data:JSON.stringify({app:'lux-scholar-garden',state:{xp:0,daily:[]}})};
        await putBackup(AUTO_KEY,backup);
        localStorage.setItem(AUTO_KEY,JSON.stringify(backup));
        const original=Storage.prototype.setItem;
        window.__qaPlanQuota=0;window.__qaDuplicateKey=AUTO_KEY;window.__qaDuplicateData=backup.data;
        Storage.prototype.setItem=function(key,value){
          if(this===localStorage&&key==='lux-v3-practice-recovery-plans-v1'&&localStorage.getItem(AUTO_KEY)!==null){
            window.__qaPlanQuota++;throw new DOMException('Synthetic quota pressure','QuotaExceededError');
          }
          return original.call(this,key,value);
        };
      });
      // Repaint between touchstart and click, without fabricating credit.
      await prepare.evaluate(el=>{window.__qaRecoveryControl=el});
      await prepare.dispatchEvent('touchstart',{touches:[{identifier:1,clientX:10,clientY:10}],changedTouches:[{identifier:1,clientX:10,clientY:10}]});
      await page.evaluate(()=>{
        const store=window.__luxStore,s=store.getState();
        store.setState({formalAttemptLog:[...s.formalAttemptLog,{attemptId:'qa-nonformal-repaint',day:'2026-12-10',formal:false,correct:false}]});
      });
      await page.waitForTimeout(100);
      assert.equal(await prepare.evaluate(el=>el===window.__qaRecoveryControl),true,'active Recovery tap must retain its control');
      await prepare.dispatchEvent('touchend',{touches:[],changedTouches:[{identifier:1,clientX:10,clientY:10}]});
    }
    await prepare.tap();
    const link=item.getByRole('link',{name:/^Continue french Recovery/i});
    await link.waitFor({state:'visible',timeout:45000});
    const route=await link.getAttribute('href');assert.ok(route);
    if(task===row.tasks[0]){
      const proof=await page.evaluate(async()=>{
        const {readBackup}=await import('/assets/backup-vault-20261011.js?v=20261011-vault2&ux=20261013-corrections2');
        return {failures:window.__qaPlanQuota,localRemoved:localStorage.getItem(window.__qaDuplicateKey)===null,archivePreserved:(await readBackup(window.__qaDuplicateKey))?.data===window.__qaDuplicateData};
      });
      assert.ok(proof.failures>=1);assert.equal(proof.localRemoved,true);assert.equal(proof.archivePreserved,true);
      console.log('RECOVERY_QUOTA_TOUCH_PASS '+engine.name()+' '+JSON.stringify(proof));
    }
    const items=await page.evaluate(({date,id})=>JSON.parse(localStorage.getItem('lux-v3-practice-recovery-plans-v1')||'{}')[date+'|'+id].allocation.items,{date,id:task.id});
    assert.equal(items.length,task.target-task.progress);
    const bank=JSON.parse(fs.readFileSync(path.join(root,'content/topics',task.assignedTopic+'.json'),'utf8'));
    const questions=new Map(bank.questions.map(q=>[q.id,q]));
    await reopen(route);
    for(let i=0;i<items.length;i++){
     const q=items[i],source=questions.get(q.questionId),card=page.locator('.pinned-recovery-readable [data-question-id]').first();
     await card.waitFor({state:'visible',timeout:45000});assert.equal(await card.getAttribute('data-question-id'),q.questionId);
     const answer=source?.answer?.accepted?.[0];assert.ok(answer);
     if(source.format==='mc_single')await card.getByRole('button',{name:answer,exact:true}).tap();
     else{await page.getByLabel('Your answer',{exact:true}).fill(answer);await page.getByRole('button',{name:'Check answer',exact:true}).tap();}
     await page.getByText('Well done!',{exact:true}).waitFor({state:'visible',timeout:45000});
     if(i===2)await reopen(route);
     else await page.getByRole('button',{name:i===items.length-1?'View result':'Continue',exact:true}).tap();
    }
    await page.getByText('Recovery completed · credited to '+date,{exact:true}).waitFor({state:'visible',timeout:45000});
    await reopen();
    await page.waitForFunction(({date,id})=>window.__luxStore.getState().dailyLog?.[date]?.tasks?.find(t=>t.id===id)?.v3RecoveryCompleted===true,{date,id:task.id},{timeout:45000});
    const result=await snapshot(page),finished=result.row.tasks.find(t=>t.id===task.id);
    assert.equal(finished.progress,task.target);assert.equal(finished.v3RecoveryExtraSubmitted,0);assert.deepEqual(result.daily,baseline.daily);assert.equal(result.xp,baseline.xp);assert.equal(result.mp,baseline.mp);
    console.log('HISTORICAL_SCREENSHOT_RECOVERY_PASS',JSON.stringify({id:task.id,topic:task.assignedTopic,original:task.progress,submitted:items.length,credited:finished.progress,reopened:true}));
   }
   assert.deepEqual(errors,[]);
  }catch(e){console.error('HISTORICAL_SCREENSHOT_FAIL',page?.url(),(await page?.locator('body').innerText().catch(()=>''))?.slice(0,7000),errors);throw e}
  finally{await context.close();await browser.close()}
 }
}finally{await new Promise(resolve=>server.close(resolve))}
