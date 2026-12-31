import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {physicsDailyQuestion, physicsWorkbookDailySupply} from '../assets/physics-stage9c.js';
import {SCIENCE_STANDARD_B_PAYLOADS} from '../assets/science-standard-b-candidate-payloads-20261206.js';

const require = createRequire(import.meta.url);
const {chromium, webkit} = require(process.env.SG_PLAYWRIGHT_MODULE || 'playwright');
const engine = process.argv.includes('webkit') ? 'webkit' : 'chromium';
const browser = await (engine === 'webkit' ? webkit : chromium).launch(
  process.env.SG_BROWSER_EXECUTABLE ? {executablePath: process.env.SG_BROWSER_EXECUTABLE} : {});
const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const mime = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'};
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  let file = path.resolve(root, '.' + pathname);
  if (file !== root && !file.startsWith(root + path.sep)) return response.writeHead(403).end();
  if (fs.statSync(file, {throwIfNoEntry: false})?.isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
  if (!fs.existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store'});
  fs.createReadStream(file).pipe(response);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const read = name => JSON.parse(fs.readFileSync(path.join(root, name)));
const questions = read('content/physics-stage9c/workbook.json');
const workbook = new Map(questions.map(q => [q.id, q]));
const eligible = new Set(physicsWorkbookDailySupply.flatMap(entry => entry.concepts.flatMap(group => group.ids)));
const dayTime = day => new Date(day + 'T12:00:00Z');
const browserErrors = [];
async function open(day, viewport = {width: 1194, height: 834}) {
  const context = await browser.newContext({viewport, hasTouch: true, timezoneId: 'Europe/London',
    serviceWorkers: 'block', reducedMotion: 'reduce'});
  await context.addInitScript(() => {
    const transaction = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function(stores, mode, ...rest) {
      if (window.blockEvidenceWrites && this.name === 'lux-scholar-answer-evidence-v1' && mode === 'readwrite')
        throw new DOMException('Injected answer-journal write block', 'InvalidStateError');
      return transaction.call(this, stores, mode, ...rest);
    };
  });
  await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  const page = await context.newPage();
  page.on('pageerror', error => browserErrors.push(error.message));
  await page.clock.setFixedTime(dayTime(day));
  return {context, page};
}
async function home(page) {
  assert.equal((await page.goto(base)).status(), 200);
  await page.waitForFunction(() => window.__luxStore?.getState().daily?.length === 11);
  await page.waitForLoadState('networkidle');
  return page.evaluate(() => window.__luxStore.getState().daily);
}
const picked = task => (task.mixedDailySections || []).flatMap(section => section.slots).filter(slot => eligible.has(slot.questionId));
const routeCard = page => page.locator('.lux-practice-view [data-slot-id]').first();
const sampleDays = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'];
const taskId = 'y8-standard-b';
const seededXP = 8017;
const dateAt = (day, days) => new Date(+dayTime(day) + days * 86400000).toISOString().slice(0, 10);
const valueFor = field => field.accept?.[0] ??
  String(field.value) + (field.unit ? ' ' + (field.unit === 'SHC' ? 'J/(kg°C)' : field.unit) : '');

function answerBank(pin) {
  if (workbook.has(pin.questionId)) return physicsDailyQuestion(workbook.get(pin.questionId), workbook);
  if (SCIENCE_STANDARD_B_PAYLOADS[pin.questionId]) return SCIENCE_STANDARD_B_PAYLOADS[pin.questionId];
  return read('content/topics/' + pin.topicId + '.json').questions.find(q => q.id === pin.questionId);
}
async function respond(card, question, correct) {
  if (question.physicsFields) {
    const inputs = card.locator('[data-physics-field]');
    assert.equal(await inputs.count(), question.physicsFields.length);
    for (const [index, field] of question.physicsFields.entries()) {
      let value = valueFor(field);
      if (field.unit === 'J' && !field.required && !field.canonical) value = String(field.value / 1000) + ' kJ';
      if (!correct && index === question.physicsFields.length - 1) value = 'wrong';
      await inputs.nth(index).fill(value);
    }
  } else if (question.format === 'mc_single') {
    const answer = question.answer.accepted?.[0] ?? question.answer.correct;
    const options = question.options.filter(option => (option === answer) === correct);
    await card.getByRole('button', {name: options[0], exact: true}).tap();
    return;
  } else {
    const value = question.answer.mode === 'numeric' ? String(question.answer.value) :
      question.answer.accepted?.[0] ?? question.answer.modelAnswer;
    await card.getByRole('textbox').fill(correct ? value : 'wrong');
  }
  const check = card.getByRole('button', {name: 'Check answer'});
  if (question.physicsFields) assert.ok((await check.boundingBox()).height >= 44);
  await check.tap();
}
async function studyTest(page) {
  await page.goto(base + '/study/physics/learn?year=9');
  await page.getByRole('link', {name: 'Thermal Physics Revision Notes'}).tap();
  await page.getByRole('heading', {name: 'Thermal Physics Revision Notes'}).waitFor();
  assert.equal(await page.locator('#thermal-content article').count(), 15);
  const originalFigures = read('content/physics-stage9c/stage9c_graph_review.json').assets;
  const sizes = await page.evaluate(async files => Promise.all(files.map(async file => {
    const image = new Image();
    image.src = '/content/diagrams/physics-stage9c/' + file;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  })), originalFigures.map(figure => figure.asset.split('/')[1]));
  assert.deepEqual(sizes, originalFigures.map(figure => figure.dimensions));
  await page.locator('#unit-4').getByRole('link', {name: 'Practise this topic in the Workbook'}).tap();
  await page.locator('[data-question-id$="workbook-4-1"]').waitFor();
  await page.getByLabel('Converted mass').fill('0.15 kg');
  await page.getByLabel('Substitution for energy').fill('30 × 4200 × 0.15');
  await page.getByLabel('Energy needed').fill('18.9 kJ');
  await page.getByRole('button', {name: 'Review mark scheme'}).tap();
  await page.getByText('Automatic feedback 3 / 3').waitFor();
  await page.getByRole('button', {name: 'Save & Continue'}).tap();
  await page.locator('[data-question-id$="workbook-4-2"]').waitFor();
  await page.getByRole('link', {name: 'Previous question'}).tap();
  await page.locator('[data-question-id$="workbook-4-1"]').waitFor();
  assert.equal(await page.getByLabel('Energy needed').inputValue(), '18.9 kJ');
  await page.getByLabel('Go to question').selectOption('13.1');
  await page.locator('[data-question-id$="workbook-13-1"]').waitFor();
  const canvas = page.locator('canvas');
  await page.waitForFunction(() => document.querySelector('.graph-sheet img')?.naturalWidth === 1440);
  await canvas.tap({position: {x: 55, y: 65}});
  await page.reload();
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas');
    return canvas?.width === 1440 && canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(value => value > 0);
  });
  await page.getByLabel('Go to question').selectOption('13.2');
  await page.locator('[data-question-id$="workbook-13-2"]').waitFor();
  await page.getByText(/Plot these data on the grid/).waitFor();
  for (const width of [820, 1194]) {
    await page.setViewportSize({width, height: width === 820 ? 1180 : 834});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  await page.goto(base + '/study/physics/practise');
  await page.getByRole('link', {name: 'Thermal Physics Workbook'}).waitFor();
  await page.waitForLoadState('networkidle');
  const mockLink=page.getByRole('link', {name: 'Thermal Physics Mock Paper'});
  const mockHref=await mockLink.getAttribute('href');
  await page.goto(base+mockHref);
  await page.getByRole('heading', {name: 'Thermal Physics Mock Paper'}).waitFor();
  assert.equal(await page.getByLabel('Go to question').locator('option').count(), 33);
  assert.equal(await page.getByText('Original mark scheme').count(), 0);
  await page.getByLabel('Your answer and working').fill('Mean kinetic energy of the particles');
  await page.getByRole('button', {name: 'Save & Continue'}).tap();
  await page.locator('[data-question-id$="mock-01-2"]').waitFor();
  await page.getByRole('link', {name: 'Previous question'}).tap();
  await page.locator('[data-question-id$="mock-01-1"]').waitFor();
  assert.equal(await page.getByLabel('Your answer and working').inputValue(), 'Mean kinetic energy of the particles');
  await page.getByLabel('Go to question').selectOption('08.2');
  await page.locator('[data-question-id$="mock-08-2"]').waitFor();
  await page.getByText(/research team has 0.60 kg of ice/).waitFor();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', {name: 'Submit Mock Paper'}).tap();
  await page.getByText('Original mark scheme').waitFor();
  await page.getByLabel('Review mark out of 3').fill('2');
  await page.getByLabel('Review mark out of 3').press('Tab');
  await page.getByText('Review mark saved.').waitFor();
  await page.reload();
  assert.equal(await page.getByLabel('Review mark out of 3').inputValue(), '2');
  console.log('STUDY_PASS', engine, 'notes, Workbook, Mock, 820 and 1194px, touch drawing and storage');
}

async function dailyTest(page, task, seen, {wrong = false, leave = 0} = {}) {
  assert.equal(task.target, 10);
  assert.ok(picked(task).length);
  const pins = task.mixedDailySections[0].slots;
  await page.goto(base + task.href, {waitUntil: 'domcontentloaded'});
  const card = routeCard(page);
  const count = task.target + Number(wrong) - leave;
  let wrongId;
  for (let index = 0; index < count; index++) {
    await card.waitFor({timeout: 15000});
    const id = await card.getAttribute('data-question-id');
    const slot = await card.getAttribute('data-slot-id');
    const pin = pins.find(pin => pin.questionId === id);
    assert.ok(pin, id + ' is part of the saved assignment');
    const question = answerBank(pin);
    assert.ok(question, id + ' loads');
    if (await card.locator('img').count()) {
      await card.locator('img').evaluate(image => image.decode());
      assert.ok(await card.locator('img').evaluate(image => image.naturalWidth) > 0);
    }
    const isWrong = wrong && index === pins.findIndex(pin => eligible.has(pin.questionId));
    if (isWrong) wrongId = id;
    await page.evaluate(block => { window.blockEvidenceWrites = block; }, !!question.physicsFields);
    await respond(card, question, !isWrong);
    await page.getByText(isWrong ? 'Not quite.' : 'Well done!', {exact: true}).waitFor({timeout: 15000});
    if (question.physicsFields) {
      const marks = question.physicsFields && workbook.get(id).marks;
      const message = page.getByText(/^Marks: /);
      await message.waitFor();
      if (isWrong) assert.notEqual(await message.textContent(), 'Marks: ' + marks + ' / ' + marks);
      else assert.equal(await message.textContent(), 'Marks: ' + marks + ' / ' + marks);
      seen.add(id);
      await page.waitForFunction(({slot, taskId}) => JSON.parse(localStorage.getItem('lux-marked-answer-fallback-v1') || '[]')
        .some(row => row.slotId === slot && row.dailyTaskId === taskId && Number.isInteger(row.marksEarned)),
        {slot, taskId: task.id});
    }
    if (index >= task.target) assert.equal(slot, wrongId + '#2');
    await page.getByRole('button', {name: question.physicsFields ? 'Save & Continue' : 'Continue', exact: true}).tap();
    if (index === 2) await page.reload();
  }
  if (!leave) await page.getByText('Daily task completed.', {exact: true}).waitFor();
  const progress = () => page.evaluate(({id, day}) => {
    const state = window.__luxStore.getState();
    const task = state.daily.find(t => t.id === id);
    const historic = state.dailyLog[day].tasks.find(t => t.id === id);
    return {progress: task.progress, done: task.done, historic: historic.progress, xp: state.xp,
      receipts: state.formalAttemptLog.filter(row => row.day === day && row.dailyTaskId === id)};
  }, {id: task.id, day: task.planDate});
  const before = await progress();
  const expected = task.target - leave;
  assert.deepEqual([before.progress, before.done, before.historic, before.receipts.length], [expected, !leave, expected, count]);
  for (const receipt of before.receipts.filter(row => eligible.has(row.questionId))) {
    assert.equal(receipt.marksPossible, workbook.get(receipt.questionId).marks);
    assert.equal(receipt.correct, receipt.marksEarned === receipt.marksPossible);
    if (!receipt.correct) assert.ok(receipt.marksEarned > 0, 'Original partial marks are preserved');
  }
  await page.reload();
  await page.locator('.lux-practice-view').waitFor();
  if (leave) await card.waitFor();
  else await page.getByText('Daily task completed.', {exact: true}).waitFor();
  assert.deepEqual(await progress(), before);
  const protectedReceipts = await page.evaluate(async ({date,id}) => {
    const journal = await import('/assets/durable-study-evidence-20261018.js?runtime=a155202612310001');
    const {firstAnswerBackup, readFirstAnswerBackup} = await import('/assets/recovery-first-answer-backup-20261206.js?runtime=a155202612310001');
    const rows = await journal.readFirstApprovedDailySlots(date,id);
    const first=rows.find(row=>row.questionId.includes('-workbook-'));
    const replay=await journal.saveFirstApprovedDailySlot({...first,correct:!first.correct,
      marksEarned:first.correct?0:first.marksPossible});
    if(JSON.stringify(first)!==JSON.stringify(replay))throw Error('Competing first-answer retry changed the saved receipt.');
    return readFirstAnswerBackup(JSON.parse(JSON.stringify(firstAnswerBackup(rows))));
  }, {date: task.planDate, id: task.id});
  assert.deepEqual(protectedReceipts.map(row => row.attemptId).sort(), before.receipts.map(row => row.attemptId).sort());
  console.log('DAILY_PASS', engine, task.planDate, picked(task).length, 'Workbook slots;', count, 'answers;', before.progress, 'persisted credits');
  return before;
}

async function adjacentSubjectsTest(page,tasks) {
  const maths=tasks.find(task=>task.id==='maths-daily');
  await page.goto(base+maths.href);
  const article=page.locator('#questions article[data-question]').first();
  await article.waitFor({timeout:15000});
  const answer=await article.getAttribute('data-correct');
  const id=await article.getAttribute('data-question');
  assert.ok(answer && id);
  await page.evaluate(()=>{window.blockEvidenceWrites=true});
  await article.locator('[data-choice="'+answer+'"]').tap();
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('lux-marked-answer-fallback-v1')||'[]')
    .some(row=>row.questionId===id&&row.subject==='maths'&&row.correct===true),id);
  await page.reload();
  await article.waitFor();
  assert.notEqual(await article.getAttribute('data-question'),id);
  const scored=await page.evaluate(async ({id,day})=>{
    const journal=await import('/assets/durable-study-evidence-20261018.js?runtime=a155202612310001');
    return (await journal.readMathsMarkedAnswers(day)).filter(row=>row.questionId===id).map(row=>row.correct);
  },{id,day:maths.planDate});
  assert.deepEqual(scored,[true]);
  console.log('MATHS_SMOKE_PASS',engine,'first correct answer under write block, replay after reload');

  const languages=tasks.find(task=>task.id==='languages-standard');
  for(const section of languages.mixedDailySections) {
    const url=section.subject===languages.mixedDailySections[0].subject?languages.href:
      languages.href.replace('/study/'+languages.mixedDailySections[0].subject+'/','/study/'+section.subject+'/');
    await page.goto(base+url);
    const card=routeCard(page);
    await card.waitFor({timeout:15000});
    const id=await card.getAttribute('data-question-id');
    const pin=section.slots.find(row=>row.questionId===id);
    assert.ok(pin);
    await respond(card,answerBank(pin),true);
    await page.getByText('Well done!',{exact:true}).waitFor({timeout:15000});
  }
  console.log('GRAMMAR_SMOKE_PASS',engine,'French and Latin each saved the first mark');
}

