const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const [root,configFile]=process.argv.slice(2),cfg=JSON.parse(fs.readFileSync(configFile));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const rows=fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.relative(root,path.join(e.parentPath,e.name)).split(path.sep).join('/')).sort().map(name=>{
 const bytes=fs.readFileSync(path.join(root,name));return [name,bytes.length,sha(bytes)];
});
assert.equal(rows.length,cfg.files);
assert.equal(rows.reduce((n,row)=>n+row[1],0),cfg.bytes);
assert.equal(sha(JSON.stringify(rows)),cfg.digest);
const pointer=JSON.parse(fs.readFileSync(path.join(root,'release-pointer.json')));
assert.deepEqual([pointer.state,pointer.generation,pointer.current.id],[cfg.phase,cfg.generation,'13776861b76d-382887c015dfd985']);
console.log(JSON.stringify({publishedPhase:cfg.phase,generation:cfg.generation,files:rows.length,bytes:cfg.bytes,digest:cfg.digest}));
