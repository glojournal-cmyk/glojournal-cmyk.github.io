import { createServer } from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const root=process.cwd();
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",
 ".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",
 ".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",
 ".webp":"image/webp",".woff2":"font/woff2",".ico":"image/x-icon"};
const server=createServer((req,res)=>{
 try{
  const url=new URL(req.url,"http://localhost");
  let name=decodeURIComponent(url.pathname);
  if(name.endsWith("/"))name+="index.html";
  const target=path.resolve(root,"."+name);
  if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
  const stat=fs.statSync(target);
  const resolved=stat.isDirectory()?path.join(target,"index.html"):target;
  const data=fs.readFileSync(resolved);
  res.writeHead(200,{"content-type":mime[path.extname(resolved)]||"application/octet-stream",
   "cache-control":"no-store"});res.end(data);
 }catch{res.writeHead(404);res.end("Not Found")}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
try{for(const launcher of [chromium,webkit]){const browser=await launcher.launch({headless:true});try{
 const errors=[];
 async function newLegacyPage(){
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width:834,height:1112},timezoneId:'Europe/London'});
  await p.context().route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort())
  await p.context().routeWebSocket('**/*',s=>s.close())
  // This is the V2 historical Recovery suite; test both legacy days
  // deterministically even after the V3 launch date.
  await p.clock.setFixedTime(new Date('2026-12-06T12:00:00Z'));
  p.on('pageerror',e=>errors.push(e.message));
  return p;
 }
 let page=await newLegacyPage();
 async function visit(url){
  await page.waitForLoadState('networkidle');
  await page.goto(url,{waitUntil:'networkidle'});
  // The current Garden Home intentionally overlays (and hides) the original
  // React Home. This suite validates the original durable Backup/Recovery
  // engine, while dedicated RPG tests validate the visible Garden entry.
  if(new URL(url).pathname==='/'){
    await page.waitForFunction(()=>window.__luxAppReady===true);
    await page.addStyleTag({content:`
      .rpg-home-live{display:none!important}
      html.lux-rpg-live-active body > .paper-wash{visibility:visible!important}
      html.lux-rpg-live-active,html.lux-rpg-live-active body{height:auto!important;overflow:auto!important}
    `});
  }
}await visit(base+'/');await page.waitForFunction(()=>window.__luxAppReady===true);
 // Recovery now lives in the 30-day record modal, not the retired
 // #lux-recovery-date dropdown. Check the actual production interface.
 const unopened=await page.evaluate(async()=>{
  const {C:store,Ut:day}=await import([...document.scripts].find(s=>s.src.includes('/assets/index-BLVOhKhN.js')).src);
  const date=new Date(Date.parse(day()+'T12:00:00Z')-86400000).toISOString().slice(0,10);
  const log={...store.getState().dailyLog};delete log[date];
  store.setState({dailyLog:log,dailyVocabByDay:{},formalAttemptLog:[],recoveryVocabByDay:{},recoveryAwarded:{}});
  return date;
 });
 const dailyBefore=await page.evaluate(async()=>{
  const {C:store}=await import([...document.scripts].find(s=>s.src.includes('/assets/index-BLVOhKhN.js')).src);
  return JSON.stringify(store.getState().daily);
 });
 await page.evaluate(()=>window.__luxOpenDailyRecord());
 await page.locator('.lux-record-sheet[role="dialog"]').waitFor({state:'visible'});
 assert.equal(await page.locator('.lux-record-dot').count(),30);
 // The previous calendar day is the second-to-last date.
 await page.locator('.lux-record-dot').nth(28).click();
 assert.match(await page.locator('.lux-record-detail').innerText(),/Recovery replacement plan|Not finished/);
 const links=page.locator('.lux-record-detail a.lux-record-recovery');
 assert.equal(await links.count(),10,'unopened day must offer ten actual recovery routes');
 const french=page.locator('.lux-record-detail a.lux-record-recovery[href*="task=french-vocab"]');
 assert.equal(await french.count(),1,'French recovery must be a distinct assigned route');
 assert.ok((await french.getAttribute('href')).includes('recover='+unopened));
 await french.click();
 await page.waitForURL(url=>url.pathname.includes('/study/french/practise')&&url.searchParams.get('recover')===unopened);
 await page.waitForFunction(()=>window.__luxAppReady===true);
 const created=await page.evaluate(async date=>{
  const {C:store}=await import([...document.scripts].find(s=>s.src.includes('/assets/index-BLVOhKhN.js')).src);
  return {record:store.getState().dailyLog[date],today:JSON.stringify(store.getState().daily)};
 },unopened);
 assert.equal(created.record.tasks.length,10);
 assert.equal(created.record.done,0);
 assert.equal(created.record.recoveryFallback,true);
 // Route hydration may reconstruct today's task presentation; it must not
 // erase already-earned current-day progress on any task that survives.
 const beforeTasks=JSON.parse(dailyBefore),afterTasks=JSON.parse(created.today);
 for(const before of beforeTasks.filter(t=>Number(t.progress)>0)){
  const after=afterTasks.find(t=>t.id===before.id);
  assert.ok(after&&Number(after.progress)>=Number(before.progress),
   'recovery navigation must preserve earned progress for '+before.id);
 }
 const restored=await page.evaluate(async date=>{
  const {C:store}=await import([...document.scripts].find(s=>s.src.includes('/assets/index-BLVOhKhN.js')).src);
  const today=JSON.stringify(store.getState().daily);
  for(let i=0;i<30;i++)store.getState().recordDailyVocabAttempt('french','unopened-'+i,true);
  return {row:store.getState().dailyLog[date],unchanged:today===JSON.stringify(store.getState().daily)};
 },unopened);
 assert.equal(restored.row.done,1);
 assert.equal(restored.row.total,10);
 assert.equal(restored.row.complete,false);
 assert.equal(restored.unchanged,true);
 await visit(base+'/');await page.waitForFunction(()=>window.__luxAppReady===true);
 const persisted=await page.evaluate(async date=>{
  const {C:store}=await import([...document.scripts].find(s=>s.src.includes('/assets/index-BLVOhKhN.js')).src);
  return store.getState().dailyLog[date];
 },unopened);
 assert.equal(persisted.tasks.find(t=>t.id==='french-vocab').recovered,true);
 // Start the independent two-date scenario in a clean browser context.
 // Rewriting only dailyLog cannot remove the prior scenario's durable
 // receipts, in-memory best-history merge or IndexedDB backups. A new
 // context avoids impossible synthetic history without weakening assertions.
 // No application storage or real learner records are cleared.
 await page.close();
 page=await newLegacyPage();
 await visit(base+'/');await page.waitForFunction(()=>window.__luxAppReady===true);
 const dates=await page.evaluate(async()=>{const {C:store,Ut:day}=await import([...document.scripts].find(script=>script.src.includes('/assets/index-BLVOhKhN.js')).src);const today=day(),date=n=>new Date(Date.parse(today+'T12:00:00Z')-n*86400000).toISOString().slice(0,10),a=date(1),b=date(2);const prev=store.getState();
 const logs={...prev.dailyLog};
 // Isolate synthetic unfinished days from the earlier part of THIS test,
 // where French Recovery was deliberately completed for day a. A 20/30
 // fixture must not coexist with 30 verified same-date answers, since the
 // production UI correctly suppresses a link once 30/30 is proven.
 const dailyVocabByDay={...(prev.dailyVocabByDay||{})};
 for(const d of [a,b]){
   logs[d]={date:d,tasks:[
     {id:'french-vocab',target:30,progress:20},
     {id:'latin-vocab',target:30,progress:30}
   ]};
   delete dailyVocabByDay[d];
 }
 const formalAttemptLog=(prev.formalAttemptLog||[]).filter(x=>![a,b].includes(x?.day));
 store.setState({dailyLog:logs,dailyVocabByDay,formalAttemptLog,
   recoveryVocabByDay:{},recoveryAwarded:{}});
 return [a,b]});
 // Open the current 30-day modal and exercise each historical date.
 await page.evaluate(()=>window.__luxOpenDailyRecord());
 await page.locator('.lux-record-sheet').waitFor({state:'visible'});
 for(const date of dates){
  const index=await page.evaluate(async target=>{
   const {Ut:day}=await import([...document.scripts].find(x=>x.src.includes('/assets/index-BLVOhKhN.js')).src);
   const today=day();
   return 29-Math.round((Date.parse(today+'T12:00:00Z')-Date.parse(target+'T12:00:00Z'))/86400000);
  },date);
  await page.locator('.lux-record-dot').nth(index).click();
  // The 30-day record redraws its entire dot/list DOM on store updates.
  // Wait for the clicked calendar date to own the selected state before
  // inspecting that day's links; a prior day's detail may still be visible.
  await page.waitForFunction(i=>document.querySelectorAll('.lux-record-dot')[i]
    ?.classList.contains('is-selected')===true,index);
  const detail=page.locator('.lux-record-detail');
  assert.ok(await detail.isVisible());
  const proof=await page.evaluate(async target=>{
   const {C:store}=await import([...document.scripts].find(x=>x.src.includes('/assets/index-BLVOhKhN.js')).src);
   return store.getState().dailyLog?.[target]?.tasks?.find(t=>t.id==='french-vocab');
  },date);
  const links=detail.locator('a.lux-record-recovery[href*="task=french-vocab"]');
  // Atomic DOM read: a React/store re-render can detach the anchor between
  // a separate count() and getAttribute(), causing a false 30-second timeout.
  const hrefs=await links.evaluateAll(anchors=>anchors.map(a=>a.getAttribute('href')));
  if(proof?.recovered||proof?.done)assert.deepEqual(hrefs,[],
    'credited task must not be offered again');
  else {
   assert.equal(hrefs.length,1,'uncompleted date must have an actionable recovery link');
   assert.ok(hrefs[0]?.includes('recover='+date),'Recovery must link to the selected missed day');
  }
 }
 await page.locator('.lux-record-close').click();
 // Exercise real recovery scoring independently for both dates; never credit today.
 for(const date of dates){
  await visit(base+'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab&recover='+date);
  await page.waitForFunction(()=>window.__luxAppReady===true);
  const result=await page.evaluate(async target=>{
   const {C:store}=await import([...document.scripts].find(x=>x.src.includes('/assets/index-BLVOhKhN.js')).src);
   const before=store.getState().daily.map(t=>[t.id,t.progress]);
   for(let i=0;i<30;i++)store.getState().recordDailyVocabAttempt('french','recovery-'+target+'-'+i,true);
   const state=store.getState();
   return {done:state.dailyLog[target]?.tasks?.find(t=>t.id==='french-vocab')?.done,
     before,after:state.daily.map(t=>[t.id,t.progress])};
  },date);
  assert.equal(result.done,true,'recovered task must be credited to '+date);
  assert.deepEqual(result.after,result.before,'recovery must not award today');
 }
 await visit(base+'/');await page.waitForFunction(()=>window.__luxAppReady===true);
 await page.evaluate(()=>window.__luxOpenDailyRecord());
 await page.locator('.lux-record-sheet').waitFor({state:'visible'});
 for(const date of dates){
  const saved=await page.evaluate(async target=>{
   const {C:store}=await import([...document.scripts].find(x=>x.src.includes('/assets/index-BLVOhKhN.js')).src);
   const state=store.getState();
   return state.dailyLog?.[target]?.tasks?.find(t=>t.id==='french-vocab');
  },date);
  assert.ok(saved?.recovered||saved?.done,'Recovery credit must persist for '+date);
 }
 assert.deepEqual(errors,[]);console.log(launcher.name(),'backup and two recovery dates passed');await page.close();
 }finally{await browser.close()}}}finally{server.close()}