async function scienceSmoke(page, task) {
  await page.goto(base+task.href);
  const card=routeCard(page);
  await card.waitFor({timeout:15000});
  const id=await card.getAttribute('data-question-id');
  const pin=task.mixedDailySections[0].slots.find(row=>row.questionId===id);
  assert.ok(pin && !eligible.has(id));
  if(await card.locator('img').count())await card.locator('img').evaluate(image=>image.decode());
  await respond(card,answerBank(pin),true);
  await page.getByText('Well done!',{exact:true}).waitFor({timeout:15000});
  console.log('SCIENCE_SMOKE_PASS',engine,task.assignedSubject,id);
}

async function recoveryTest(page, date, today) {
  await page.clock.setFixedTime(dayTime(today));
  await home(page);
  const recovery = await page.evaluate(async ({date, today, taskId}) => {
    const {preparePinnedV3Recovery} = await import('/assets/daily-v3-pinned-recovery-ledger-20261206.js');
    const {pinnedV3RecoveryLinks} = await import('/assets/daily-v3-pinned-recovery-route-20261206.js');
    const input = {state: window.__luxStore.getState(), date, today, taskId, storage: localStorage, now: new Date().toISOString()};
    const plan = preparePinnedV3Recovery(input);
    return {plan, links: pinnedV3RecoveryLinks(input)};
  }, {date, today, taskId});
  assert.equal(recovery.plan.eligible, true, JSON.stringify(recovery.plan));
  assert.equal(recovery.links.progress, 6);
  const pins = recovery.plan.record.allocation.items;
  assert.equal(pins.length, 4);
  assert.ok(pins.some(pin => eligible.has(pin.questionId)), JSON.stringify(pins));
  const card = page.locator('.pinned-recovery-readable [data-slot-id]').first();
  await page.goto(base + recovery.links.sections[0].href);
  const answeredSlots=new Set();
  for (let index=0;index<pins.length;index++) {
    await card.waitFor({timeout: 15000});
    const slot=await card.getAttribute('data-slot-id');
    const pin=pins.find(item=>item.slotId===slot);
    assert.ok(pin && !answeredSlots.has(slot), 'Expected a new allocated Recovery slot: '+slot);
    answeredSlots.add(slot);
    assert.equal(await card.getAttribute('data-question-id'), pin.questionId);
    await page.evaluate(block => { window.blockEvidenceWrites = block; }, eligible.has(pin.questionId));
    await respond(card, answerBank(pin), true);
    await page.getByText('Well done!', {exact: true}).waitFor({timeout: 15000});
    if (eligible.has(pin.questionId)) {
      await page.waitForFunction(({date, id}) => JSON.parse(localStorage.getItem('lux-marked-answer-fallback-v1') || '[]')
        .some(row => row.recoveryFor === date && row.questionId === id && row.marksEarned === row.marksPossible),
        {date, id: pin.questionId});
    }
    if(index===0) await page.reload();
    else await page.getByRole('button', {name: index === pins.length - 1 ? 'View result' : 'Continue', exact: true}).tap();
  }
  await page.getByText('Recovery completed · credited to ' + date).waitFor();
  await page.reload();
  await page.getByText('Recovery completed · credited to ' + date).waitFor();
  const saved = await page.evaluate(({date, taskId}) => {
    const state = window.__luxStore.getState();
    const task = state.dailyLog[date].tasks.find(t => t.id === taskId);
    return {progress: task.progress, original: task.v3RecoveryOriginalCorrect, recovered: task.v3RecoveryCorrect,
      extras: task.v3RecoveryExtraSubmitted, xp: state.xp};
  }, {date, taskId});
  assert.deepEqual(saved, {progress: 10, original: 6, recovered: 4, extras: 0, xp: seededXP});
  console.log('RECOVERY_PASS', engine, pins.filter(pin => eligible.has(pin.questionId)).length, 'Workbook items, four missing credits, reload');
}

