const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const [baseline, candidate, phase, output] = process.argv.slice(2);
const json = file => JSON.parse(fs.readFileSync(file));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const baselinePointer = json(path.join(baseline, 'release-pointer.json'));
const target = json(path.join(candidate, 'release-pointer.json')).current;
assert.equal(baselinePointer.current.id, '13776861b76d-382887c015dfd985');
assert.equal(baselinePointer.generation, 2);
assert.equal(baselinePointer.state, 'active');
assert.equal(target.id, '4e367b677d41-c68427c3266a296f');
const currentDescriptor = json(baseline + baselinePointer.current.descriptor);
const targetDescriptor = json(candidate + target.descriptor);
assert.equal(targetDescriptor.storageContract, currentDescriptor.storageContract);
assert.equal(targetDescriptor.mediaPrefix, currentDescriptor.mediaPrefix);
assert.equal(digest(fs.readFileSync(candidate + target.descriptor)), target.descriptorSha256);
assert.equal(targetDescriptor.activationAllowed, true);
const maintenance = {...baselinePointer, state:'maintenance', generation:3, current:target, rollback:baselinePointer.current};
const active = {...maintenance, state:'active', generation:4};
const url = 'https://glojournal-cmyk.github.io';
async function readLive(file) {
  const response = await fetch(url + file, {cache:'no-store', signal:AbortSignal.timeout(12000)});
  assert.equal(response.status, 200, file);
  return Buffer.from(await response.arrayBuffer());
}
async function main(){
  const checkLive = !process.env.SG_LOCAL_REHEARSAL;
  const expected = phase==='verify-active'?active:phase==='activate'?maintenance:baselinePointer;
  if(checkLive)assert.deepEqual(JSON.parse(await readLive('/release-pointer.json')), expected);
  const targetAssets = Object.entries(targetDescriptor.integrity);
  for(const [key,sha] of targetAssets){
    const source = key.startsWith('/releases/'+target.id+'/')?candidate:baseline;
    assert.equal(digest(fs.readFileSync(source+key)),sha,key);
  }
  if(phase==='verify-active'){
    await verifyLiveVersion();
    return;
  }
  if(checkLive && phase!=='prestage')await verifyLiveVersion();
  assert.ok(['prestage','maintenance','activate'].includes(phase));
  fs.cpSync(baseline,output,{recursive:true,errorOnExist:true,force:false});
  fs.cpSync(path.join(candidate,'releases',target.id),path.join(output,'releases',target.id),{recursive:true,errorOnExist:true,force:false});
  const pointer=phase==='activate'?active:phase==='maintenance'?maintenance:baselinePointer;
  if(phase!=='prestage')fs.writeFileSync(path.join(output,'release-pointer.json'),JSON.stringify(pointer,null,2)+'\n');
  const bytes=fs.readdirSync(output,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
    .reduce((sum,f)=>sum+fs.statSync(path.join(f.parentPath,f.name)).size,0);
  assert.ok(bytes<1_000_000_000);
  console.log(JSON.stringify({phase,release:target.id,bytes,filesChecked:targetAssets.length,pointer}));
  async function verifyLiveVersion(){
    assert.equal(digest(await readLive(target.descriptor)),target.descriptorSha256);
    const core=Object.entries(targetDescriptor.integrity).filter(([name])=>/\/(?:daily-tasks-v3-20261122\.js|v3-languages-slot-candidate-20261212\.js|daily-approved-slot-view-20261206\.js|practice\.js)$/.test(name));
    assert.ok(core.length>=4);
    for(const [name,sha] of core)assert.equal(digest(await readLive(name)),sha,name);
  }
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
