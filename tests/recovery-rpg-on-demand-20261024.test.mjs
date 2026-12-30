import {canRecover as recoveryOpen} from '../assets/recovery-task-ledger-20261017.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8');
const home = read('assets/home-rpg-live-20261019.js');
const quest = read('assets/quest-recovery-20261011.js');
const css = read('assets/home-rpg-live-20261019.css');
const continueJS = read('assets/home-continue-20261010.js');
const restorer = read('assets/home-extras-restorer-20261023.js');
const html = read('index.html');

test('RPG Recovery actually loads the dated task panel on tap, not an empty-state timer', () => {
 const runtime=html.match(/index-BLVOhKhN\.js\?[^"']*&runtime=([a-f0-9]{16})["']/)?.[1];
 assert.ok(runtime, 'The shell must identify the running version');
 const recoveryURL='./quest-recovery-20261011.js?v=20261026-bio-year9-savefix2&ten=20261030-1&poolnote=20261206d&runtime='+runtime;
 assert.ok(home.includes("const loadRecovery = (retry=false) => import('"+recoveryURL+"' + (retry ? '&recoveryRetry=1' : ''))"),'Recovery must use the same runtime as Home');
 assert.ok(restorer.includes(recoveryURL.slice(2)),'Restorer must load the same dated panel');
 assert.match(home, /module\.mountRecoveryPanel\(date\)/);
 assert.doesNotMatch(home, /No Recovery tasks are currently available/);
 assert.match(quest, /export function mountRecoveryPanel\(date\)/);
 assert.match(quest, /rpgHome\?document\.body/);
 assert.match(quest, /lux-rpg-recovery-open/);
});

test('Recovery never overlays ordinary Home and does not observe all animated DOM nodes', () => {
 assert.match(css, /not\(\.lux-rpg-recovery-open\)/);
 assert.match(css, /lux-rpg-recovery-open #lux-recovery-quests/);
 assert.doesNotMatch(quest, /new MutationObserver\(schedule\)/);
 assert.match(quest, /Check saved backup for missing dates/);
});

test('iPad module bootstrap cache versions match after Recovery fix', () => {
 // Compare actual shell-to-restorer-to-RPG cache stamps, not an obsolete
 // hard-coded version. A mixed version is unsafe for iPad offline resume.
 const versionFor=(source,stem)=>{
   const marker=stem+'.js?v=';
   const at=source.indexOf(marker);
   return at<0?null:source.slice(at+marker.length).split(/["'<>\s]/)[0];
 };
 const shellBoot=versionFor(html,'home-extras-restorer-20261023');
 const restorerNext=versionFor(restorer,'home-continue-20261010');
 const continueNext=versionFor(continueJS,'home-rpg-live-20261019');
 assert.ok(shellBoot,'root must specify Recovery bootstrap cache version');
 assert.equal(restorerNext,shellBoot,'Recovery restorer and continuation must have one version');
 assert.equal(continueNext,shellBoot,'Home RPG must have the same continuation version');
 assert.match(html, /home-extras-restorer-20261023\.js\?v=20261115-school-assess2-nav1/);
 assert.match(restorer, /home-continue-20261010\.js\?v=20261115-school-assess2-nav1/);
 assert.match(continueJS, /home-rpg-live-20261019\.js\?v=20261115-school-assess2-nav1/);
 assert.match(home, /home-rpg-live-20261019\.css\?v=20261024-recovery-dialog1/);
 assert.match(restorer, /quest-recovery-20261011\.js\?v=20261026-bio-year9-savefix2&ten=20261030-1&poolnote=20261206d/);
 const shellVersion=(html.match(/index-BLVOhKhN\.js\?v=([^&"'\s]+)/)||[])[1];
 assert.ok(shellVersion,'index shell must identify its app-store module version');
 assert.ok(read('404.html').includes('index-BLVOhKhN.js?v='+shellVersion));
});

test('no result is credited merely by opening a Recovery modal', () => {
 assert.doesNotMatch(home, /\bstore\.setState\s*\(/);
 const ledger=read('assets/recovery-task-ledger-20261017.js');
 assert.equal(recoveryOpen('2026-12-15','2026-12-12'),true);
 assert.equal(recoveryOpen('2026-12-16','2026-12-12'),false);
 // #306: a V3-owned historical task is also never credited by the legacy Recovery ledger.
 assert.match(ledger, /if\(!task\|\|task\.dailyV3===true\|\|Number\(task\.target\)<=0/);
 const engine=read('assets/index-BLVOhKhN.js');
 assert.match(engine, /const supported = \["mistake-review","adaptive-focus","study-session",\.\.\.YEAR8_RECOVERY_TASKS\]/);
 assert.match(engine, /const YEAR8_RECOVERY_TASKS=\[/);
 assert.match(engine, /"latin-standard"/);
});