async function rollbackTest(context,page,original) {
  await context.route(url=>url.pathname==='/assets/physics-stage9c.js',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('PHYSICS_WORKBOOK_ISSUANCE = true','PHYSICS_WORKBOOK_ISSUANCE = false');
    await route.fulfill({response,body});
  });
  const current=await page.evaluate(async ({day,id})=>{
    const state=window.__luxStore.getState();
    const task=state.dailyLog[day].tasks.find(t=>t.id===id);
    return {task, rows:state.formalAttemptLog.filter(row=>row.day===day&&row.dailyTaskId===id)};
  },{day:original.receipts[0].day,id:taskId});
  await page.reload();
  await page.getByText(/Recovery completed · credited to/).waitFor();
  const rollback=await page.evaluate(async ({task,rows})=>{
    const state=window.__luxStore.getState();
    const module=await import('/assets/daily-subject-scope-20261230.js');
    const active=module.resolveMixedDailyTask(task,task.planDate,'physics');
    const oldScore=module.mixedDailyEvidence({...state,formalAttemptLog:rows},task,task.planDate);
    const next=module.issueMixedDailyTask({today:state.today}, {id:'y8-standard-b',assignedSubject:'physics',target:10,dailyV3:true,
      planDate:state.today,progress:0},state.today);
    return {available:!!active,done:oldScore.completed,correct:oldScore.correct,
      next:next.mixedDailySections[0].slots.map(slot=>slot.questionId),xp:state.xp};
  },current);
  assert.deepEqual([rollback.available,rollback.done,rollback.correct,rollback.next.length,rollback.xp],[true,true,10,10,seededXP]);
  assert.ok(rollback.next.every(id=>!eligible.has(id)));
  console.log('ROLLBACK_PASS',engine,'saved Workbook credit and Recovery retained; new Physics assignment uses legacy supply');
}

