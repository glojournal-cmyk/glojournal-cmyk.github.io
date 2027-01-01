import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {chromium, webkit} from 'playwright';
import {serve} from './loopback.mjs';

const engine = process.argv[2] ?? 'webkit';
const root = path.resolve(process.env.SITE ?? 'staging/public');
const codec = await readFile(path.join(root, 'assets/primary-progress-compact-20261226.js'), 'utf8');
const {server, origin} = await serve(root);
const browser = await {chromium, webkit}[engine].launch();
try {
  const context = await browser.newContext({serviceWorkers: 'block'});
  await context.route('**/*', route => new URL(route.request().url()).origin === origin ?
    route.continue() : route.abort());
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2027-01-05T12:00:00Z'));
  await page.goto(origin + '/__fixture');
  const fixture = await page.evaluate(() => {
    const formalAttemptLog = Array.from({length: 3565}, (_, i) => ({
      attemptId: 'archive-fixture-' + i, questionId: 'q' + (i % 2237),
      at: '2026-10-01T12:00:00.000Z', day: '2026-10-01', correct: i % 4 !== 0,
      notes: 'historical synthetic row '.repeat(15)
    }));
    const raw = JSON.stringify({version: 10, state: {xp: 9239, mp: 147, formalAttemptLog}});
    localStorage.setItem('lux-scholar-garden-v1', raw);
    return raw;
  });
  await page.addScriptTag({content: codec});
  const interrupted = await page.evaluate(async fixture => {
    const archive = window.__luxPrimaryProgressCodec;
    await archive.ready;
    const transaction = IDBDatabase.prototype.transaction;
    let writes = 0, committed = 0;
    IDBDatabase.prototype.transaction = function (...args) {
      const tx = transaction.apply(this, args);
      if (this.name === 'lux-scholar-formal-history-v1' && args[1] === 'readwrite') {
        if (++writes === 2) tx.abort();
        tx.addEventListener('complete', () => committed++);
      }
      return tx;
    };
    let error;
    try {
      await archive.archiveNow();
    } catch (failure) {
      error = failure.message;
    } finally {
      IDBDatabase.prototype.transaction = transaction;
    }
    return {error, writes, committed, archived: archive.archiveInfo().archived,
      unchanged: localStorage.getItem('lux-scholar-garden-v1') === fixture};
  }, fixture);
  assert.ok(interrupted.error);
  assert.equal(interrupted.committed, 1);
  assert.equal(interrupted.writes, 2);
  assert.equal(interrupted.archived, 0);
  assert.equal(interrupted.unchanged, true);
  await page.reload();
  await page.addScriptTag({content: codec});
  const recovered = await page.evaluate(async fixture => {
    const archive = window.__luxPrimaryProgressCodec;
    const start = performance.now();
    await archive.archiveNow();
    return {ms: Math.round(performance.now() - start), ...archive.archiveInfo(),
      same: localStorage.getItem('lux-scholar-garden-v1') === fixture};
  }, fixture);
  assert.equal(recovered.archived, 2565);
  assert.equal(recovered.same, true);
  await page.reload();
  await page.addScriptTag({content: codec});
  assert.ok(await page.evaluate(async fixture => {
    await window.__luxPrimaryProgressCodec.ready;
    return localStorage.getItem('lux-scholar-garden-v1') === fixture;
  }, fixture));
  console.log(JSON.stringify({engine, result: 'archive-interruption-recovered', interrupted, recovered}));
} finally {
  await browser.close();
  server.close();
}
