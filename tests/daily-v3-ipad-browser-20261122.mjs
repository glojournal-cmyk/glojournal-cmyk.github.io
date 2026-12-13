import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
// Use the actual released academic manifest, including hash-pinned Science Standard B.
const standardKeys=new Map([...V3_APPROVED.languageGrammar.latin,...V3_APPROVED.languageGrammar.french,...V3_APPROVED.year9Standard]
 .filter(topic=>topic.academicQA==='approved'&&topic.taughtVerified===true)
 .flatMap(topic=>topic.concepts.flatMap(q=>q.ids.map(id=>[topic.subject+'|'+topic.topicId+'|'+id,q]))));
const root=process.cwd(), out='test-results/daily-v3-ipad';
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml',
 '.jpg':'image/jpeg','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{
 try{
  let relative=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(relative==='/__saved_chromatography_fixture__'){res.writeHead(200,{'content-type':'text/html','cache-control':'no-store'});res.end('<!doctype html><title>Isolated synthetic fixture</title>');return;}
  if(relative.endsWith('/'))relative+='index.html';
  const target=path.resolve(root,'.'+relative);
  if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  const file=fs.statSync(target).isDirectory()?path.join(target,'index.html'):target;
  const data=fs.readFileSync(file);
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});
  res.end(data);
 }catch{res.writeHead(404);res.end('not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const day='2026-12-11',report=[];
const watchedJSON = [
  {path:'/content/topics/chem-y9-c1.json',id:'chem-y9-c1',field:'topicId'},
  {path:'/content/topics/chem-y9-c3.json',id:'chem-y9-c3',field:'topicId'},
  {path:'/assessment/french-school-1.json',id:'french-school-1',field:'id'},
];
function watchJSON(context,phase,events){
  const matched=request=>watchedJSON.some(item=>new URL(request.url()).pathname===item.path);
  context.on('page',page=>{
    page.on('pageerror',error=>{
      if(/access control checks/i.test(error.message||'')){
        events.push({phase,path:'pageerror',failure:error.message});
      }
    });
  });
  context.on('response',response=>{
    if(matched(response.request()))events.push({phase,path:new URL(response.url()).pathname,status:response.status()});
  });
  context.on('requestfailed',request=>{
    if(matched(request))events.push({phase,path:new URL(request.url()).pathname,failure:request.failure()?.errorText||'unknown'});
  });
}
// A stable same-origin browser fetch must actually return and parse the expected
// resource. Navigation-cancelled background requests are logged separately;
// a successful direct probe does not by itself prove every app consumer works.
async function probeJSON(page){
  const checks=await page.evaluate(async resources=>Promise.all(resources.map(async resource=>{
    const response=await fetch(resource.path,{cache:'no-store'});
    const data=await response.json();
    return {path:resource.path,status:response.status,ok:response.ok,
      id:data[resource.field],questionCount:Array.isArray(data.questions)?data.questions.length:0,
      contentType:response.headers.get('content-type')};
  })),watchedJSON);
  for(const [i,check] of checks.entries()){
    assert.equal(check.status,200,check.path+' HTTP status');
    assert.equal(check.ok,true,check.path+' response');
    assert.equal(check.id,watchedJSON[i].id,check.path+' resource identity');
    assert.ok(check.questionCount>0,check.path+' missing questions');
    assert.match(check.contentType||'',/application\/json/i,check.path+' MIME');
  }
  return checks;
}
async function portraitIPad(browser,phase,events){
 const context=await browser.newContext({viewport:{width:1024,height:1366},deviceScaleFactor:1,
   isMobile:true,hasTouch:true,timezoneId:'Europe/London'});
 watchJSON(context,phase,events);
 // Exercise the en-CA month/day/year rendering reported on the older iPad.
 // Keep the native timezone conversion, parts and all other locale behaviour.
 await context.addInitScript(()=>{
   const proto=Intl.DateTimeFormat.prototype;
   const format=Object.getOwnPropertyDescriptor(proto,'format');
   Object.defineProperty(proto,'format',{...format,get(){
     if(this.resolvedOptions().locale!=='en-CA')return format.get.call(this);
     return date=>{
       const parts=Object.fromEntries(this.formatToParts(date).map(p=>[p.type,p.value]));
       if(!(parts.year&&parts.month&&parts.day))return format.get.call(this)(date);
       return [parts.month,parts.day,parts.year].join('/');
     };
   }});
 });
 return context;
}
// Reproduce an existing dated, non-overlay Standard B plan with an older
// cached bank missing its approved Repair 16 questions. Synthetic state only.
async function verifySavedChromatographyRefresh(browser,events){
 const context=await portraitIPad(browser,'saved-chromatography',events);
 const date='2026-12-13',topic='chem-y9-c4';
 const bank=JSON.parse(fs.readFileSync(path.join(root,'content/topics',topic+'.json'),'utf8'));
 const approved=V3_APPROVED.year9Standard.find(e=>e.topicId===topic&&!e.scienceStandardB);
 const wanted=['001','002','003','007','008','010','013','014','015','016'].map(n=>topic+'-r16-ch-'+n);
 const concepts=Object.fromEntries(wanted.map(id=>[id,approved.concepts.find(g=>g.ids.includes(id)).conceptId]));
 const task={id:'y8-standard-b',title:'Standard B · Year 9 · Paper chromatography',detail:'Ten approved concepts.',
   href:'/study/chemistry/practise?daily=1&locked=1&year=9&mode=standard&task=y8-standard-b&topic='+topic,
   target:10,progress:0,done:false,xp:15,assignedSubject:'chemistry',assignedTopic:topic,assignedLabel:approved.title,assignedYear:9,
   planDate:date,dailyV3:true,planVersion:3,approvedQuestionIds:wanted,approvedConceptByQuestion:concepts};
 let stale=0,fresh=0;
 try{
   const page=await context.newPage();
   // Bootstrap on the preceding date, then seed on a neutral same-origin
   // page with no running app subscriptions. Never overwrite a vault row
   // already recorded for the test date.
   const prior='2026-12-12';
   await page.clock.setFixedTime(new Date(prior+'T12:00:00Z'));
   await page.goto(base+'/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(d=>window.__luxAppReady&&window.__luxStore?.getState().dailyLog?.[d]?.tasks?.length===11,prior,{timeout:60000});
   const fixture=await page.evaluate(({date,task})=>{
     const state=window.__luxStore.getState();
     if(state.dailyLog?.[date])throw Error('Synthetic target date already exists');
     const tasks=state.daily.map(t=>t.id===task.id?task:{...t,planDate:date,progress:0,done:false});
     return {tasks};
   },{date,task});
   await page.goto(base+'/__saved_chromatography_fixture__');
   await page.clock.setFixedTime(new Date(date+'T12:00:00Z'));
   await page.evaluate(({date,fixture})=>{
     const key='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(key));
     if(!saved?.state||saved.state.dailyLog?.[date])throw Error('Synthetic fixture target date already exists in storage');
     const tasks=fixture.tasks;
     saved.state={...saved.state,today:date,daily:tasks,formalAttemptLog:[],dailyLog:{...saved.state.dailyLog,[date]:{date,tasks,done:0,total:tasks.length,complete:false}}};
     localStorage.setItem(key,JSON.stringify(saved));
   },{date,fixture});
   await context.route('**/content/topics/'+topic+'.json*',async route=>{
     if(new URL(route.request().url()).searchParams.get('v')==='20261213-pinned-bank-retry1'){
       fresh++;return route.fulfill({json:bank});
     }
     stale++;return route.fulfill({json:{...bank,questions:bank.questions.filter(q=>!wanted.includes(q.id))}});
   });
   await page.goto(base+task.href,{waitUntil:'domcontentloaded'});
   try{
     await page.waitForFunction(({date,wanted})=>{
       const state=window.__luxStore?.getState(),t=state?.daily?.find(t=>t.id==='y8-standard-b');
       return window.__luxAppReady&&state?.today===date&&JSON.stringify(t?.approvedQuestionIds)===JSON.stringify(wanted);
     },{date,wanted},{timeout:30000});
     await page.waitForSelector('[data-question-id]',{timeout:45000});
   }catch(error){
     console.error('SAVED_CHROMATOGRAPHY_DIAGNOSTIC '+JSON.stringify({url:page.url(),stale,fresh,
       body:await page.locator('body').innerText().catch(()=>''),state:await page.evaluate(date=>{
         const s=window.__luxStore?.getState();
         return {today:s?.today,live:s?.daily?.find(t=>t.id==='y8-standard-b'),saved:s?.dailyLog?.[date]?.tasks?.find(t=>t.id==='y8-standard-b')};
       },date).catch(()=>null)}));
     throw error;
   }
   const visible=await page.locator('[data-question-id]').first().getAttribute('data-question-id');
   assert.ok(wanted.includes(visible),'Must render an exact original pin');
   assert.ok(stale>0&&fresh>0,'Must exercise both stale and fresh bank requests');
   const saved=await page.evaluate(date=>window.__luxStore.getState().dailyLog[date].tasks.find(t=>t.id==='y8-standard-b'),date);
   assert.deepEqual(saved.approvedQuestionIds,wanted);assert.equal(saved.progress,0);assert.equal(saved.done,false);
   console.log('SAVED_CHROMATOGRAPHY_REFRESH_PASS '+JSON.stringify({stale,fresh,visible}));
 }finally{await context.close()}
}
async function completeVocabFromHome(browser,subject,events){
 const context=await portraitIPad(browser,'vocab-'+subject,events);
 try{
   const page=await context.newPage();
   await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
   await page.goto(base);
   await page.waitForFunction(d=>{const s=window.__luxStore?.getState();return window.__luxAppReady===true&&s?.today===d&&s.daily?.length===11&&s.dailyLog?.[d]?.tasks?.length===11},day,{timeout:60000});
   try{
     await page.getByRole('link',{name:new RegExp('^'+subject+' Vocab','i')}).first().click({timeout:60000});
   }catch(error){
     console.error('VOCAB_HOME_ENTRY_FAILURE',JSON.stringify({subject,url:page.url(),state:await page.evaluate(subject=>{const s=window.__luxStore?.getState();return {today:s?.today,task:s?.daily?.find(t=>t.id===subject+'-vocab'),body:document.body.innerText.slice(0,5000),links:[...document.querySelectorAll('.rpg-quests-live a')].map(a=>({text:a.textContent,href:a.getAttribute('href')}))}},subject)}));
     throw error;
   }
   const card=page.locator('[data-question-id]').first();
   await card.waitFor();
   // Protected Daily drafts reach sessionStorage only after IndexedDB ACK.
   // Require the actual saved assignment before inspecting it, not merely a rendered card.
   await page.waitForFunction(()=>{
     const saved=JSON.parse(sessionStorage.getItem('lux-practice-draft-tab-v2')||'null');
     return Array.isArray(saved?.record?.base)&&saved.record.base.length>0;
   },undefined,{timeout:15000});
   const words=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('lux-practice-draft-tab-v2')).record.base);
   assert.equal(words.length,30);
   assert.equal(words.filter(q=>q._dailyYear9).length,10);
   assert.equal(words.filter(q=>q._dailyYear8&&!q._dailyYear9).length,20);
   assert.equal(new Set(words.map(q=>q._vocabConcept)).size,30);
   const submit=page.getByRole('button',{name:'Submit',exact:true});
   await submit.scrollIntoViewIfNeeded();
   // Capture the actual vocabulary page, not the unrelated Home page from
   // the outer browser runner, if the native touch activation fails.
   await page.evaluate(()=>{
     window.__blankSubmitEvents=[];
     for(const type of ['touchstart','touchend','pointerdown','pointerup','click','submit'])
       document.addEventListener(type,e=>{const b=e.target.closest?.('button,form');window.__blankSubmitEvents.push({type,target:b?.textContent?.trim().slice(0,100),x:e.clientX,y:e.clientY,pointerType:e.pointerType,pointerId:e.pointerId,isPrimary:e.isPrimary,detail:e.detail,hasForm:!!b?.form,sameButton:b===window.__originalBlankButton,touches:e.changedTouches?Array.from(e.changedTouches).map(t=>({id:t.identifier,x:t.clientX,y:t.clientY})):null,prevented:e.defaultPrevented})},true);
   });
   // Reproduce a layout shift during touch activation, rather than retrying
   // with a mouse click. The original button must still handle the tap.
   if(subject==='latin')await submit.evaluate(button=>{
     button.addEventListener('pointerdown',()=>{button.style.transform='translateY(-100px)'},{once:true});
     // Reproduce the Safari trace: delegated touchend never reaches React,
     // while native capture still sees the original connected button.
     // No simulated answer or mouse fallback is allowed.
     button.addEventListener('touchend',e=>e.stopPropagation(),{once:true});

   });
   const blankState=subject=>page.evaluate(subject=>{
     const s=window.__luxStore.getState();
     return {progress:s.daily.find(t=>t.id===subject+'-vocab')?.progress,attempts:(s.formalAttemptLog||[]).length,xp:s.xp,mp:s.mp};
   },subject);
   const beforeBlank=await blankState(subject);
   // The question and editor must survive native touch activation, even
   // if background catalog hydration rerenders the parent route.
   await submit.evaluate(button=>{
     window.__originalBlankButton=button;
     window.__originalBlankEditor=button.form?.querySelector('textarea,input:not([type=hidden])');
   });
   try{
     await submit.tap();
     await page.getByText('Please enter an answer before submitting.',{exact:true}).waitFor();
     assert.deepEqual(await blankState(subject),beforeBlank,'blank touch must never mark or award credit');
     assert.equal(await submit.evaluate(button=>button===window.__originalBlankButton&&button.form?.querySelector('textarea,input:not([type=hidden])')===window.__originalBlankEditor),true,'touch must not remount the frozen vocabulary editor');
     if(subject==='latin')await submit.evaluate(button=>{button.style.transform=''});
   }catch(error){
     const diagnostic=await page.evaluate(()=>({url:location.href,text:document.body.innerText.slice(0,5000),events:window.__blankSubmitEvents,editor:[...document.querySelectorAll('main textarea,main input:not([type=hidden])')].map(e=>({value:e.value,disabled:e.disabled})),buttons:[...document.querySelectorAll('button')].filter(e=>e.textContent.trim()==='Submit').map(e=>{const r=e.getBoundingClientRect();return {disabled:e.disabled,rect:{x:r.x,y:r.y,width:r.width,height:r.height},hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,300)}})})).catch(()=>null);
     console.error('VOCAB_BLANK_TOUCH_FAILURE',JSON.stringify({subject,diagnostic}));
     await page.screenshot({path:path.join(out,'blank-submit-'+subject+'-failure.png'),fullPage:true}).catch(()=>{});
     throw error;
   }
   assert.equal(await card.getAttribute('data-question-id'),words[0].id);
   for(const [index,word] of words.entries()){
     assert.equal(await card.getAttribute('data-question-id'),word.id);
     assert.equal(await page.getByRole('button',{name:'Start a fresh set',exact:true}).count(),0);
     assert.equal(await page.getByText(/Resumed saved practice/).count(),0);
     assert.equal(await page.getByText(/Question.*· step \d/).count(),0);
     const editor=card.locator('textarea:visible,input:not([type=hidden]):visible').first();
     if(index===0)await editor.evaluate(el=>{window.__firstTypedEditor=el;});
     await editor.fill(word.answer.accepted[0]);
     if(index===0){
       assert.equal(await editor.inputValue(),word.answer.accepted[0],'first typed answer must survive editor focus and layout');
       assert.equal(await editor.evaluate(el=>el===window.__firstTypedEditor),true,'typing must not remount the frozen editor');
       await page.getByRole('button',{name:'Submit',exact:true}).tap();
       await card.getByText(/^(Well done!|Correct — watch the accents\.)$/).waitFor();
       await page.waitForFunction(subject=>window.__luxStore.getState().daily.find(t=>t.id===subject+'-vocab')?.progress===1,subject);
     }else await page.getByRole('button',{name:'Submit',exact:true}).click();
     await page.getByRole('button',{name:'Submit',exact:true}).waitFor();
     assert.equal(await page.getByText(/Resumed saved practice/).count(),0);
     assert.equal(await page.getByRole('button',{name:'Start a fresh set',exact:true}).count(),0);
     if(index===29)break;
     await page.getByRole('button',{name:/^Next/}).first().click();
     await page.waitForFunction(id=>document.querySelector('[data-question-id]')?.getAttribute('data-question-id')===id,words[index+1].id);
     if(index===7){
       await page.goto(base);
       await page.locator('.rpg-continue-live').filter({hasText:'Resume saved question'}).click();
       await card.waitFor();
     }
   }
   await page.getByRole('button',{name:'Finish',exact:true}).click();
   await page.getByText('Saved and counted towards today’s tasks',{exact:true}).waitFor();
   await page.getByText('YEAR 7–9 '+subject.toUpperCase()+' VOCABULARY · TODAY',{exact:true}).waitFor();
   await page.goto(base);
   await page.waitForFunction(subject=>window.__luxStore?.getState().daily?.some(t=>t.id===subject+'-vocab'&&t.progress===30),subject);
   const record=await page.evaluate(subject=>{
     const state=window.__luxStore.getState();
     const row=state.dailyLog[state.today];
     const task=row.tasks.find(t=>t.id===subject+'-vocab');
     return [task.progress,task.done,task.vocabSplit,row.done,row.total];
   },subject);
   assert.deepEqual(record,[30,true,true,1,11]);
 }finally{await context.close();}
}
async function verifyStandardRotation(browser,events){
 const context=await portraitIPad(browser,'standard-rotation',events);
 const page=await context.newPage();
 page.setDefaultTimeout(25000);
 const seen=new Set(),days=[];
 try{
   for(let i=0;i<8;i++){
     const date=new Date(Date.UTC(2026,11,12+i,12)),day=date.toISOString().slice(0,10);
     await page.clock.setFixedTime(date);
     await page.goto(base);
     await page.waitForFunction(day=>window.__luxStore?.getState().today===day&&
       window.__luxStore.getState().daily.length===11,day);
     if(i===1){
       await page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery',exact:true}).tap();
       const panel=page.locator('#lux-recovery-quests');
       await panel.locator('select').selectOption(days[0]);
       // Unopened and saved V3 vocabulary stays fail-closed until its own
       // pinned recovery scorer is verified. A missing link is the gate,
       // not a cancelled school-JSON load.
       const french=panel.locator('a[href*="task=french-vocab"]');
       await page.waitForTimeout(400);
       assert.equal(await french.count(),0,'V3 Recovery must not invent a French Vocab assignment');
       await page.getByRole('button',{name:'Close Recovery and return to RPG home'}).tap();
       await page.locator('.rpg-modal-dimmer-live').waitFor({state:'detached'});
       // Both visible Recovery entrypoints must work with a genuine touch.
       // Do not retry an unsuccessful first tap or use an injected DOM click.
       const orb=page.locator('.rpg-orbs-live button[data-lux-open-recovery]');
       await orb.tap();
       await panel.locator('select').selectOption(days[0]);
       await page.waitForTimeout(450);
       assert.equal(await panel.locator('select').isVisible(),true,'opening touch must not immediately dismiss Recovery');
       await page.getByRole('button',{name:'Close Recovery and return to RPG home'}).tap();
       await page.locator('.rpg-modal-dimmer-live').waitFor({state:'detached'});
     }
     const tasks=await page.evaluate(()=>window.__luxStore.getState().daily);
     assert.equal(tasks.reduce((sum,t)=>sum+t.target,0),175);
     const lang=tasks.find(t=>t.id==='languages-standard');
     const standard=tasks.find(t=>t.id==='y8-standard-b');
     assert.equal(standard.assignedYear,9);
     assert.ok(lang.languageSplit&&standard.approvedQuestionIds,day+' needs full approved supply');
     for(const subject of ['latin','french',null]){
       const task=subject?lang:standard,part=subject?lang.languageSplit[subject]:task;
       const ids=part.approvedQuestionIds,slots=part.approvedSlots,target=subject?5:10;
       assert.ok(Array.isArray(ids)&&ids.length>0);
       if(slots){assert.equal(slots.length,target);assert.deepEqual(ids,[...new Set(slots.map(q=>q.questionId))]);}
       else assert.equal(ids.length,target);
       await page.locator('.rpg-quests-live').getByRole('link',{name:subject?
         /^Languages Standard/:/^Standard B/}).click();
       if(subject)await page.locator('#'+subject).click();
       for(let j=0;j<target;j++){
         const card=page.locator('[data-question-id]').first();
         await card.waitFor();
         const id=await card.getAttribute('data-question-id'),slot=await card.getAttribute('data-slot-id');
         const approved=standardKeys.get((subject||task.assignedSubject)+'|'+(subject?part.topicId:task.assignedTopic)+'|'+id);
         assert.ok(ids.includes(id)&&approved,day+' unexpected '+id);
         if(slots){assert.equal(id,slots[j].questionId);assert.equal(slot,slots[j].slotId);}
         const presentation=day+'|'+task.id+'|'+(subject||'')+'|'+(slot||id);
         assert.ok(!seen.has(presentation),day+' duplicate slot '+presentation);seen.add(presentation);
         try{
           if(approved.format==='mc_single'){
             await card.getByRole('button',{name:approved.expectedAnswer,exact:true}).tap();
           }else{
             const editor=card.locator('textarea:visible,input:not([type=hidden]):visible').first();
             assert.ok(typeof approved.expectedAnswer==='string'&&approved.expectedAnswer.trim(),id+' missing approved answer');
             await editor.fill(approved.expectedAnswer);
             assert.equal(await editor.inputValue(),approved.expectedAnswer);
             await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap();
           }
           await page.getByText(/^(Well done!|Correct — watch the accents\.)$/).waitFor();
           if(slots)await page.getByRole('button',{name:'Continue',exact:true}).tap();
           else if(j+1<target){
             await card.getByRole('button',{name:/^Next/}).first().tap();
             await page.waitForFunction(id=>{const next=document.querySelector('[data-question-id]')?.getAttribute('data-question-id');return next&&next!==id;},id);
           }
         }catch(error){
           console.error('STANDARD_ROTATION_FAILURE',JSON.stringify({day,taskId:task.id,subject:subject||task.assignedSubject,id,index:j,format:approved.format,url:page.url(),body:(await page.locator('body').innerText().catch(()=> '')).slice(0,3500)}));
           await page.screenshot({path:out+'/standard-rotation-failure-'+day+'.png'}).catch(()=>{});
           throw error;
         }
       }
       if(slots){
         await page.getByText(subject?/^Language section completed\./:/^Daily task completed\./).waitFor();
         await page.getByRole('link',{name:subject?'Return to Languages Standard':'Return to Daily Tasks',exact:true}).click();
         if(subject)await page.goto(base+'/');
       }else{
         await page.getByRole('button',{name:/^(Finish|Save & continue Daily)$/}).click();
         const home=page.getByRole('link',{name:/^(Today’s journey|← Back to Daily Tasks)$/});
         const celebration=page.locator('#companion-goal-reveal[open]');
         await home.first().waitFor();
         if(await celebration.isVisible())await celebration.getByRole('button',{name:'Skip celebration'}).tap();
         await home.first().click();
       }
       const correct=subject==='latin'?5:10;
       await page.waitForFunction(([id,correct])=>{
         const state=window.__luxStore?.getState();
         const row=state?.dailyLog?.[state.today]?.tasks?.find(t=>t.id===id);
         return state?.daily?.find(t=>t.id===id)?.progress===correct&&row?.progress===correct;
       },[task.id,correct]);
     }
     days.push(day);
   }
   assert.equal(seen.size,160);
   const counts=await page.evaluate(days=>days.map(day=>{
     const row=window.__luxStore.getState().dailyLog[day];
     return [row.total,...['languages-standard','y8-standard-b'].map(id=>row.tasks.find(t=>t.id===id)?.done)];
   }),days);
   assert.deepEqual(counts,days.map(()=>[11,true,true]));
   return {days:days.length,distinctPresentationSlots:seen.size,frenchRecoveryTap:false,v3RecoveryFailClosed:true};
 }finally{await context.close();}
}

