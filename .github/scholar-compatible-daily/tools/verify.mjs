import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir} from 'node:fs/promises';
import path from 'node:path';
import {validate} from './build.mjs';

const root=path.resolve(process.argv[2]||'');
if (!process.argv[2]) throw Error('Usage: node verify.mjs LOCAL_PACKAGE');
const load=async file=>JSON.parse(await readFile(file,'utf8'));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const summary=await load(path.join(root,'reports','summary.json'));
assert.ok(summary.mode===undefined||['local','production-maintenance'].includes(summary.mode));
const production=summary.mode==='production-maintenance';
const verified=new Map();
const results=[];
const maths='study/maths/higher-practice/practice.js';

async function check(url, expected, expectedBytes) {
  const file=path.resolve(root,'.'+url);
  assert.ok(file.startsWith(root+path.sep),url);
  if (!verified.has(url)) {
    const bytes=await readFile(file);
    verified.set(url,{sha256:digest(bytes),bytes:bytes.length});
  }
  assert.deepEqual(verified.get(url),{sha256:expected,bytes:expectedBytes},url);
}

for (const release of summary.releases) {
  const manifestPath=path.join(root,'reports',release.release+'.json');
  const manifestBytes=await readFile(manifestPath);
  assert.equal(digest(manifestBytes),release.manifestSha256);
  const manifest=JSON.parse(manifestBytes);
  assert.deepEqual(validate(manifest),manifest.criticalFiles);
  const descriptorPath=manifest.releasePrefix+'/release.json';
  const descriptor=await readFile(path.join(root,'.'+descriptorPath));
  const releaseFile=JSON.parse(descriptor);
  assert.equal(releaseFile.schema,2);
  assert.equal(releaseFile.localOnly,!production);
  assert.equal(releaseFile.storageContract,'scholar-local-first-answer-v1');
  assert.equal(releaseFile.activationAllowed,production);
  assert.equal(releaseFile.dependencyManifestSha256,digest(manifestBytes));
  assert.deepEqual(releaseFile.routes,manifest.routes);
  assert.equal(releaseFile.id,manifest.version);
  const reference=summary.candidates.find(candidate=>candidate.id===releaseFile.id);
  assert.equal(reference.descriptor,descriptorPath);
  assert.equal(reference.descriptorSha256,digest(descriptor));
  await check(descriptorPath,digest(descriptor),release.descriptorBytes);
  for (const file of manifest.files) await check(file.url,file.sha256,file.bytes);

  const lookup=new Map(manifest.files.map(row=>[row.file,row]));
  const critical={
    'index.html':['assets/index-BLVOhKhN.js'],
    'study/maths/higher-practice/index.html':[maths],
    [maths]:['assets/recovery-policy.js','assets/math-study/higher-daily-20261125.js',
      'assets/math-study/y9-word-papers-render-20261205.js','assets/math-study/higher-recovery-20261206.js','assets/durable-study-evidence-20261018.js'],
    'assets/math-study/y9-word-papers-render-20261205.js':['assets/math-study/y9-word-papers-bank-20261205.js'],
    'assets/durable-study-evidence-20261018.js':['assets/first-answer-worker-20261212.js'],
    'assets/first-answer-worker-20261212.js':['assets/durable-study-evidence-20261018.js'],
  };
  for (const [file,targets] of Object.entries(critical)) {
    const source=lookup.get(file);
    const code=await readFile(path.join(root,'.'+source.url),'utf8');
    for (const target of targets) {
      const edge=source.edges.find(item=>item.target===target&&item.status==='resolved');
      assert.ok(edge,`${file} → ${target}`);
      assert.ok(edge.to.startsWith(manifest.releasePrefix+'/'),edge.to);
      assert.ok(code.includes(edge.to.split('?')[0]),`${file} emitted dependency`);
    }
  }
  assert.ok(lookup.get('assets/academic-registry.js').url.startsWith(manifest.releasePrefix+'/'));
  const diagrams=manifest.files.filter(file=>file.file.startsWith('qa-staging/'));
  const allowed=lookup.get('assets/daily-question-diagram.js').edges.filter(edge=>edge.status==='presentation-pinned');
  assert.equal(diagrams.length,7,'Only the existing Standard B diagram allowlist may leave staging');
  assert.deepEqual([...new Set(allowed.map(edge=>edge.target))].sort(),diagrams.map(file=>file.file).sort());
  for (const file of diagrams) assert.equal(file.sha256,file.sourceSha256,'Approved diagram bytes changed');
  const recoveryPolicy=lookup.get('assets/recovery-policy.js');
  assert.equal(recoveryPolicy.sha256,recoveryPolicy.sourceSha256,'Recovery policy changed while packaging');
  for (const file of manifest.files.filter(row=>/^(?:content\/.*\.json|__grok\/icon-180\.png)$/.test(row.file))) {
    assert.equal(file.sha256,file.sourceSha256,`Data file modified: ${file.file}`);
  }
  results.push({release:manifest.version,criticalFiles:manifest.criticalFiles.length,checkedCriticalLinks:Object.values(critical).flat().length,
    routeCount:Object.keys(manifest.routes).length,reviewEdges:manifest.review.length,
    criticalReviewEdges:manifest.review.filter(edge=>edge.critical).length});
}

for(const [url,file] of Object.entries(summary.localBootstrapFiles)) await check(url,file.sha256,file.bytes);
const pointer=await load(path.join(root,'release-pointer.json'));
assert.equal(pointer.localOnly,!production);
if (production) {
  assert.equal(pointer.state,'maintenance');
  assert.equal(summary.readyToDeploy,false);
}
assert.deepEqual([pointer.current,pointer.rollback],summary.candidates);

const entries=await readdir(root,{recursive:true,withFileTypes:true});
const payload=entries.filter(entry=>entry.isFile()).map(entry=>path.relative(root,path.join(entry.parentPath,entry.name)).split(path.sep).join('/'))
  .filter(file=>!file.startsWith('reports/'));
assert.deepEqual(payload.sort(),[...verified.keys()].map(file=>file.slice(1)).sort(),'Unexpected packaged files');
const bytes=[...verified.values()].reduce((sum,item)=>sum+item.bytes,0);
assert.equal(bytes,summary.bytesPublishedPayload);
assert.ok(bytes<1_000_000_000);
assert.ok(results.length>=2 && new Set(results.map(row=>row.release)).size===results.length);
console.log(JSON.stringify({status:'PASS',payloadBytes:bytes,payloadFiles:verified.size,releases:results},null,2));
