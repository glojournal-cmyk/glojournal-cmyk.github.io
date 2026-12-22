const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');

const limit=1_000_000_000;
const phases=new Set(['stage','maintenance','active','rollback']);
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function inventory(root, include) {
  const files=new Map();
  for(const item of fs.readdirSync(root,{recursive:true,withFileTypes:true})) {
    const file=path.join(item.parentPath,item.name);
    const name=path.relative(root,file).split(path.sep).join('/');
    if(!include(name))continue;
    assert.ok(item.isFile()||item.isDirectory(),`Unsupported publication path: ${name}`);
    if(item.isFile())files.set(name,{file,bytes:fs.statSync(file).size});
  }
  return files;
}

function assemble(packageDir, destination, phase, generation, legacyDir) {
  assert.ok(phases.has(phase),'Supply stage, maintenance, active or rollback');
  assert.ok(destination,'Supply an unused local output directory');
  assert.ok(phase!=='stage'||legacyDir,'Stage requires the preserved, verified live payload');
  const source=path.resolve(packageDir);
  const output=path.resolve(destination);
  assert.ok(!fs.existsSync(output),'Output already exists');
  const report=read(path.join(source,'reports/summary.json'));
  const baked=read(path.join(source,'release-pointer.json'));
  assert.equal(report.mode,'production-maintenance');
  assert.equal(baked.state,'maintenance');
  assert.equal(baked.localOnly,false);
  const staging=phase==='stage';
  const files=staging?inventory(path.resolve(legacyDir),()=>true):new Map();
  for(const [name,entry] of inventory(source,name=>staging?name.startsWith('releases/'):!name.startsWith('reports'))) {
    const previous=files.get(name);
    if(previous)assert.equal(hash(previous.file),hash(entry.file),`Existing immutable path has different bytes: ${name}`);
    files.set(name,entry);
  }
  const inputBytes=[...files.values()].reduce((sum,item)=>sum+item.bytes,0);
  if(!staging)assert.equal(inputBytes,report.bytesPublishedPayload);
  let pointer;
  if(!staging) {
    assert.ok(Number.isSafeInteger(generation)&&generation>=baked.generation,'Supply the agreed pointer generation');
    const state=phase==='maintenance'?'maintenance':'active';
    const rollback=phase==='rollback';
    const template={...baked,generation,state,current:rollback?baked.rollback:baked.current,rollback:rollback?baked.current:baked.rollback};
    pointer=Buffer.from(JSON.stringify(template,null,2)+'\n');
  }
  const actual=inputBytes+(pointer?pointer.length-files.get('release-pointer.json').bytes:0);
  assert.ok(actual<limit,`Pages size limit exceeded: ${actual}`);
  fs.mkdirSync(output);
  for(const [name,entry] of files) {
    const target=path.join(output,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    if(pointer&&name==='release-pointer.json')fs.writeFileSync(target,pointer,{flag:'wx'});
    else fs.copyFileSync(entry.file,target,fs.constants.COPYFILE_EXCL);
  }
  return {phase,bytes:actual,files:files.size,output,generation:staging?null:generation};
}

if(require.main===module) {
  const [packageDir,output,phase,generation,legacyDir]=process.argv.slice(2);
  console.log(JSON.stringify(assemble(packageDir,output,phase,Number(generation),legacyDir)));
}
module.exports={assemble};
