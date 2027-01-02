import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {chromium, webkit} from 'playwright';
import {serve} from '../continuity/loopback.mjs';

const engine = process.argv[2] ?? 'webkit';
const mode = process.argv[3] ?? 'fault';
const historySize = Number(process.argv[4] ?? 0);
const root = path.resolve(process.env.SITE ?? 'staging/public');
const scope = JSON.parse(await readFile('qa/expansion/taught.json', 'utf8'));
const {server, origin} = await serve(root);
const browser = await {chromium, webkit}[engine].launch(engine==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{});
const context = await browser.newContext({hasTouch: true, timezoneId: 'Europe/London',
  viewport: {width: 1194, height: 834}, serviceWorkers: 'block'});
await context.route('**/*', route => new URL(route.request().url()).origin === origin ?
  route.continue() : route.abort());
await context.routeWebSocket('**/*', socket => socket.close());
const current = '.lux-practice-view [data-question-id]';
const problems = [];
const documents = [];
const date = '2027-01-01';
async function pageInContext() {
  const page = await context.newPage();
  await page.addInitScript(()=>{
   const metrics={parse:0,stringify:0,bytes:0,max:0,transactions:[],open:0,slow:[]}
   window.estimate=metrics
   for(const op of ['parse','stringify']){
    const original=JSON[op]
    JSON[op]=function(...args){
     const start=performance.now(),v=original.apply(this,args),n=(op==='parse'?args[0]:v)?.length
     if(n>100000){metrics[op]++;if(performance.now()-start>25)metrics.slow.push([op,n,Math.round(performance.now()-start)])}
     return v
    }
   }
   const set=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){if(this===localStorage){metrics.bytes+=v?.length||0;metrics.max=Math.max(metrics.max,v?.length||0)}return set.call(this,k,v)}
   const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(...a){metrics.open++;return open.apply(this,a)}
   const transaction=IDBDatabase.prototype.transaction
   IDBDatabase.prototype.transaction=function(...a){
    const start=performance.now(),t=transaction.apply(this,a)
    const slot=[t.mode==='readonly'?'r':'w',t.objectStoreNames[0],-1]
    metrics.transactions.push(slot)
    for(const e of ['complete','abort'])t.addEventListener(e,()=>slot[2]=Math.round(performance.now()-start))
    return t
   }
  });

  await page.clock.setFixedTime(new Date(date + 'T12:00:00Z'));
  page.setDefaultTimeout(40000);
  // Test-only telemetry. Do not ignore, cancel or classify away a pageerror.
  // Record resource filenames and phases only, never a URL, query or answer.
  await page.addInitScript(() => {
    const report = (type, event) => {
      const reason = event.reason || event.error || event;
      const el = reason?.target;
      const path = el?.src || el?.href;
      const name = typeof path === 'string' ? new URL(path, location.origin).pathname.split('/').pop() : '';
      if (type === 'error' && !event.error && !path) return;
      console.log('TRACE', JSON.stringify([type, Math.round(performance.now()), document.readyState,
        !!window.__luxAppReady, reason?.type, el?.tagName, name, !!el?._p, el?._p === event.promise,
        reason?.name, reason?.constructor?.name]));
    };
    for (const type of ['pagehide','unhandledrejection','error'])
      window.addEventListener(type, e => report(type,e), true);
  });
  page.on('console', m => { if (m.text().startsWith('TRACE ')) console.log(m.text()) });
  page.on('requestfailed', r => {
    const u=new URL(r.url());
    if(u.origin===origin && ['script','stylesheet','document'].includes(r.resourceType()))
      console.log('CANCELLED_OR_FAILED',r.resourceType(),u.pathname.split('/').pop());
  });
  page.on('pageerror', error => {
    problems.push(error.message);
    console.log('PAGEERROR', error.message);
  });
  page.on('crash', () => problems.push('Browser page crashed'));
  page.on('request', request => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      documents.push(new URL(request.url()).pathname);
    }
  });
  return page;
}
const page = await pageInContext();
const injectFault = mode === 'fault' || mode === 'stage-fault';
if (injectFault) await context.addInitScript(() => {
  const random = Math.random;
  Math.random = () => (new Error().stack ?? '').includes('study._subject.practise-y8fix-20260920.js') ?
    0.3818201 : random();
});
const card = page => page.locator(current).first();
const next = page => page.locator('[data-lux-quiz-next="true"]').first();
const home = async page => {
  const start = performance.now();
  await page.goto(origin, {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => document.querySelectorAll('[data-daily-quest]').length === 11);
  assert.equal(await page.locator('[data-daily-quest]').count(), 11);
  return Math.round(performance.now() - start);
};
const question = async page => {
  const id = await card(page).getAttribute('data-question-id');
  return page.waitForFunction(id => window.LuxPracticeDrafts?.entries()
    .flatMap(([, draft]) => [...draft.base, ...(draft.rr ?? []), ...(draft.pendingRepair ? [draft.pendingRepair] : [])])
    .find(row => row.id === id), id).then(handle => handle.jsonValue());
};
const task = async (page, subject) => {
  const start = performance.now();
  const button = page.locator('[data-daily-quest]').filter({hasText: new RegExp(subject + '.*Vocab', 'i')}).first();
  await button.tap();
  await card(page).waitFor();
  const q = await question(page);
  return {q, ms: Math.round(performance.now() - start)};
};
const answers = async (page, q) => {
  const right = q.answer.accepted[0];
  if (q.format !== 'mc_single') return {right, wrong: 'zz-synthetic-original'};
  const labels = await card(page).getByRole('button').allTextContents();
  const wrong = labels.find(label => q.options.includes(label.trim()) && !q.answer.accepted.includes(label.trim()));
  assert.ok(wrong);
  return {right, wrong: wrong.trim()};
};
const prepareSubmission = async (page, q, given) => {
  if (q.format === 'mc_single') return card(page).getByRole('button', {name: given, exact: true});
  await card(page).locator('input:visible,textarea:visible').first().fill(given);
  return card(page).getByRole('button', {name: /^(Submit|Check answer)$/i}).first();
};
const journal = (page, subject) => page.evaluate(subject => {
  const s = window.__luxStore.getState();
  const rows = (s.formalAttemptLog ?? []).filter(row => row.dailyTaskId === subject + '-vocab');
  const task = s.daily.find(row => row.id === subject + '-vocab');
  return {rows: rows.map(row => [row.attemptId, row.questionId, row.correct]),
    xp: s.xp, rev: s.publisherRev ?? 0, progress: task.progress, done: !!task.done, last: s.publisherLast};
}, subject);
const publish = async (page, q, given) => {
  const search = new URL(page.url()).searchParams;
  assert.equal(search.get('daily'), '1');
  assert.equal(search.get('locked'), '1');
  const button = await prepareSubmission(page, q, given);
  const start = performance.now();
  await button.tap();
  await next(page).waitFor();
  return Math.round(performance.now() - start);
};
const advance = async (page, id) => {
  const start = performance.now();
  await next(page).tap();
  await page.waitForFunction(({selector, id}) => {
    const element = document.querySelector(selector);
    return element && element.dataset.questionId !== id &&
      element.querySelector('button:enabled,input:enabled,textarea:enabled');
  }, {selector: current, id});
  return Math.round(performance.now() - start);
};
async function installFault(page, fault) {
  await page.evaluate(fault => {
    window.testFailureCount = 0;
    if (fault === 'stage') {
      const transaction = IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction = function (...args) {
        if (this.name === 'lux-checked-sittings-v1' && args[1] === 'readwrite') {
          window.testFailureCount++;
          throw Error('Synthetic checked-store write refusal');
        }
        return transaction.apply(this, args);
      };
      return;
    }
    const read = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      const stack = new Error().stack ?? '';
      if (key === 'lux-scholar-garden-v1' && /verifyPracticePeer|commit@.*quiz-session|at commit .*quiz-session/.test(stack)) {
        window.testFailureCount++;
        if (fault === 'missing') return null;
        throw Error('Synthetic primary preflight read failure');
      }
      return read.call(this, key);
    };
  }, fault);
}
try {
  page.on('console',m=>{if(m.text().startsWith('FIRST_'))console.log(m.text())})
  await page.route('**/assets/primary-progress-compact-20261226.js*',async route=>{
   const source=await readFile(root+'/assets/primary-progress-compact-20261226.js','utf8')
   const body=source.replaceAll('projectionFailed=true', 'console.log("FIRST_FAULT",e.name,e.message,String(e.stack).slice(0,800)),projectionFailed=true')
     .replace('async function publishAward(id,identity,store,compute){','async function publishAward(id,identity,store,compute){console.log("FIRST_AWARD",id.split(":")[0],performance.now())')
     .replace('function project(applyId,expected,run){','function project(applyId,expected,run){console.log("FIRST_PROJECT",String(applyId).split(":")[0],performance.now())')
   assert.equal(body.split('FIRST_FAULT').length,4)
   await route.fulfill({contentType:'text/javascript',body})
  })
  await page.goto(origin + '/__fixture');
  const storage = await page.evaluate(async ({scope, historySize}) => {
    localStorage.setItem('sg-study-entry-1', 'confirmed');
    localStorage.setItem('sg-study-source-proof-1', 'synthetic-fixture');
    localStorage.setItem('lux-topic-learning-v1', JSON.stringify(scope));
    if (!historySize) return 0;
    const state = {year: 9, today: '2027-01-01', daily: [], dailyLog: {}, topicStats: {},
      seenCorrect: {}, reviews: {}, xp: 9239, frenchXp: 9239, mp: 147};
    state.formalAttemptLog = Array.from({length: historySize}, (_, i) => ({
      attemptId: 'synthetic-' + i, questionId: 'qa-q' + (i % 2237), correct: i % 4 > 0,
      day: '2026-11-30', dailyTaskId: 'y8-standard-a', at: '2026-11-30T12:00:00Z',
      subject: 'biology', formal: true, padding: 'synthetic '.repeat(37)
    }));
    const data = JSON.stringify({version: 10, state});
    if (historySize > 4000) {
      const frame = document.createElement('iframe');
      document.body.append(frame);
      const empty = frame.contentWindow;
      const script = empty.document.createElement('script');
      empty.__luxPrimaryProgressCodec = null;
      script.src = '/assets/primary-progress-compact-20261226.js?runtime=a168202701010001';
      await new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = reject;
        empty.document.head.append(script);
      });
      localStorage.setItem('lux-scholar-garden-v1', empty.__luxPrimaryProgressCodec.pack(data));
      frame.remove();
    } else localStorage.setItem('lux-scholar-garden-v1', data);
    return localStorage.getItem('lux-scholar-garden-v1').length;
  }, {scope, historySize});
  const fr='fr-y8-s02-weather-activities-and-opinions';
  const bank=JSON.parse(await readFile(root+'/content/topics/'+fr+'.json','utf8')).questions;
  const ask=bank.find(q=>q.id.endsWith('je-surfe-le-net-mc-f2e'));
  const group=bank.filter(q=>q.format==='mc_single'&&q.status==='enabled'&&q.id!==ask.id).slice(0,9)
  group.splice(6,0,ask)
  group[7]=bank.find(q=>q.status==='enabled'&&q.format==='spelling_restore'&&q.answer?.accepted?.length&&!q.answer.reviewOnly&&!q.answer.practiceFeedbackOnly)
  assert.ok(group[7])
  assert.equal(group.length,10)
  const lat=JSON.parse(await readFile(root+'/content/topics/la-y8-perfect-cues.json','utf8')).questions.find(q=>q.id.endsWith('perfect-22-restore'))
  const due='/study/french/practise?daily=1&locked=1&year=8&mode=due&task=due-review&topic='+fr
  await page.addInitScript(({group,lat,due,fr})=>{window.fixture={group,lat,due,fr}},{group,lat,due,fr})
  await page.route('**/assets/daily-tasks-v3-20261122.js*',async r=>{
   const src=await readFile(root+new URL(r.request().url()).pathname,'utf8')
   const code=src.replace('if(!newIssue)return plan;',`plan=plan.map(c=>c.id==='due-review'?{id:'due-review',title:'French · Weather, activities and opinions',dailyV3:true,planDate:day,target:10,assignedSubject:'french',assignedYear:8,assignedTopic:window.fixture.fr,href:window.fixture.due,xp:15,progress:0,done:false,supplyBlocked:false}:c);if(!newIssue)return plan;`)
   await r.fulfill({contentType:'text/javascript',body:code})
  })
  await page.route('**/assets/quiz-session-y8fix-20260920.js*',async r=>{
   const src=await readFile(root+new URL(r.request().url()).pathname,'utf8')
   const code=src.replace('let _=o(e=>e.sound),x=o(e=>e.recordAttempt)',`if(a==='french')n=window.fixture.group.map((q,i)=>({...q,_adaptiveRank:i}));if(a==='latin')n=n.map((q,i)=>i===1?{...q,...window.fixture.lat,format:'typed_exact',answer:{accepted:['cupivit'],mode:'exact'}}:q);let _=o(e=>e.sound),x=o(e=>e.recordAttempt)`)
   assert.ok(code.includes('window.fixture.group'));await r.fulfill({contentType:'text/javascript',body:code})
  })
  const pause=[0,20,70,120,250,450]
  const coldMs = await home(page);
  console.log(JSON.stringify({engine, browser: browser.version(), mode, historySize, fixtureBytes: storage, coldMs}));
  if (mode === 'archive') {
    await page.evaluate(() => window.__luxPrimaryProgressCodec.archiveNow());
    const layout = () => page.evaluate(() => ({
      ...window.__luxPrimaryProgressCodec.archiveInfo(),
      records: window.__luxStore.getState().formalAttemptLog.length
    }));
    const archived = await layout();
    assert.ok(archived.archived > 0);
    assert.equal(archived.records, historySize);
    const archivedColdMs = await home(page);
    assert.deepEqual(await layout(), archived);
    console.log(JSON.stringify({engine, mode, archivedColdMs, archivedRecords: archived.archived}));
  }
  const point=process.argv[5]||'finish'
  const inject=async()=>{
  await page.evaluate(point=>{
   const put=IDBObjectStore.prototype.put
   const muted=new WeakSet()
   const get=IDBObjectStore.prototype.get
   window.missingAckCount=0
   IDBObjectStore.prototype.get=function(key){
    if(point==='deny'&&window.proofKey&&key===window.proofKey&&this.transaction.mode==='readonly'){
     window.denied=true
     throw new DOMException('Synthetic proof unavailable','InvalidStateError')
    }
    if(point==='read'&&window.waitForHead&&key===window.proofKey&&this.transaction.mode==='readonly'){
     window.waitForHead=false;muted.add(this.transaction)
    }
    return get.apply(this,arguments)
   }
   const originalTx=IDBDatabase.prototype.transaction
   IDBDatabase.prototype.transaction=function(...args){
     const tx=originalTx.apply(this,args)
     if(tx.objectStoreNames.contains('control'))tx.addEventListener('complete',e=>{if(point==='connection'&&window.failing===this&&tx.mode==='readonly'){window.droppedProof=true;e.stopImmediatePropagation()}else if(muted.has(tx)){window.missingAckCount++;e.stopImmediatePropagation()}})
     return tx
   }
   window.faults=0
   IDBObjectStore.prototype.put=function(value,key){
    const req=put.apply(this,arguments)
    if(key==='publisher-head:1'&&value&&window.faults===0&&
       (point==='decision'&&!value.done||['finish','deny','connection'].includes(point)&&value.done||point==='abort'&&!value.done||point==='read'&&value.done)){
      window.faults++
      if(point==='connection')window.failing=this.transaction.db
      window.proofKey='award:'+value.id
      if(point==='abort'){this.transaction.abort();return req}
      if(point==='read'){
        // Install before the writer resolves. WebKit can run promise
        // continuations between listeners on the same complete event.
        window.waitForHead=true
      }else{
        muted.add(this.transaction)

      }
    }
    return req
   }
  },point)
  }
  await home(page)
  const {q}=await task(page,'latin')
  await publish(page,q,(await answers(page,q)).wrong)
  await page.reload({waitUntil:'domcontentloaded'});await next(page).waitFor()
  await advance(page,q.id)
  const second=await question(page)
  assert.equal(second.id,lat.id)
  await inject();await publish(page,second,'Cupit');assert.equal(await page.evaluate(()=>missingAckCount),1)
   if(point==='connection'&&await page.evaluate(()=>!!window.failing)){
    assert.ok(await page.evaluate(()=>{window.failing=null;return window.droppedProof}))
   }
  await advance(page,second.id)
  const saved=await journal(page,'latin');assert.deepEqual(saved.rows.map(r=>r[2]),[false,false])
  await home(page);assert.deepEqual((await journal(page,'latin')).rows,saved.rows)
  console.log('LATIN_RESUME_OK')
  // Exercise the actual assigned card and its navigation handler.
  // Do not issue an immediate second top-level goto during Home hydration.
  const tile=page.locator('[data-daily-quest-id="due-review"]')
  assert.match(await tile.innerText(),/Weather/i)
  await tile.tap()
  await page.waitForURL(u=>u.pathname.replace(/\/$/,'')==='/study/french/practise'&&u.searchParams.get('task')==='due-review'&&u.searchParams.get('topic')===fr)
  assert.equal(new URL(page.url()).searchParams.has('v3slots'),false)
  assert.equal(new URL(page.url()).searchParams.has('v3recovery'),false)
  console.log('DUE_TILE_OPEN',new URL(page.url()).pathname)
  await card(page).waitFor({timeout:10000})
  for(let i=0;i<8;i++){
   if(i===6||i===7){await page.reload({waitUntil:'domcontentloaded'});await card(page).waitFor()}
   const item=await question(page)
   assert.equal(item.id,group[i].id)
   if(i===6)assert.equal(item.id,ask.id)
   const {right,wrong}=await answers(page,item)
   if(i===7)assert.equal(item.format,'spelling_restore')
   if(i>=6)await inject()
   await publish(page,item,i===7?wrong:right)
   if(i>=6)assert.equal(await page.evaluate(()=>missingAckCount),1)
   if(point==='connection'&&await page.evaluate(()=>!!window.failing)){
    assert.ok(await page.evaluate(()=>{window.failing=null;return window.droppedProof}))
   }
   await advance(page,item.id)
  }
  const rows=()=>page.evaluate(()=>window.__luxStore.getState().formalAttemptLog.filter(r=>r.dailyTaskId==='due-review'&&r.day==='2027-01-01').map(r=>[r.attemptId,r.correct]))
  const before=await rows();assert.equal(before.length,8);assert.equal(before.filter(r=>r[1]).length,7);assert.equal(new Set(before.map(row=>row[0])).size,8)
  await home(page);assert.deepEqual(await rows(),before);assert.deepEqual(problems,[])
  console.log('FRENCH_DUE_7_8_OK',engine)
 }catch(e){console.log((await page.locator('body').innerText().catch(()=>'-')).slice(0,200));throw e}finally{await browser.close();server.close()}
