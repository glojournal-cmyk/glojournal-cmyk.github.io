import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {chromium, webkit} from 'playwright';
import {serve} from './loopback.mjs';

const engine = process.argv[2] ?? 'webkit';
const mode = process.argv[3] ?? 'fault';
const historySize = Number(process.argv[4] ?? 0);
const root = path.resolve(process.env.SITE ?? 'staging/public');
const scope = JSON.parse(await readFile('qa/expansion/taught.json', 'utf8'));
const {server, origin} = await serve(root);
const browser = await {chromium, webkit}[engine].launch();
const context = await browser.newContext({hasTouch: true, timezoneId: 'Europe/London',
  viewport: {width: 1194, height: 834}, serviceWorkers: 'block'});
await context.route('**/*', route => new URL(route.request().url()).origin === origin ?
  route.continue() : route.abort());
await context.routeWebSocket('**/*', socket => socket.close());
const current = '.lux-practice-view [data-question-id]';
const problems = [];
const documents = [];
const date = '2027-01-05';
async function pageInContext() {
  const page = await context.newPage();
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
    const state = {year: 9, today: '2027-01-05', daily: [], dailyLog: {}, topicStats: {},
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
  const finished = [];
  for (const subject of ['french', 'latin']) {
    const {q, ms} = await task(page, subject);
    const {wrong, right} = await answers(page, q);
    const before = await journal(page, subject);
    const startDocuments = documents.length;
    if (injectFault) {
      await installFault(page, mode === 'stage-fault' ? 'stage' : subject === 'french' ? 'read' : 'missing');
      await (await prepareSubmission(page, q, wrong)).tap();
      await page.getByText(/Save not verified/).first().waitFor();
      assert.ok(await page.evaluate(() => testFailureCount));
      assert.deepEqual(await journal(page, subject), before);
      await page.reload({waitUntil: 'domcontentloaded'});
      await card(page).waitFor();
      assert.equal((await question(page)).id, q.id);
      if (subject === 'latin') {
        const peer = await pageInContext();
        await peer.goto(page.url(), {waitUntil: 'domcontentloaded'});
        await card(peer).waitFor();
        assert.equal((await question(peer)).id, q.id);
        await publish(peer, q, right);
        assert.deepEqual((await journal(peer, subject)).rows.map(row => row.slice(1)), [[q.id, false]]);
        await peer.close();
        await page.reload({waitUntil: 'domcontentloaded'});
        await next(page).waitFor();
      } else await publish(page, q, right);
      assert.deepEqual((await journal(page, subject)).rows.map(row => row.slice(1)), [[q.id, false]]);
      assert.equal((await journal(page, subject)).progress, 0);
      const nextMs = await advance(page, q.id);
      console.log(JSON.stringify({engine, subject, result: 'original-stored', enterMs: ms, nextMs}));
    } else {
      const sample = [{submitMs: await publish(page, q, wrong), nextMs: await advance(page, q.id)}];
      assert.equal((await journal(page, subject)).progress, 0);
      assert.equal(documents.length, startDocuments, 'A document loaded after the first wrong answer');
      for (let steps = 0; steps < 40; steps++) {
        const currentQuestion = await question(page);
        const submitMs = await publish(page, currentQuestion, (await answers(page, currentQuestion)).right);
        const final = await journal(page, subject);
        if (final.done) {
          assert.equal(final.progress, 30);
          if (!process.env.BASELINE) {
            assert.equal(documents.length, startDocuments, 'A document loaded during vocabulary continuation');
          }
          assert.equal(new Set(final.rows.map(row => row[0])).size, final.rows.length);
          assert.equal(final.rows[0][2], false);
          const start = performance.now();
          await next(page).tap();
          await page.waitForFunction(() => window.__luxStore.getState().publisherLast?.startsWith('finish:'));
          sample.push({submitMs, finishMs: Math.round(performance.now() - start)});
          const saved = await journal(page, subject);
          const marked = await page.evaluate(async subject => {
            const {readCheckedEvidence} = await import('/assets/durable-study-evidence-20261018.js?runtime=a168202701010001');
            return (await readCheckedEvidence()).filter(row => row.dailyTaskId === subject + '-vocab')
              .map(row => row.attemptId).sort();
          }, subject);
          assert.deepEqual(marked, saved.rows.map(row => row[0]).sort());
          const beginReturn = performance.now();
          const homeLink = page.getByRole('link', {name: /^Home$/i}).filter({visible: true}).last();
          await homeLink.tap();
          await page.waitForFunction(() => location.pathname === '/' &&
            window.__luxAppReady === true && document.querySelectorAll('[data-daily-quest]').length === 11);
          const returnMs = Math.round(performance.now() - beginReturn);
          assert.deepEqual(await journal(page, subject), saved);
          finished.push({subject, saved});
          console.log(JSON.stringify({engine, subject, result: 'complete', enterMs: ms, returnMs,
            attempts: saved.rows.length, xpDelta: saved.xp - before.xp, samples: sample}));
          break;
        }
        sample.push({submitMs, nextMs: await advance(page, currentQuestion.id)});
        assert.notEqual(steps, 39, 'Vocabulary did not finish');
      }
    }
    if (injectFault) await home(page);
  }
  if (finished.length) {
    // Close the original page and use the same browser profile. A second
    // goto on the page still handling Home can interrupt its navigation.
    await page.close();
    const reopened = await pageInContext();
    const reopenMs = await home(reopened);
    for (const {subject, saved} of finished) {
      const current = await journal(reopened, subject);
      assert.deepEqual(current.rows, saved.rows);
      assert.equal(current.progress, 30);
      assert.equal(current.done, true);
    }
    const last = finished.at(-1);
    assert.deepEqual(await journal(reopened, last.subject), last.saved);
    console.log(JSON.stringify({engine, result: 'both-tasks-verified-after-reopen', reopenMs}));
  }
  assert.deepEqual(problems, []);
} catch (error) {
  console.error('FAILED', {engine, mode, historySize, documents, problems, url: page.url(),
    text: (await page.locator('body').innerText().catch(() => '')).slice(-950)});
  throw error;
} finally {
  await browser.close();
  server.close();
}
