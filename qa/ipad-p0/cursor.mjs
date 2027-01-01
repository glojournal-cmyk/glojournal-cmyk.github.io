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
  for(const subject of ['french','latin']){
   const {q}=await task(page,subject)
   const answer=(await answers(page,q))[process.env.WRONG?'wrong':'right']
   await page.evaluate(()=>{
    window.missed=[];window.blocks=0
    const tags=new WeakMap(),txn=IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction=function(...a){
     const tx=txn.apply(this,a)
     if(this.name==='lux-checked-sittings-v1'&&tx.mode==='readwrite')tx.addEventListener('complete',e=>{
      if(tags.has(tx)){window.missed.push(tags.get(tx));e.stopImmediatePropagation()}
     })
     return tx
    }
    const orig=IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put=function(v,...args){
     if(this.name==='positions'&&this.transaction.db.name==='lux-checked-sittings-v1'&&v?.draft&&(v.id||v.previousId)){
      const tag=v.id?'checked':'advance'
      if(window.blockNext&&tag==='advance'){
       const res=orig.call(this,v,...args)
       window.blocks++;this.transaction.abort();return res
      }
      tags.set(this.transaction,tag)
     }
     return orig.call(this,v,...args)
    }
   })
   const now=performance.now()
   await publish(page,q,answer)
   const feedbackMs=Math.round(performance.now()-now)
   const before=await journal(page,subject)
   if(process.env.BLOCK){
     await page.evaluate(()=>window.blockNext=true)
     await next(page).tap()
     await page.getByText(/Your next place could not be verified/).first().waitFor()
     assert.ok(await page.evaluate(()=>window.blocks>0))
     assert.equal(await card(page).getAttribute('data-question-id'),q.id)
     assert.deepEqual(await journal(page,subject),before)
     await page.evaluate(()=>window.blockNext=false)
   }
   const time=performance.now()
   await next(page).tap()
   await page.waitForTimeout(450)
   const message=await page.evaluate(()=>[document.querySelector('[data-lux-quiz-next]')?.textContent,document.body.innerText.includes('Well done!'),document.body.innerText.includes('Correct')])
   await page.waitForFunction(id=>{const q=document.querySelector('.lux-practice-view [data-question-id]');return q&&q.dataset.questionId!==id},q.id,{timeout:16000})
   const after=await journal(page,subject)
   assert.deepEqual(after,before);assert.deepEqual(after.rows.map(r=>r[2]),[!process.env.WRONG])
   const lost=await page.evaluate(()=>window.missed)
   assert.deepEqual(lost,['checked','advance'])
   const events=await page.evaluate(()=>{const a=__sgPulse.read();return a.current.seq.map(r=>a.names[r[1]])})
   if(!process.env.BLOCK)assert.ok(events.includes('checkedReadback'),events.join(','))
   assert.ok(events.includes('cursorReadback')&&events.includes('cursorOK'),events.join(','))
   console.log(JSON.stringify({engine,subject,feedbackMs,advanceMs:Math.round(performance.now()-time),message,lost}))
   await home(page);assert.deepEqual(await journal(page,subject),before)
  }
  assert.deepEqual(problems,[])
 }finally{await browser.close();server.close()}
