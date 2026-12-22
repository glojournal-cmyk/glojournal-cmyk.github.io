const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');

const [directory,definition]=process.argv.slice(2);
const root=path.resolve(directory);
const spec=JSON.parse(fs.readFileSync(definition,'utf8'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const verified=spec.files.map(relative=>{
  const file=path.resolve(root,relative);
  assert.ok(file.startsWith(root+path.sep)&&fs.lstatSync(file).isFile(),relative);
  const canonical=fs.readFileSync(file);
  const verifiedStaged=Buffer.from(canonical.toString('latin1').replaceAll('\r\n','\n').replaceAll('\n','\r\n'),'latin1');
  return {file,relative,verifiedStaged};
});
const actual=hash(JSON.stringify(verified.map(({relative,verifiedStaged})=>[relative,hash(verifiedStaged)])));
assert.equal(actual,spec.digest);
for(const {file,verifiedStaged} of verified)fs.writeFileSync(file,verifiedStaged);
console.log(JSON.stringify({recreatedStagedInputs:verified.length,digest:actual}));
