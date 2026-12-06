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

test('full checkpoints include exact linked wallet, assessments and all five journal stores; never credentials',async()=>{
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

test('full restore plans exact main, linked and journal recovery; existing conflicting data cannot be replaced',async()=>{
 const {LINKED_KEYS,JOURNALS}=await import('../assets/permanent-progress-protection-20261206.js');
 const {validateCheckpoint,planFullRestore,restoreFullCheckpoint,permanentAwardPatch,permanentPetPatch}=await import('../assets/full-checkpoint-restore-20261206.js');
 const state={xp:7902,daily:[{id:'test',progress:5}],unlockedOutfits:['earned'],medals:['medal']};
 const raw=JSON.stringify({state,version:10});
 const journals=Object.fromEntries(JOURNALS.map(([name,table])=>[name,{table,status:'absent',rows:[]}]));
 journals[JOURNALS[0][0]]={table:JOURNALS[0][1],status:'read',rows:[{key:'answer',value:{id:'answer',correct:true}}]};
 journals[JOURNALS[3][0]]={table:JOURNALS[3][1],status:'read',rows:[{key:'receipt',value:{key:'receipt'}}]};
 const pet={masteryPoints:24,petLevels:{'snow-owl':2},unlockedSecrets:{'snow-owl':true}};
 const candidate={app:'lux-scholar-garden',storageKey:'lux-scholar-garden-v1',raw,state,protectionVersion:2,linkedStorage:{[LINKED_KEYS[0]]:JSON.stringify(pet)},journals};
 assert.equal(validateCheckpoint(candidate),candidate);
 const empty={raw:null,state:null,linkedStorage:{},journals:{}};
 assert.equal(planFullRestore(candidate,empty).writes.length,2);
 assert.equal(planFullRestore(candidate,empty).journalAdds.reduce((n,g)=>n+g.rows.length,0),2);
 const conflict={...empty,raw:JSON.stringify({state:{xp:8000,daily:[]}}),state:{xp:8000,daily:[]}};
 assert.throws(()=>planFullRestore(candidate,conflict),/replacement blocked/);
 assert.throws(()=>planFullRestore(candidate,{...empty,linkedStorage:{[LINKED_KEYS[0]]:'{"masteryPoints":999}'}}),/linked record differs/);
 const inconsistent=structuredClone(candidate);inconsistent.state.xp=42;assert.throws(()=>validateCheckpoint(inconsistent),/disagree/);
 const broken=structuredClone(candidate);delete broken.journals[JOURNALS[0][0]];assert.throws(()=>validateCheckpoint(broken),/manifest/);
 const memory=new Map(),records=new Map();let fail=false,safetyCopies=0;
 const storage={getItem:k=>memory.get(k)??null,setItem(k,v){if(fail&&k===LINKED_KEYS[0])throw Error('quota');memory.set(k,v)},removeItem:k=>memory.delete(k)};
 const read=async(name)=>({status:records.has(name)?'read':'absent',rows:structuredClone(records.get(name)||[])});
 const add=async g=>records.set(g.name,[...(records.get(g.name)||[]),...structuredClone(g.rows)]);
 const undo=async g=>records.set(g.name,(records.get(g.name)||[]).filter(r=>!g.rows.some(x=>x.key===r.key)));
 const safety=async()=>{safetyCopies++};
 fail=true;await assert.rejects(()=>restoreFullCheckpoint(candidate,{storage,read,add,undo,safety}),/rolled back/);
 assert.equal(memory.size,0);assert.equal([...records.values()].flat().length,0);assert.equal(safetyCopies,1);
 fail=false;const result=await restoreFullCheckpoint(candidate,{storage,read,add,undo,safety});
 assert.equal(result.status,'restored');assert.equal(result.journals,2);assert.equal(memory.get(candidate.storageKey),raw);assert.equal(memory.get(LINKED_KEYS[0]),JSON.stringify(pet));
 assert.equal((await restoreFullCheckpoint(candidate,{storage,read,add,undo,safety})).status,'restored');assert.equal([...records.values()].flat().length,2);
 assert.deepEqual(permanentAwardPatch(candidate,{xp:5000,unlockedOutfits:['later'],medals:[]}),{xp:7902,unlockedOutfits:['later','earned'],medals:['medal']});
 const currentPet={masteryPoints:3,petLevels:{'snow-owl':1,'moon-puff':4},unlockedSecrets:{},species:'moon-puff'};
 assert.deepEqual(permanentPetPatch(candidate,currentPet),{...currentPet,petLevels:{'snow-owl':2,'moon-puff':4},unlockedSecrets:{'snow-owl':true}});
});
