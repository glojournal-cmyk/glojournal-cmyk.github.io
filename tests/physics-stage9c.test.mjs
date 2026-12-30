import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {physicsContext, physicsDailyQuestion, physicsDiagram, physicsNumberMatches,
  physicsWorkbookDailySupply, markPhysicsWorkbook} from '../assets/physics-stage9c.js';
import {issueMixedDailyTask, subjectDailyEntry} from '../assets/daily-subject-scope-20261230.js';
import {buildDailyV3} from '../assets/daily-tasks-v3-20261122.js';
import {loadOrdinaryDailySlotBank, ordinaryDailySlotRoute, reconcileOrdinaryDailySlotState} from '../assets/daily-approved-slot-route-20261206.js';
import {submitApprovedDailySlot} from '../assets/daily-approved-slot-evidence-20261206.js';

const read = relative => JSON.parse(fs.readFileSync(new URL('../' + relative, import.meta.url)));
const material = name => read('content/physics-stage9c/' + name + '.json');
const workbook = material('workbook'), mock = material('mock');
const bank = new Map(workbook.map(q => [q.id, q]));
const approved = physicsWorkbookDailySupply.flatMap(entry => entry.concepts.flatMap(g => g.ids));
const date = i => new Date(Date.UTC(2027, 0, 3 + i, 12)).toISOString().slice(0, 10);
const source = id => physicsDailyQuestion(bank.get(id), bank);
function validAnswer(q) {
  return q.physicsFields.map(field => field.accept?.[0] ??
    String(field.value) + (field.unit ? ' ' + (field.unit === 'SHC' ? 'J/(kg°C)' : field.unit) : ''));
}