async function restoreFixtureTest(original, day) {
  const {context,page}=await open(day);
  try {
    await page.goto(base+'/study/physics/thermal/');
    const restored=await page.evaluate(async rows=>{
      const backup=await import('/assets/recovery-first-answer-backup-20261206.js?runtime=a155202612310001');
      const journal=await import('/assets/durable-study-evidence-20261018.js?runtime=a155202612310001');
      const portable=JSON.stringify(backup.firstAnswerBackup(rows));
      const entries=backup.readFirstAnswerBackup(JSON.parse(portable));
      await journal.restoreProtectedFirstAnswers(entries);
      await journal.restoreProtectedFirstAnswers(entries);
      return journal.readFirstApprovedDailySlots(entries[0].day,entries[0].dailyTaskId);
    },original.receipts);
    assert.deepEqual(restored.map(row=>row.attemptId).sort(),original.receipts.map(row=>row.attemptId).sort());
    for(const row of restored) {
      const expected=original.receipts.find(before=>before.attemptId===row.attemptId);
      assert.deepEqual([row.correct,row.marksEarned,row.marksPossible],[expected.correct,expected.marksEarned,expected.marksPossible]);
    }
    console.log('PORTABLE_RESTORE_PASS',engine,restored.length,'first marks restored twice into a clean origin fixture without duplication');
  } finally {
    await context.close();
  }
}