async function run(kind,browserType){
 const browser=await browserType.launch({headless:true});
 const jsonResourceEvents=[];
 const context=await portraitIPad(browser,'main',jsonResourceEvents);
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 try{
   await page.clock.install({time:new Date(day+'T12:00:00.000Z')});
   await page.goto(base+'/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__luxStore?.getState&&
     Array.isArray(window.__luxStore.getState().daily)&&
     window.__luxStore.getState().daily.some(t=>t.id==='languages-standard'),null,{timeout:25000});
   await page.waitForFunction(day=>window.__luxStore?.getState()?.dailyLog?.[day]?.total===11,day);
   assert.deepEqual(await page.evaluate(async()=>{
     const date=new Date('2026-12-11T12:00:00Z');
     const display=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',
       month:'2-digit',day:'2-digit'}).format(date);
     const stars=await import('/assets/star-map-state-20261004.js');
     return [display,stars.weekOf(date),window.LuxJourney.day(date)];
   }),['12/11/2026','2026-12-07',day]);
   await page.locator('.rpg-quests-live').getByRole('link',{name:/Latin Vocab/}).waitFor();
   for(const viewport of [{width:1024,height:1366},{width:1366,height:1024}]){
     await page.setViewportSize(viewport);
     const rows=page.locator('.rpg-quests-live [data-daily-quest="true"]');
     assert.equal(await rows.count(),11,'All eleven Daily rows remain present');
     for(const row of await rows.all()){
       const box=await row.boundingBox();
       assert.ok(box&&box.height>=44,kind+' Daily row must be at least 44 CSS px in '+viewport.width+'x'+viewport.height);
     }
   }
   await page.setViewportSize({width:1024,height:1366});
   const jsonResourceProbes=await probeJSON(page);
   const start=await page.evaluate(()=>({today:window.__luxStore.getState().today,
     tasks:window.__luxStore.getState().daily.map(t=>({id:t.id,target:t.target,progress:t.progress,
       assignedYear:t.assignedYear,assignedTopic:t.assignedTopic,assignedSubject:t.assignedSubject,
       href:t.href,supplyBlocked:t.supplyBlocked,languageSplit:t.languageSplit,approvedQuestionIds:t.approvedQuestionIds})),
     xp:window.__luxStore.getState().xp,mp:window.__luxStore.getState().mp,
     historic:JSON.stringify(window.__luxStore.getState().dailyLog||{}),
     recovery:JSON.stringify(window.__luxStore.getState().recoveryTaskByDay||{})}));
   assert.equal(start.today,day,kind+' mocked local calendar');
   assert.equal(start.tasks.length,11,kind+' eleven slots');
   assert.equal(start.tasks.reduce((n,t)=>n+t.target,0),175,kind+' normal target');
   assert.ok(start.tasks.some(t=>t.id==='weakness-review'));
   const std=start.tasks.find(t=>t.id==='y8-standard-b'),lang=start.tasks.find(t=>t.id==='languages-standard');
   assert.equal(std.assignedYear,9,kind+' Standard B must use Year9');
   assert.equal(std.supplyBlocked,undefined,kind+' reviewed Y9 supply should be ready');
   assert.notEqual(lang.supplyBlocked,true,kind+' reviewed Latin/French supply should be ready');
   assert.equal(lang.languageSplit.latin.approvedSlots?.length,5);
   assert.equal(lang.languageSplit.french.approvedSlots?.length,5);
   assert.deepEqual(lang.languageSplit.latin.approvedQuestionIds,[...new Set(lang.languageSplit.latin.approvedSlots.map(q=>q.questionId))]);
   assert.deepEqual(lang.languageSplit.french.approvedQuestionIds,[...new Set(lang.languageSplit.french.approvedSlots.map(q=>q.questionId))]);
   const received=[];
   for(const subject of ['latin','french']){
     const route=new URL('/study/'+subject+'/practise',base);
     for(const [k,v] of Object.entries({daily:'1',locked:'1',year:'8',mode:'standard',
       task:'languages-standard',part:subject,topic:lang.languageSplit[subject].topicId,v3slots:'1'}))route.searchParams.set(k,v);
     await page.goto(route.href,{waitUntil:'domcontentloaded'});
     await page.waitForSelector('[data-question-id]',{timeout:25000});
     const visible=await page.locator('[data-question-id]').first().getAttribute('data-question-id');
     assert.ok(lang.languageSplit[subject].approvedQuestionIds.includes(visible),
       kind+' wrong/unapproved '+subject+' question: '+visible);
     received.push({subject,questionId:visible});
     await page.reload({waitUntil:'domcontentloaded'});
     await page.waitForSelector('[data-question-id]',{timeout:25000});
     const resumed=await page.locator('[data-question-id]').first().getAttribute('data-question-id');
     assert.equal(resumed,visible,kind+' '+subject+' unfinished question must resume, not change on reload');
   }
   await page.goto(base+std.href,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('[data-question-id]',{timeout:25000});
   const year9QuestionId=await page.locator('[data-question-id]').first().getAttribute('data-question-id');
   assert.ok(std.approvedQuestionIds.includes(year9QuestionId),kind+' StandardB unapproved question '+year9QuestionId);
   received.push({subject:'year9-standard-b',questionId:year9QuestionId});
   await page.goto(base+'/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11,null,{timeout:25000});
   const saved=await page.evaluate(()=>({xp:window.__luxStore.getState().xp,
      mp:window.__luxStore.getState().mp,history:JSON.stringify(window.__luxStore.getState().dailyLog||{}),
      recovery:JSON.stringify(window.__luxStore.getState().recoveryTaskByDay||{}),
      tasks:window.__luxStore.getState().daily.map(t=>({id:t.id,assignedTopic:t.assignedTopic,assignedYear:t.assignedYear}))}));
   assert.equal(saved.xp,start.xp,'Opening unsubmitted questions must not award XP');
   assert.equal(saved.mp,start.mp,'Opening unsubmitted questions must not award MP');
   assert.deepEqual(JSON.parse(saved.history),JSON.parse(start.historic),'Opening an assignment must preserve all dated records');
   assert.equal(saved.recovery,start.recovery,'No Recovery mutation merely from opening');
   assert.equal(saved.tasks.find(t=>t.id==='y8-standard-b').assignedTopic,std.assignedTopic);
   for(const subject of ['latin','french'])await completeVocabFromHome(browser,subject,jsonResourceEvents);
   const standardRotation=await verifyStandardRotation(browser,jsonResourceEvents);
   await verifySavedChromatographyRefresh(browser,jsonResourceEvents);
   const accessErrors=[...errors,...jsonResourceEvents.map(event=>event.failure||'')].filter(message=>/access control checks/i.test(message));
   assert.deepEqual(accessErrors, [], kind+' school JSON must not be reported as access-control failures');
   const status={kind,passed:true,standardRotation,vocabResumedAndCounted:['latin','french'],day,received,appOpened:true,
     manuscript:'Both Language subjects and Year 9 Standard B opened on the real app',
     jsonResourceProbes,jsonResourceEvents,errors:errors.slice(0,10)};
   report.push(status);
   await page.screenshot({path:out+'/'+kind+'-daily-plan.png',fullPage:true});
   console.log('V3_IPAD_BROWSER '+JSON.stringify(status));
 }catch(e){
   const failure={kind,passed:false,reason:String(e),jsonResourceEvents,errors:errors.slice(0,12),
     url:page.url(),text:(await page.locator('body').innerText().catch(()=>''))?.slice(0,1600)};
   report.push(failure);
   try{await page.screenshot({path:out+'/'+kind+'-failure.png',fullPage:true})}catch{}
   console.error('V3_IPAD_BROWSER_FAIL '+JSON.stringify(failure));
   throw e;
 }finally{await context.close();await browser.close();}
}
try{
 for(const [name,engine] of [['chromium-ipad',chromium],['webkit-ipad',webkit]])await run(name,engine);
}finally{
 fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
 await new Promise(resolve=>server.close(resolve));
}
