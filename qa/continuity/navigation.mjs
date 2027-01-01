import assert from 'node:assert/strict';
import {chromium, webkit} from 'playwright';
import {serve} from './loopback.mjs';

const engine = process.argv[2] ?? 'webkit';
const {server, origin} = await serve(process.env.SITE ?? 'staging/public');
const browser = await {chromium, webkit}[engine].launch();
try {
  for (const viewport of [{width: 1194, height: 834}, {width: 834, height: 1194}]) {
    const context = await browser.newContext({hasTouch: true, viewport, timezoneId: 'Europe/London'});
    await context.route('**/*', route => new URL(route.request().url()).origin === origin ?
      route.continue() : route.abort());
    await context.routeWebSocket('**/*', socket => socket.close());
    const page = await context.newPage();
    const issues = [];
    page.on('pageerror', error => issues.push(error.message));
    page.on('crash', () => issues.push('Browser page crashed'));
    page.setDefaultTimeout(35000);
    for (const day of ['2027-01-05', '2027-01-06']) {
      await page.clock.setFixedTime(new Date(day + 'T12:00:00Z'));
      for (let i = 0; i < 2; i++) {
        await page.goto(origin, {waitUntil: 'domcontentloaded'});
        await page.waitForFunction(day => window.__luxStore?.getState().today === day &&
          document.querySelectorAll('[data-daily-quest]').length === 11, day);
        // Model a warm foreground return without replacing the Home document.
        await page.evaluate(() => {
          window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
          document.dispatchEvent(new Event('visibilitychange'));
        });
        const mastery = page.locator('[data-daily-quest]').filter({hasText: /Mastery B/}).first();
        const start = performance.now();
        await mastery.tap();
        await page.locator('.lux-practice-view [data-question-id]:visible').first().waitFor();
        assert.equal(new URL(page.url()).searchParams.get('task'), 'y8-mastery-b');
        console.log(JSON.stringify({engine, viewport, day, opening: i + 1,
          masteryBMs: Math.round(performance.now() - start)}));
      }
    }
    assert.deepEqual(issues, []);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
