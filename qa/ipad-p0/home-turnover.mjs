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
const problems=[]
context.on('console',m=>{
 if(m.text().includes('Optional study feature failed')&&/store[.](getState|subscribe)/.test(m.text()))problems.push(m.text().slice(0,210))
})
const page=await context.newPage()
page.on('pageerror',error=>problems.push(error.message))
await page.clock.setFixedTime(new Date('2027-01-01T12:00Z'))
try{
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
  let loads=0
  server.prependListener('request',req=>{if(req.url==='/')loads++})
  const pause=[0,20,70,120,250,450]
  for(let i=0;i<12;i++){
   await page.goto(origin,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>document.querySelectorAll('[data-daily-quest]').length===11||document.body.innerText.includes("Unresolved projection"))
   const p=await page.evaluate(()=>{const s=window.__luxStore?.getState();return [document.querySelectorAll('[data-daily-quest]').length,s?.formalAttemptLog?.length,s?.xp,!!window.__luxAppReady,!!window.__luxUnsavedStudyChanges,document.body.innerText.includes('Unresolved projection')]})
   console.log("HOME",i,p)
   if(!p[0])console.log('FIRST_FAILURE',await page.evaluate(()=>[window.__sgPulse?.read()?.current?.seq,document.body.innerText.slice(0,150)]))
   assert.equal(p[0],11)
   assert.equal(p[1],historySize)
   assert.equal(p[2],9239)
   assert.equal(p[5],false)
   assert.equal(loads,i+1)
   assert.equal(await page.evaluate(()=>Object.keys(sessionStorage).some(k=>k.startsWith('tanstack_router_reload:'))),false)
   assert.equal(await page.evaluate(()=>__luxStore.getState().formalAttemptLog.every((row,i)=>row.attemptId==='synthetic-'+i&&row.questionId==='qa-q'+(i%2237)&&row.correct===(i%4>0))),true)
   await page.waitForTimeout(pause[i%pause.length])
  }
  assert.deepEqual(problems,[])
}finally{await browser.close();server.close()}