try {
  if (process.argv.includes('probe')) {
    for (const day of sampleDays) {
      const {context, page} = await open(day);
      const tasks = await home(page);
      console.log(day, tasks.map(task => [task.id, task.assignedSubject, task.assignedYear, task.target, picked(task).length]));
      await context.close();
    }
    console.log('PAGE_ERRORS', browserErrors);
  } else {
    const first = sampleDays[0];
    const {context, page} = await open(first);
    await studyTest(page);
    const tasks = await home(page);
    await page.evaluate(xp => window.__luxStore.setState({xp}), seededXP);
    assert.equal(tasks.reduce((sum, t) => sum + t.target, 0), 175);
    const firstTask = tasks.find(t => t.id === taskId);
    const seen = new Set();
    await adjacentSubjectsTest(page,tasks);
    const initial = await dailyTest(page, firstTask, seen, {wrong: true});
    for (let offset = 1; offset <= 3; offset++) {
      const date = dateAt(first, offset);
      await page.clock.setFixedTime(dayTime(date));
      const tasks = await home(page);
      const current = tasks.find(t => t.id === taskId);
      assert.equal(current.planDate, date);
      assert.equal(current.target, firstTask.target);
      if (offset < 3) assert.notEqual(current.assignedSubject, 'physics');
      else await dailyTest(page, current, seen, {leave: 4});
      if(offset===1)await scienceSmoke(page,current);
    }
    const historical = await page.evaluate(({day, id}) => {
      const state = window.__luxStore.getState();
      return {receipts: state.formalAttemptLog.filter(row => row.day === day && row.dailyTaskId === id),
        task: state.dailyLog[day].tasks.find(task => task.id === id), xp: state.xp};
    }, {day: first, id: taskId});
    assert.deepEqual(historical.receipts, initial.receipts);
    assert.equal(historical.task.done, true);
    assert.equal(historical.task.progress, 10);
    assert.equal(historical.xp, seededXP);
    assert.equal(initial.xp, seededXP);
    console.log('PRESERVATION_PASS', engine, historical.receipts.length, 'prior marks, completed record, XP', historical.xp);
    console.log('BROWSER_WORKBOOK_IDS', [...seen].sort().join(','));
    await recoveryTest(page, dateAt(first, 3), dateAt(first, 4));
    await rollbackTest(context,page,initial);
    await restoreFixtureTest(initial,first);
    await context.close();
    assert.deepEqual(browserErrors, []);
  }
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