test('source questions, marks, original images, and prerequisite references', () => {
  const sourceHashes = {
    workbook: 'f8b7b50356455415561915c2eb4dae7d66817c5042873e3239c521d3a2ea00b1',
    mock: 'c9b30933bc99b212cda3bc202e8509bdcb384629dfd97e9253ec7eca900f5556',
    revision_notes: 'ed3094a34bb9d27e1a75ba511787494e2475db49332721aad9af6d0c3bfa12ef'
  };
  for (const [name, hash] of Object.entries(sourceHashes)) {
    const bytes = fs.readFileSync(new URL('../content/physics-stage9c/' + name + '.json', import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash);
  }
  const notes = material('revision_notes');
  assert.deepEqual([workbook.length, mock.length, notes.length], [120, 33, 15]);
  assert.equal(new Set([...workbook, ...mock].map(q => q.id)).size, 153);
  assert.deepEqual([workbook, mock].map(rows => rows.reduce((total, q) => total + q.marks, 0)), [380, 90]);
  for (const rows of [workbook, mock]) {
    const byId = new Map(rows.map(q => [q.id, q]));
    for (const q of rows) {
      assert.ok(q.prompt && q.mark_scheme);
      assert.equal(q.marks, q.structured_rubric.maximum_marks);
      assert.doesNotThrow(() => physicsContext(q, byId));
    }
  }
  const graph = material('stage9c_graph_review');
  assert.equal(graph.assets.length, 11);
  for (const record of graph.assets) {
    const bytes = fs.readFileSync(new URL('..' + physicsDiagram(record.asset), import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], record.dimensions);
  }
  assert.equal(new Set([...workbook, ...mock].flatMap(q => q.assets)).size, 11);
  assert.equal(approved.length, 46);
  assert.equal(new Set(approved).size, 46);
  assert.ok(approved.every(id => bank.has(id)));
});

test('all approved adapters retain full marks and reject incorrect, missing or unrecognised work', () => {
  for (const id of approved) {
    const q = source(id), answers = validAnswer(q);
    const full = markPhysicsWorkbook(q, JSON.stringify(answers));
    assert.deepEqual([full.ok, full.score, full.total], [true, bank.get(id).marks, bank.get(id).marks], id);
    const incomplete = markPhysicsWorkbook(q, JSON.stringify(answers.map((value, index) => index ? value : '')));
    assert.equal(incomplete.score, full.score-1, id);
    assert.equal(markPhysicsWorkbook(q, '[]'), null);
    assert.equal(markPhysicsWorkbook(q, JSON.stringify(answers.map(() => 'unknown'))).score, 0, id);
  }
  const num = (value, unit, tolerance) => ({value, unit, tolerance});
  assert.ok(physicsNumberMatches('18.9 kJ', num(18900, 'J')));
  assert.ok(physicsNumberMatches('1.89 × 10^4 joules', num(18900, 'J')));
  assert.ok(physicsNumberMatches('1.89e4 J', num(18900, 'J')));
  assert.ok(physicsNumberMatches('0.92 kJ/(kg K)', num(920, 'SHC')));
  assert.ok(physicsNumberMatches('151 g', num(.1509, 'kg', .0001)));
  assert.ok(!physicsNumberMatches('151 mg', num(.1509, 'kg', .0001)));
  assert.ok(!physicsNumberMatches('151 g extra', num(.1509, 'kg', .0001)));
  assert.ok(!physicsNumberMatches('0.12 kg', {...num(120, 'g'), required: true}));
  const check = (ref, values) => markPhysicsWorkbook(source('physics-thermal-20261230-workbook-' + ref), JSON.stringify(values));
  assert.equal(check('1-2', ['24', '21', '4', '8', 'Sample B']).score, 3);
  assert.ok(check('3-2', ['liquid and solid', 'vapour and liquid']).ok);
  assert.equal(check('3-2', ['liquid and solid but no solid', 'vapour and liquid']).score, 1);
  assert.equal(check('4-1', ['150 g', '18900', '18.9 kJ']).score, 1);
  assert.ok(check('4-1', ['0.15 kg', 'E = 30 × 4200 × 0.15 = 18900 J', '18.9 kJ']).ok);
  assert.ok(check('4-1', ['0.15 kg', 'E = 30 x 4200 x 0.15', '18.9 kJ']).ok);
  assert.equal(check('e62', ['15/100*20', '75%']).score, 1);
});

test('production planner issues a fixed-quota Physics rotation and reuses approved supply after exposure', () => {
  const today = date(0);
  const concepts = subjectDailyEntry('physics', 9).concepts;
  const ids = concepts.flatMap(g => g.ids);
  const formalAttemptLog = ids.map((id, index) => ({at: date(-2) + 'T12:00:00Z',
    day: date(-2), questionId: id, attemptId: 'historic-' + index, correct: true, formal: true, subject: 'physics', year: 9}));
  const state = {today, dailyLog: {}, daily: [], xp: 1234, formalAttemptLog,
    seenCorrect: Object.fromEntries(ids.map(id => [id, 1]))};
  const before = structuredClone(state);
  const tasks = buildDailyV3(state, [], undefined, {singleStudentDaily: true});
  const slot = tasks.find(task => task.id === 'y8-standard-b');
  assert.equal(slot.assignedSubject, 'physics');
  assert.equal(slot.target, 10);
  const selected = slot.mixedDailySections[0].slots;
  assert.equal(selected.length, 10);
  assert.ok(selected.some(pin => approved.includes(pin.questionId)));
  assert.ok(selected.every(pin => Object.hasOwn(state.seenCorrect, pin.questionId)));
  assert.deepEqual(state, before);
  const refreshed = buildDailyV3({...state, daily: tasks}, [], undefined, {singleStudentDaily: true});
  assert.deepEqual(refreshed.find(task => task.id === slot.id), slot);
  const dayAfter = date(1);
  const next = buildDailyV3({...state, today: dayAfter, dailyLog: {[today]: {tasks}}}, [], undefined, {singleStudentDaily: true});
  assert.notEqual(next.find(task => task.id === slot.id).assignedSubject, 'physics');
});

test('each eligible Workbook item is selected, loaded, marked and reconciled by mixed Daily routes', async t => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async url => url.pathname.endsWith('/content/physics-stage9c/workbook.json') ?
    new Response(JSON.stringify(workbook)) : originalFetch(url);
  t.after(() => { globalThis.fetch = originalFetch; });
  const tested = new Set();
  const catalogue = subjectDailyEntry('physics', 9).concepts.flatMap(g => g.ids);
  const fakeHistory = [{attemptId: 'old-first-answer', day: '2026-12-20', at: '2026-12-20T12:00:00Z', correct: true}];
  const oldDay = {'2026-12-20': {tasks: [{id: 'older', target: 10, progress: 10, done: true}], done: 1, complete: true}};
  let journal = fakeHistory;
  const durable = new Map();
  for (let n = 0; tested.size < approved.length && n < 100; n++) {
    const day = date(n);
    const task = issueMixedDailyTask({today: day, formalAttemptLog: journal, seenCorrect: Object.fromEntries(
      catalogue.filter(id => !approved.includes(id) || tested.has(id)).map(id => [id, 100])
    )}, {id: 'y8-standard-b', assignedSubject: 'physics', assignedYear: 9, planDate: day, target: 10, progress: 0, dailyV3: true}, day);
    let state = {today: day, daily: [task], formalAttemptLog: journal, xp: 500,
      dailyLog: {...oldDay, [day]: {tasks: [task]}}};
    const subject = 'physics', search = '?' + task.href.split('?')[1];
    const questionsForTopic = data => data.questions;
    const readTopic = async topic => read('content/topics/' + topic + '.json');
    const questions = await loadOrdinaryDailySlotBank({task, day, subject, readTopic, questionsForTopic});
    for (let i = 0; i < task.target; i++) {
      const route = ordinaryDailySlotRoute({state, day, subject, search, questions});
      assert.ok(route.eligible, route.reason);
      const item = route.items[0];
      const result = await submitApprovedDailySlot({...route.resolved, questions, journal, slotId: item.slotId,
        answer: item.physicsFields ? JSON.stringify(validAnswer(item)) :
          item.format === 'mc_single' ? item.options[0] : 'legacy fixture',
        now: day + 'T12:00:00Z', markQuestion: (q, response) => q.physicsFields ? markPhysicsWorkbook(q, response) : {ok: true},
        saveFirstAnswer: async entry => {
          if (!durable.has(entry.attemptId)) durable.set(entry.attemptId, entry);
          return durable.get(entry.attemptId);
        }});
      assert.ok(result.saved, result.reason);
      assert.equal(result.entry.correct, true, item.id);
      if (item.physicsFields) tested.add(item.id);
      journal = result.journal;
      state = {...state, formalAttemptLog: journal, ...reconcileOrdinaryDailySlotState({...state, formalAttemptLog: journal}, day, task.id)};
    }
    assert.equal(state.daily[0].done, true);
    assert.equal(state.dailyLog[day].tasks[0].progress, 10);
    assert.equal(state.xp, 500);
    assert.deepEqual(state.dailyLog['2026-12-20'], oldDay['2026-12-20']);
    assert.deepEqual(state.formalAttemptLog[0], fakeHistory[0]);
  }
  assert.deepEqual([...tested].sort(), [...approved].sort());
});
