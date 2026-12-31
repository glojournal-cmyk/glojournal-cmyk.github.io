// Run from the isolated checkout. The HTTP server exposes only its assets directory.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const {chromium, webkit} = require('playwright');
const root = path.resolve('assets');
const runtime = 'a157202612310001';
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/') return res.end('<!doctype html><title>Isolated QA</title>');
  const file = path.resolve('.', '.' + pathname);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.setHeader('Content-Type', 'text/javascript');
  fs.createReadStream(file).pipe(res);
});
async function run(engine) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({serviceWorkers:'block'});
    await page.goto('http://127.0.0.1:' + server.address().port);
    const result = await page.evaluate(async runtime => {
      const journal = await import('/assets/durable-study-evidence-20261018.js?runtime=' + runtime);
      const trace = [];
      window.__luxMathsDailyDiagnostic = label => trace.push(label);
      function entry(subject) {
        const slot = subject + '-qa', task = 'weakness-review', day = '2026-12-31';
        return {subject, slotId:slot, questionId:slot, dailyTaskId:task, day,
          attemptId:['v3-daily-slot',day,task,slot].join(':'), at:day+'T12:00:00Z',
          year:9, topicId:'synthetic', mode:'standard', formal:true, repair:false,
          correct:false, assisted:false, hintUsed:false, scaffolded:false};
      }
      await journal.readProtectedFirstAnswers();
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open('lux-scholar-answer-evidence-v1');
        req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
      });
      let release;
      const held = new Promise(r => release = r);
      let entered;
      const started = new Promise(r => entered = r);
      const owner = navigator.locks.request('lux-maths-first-answer-fallback-v1', async () => {
        entered(); await held;
      });
      await started;
      const busy = await journal.saveFirstApprovedDailySlot(entry('latin')).then(()=>'saved',e=>e.message);
      release(); await owner;
      const tx = db.transaction('marked','readwrite'), store = tx.objectStore('marked');
      const t = performance.now();
      function hold() {
        if (performance.now()-t < 9700) store.get('qa-no-record').onsuccess = hold;
      }
      hold();
      const done = new Promise((r,j)=>{tx.oncomplete=r; tx.onabort=()=>j(tx.error)});
      const stalled = await journal.saveFirstApprovedDailySlot(entry('chemistry')).then(()=>'saved',e=>e.message);
      const ms = Math.round(performance.now()-t);
      await done; db.close();
      const count = (await journal.readProtectedFirstAnswers()).length;
      await import('/assets/practice-drafts-20261004.js?runtime='+runtime);
      const drafts = window.LuxPracticeDrafts;
      await drafts.ready();
      const vocab = [];
      for (const subject of ['latin','french']) {
        const day='2026-12-31', key=JSON.stringify([subject,8,'locked-task',0,0,0,0,0,day]);
        const attempt = {attemptId:'qa-'+subject, questionId:'q1', day, subject, correct:false};
        const checked={base:[{id:'q1'},{id:'q2'}],j:0,G:{ok:false},sessionLog:[{questionId:'q1',correct:false}]};
        const next={...checked,j:1,G:null};
        const saved=await drafts.checkpoint(key,checked,attempt);
        const transaction=IDBDatabase.prototype.transaction;
        let aborts=0;
        IDBDatabase.prototype.transaction=function(stores, mode) {
          const tx=transaction.call(this,stores,mode);
          if (this.name==='lux-checked-sittings-v1' && mode==='readwrite' && !aborts++) tx.abort();
          return tx;
        };
        let advanced;
        try { advanced=await drafts.checkpoint(key,next,null,true); }
        finally { IDBDatabase.prototype.transaction=transaction; }
        const durable=await new Promise((resolve,reject)=>{
          const request=indexedDB.open('lux-checked-sittings-v1');
          request.onerror=()=>reject(request.error);
          request.onsuccess=()=>{
            const db=request.result, tx=db.transaction(['positions','answers']);
            const position=tx.objectStore('positions').get(key), row=tx.objectStore('answers').get(attempt.attemptId);
            tx.oncomplete=()=>{db.close();resolve({position:position.result.draft.j,
              original:row.result?.attemptId===attempt.attemptId && row.result?.correct===false})};
            tx.onabort=()=>{db.close();reject(tx.error)};
          };
        });
        const retried=await drafts.checkpoint(key,next,null,true);
        vocab.push({subject,saved,advanced,...durable,retried});
      }
      return {busy,stalled,ms,count,workerRead:trace.includes('Worker / Journal scoped read start'),
        attemptedInsert:trace.includes('First insert add requested'),vocab};
    },runtime);
    console.log(JSON.stringify({engine:engine.name(),...result}));
    if(process.argv[2]==='baseline') {
      assert.match(result.busy,/Another page/); assert.notEqual(result.stalled,'saved');
      assert.equal(result.count,0); assert.equal(result.workerRead,true); assert.equal(result.attemptedInsert,false);
      for(const v of result.vocab) assert.deepEqual([v.saved,v.advanced,v.position,v.original,v.retried],[true,false,0,true,true]);
    }
  } finally { await browser.close(); }
}
async function main() {
  await new Promise(r => server.listen(0,'127.0.0.1',r));
  try { for(const engine of [chromium,webkit]) await run(engine); }
  finally { server.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1});
