import assert from 'node:assert/strict';
import {webkit} from 'playwright';
const origin=process.env.QA_BASE_URL||'https://glojournal-cmyk.github.io',day='2026-12-12';
const browser=await webkit.launch();
const context=await browser.newContext({viewport:process.env.ORIENTATION==='portrait'?{width:834,height:1194}:{width:1194,height:834},hasTouch:true,isMobile:true,timezoneId:'Europe/London',serviceWorkers:'block'});
await context.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());
let page;
async function reopen(url){
 if(page)await page.close();
 page=await context.newPage();
 await page.clock.setFixedTime(new Date(day+'T12:00:00Z'));
 await page.goto(origin+url,{waitUntil:'domcontentloaded'});
}
async function ready(){
 await page.waitForFunction(d=>{const s=window.__luxStore?.getState();return window.__luxAppReady===true&&s?.today===d&&s.daily?.length===11&&s.daily.every(t=>t.planDate===d)&&s.dailyLog?.[d]?.tasks?.length===11},day,{timeout:60000});
}
async function task(id){
 return page.evaluate(id=>{const s=window.__luxStore.getState();return {current:s.daily.find(t=>t.id===id),dated:s.dailyLog?.[s.today]?.tasks?.find(t=>t.id===id),marks:s.formalAttemptLog?.filter(e=>e.day===s.today&&e.dailyTaskId===id&&!e.recoveryFor).length}},id);
}
async function submit(item,q,format){
 const a=q.answer||{},value=a.accepted?.[0]??a.modelAnswer??(a.value!=null?String(a.value)+(a.unit?' '+a.unit:''):null);
 if(format==='mc_single'){
  assert.ok(typeof value==='string','MC missing approved answer');
  const choice=item.getByRole('button',{name:value,exact:true});
  await choice.evaluate(btn=>{
   window.__masteryTouchTrace=[];
   for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend','touchcancel','click']){
    document.addEventListener(type,e=>{
     const t=e.changedTouches?.[0]||e;
     const hit=document.elementFromPoint(t.clientX,t.clientY);
     window.__masteryTouchTrace.push({type,target:e.target?.tagName,text:e.target?.textContent?.trim().slice(0,100),hit:hit?.tagName,hitText:hit?.textContent?.trim().slice(0,100),button:e.target===btn,prevented:e.defaultPrevented});
    },{capture:true,once:true});
   }
  });
  await choice.tap();
  console.log('LIVE_MASTERY_MC_TAP',JSON.stringify({id:q.id,value,events:await choice.page().evaluate(()=>window.__masteryTouchTrace)}));
 }else if(format==='word_tiles'){
  const tiles=item.locator('.mt-5.space-y-3 > div:nth-child(2)');
  assert.ok(typeof value==='string','Tile answer unavailable');
  const tokens=value.split(/\s+/);
  const available=q.stimulus?.tiles||[];
  let parts=tokens.every(t=>available.includes(t))?tokens:Array.from(value.replace(/\s/g,''));
  for(const part of parts)await tiles.getByRole('button',{name:part,exact:true}).filter({visible:true}).first().tap();
  await item.getByRole('button',{name:/^(Submit|Check Answer)$/i}).tap();
 }else if(format==='matching'){
  for(const pair of a.pairs||[]){
   await item.getByRole('button',{name:pair.left,exact:true}).first().tap();
   await item.getByRole('button',{name:pair.right,exact:true}).last().tap();
  }
  await item.getByRole('button',{name:'Submit matches',exact:true}).tap();
 }else if(format==='sorting'){
  const map=a.categoryMap||a.categories||a.mapping;
  assert.ok(map&&typeof map==='object','Sorting source map unavailable');
  for(const [label,category] of Object.entries(map)){
   const row=item.locator('div.flex.flex-col').filter({has:item.getByText(label,{exact:true})}).last();
   await row.getByRole('button',{name:category,exact:true}).tap();
  }
  await item.getByRole('button',{name:/^(Submit|Check Answer)$/i}).tap();
 }else if(format==='diagram_label'){
  for(const [anchor,label] of Object.entries(a.labelMap||{}))await item.locator('label').filter({hasText:anchor}).locator('select').selectOption({label});
  await item.getByRole('button',{name:'Submit labels',exact:true}).tap();
 }else{
  assert.ok(typeof value==='string'&&value.trim(),'No approved text answer for '+q.id+' '+format);
  await item.locator('input:visible:not([type=hidden]),textarea:visible').first().fill(value);
  await item.getByRole('button',{name:/^(Submit|Check answer)$/}).tap();
 }
}
try{
 await reopen('/');await ready();
 for(const id of ['y8-mastery-a','y8-mastery-b']){
  const initial=await task(id),t=initial.current;
  assert.equal(t.target,20);assert.equal(t.progress,0);assert.ok(t.href&&t.assignedTopic);
  console.log('LIVE_MASTERY_ASSIGNMENT',JSON.stringify({id,topic:t.assignedTopic,subject:t.assignedSubject,href:t.href}));
  await reopen(t.href);await ready();
  const bank=await page.evaluate(async topic=>{
   const index=document.querySelector('script[type="module"][src*="index-BLVOhKhN"]')?.src||[...document.querySelectorAll('script[src*="index-BLVOhKhN"]')][0]?.src;
   if(!index)throw Error('Runtime index missing');
   const {at:readTopic,lt:questionsForTopic}=await import(index);
   const b=await readTopic(topic);
   return Object.fromEntries(questionsForTopic(b,{includePreview:true}).map(q=>[q.id,q]));
  },t.assignedTopic);
  const seen=new Set();
  for(let i=0;i<60;i++){
   const before=await task(id);if(before.current.done)break;
   const item=page.locator('.lux-practice-view [data-question-id]').first();
   await item.waitFor({state:'visible',timeout:60000});
   await page.waitForTimeout(300);
   const qid=await item.getAttribute('data-question-id'),q=bank[qid]||bank[qid.split('@')[0]];
   assert.ok(q,'No approved source answer for '+qid);
   const format=await item.getAttribute('data-question-format')||q.format;
   await submit(item,q,format);
   const advance=page.getByRole('button',{name:/^(Next question|Finish|Save & continue Daily|Continue)$/}).last();
   try{await advance.waitFor({state:'visible',timeout:15000})}catch(e){
    console.error('LIVE_MASTERY_STUCK',JSON.stringify(await page.evaluate(()=>({trace:window.__masteryTouchTrace,body:document.body.innerText.slice(0,5000),buttons:[...document.querySelectorAll('.lux-practice-view [data-question-id] button')].map(b=>({text:b.textContent,disabled:b.disabled,rect:b.getBoundingClientRect().toJSON()})),task:window.__luxStore?.getState().daily.find(t=>t.id===new URLSearchParams(location.search).get('task'))}))));
    throw e;
   }
   seen.add(qid);
   await advance.tap();
   await page.waitForFunction(({old,id})=>{const e=document.querySelector('.lux-practice-view [data-question-id]');return !e||e.dataset.questionId!==old||!!window.__luxStore?.getState().daily?.find(t=>t.id===id)?.done},{old:qid,id},{timeout:60000});
   const saved=await task(id);
   console.log('LIVE_MASTERY_STEP',JSON.stringify({id,i:i+1,qid,format,progress:saved.current.progress,done:saved.current.done}));
   if(saved.current.done)break;
   if(i===7){
    await reopen(t.href);await ready();
    const resume=page.getByRole('button',{name:'Continue practice',exact:true});
    if(await resume.isVisible())await resume.tap();
    assert.equal((await task(id)).current.progress,saved.current.progress);
   }
  }
  await reopen('/');await ready();
  const final=await task(id);
  assert.equal(final.current.progress,20);assert.equal(final.current.done,true);
  assert.equal(final.dated.progress,20);assert.equal(final.dated.done,true);
  console.log('LIVE_MASTERY_COMPLETE',JSON.stringify({id,progress:20,distinctQuestionIds:seen.size,reopened:true}));
 }
}catch(e){console.error('LIVE_MASTERY_QA_FAIL',page?.url(),(await page?.locator('body').innerText().catch(()=>''))?.slice(0,6000));throw e}
finally{await context.close();await browser.close()}
