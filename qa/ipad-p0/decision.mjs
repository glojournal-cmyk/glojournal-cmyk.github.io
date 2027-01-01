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
    let r=1235
    const gen=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return (r>>>8).toString(36)}
    state.reviews={};state.skillStats={};state.seenTotal={}
    for(let i=0;i<987;i++){const key=gen()+gen();state.reviews[key]={subject:'biology',topicId:'syn-'+i%107,wrong:i<912,due:'2027-01-02',interval:7,stamp:gen()}}
    for(let i=0;i<107;i++)state.topicStats['syn-'+i]={attempted:34,correct:25}
    for(let i=0;i<106;i++)state.skillStats['sk-'+i]={attempted:34,correct:25}
    for(const [i,a] of state.formalAttemptLog.entries()){a.attemptId=crypto.randomUUID();a.at=new Date(Date.parse('2026-11-30T12:00Z')-i*63133).toISOString();a.correct=(i%2237)>=912;a.topicId='syn-'+i%107;state.seenTotal[a.questionId]=(state.seenTotal[a.questionId]||0)+1}
    const data = JSON.stringify({version:10,state});
    if(historySize>0) {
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

  const subject=process.argv[5]||'latin'
  const {q}=await task(page,subject)
  const {wrong,right}=await answers(page,q)
  const target=Number(process.argv[6])
  await page.evaluate(target=>{
    const m=window.estimate
    m.observed=[]
    const set=Storage.prototype.setItem
    if(target){
      const inUse=Object.keys(localStorage).reduce((t,k)=>t+k.length+(localStorage.getItem(k)?.length||0),0)
      const padding=Math.max(0,target-inUse)
      localStorage.setItem('qa-isolated-padding','x'.repeat(padding))
    }
    Storage.prototype.setItem=function(k,v){
     try{return set.call(this,k,v)}catch(e){m.observed.push([k.startsWith('sg-')?k.split(':')[0]:'other',v.length,e.name]);throw e}
    }
  },target)
  const button=await prepareSubmission(page,q,process.env.RIGHT?right:wrong)
  const point=process.argv[7]||'finish'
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
  const start=performance.now();await button.tap()
  await next(page).or(page.getByText(/Save not verified/).first()).first().waitFor({timeout:15000}).catch(()=>{})
  assert.equal(await page.evaluate(()=>window.faults),1)
  if(point!=='abort')assert.equal(await page.evaluate(()=>window.missingAckCount),1,'fault must suppress exactly one completion')
  const accessible=await next(page).isVisible()
  if(point==='connection'){
    assert.equal(await page.evaluate(()=>!!window.droppedProof),true)
    await page.evaluate(()=>window.failing=null)
  }
  console.log(JSON.stringify({engine,subject,point,target,ms:Math.round(performance.now()-start),next:await next(page).isVisible(),details:await page.evaluate(()=>{
   const {names,current}=window.__sgPulse.read()
   return {events:current.seq.map(([t,k,e])=>[t,names[k],e]),storage:window.estimate.observed,active:!!localStorage.getItem('sg-v2-active'),marker:!!localStorage.getItem('sg-v2-publishing')}
  })}))
  if(point==='deny'){
    assert.equal(await page.evaluate(()=>window.denied),true)
    assert.equal(accessible,false)
    assert.equal(await page.getByText(/Save not verified/).first().isVisible(),true)
    if(process.env.RETRY){
      const beforeRetry=await journal(page,subject)
      await page.evaluate(()=>window.proofKey=null)
      await page.getByRole('button',{name:'Retry saving original answer',exact:true}).first().tap()
      await next(page).waitFor({timeout:8500})
      const postRetry=await journal(page,subject)
      assert.equal(postRetry.rows.length,1)
      if(beforeRetry.rows.length)assert.deepEqual(postRetry.rows,beforeRetry.rows)
      assert.equal(postRetry.progress,Number(!!process.env.RIGHT))
      console.log('RETRY_OK',beforeRetry.rows.length,postRetry.rows.length,postRetry.progress)
    }
  }else if(process.env.MUST_PASS)assert.ok(accessible,'No feedback after durable publication')
  if(accessible){
    if(point!=='abort')assert.ok(await page.evaluate(()=>{const {names,current}=__sgPulse.read();return current.seq.some(([,k])=>names[k]==='proofReadback')}))
    await advance(page,q.id)
    const q2=await question(page)
    await publish(page,q2,(await answers(page,q2)).right)
  }
  await page.reload({waitUntil:'domcontentloaded'});await next(page).waitFor()
  const saved=await journal(page,subject)
  console.log('REOPEN',point,accessible,saved.rows.length,saved.progress,saved.rev)
  assert.equal(saved.rows.length,accessible?2:1);assert.equal(saved.rows[0][2],!!process.env.RIGHT)
  assert.equal(new Set(saved.rows.map(x=>x[0])).size,saved.rows.length)
  assert.equal(saved.progress,Number(accessible)+Number(!!process.env.RIGHT))
  assert.equal(saved.rev,saved.rows.length)
}finally{await browser.close();server.close()}
