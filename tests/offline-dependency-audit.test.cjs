const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const {spawnSync}=require('node:child_process');
const script=path.resolve(__dirname,'../scripts/audit-offline-dependencies.cjs');
test('recursive inventory, version variants, CSS, cycles and missing files',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'lux-audit-'));
 try{
  const files={'inventory.json':JSON.stringify({urls:['/assets/a.js?v=1','/assets/a.js?v=2','/assets/a.css']}),'assets/a.js':"import './b.js'; import('/assets/missing.js');",'assets/b.js':"import './a.js?v=1';",'assets/a.css':"x{background:url('../art/a.png')}",'art/a.png':''};
  for(const [name,body] of Object.entries(files)){const dest=path.join(root,name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,body)}
  const run=spawnSync(process.execPath,[script,'inventory.json'],{cwd:root,encoding:'utf8',timeout:5000});
  assert.ifError(run.error);
  assert.equal(run.status,1,run.stderr);
  const out=JSON.parse(run.stdout);
  for(const url of ['/assets/b.js','/art/a.png','/assets/a.js?v=1','/assets/a.js?v=2'])assert.ok(out.urls.includes(url),url);
  assert.deepEqual(out.missing,['/assets/missing.js']);
  assert.equal(out.scannedPaths,5);
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});
