const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const [root,configFile]=process.argv.slice(2),cfg=JSON.parse(fs.readFileSync(configFile));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const rows=fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.relative(root,path.join(e.parentPath,e.name)).split(path.sep).join('/')).sort().map(name=>{
  const bytes=fs.readFileSync(path.join(root,name));
  return [name,bytes.length,sha(bytes)];
});
assert.equal(rows.length,cfg.payloadFiles);
assert.equal(rows.reduce((n,row)=>n+row[1],0),cfg.payloadBytes);
assert.equal(sha(JSON.stringify(rows)),cfg.payloadDigest);
assert.ok(!rows.some(row=>row[0]==='release-pointer.json'||row[0].startsWith('_sg/')||row[0].startsWith('immutable/')));
console.log(JSON.stringify({stage:1,files:rows.length,bytes:cfg.payloadBytes,digest:cfg.payloadDigest}));
