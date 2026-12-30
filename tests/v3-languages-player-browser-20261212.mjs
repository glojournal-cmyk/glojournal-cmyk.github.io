import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {chromium,webkit} from 'playwright';
import {buildDailyV3,V3_APPROVED} from '../assets/daily-tasks-v3-20261122.js';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
const root=process.cwd(),day='2026-12-12',next='2026-12-13';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer((req,res)=>{
 try{
  let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(name==='/__ordinary_fixture_seed__'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><title>Isolated synthetic fixture</title>');return}
  if(name.endsWith('/'))name+='index.html';
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep))throw Error('outside root');
  const served=fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
  res.writeHead(200,{'content-type':mime[path.extname(served)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(served));
 }catch{res.writeHead(404);res.end('Not Found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
import {prepareLanguagesSlotCandidate} from '../assets/v3-languages-slot-candidate-20261212.js';
const taskId='languages-standard',topicIds={latin:'la-y8-case-functions',french:'fr-y8-s01-quick-rules'};
const latin=V3_ACADEMIC_WHITELIST.latin.find(e=>e.topicId===topicIds.latin);
const prepared=prepareLanguagesSlotCandidate({state:{today:day},day,topicIds,reservations:{ready:true,ids:new Set(latin.concepts.slice(1).flatMap(g=>g.ids)),concepts:new Set()}});
assert.equal(prepared.eligible,true,prepared.reason);
const task={...prepared.task,title:'Languages Standard · Latin 5 + French 5',xp:15,supplyBlocked:false};
const fixture=buildDailyV3({today:day,daily:[],dailyLog:{},formalAttemptLog:[]},[],V3_APPROVED,{}).map(t=>t.id===taskId?task:t);
const answers=new Map();
for(const topic of Object.values(topicIds))for(const q of JSON.parse(fs.readFileSync(path.join(root,'content/topics',topic+'.json'),'utf8')).questions)if(q.answer?.accepted?.length)answers.set(q.id,{format:q.format,correct:q.answer.accepted[0]});
// Visual acceptance: computed colours on the actual painted card, not just CSS source.
async function visual(page,selector,tag){
 const report=await page.locator(selector).first().evaluate(el=>{
  const parse=s=>{const a=s.match(/[\d.]+/g)?.map(Number)||[];return a.length>=3?a:[0,0,0,0]};
  const over=(a,b)=>{const alpha=a[3]??1;return a.slice(0,3).map((v,i)=>v*alpha+b[i]*(1-alpha))};
  const lum=a=>a.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  const bg=n=>{let chain=[];for(let p=n;p;p=p.parentElement)chain.push(parse(getComputedStyle(p).backgroundColor));return chain.reverse().reduce((b,a)=>over(a,b),[8,26,45])};
  const nodes=[...el.querySelectorAll('h1,h2,p,label,textarea,button,a')].filter(n=>n.getBoundingClientRect().width&&n.getBoundingClientRect().height&&getComputedStyle(n).visibility==='visible'&&(!n.disabled));
  return {overflow:document.documentElement.scrollWidth>innerWidth+2,items:nodes.map(n=>({text:(n.textContent||n.tagName).trim().slice(0,90),contrast:ratio(over(parse(getComputedStyle(n).color),bg(n)),bg(n)),height:n.getBoundingClientRect().height,background:getComputedStyle(n).backgroundColor,backgroundImage:getComputedStyle(n).backgroundImage,foreground:getComputedStyle(n).color,control:n.matches('button,a.action,a.btn-primary,textarea')}))};
 });
 assert.equal(report.overflow,false,tag+' horizontal overflow');
 assert.ok(report.items.length>=2,tag+' missing visible text');
 for(const x of report.items){if(x.text==='Check answer'||x.text==='Continue')assert.equal(x.backgroundImage,'none',tag+' expected solid button surface');assert.ok(x.contrast>=4.5,tag+' contrast '+JSON.stringify(x));if(x.control)assert.ok(x.height>=44,tag+' target too small '+JSON.stringify(x))}
 console.log('VISUAL_QA_PASS',tag,JSON.stringify(report));
 fs.mkdirSync('visual-qa',{recursive:true});await page.screenshot({path:'visual-qa/'+tag+'.png',fullPage:true});
}
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  let page=await context.newPage();
  const setup=async(p,date,minute=0)=>p.clock.setFixedTime(new Date(Date.parse(date+'T12:00:00Z')+minute*60000));
  const ready=async p=>p.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
  const stat=()=>page.evaluate(({day,taskId})=>{const s=window.__luxStore.getState();return {task:s.dailyLog?.[day]?.tasks?.find(t=>t.id===taskId),xp:s.xp,mp:s.mp,daily:s.daily.map(t=>[t.id,t.progress,t.done===true,t.target,t.href,t.assignedTopic,t.languageSplit?JSON.stringify(t.languageSplit):null,t.approvedSlots?JSON.stringify(t.approvedSlots):null]),marks:s.formalAttemptLog.filter(e=>e.dailyTaskId===taskId&&(e.day===day&&!e.recoveryFor||e.recoveryFor===day))}},{day,taskId});
  const answer=async(date,i)=>{
   const item=page.locator(date===day?'.lux-practice-view [data-slot-id]':'.pinned-recovery-readable [data-slot-id]').first();await item.waitFor({state:'visible',timeout:30000});
   const q=await item.getAttribute('data-question-id'),slot=await item.getAttribute('data-slot-id'),a=answers.get(q);
   assert.ok(a,'Actual bank answer missing '+q);await setup(page,date,i+1);
   if(a.format==='mc_single')await item.getByRole('button',{name:a.correct,exact:true}).tap();
   else{await item.locator('textarea').fill(a.correct);await item.getByRole('button',{name:'Check answer',exact:true}).tap()}
   await page.getByText('Well done!',{exact:true}).waitFor({state:'visible',timeout:30000});
   if(date===day&&(i===0||i===5)) await visual(page,'.lux-practice-view',engine.name()+'-feedback-'+date+'-'+i);
   return slot;
  };
  try{
   await setup(page,'2026-12-05');await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.goto(origin+'/__ordinary_fixture_seed__');await setup(page,day);
   await page.evaluate(({day,fixture})=>{
    const k='lux-scholar-garden-v1',saved=JSON.parse(localStorage.getItem(k)||'null');if(!saved?.state)throw Error('Missing fixture baseline');
    saved.state={...saved.state,today:day,daily:fixture,formalAttemptLog:[],dailyLog:{...saved.state.dailyLog,[day]:{date:day,tasks:fixture,done:0,total:11,complete:false}}};localStorage.setItem(k,JSON.stringify(saved));
   },{day,fixture});
   await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const initial=await stat();assert.equal(initial.task.approvedLanguageSlotVersion,1);
   await page.evaluate(id=>window.__luxStore.getState().bumpDaily(id,1),taskId);assert.equal((await stat()).task.progress,0);
   const slots=new Set();
   for(const [subject,count] of [['latin',5],['french',2]]){
    await page.goto(origin+task.href,{waitUntil:'networkidle'});
    const link=page.getByRole('link',{name:'Continue '+(subject==='latin'?'Latin':'French'),exact:true});
    const href=await link.getAttribute('href');assert.ok(href.includes('v3slots=1'));
    for(const [width,height] of [[1194,834],[834,1194]]){await page.setViewportSize({width,height});await visual(page,'main',engine.name()+'-launcher-'+subject+'-'+width)}
    await page.setViewportSize({width:1194,height:834});
    await link.tap();
    await page.locator('.lux-practice-view [data-slot-id]').first().waitFor({state:'visible',timeout:30000});
    for(const [width,height] of [[1194,834],[834,1194]]){await page.setViewportSize({width,height});await visual(page,'.lux-practice-view',engine.name()+'-daily-'+subject+'-'+width)}
    await page.setViewportSize({width:1194,height:834});
    for(let i=0;i<count;i++){
     const slot=await answer(day,(subject==='latin'?0:5)+i);assert.ok(!slots.has(slot));slots.add(slot);
     const saved=await stat();assert.equal(saved.task.progress,(subject==='latin'?0:5)+i+1);assert.equal(saved.task.done,false);
     assert.equal(saved.xp,initial.xp);assert.equal(saved.mp,initial.mp);
     await page.getByRole('button',{name:'Continue',exact:true}).tap();
     if(subject==='latin'&&i===2){await page.close();page=await context.newPage();await setup(page,day,i+2);await page.goto(origin+href,{waitUntil:'networkidle'});}
    }
   }
   await page.close();page=await context.newPage();await setup(page,next);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   await page.waitForFunction(d=>window.__luxStore.getState().today===d,next,{timeout:60000});
   assert.equal((await stat()).task.progress,7);
   await page.locator('.rpg-nav-live').getByRole('button',{name:'Recovery'}).click();
   await page.locator('#lux-recovery-date').selectOption(day);
   const card=page.locator('#lux-recovery-quests .lux-recovery-item').filter({has:page.locator('strong',{hasText:'Languages Standard'})});
   await card.getByRole('button',{name:'Prepare fixed Recovery'}).tap();
   const links=card.getByRole('link',{name:/^Continue .+ Recovery/});
   await links.first().waitFor({state:'visible',timeout:30000});
   const urls=await links.evaluateAll(items=>items.map(a=>a.getAttribute('href')));
   assert.equal(urls.length,1);
   const before=(await stat()).daily;
   let i=0;
   for(const href of urls){
    await page.goto(new URL(href,origin).href,{waitUntil:'networkidle'});
    while(i<3){
     const item=page.locator('.pinned-recovery-readable [data-slot-id]').first();
     await page.waitForFunction(()=>document.querySelector('.pinned-recovery-readable [data-slot-id]')||document.body.innerText.includes('Section finished.')||document.body.innerText.includes('Recovery completed'),{},{timeout:30000});
     if(!await item.isVisible())break;
     await answer(next,i++);
     await page.getByRole('button',{name:i===3?'View result':'Continue',exact:true}).tap();
    }
   }
   assert.equal(i,3);
   await page.close();page=await context.newPage();await setup(page,next,20);await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
   const final=await stat();assert.equal(final.task.progress,10);assert.equal(final.task.done,true);assert.equal(final.task.v3RecoveryOriginalCorrect,7);assert.equal(final.task.v3RecoveryExtraSubmitted,0);
   assert.deepEqual(final.daily,before);assert.equal(final.xp,initial.xp);assert.equal(final.mp,initial.mp);
   console.log('LANGUAGES_UI_RECOVERY_PASS',engine.name(),JSON.stringify({originalLatin:5,originalFrench:2,recoveredFrench:3,extras:0,reopened:true}));
  }catch(err){console.error('LANGUAGES_BROWSER_FAIL',engine.name(),page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
 // Real Home issuance from an unissued date, not an injected allocation.
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true}),context=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,timezoneId:'Europe/London',serviceWorkers:'block'});
  const page=await context.newPage();
  try{
   await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
   await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>window.__luxAppReady===true&&window.__luxStore?.persist?.hasHydrated?.()!==false,{},{timeout:60000});
   await page.goto(origin+'/__ordinary_fixture_seed__');
   assert.equal(await page.evaluate(d=>Boolean(JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state.dailyLog?.[d]),day),false);
   await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
   await page.goto(origin+'/',{waitUntil:'networkidle'});
   await page.waitForFunction(d=>{const s=window.__luxStore?.getState();return window.__luxAppReady===true&&s?.today===d&&s.daily?.length===11&&s.dailyLog?.[d]?.tasks?.length===11&&s.daily.every(t=>t.planDate===d)},day,{timeout:60000});
   const state=await page.evaluate(d=>{const s=window.__luxStore.getState();return {daily:s.daily,saved:s.dailyLog[d].tasks}},day);
   assert.equal(state.daily.reduce((n,t)=>n+t.target,0),175);
   const task=state.daily.find(t=>t.id===taskId),saved=state.saved.find(t=>t.id===taskId);
   assert.equal(task.eligibilityVersion,1);
   assert.deepEqual(saved.mixedDailySections,task.mixedDailySections);
   assert.equal(saved.href,task.href);
   assert.equal(task.progress,0);
   assert.deepEqual(task.mixedDailySections.map(x=>[x.subject,x.target,x.slots.length]),[['latin',5,5],['french',5,5]]);
   await page.goto(origin+task.href,{waitUntil:'networkidle'});
   for(const section of task.mixedDailySections){
    const {subject,slots}=section;
    if(subject==='french')await page.getByRole('link',{name:'Continue French',exact:true}).tap();
    const first=page.locator('.lux-practice-view [data-slot-id]').first();
    for(const slot of slots){
     await first.waitFor({state:'visible',timeout:30000});
     assert.equal(await first.getAttribute('data-slot-id'),slot.slotId);
     assert.equal(await first.getAttribute('data-question-id'),slot.questionId);
     const q=JSON.parse(fs.readFileSync(path.join(root,'content/topics',slot.topicId+'.json'),'utf8')).questions.find(q=>q.id===slot.questionId);
     const value=q.answer.accepted[0];assert.ok(value);
     if(q.format==='mc_single')await first.getByRole('button',{name:value,exact:true}).tap();
     else{await first.locator('textarea').fill(value);await first.getByRole('button',{name:'Check answer',exact:true}).tap()}
     await page.getByText('Well done!',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Continue',exact:true}).tap();
    }
    console.log('LANGUAGES_HOME_PASS',engine.name(),JSON.stringify({subject,target:5,generatedByHome:true}));
   }
   await page.waitForFunction(id=>window.__luxStore.getState().daily.find(t=>t.id===id)?.done===true,taskId);
  }catch(err){console.error('LANGUAGES_HOME_FAIL',engine.name(),page.url(),(await page.locator('body').innerText().catch(()=>'' )).slice(0,6000));throw err}
  finally{await context.close();await browser.close()}
 }
}finally{await new Promise(r=>server.close(r))}
