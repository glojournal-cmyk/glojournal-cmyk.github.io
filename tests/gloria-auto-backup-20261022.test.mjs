import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const script=readFileSync('assets/gloria-auto-backup-20261022.js','utf8');
const home=readFileSync('index.html','utf8');
const page=readFileSync('cloud-backup.html','utf8');
test('auto backup loads without any write or restore to learner progress',()=>{
 assert.match(home,/startAutomaticBackup\(\)/);
 assert.match(script,/captureFullProgress\(\)/);
 assert.doesNotMatch(script,/\.setState\(|localStorage\.setItem\(|localStorage\.removeItem\(/);
});
test('user enrollment is opt-in and removable without cloud delete',()=>{
 assert.match(script,/export async function enrollAutoBackup/);
 assert.match(script,/export async function disableAutoBackup/);
 assert.match(page,/id="enroll"/);
 assert.match(page,/id="disable"/);
 assert.doesNotMatch(script,/\/v1\/delete|\/v1\/purge/);
});
test('server upload token is not embedded in public application sources',()=>{
 assert.doesNotMatch(script,/CLOUDFLARE_API_TOKEN|BACKUP_TOKEN_SHA256/);
 assert.doesNotMatch(page,/CLOUDFLARE_API_TOKEN/);
});

test('automatic snapshots are spaced by one day and tested for local decryptability before upload',()=>{
 assert.match(script,/INTERVAL=24\*60\*60\*1000/);
 assert.match(script,/decryptProgress\(envelope,passphrase\)/);
 assert.match(script,/JSON\.stringify\(restored\)!==JSON\.stringify\(progress\)/);
 assert.match(script,/await encryptVerifiedProgress\(progress,config\.passphrase\)/);
 assert.match(script,/await encryptVerifiedProgress\(source,passphrase\)/);
});

test('full checkpoints include exact linked wallet, assessments and all three journal stores; never credentials',async()=>{
 const {captureFullProgress,regressionReasons,LINKED_KEYS,JOURNALS}=await import('../assets/permanent-progress-protection-20261206.js');
 const main={state:{xp:7902,daily:[],unlockedOutfits:['a'],dailyCompleteAwarded:{'2026-12-05':true}},version:10};
 const wallet={masteryPoints:100,petLevels:{'snow-owl':2},unlockedSecrets:{'snow-owl':true},mpTransactions:[{id:'one',amount:10}]};
 const data=new Map([['lux-scholar-garden-v1',JSON.stringify(main)],['lux-pet-companion-v1',JSON.stringify(wallet)],['lux-assessment-v1','{"results":[1]}'],['auth-token','secret']]);
 const storage={getItem:k=>data.get(k)??null};
 const read=async(name,table)=>({status:'read',rows:[{key:'one',value:{id:'one',correct:true}}]});
 const saved=await captureFullProgress(storage,read);
 assert.equal(saved.raw,JSON.stringify(main));assert.equal(saved.linkedStorage[LINKED_KEYS[0]],JSON.stringify(wallet));assert.equal(saved.linkedStorage['lux-assessment-v1'],'{"results":[1]}');
 assert.equal(Object.keys(saved.journals).length,JOURNALS.length);assert.ok(!JSON.stringify(saved).includes('auth-token'));
 const good=structuredClone(saved);good.linkedStorage[LINKED_KEYS[0]]=JSON.stringify({...wallet,masteryPoints:10});assert.deepEqual(regressionReasons(saved,good),[]);
 const bad=structuredClone(saved);bad.state.xp=2650;bad.state.unlockedOutfits=[];delete bad.linkedStorage[LINKED_KEYS[0]];bad.journals[JOURNALS[0][0]].rows=[];
 assert.ok(regressionReasons(saved,bad).length>=4);
});
test('full backup must decrypt and verify the exact cloud object',()=>{
 assert.match(script,/verifyUploadedBackup\(receipt,config\.token,config\.passphrase,progress\)/);
 assert.match(script,/verifyCheckpoint\(second\)/);
 assert.match(script,/Possible progress rollback/);
});
