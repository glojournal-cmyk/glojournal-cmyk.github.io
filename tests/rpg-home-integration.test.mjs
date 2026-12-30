import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const home = path.resolve(import.meta.dirname,'..');
const js = fs.readFileSync(path.join(home,'assets/home-rpg-live-20261019.js'),'utf8');
const css = fs.readFileSync(path.join(home,'assets/home-rpg-live-20261019.css'),'utf8');

test('integration files are valid and contain no progress writes',()=>{
  const source=js.replace(/^import .*;$/gm,'').replace(/\bconst store = window.previewStore;/,'');
  new vm.Script(source);
  assert.doesNotMatch(js,/\bstore\.setState\s*\(/);
  assert.doesNotMatch(js,/\b(localStorage|sessionStorage)\.setItem\s*\(/);
  assert.doesNotMatch(js,/\baward(?:XP|Credit|Reward)?\s*\(/i);
});
test('official journey selects the live tasks and delays display until App ready',()=>{
  assert.match(js,/LuxHomeJourneyV2Logic\?\.homeJourney/);
  assert.match(js,/progress\.ready/);
  assert.match(js,/window\.__luxAppReady/);
  assert.match(js,/Waiting for today's Daily Tasks/);
  assert.doesNotMatch(js,/Year 7–8 Latin vocab/);
});
test('recovery opens existing panel and never generates substitute Recovery tasks',()=>{
  assert.match(js,/getElementById\('lux-recovery-quests'\)/);
  assert.match(js,/panel\.open = true/);
  assert.doesNotMatch(js,/prepareUnopenedRecovery/);
  assert.doesNotMatch(js,/recordRecoveryAnswer/);
  assert.doesNotMatch(js,/Finish today's ten tasks to rebuild this day/);
});
test('30 day record uses saved dailyLog, including partial evidence but no synthetic credit',()=>{
  assert.match(js,/state\.dailyLog\?\.\[date\]/);
  assert.match(js,/for\(const answer of formalAttemptLog\|\|\[\]\)/);
  assert.match(js,/dailyHistoryRecord\(dailyLog\?\.\[date\],date,attempted.get\(date\)\)/);
  assert.match(js,/openThirtyDayRecord\(\)/);
});
test('uses original uploaded artwork and responsive layout',()=>{
  for(const f of ['scholar-clean.png','shield-cardigan.png','shield-recovery.png','shield-starmap.png'])
    assert.ok(fs.statSync(path.join(home,'art/home-rpg',f)).size > 10000,f);
  for(const f of ['art/garden-wide.jpg','art/scholar-avatar.jpg','art/rpg/moss.png'])
    assert.ok(fs.statSync(path.join(home,f)).size > 10000,f);
  assert.match(css,/@media\(max-width:700px\)/);
  assert.match(css,/rpg-home-live/);
  assert.match(js,/state\.equippedOutfit/);
  assert.match(js,/lux-rpg-live-css/);
  assert.match(js,/make\('div','rpg-nav-live'\)/); // Avoid Pet auto-inserting a duplicate nav item
  assert.match(js,/make\('div',row.href \?/); // Avoid native anchor/button decorators
  assert.match(js,/rpg-continue-live/);
  assert.match(js,/next\.href/);
});

test('RPG Home uses the authoritative evolving pet sprites, not retired thumbnails',()=>{
  assert.ok(js.includes("import { petArtUrl } from '/pet/pet-art-hd-20261009.js"));
  assert.ok(js.includes('pet.petLevels?.[species]'));
  assert.ok(js.includes('const desiredPetArt = petArtUrl(species, stage)'));
  assert.ok(js.includes("if (creature.getAttribute('src') !== desiredPetArt) creature.src = desiredPetArt;"));
  assert.ok(!js.includes('companion-${species}.webp'));
});

test('official Biology date corrected from the old prototype',()=>{
  const assessment=fs.readFileSync(path.join(home,'assessment/app-v2.js'),'utf8');
  assert.match(assessment,/week beginning 16 November 2026/);
  const card=js.split('\n').find(line=>line.includes('Biology · cell structure assessment'));
  assert.ok(card);
  assert.match(card,/w\/c 16 Nov/);
});

test('background is selected from owned rewards, not static garden-wide art',()=>{
  assert.match(js,/B as rewardScenes/);
  assert.match(js,/selectedRewardScene\(state, rewardScenes\)/);
  assert.match(js,/root\.style\.backgroundImage/);
  assert.match(js,/root\.dataset\.equippedScene/);
  assert.match(js,/rpg-scene-picker-live/);
  assert.doesNotMatch(css,/background:#1c3a4a url\('\/art\/garden-wide\.jpg'\)/);
  assert.match(css,/rpg-cast-live::before/);
  assert.match(css,/rpg-pet-live::before/);
  assert.match(js,/cast\.dataset\.sceneGround = scene\.id/);
  assert.match(js,/floorPresets\[scene\.id\]/);
  assert.doesNotMatch(css,/margin-left:clamp\(6rem,22vw,25rem\)/);
});
test('does not replace shared route-shell HTML',()=>{
  // Preview is enabled via pet/home-pet.js only on the home route.
  assert.match(js,/window\.__luxRpgLiveHome/);
  assert.doesNotMatch(js,/document\.write/);
});

test('RPG Recovery retains the native React engine inside the garden scene',()=>{
  assert.match(js,/function openNativeRecovery\(/);
  assert.match(js,/const panel = document\.getElementById\('lux-recovery-quests'\)/);
  assert.match(js,/panel\.open = true/);
  assert.match(css,/html\.lux-rpg-recovery-open #lux-recovery-quests/);
  assert.match(css,/visibility:visible!important/);
  assert.match(js,/gardenModal = 'recovery'/);
  assert.doesNotMatch(js,/\bstore\.setState\s*\(/);
});
test('30 day button opens a read-only in-scene history, and pet faces inward',()=>{
  assert.match(js,/function openThirtyDayRecord\(/);
  assert.match(js,/state\.dailyLog\?\.\[date\]/);
  assert.match(js,/rpg-record-modal-live/);
  assert.match(css,/\.rpg-home-live \.rpg-pet-live img\{transform:scaleX\(-1\)/);
  assert.match(css,/\.rpg-home-live \.rpg-days-live\{position:relative/);
});

test('the 30-day action is singular, anchored in the stable HUD, not in quests',()=>{
  assert.match(js,/make\('div','rpg-hud-live'\)/);
  assert.match(js,/hud\.append\(days\)/);
  assert.match(js,/rail\.append\(panel,timeline,orbs\)/);
  assert.match(js,/make\('div','rpg-days-timeline-live'\)/);
  assert.doesNotMatch(js,/panel\.append\(days\)/);
  assert.match(css,/\.rpg-home-live \.rpg-rail-live\{z-index:4!important\}/);
});

test('iPad nav is viewport-fixed and Settings opens native Scholar settings',()=>{
 assert.match(css,/\.rpg-home-live \.rpg-nav-live \{\s*position:fixed!important/);
 assert.match(js,/\['Settings','\/scholar\/\?open=settings'\]/);
 assert.match(js,/getHomePersonality\(petState\(\),'',greetingCount\+\+\)/);
 assert.match(js,/greeting\.setAttribute\('role','status'\)/);
});
