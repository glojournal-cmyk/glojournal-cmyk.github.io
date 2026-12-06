import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {markBiologyV41Choice} from '../assets/biology-v41-exact-choice-20261206.js';

const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('qa-staging/biology-v43/review.html');
const manifest=JSON.parse(read('qa-staging/biology-v43-grok-review-queue-20261206.json'));
const match=html.match(/<script id="qa-data" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(match);
const data=JSON.parse(match[1]);
const qs=data.questions, ids=qs.map(q=>q.id), reviewIds=qs.filter(q=>q.reviewCandidate===true).map(q=>q.id);
test('frozen full review payload and disabled namespace',()=>{
  assert.equal(crypto.createHash('sha1').update('blob '+Buffer.byteLength(html)+'\0').update(html).digest('hex'),'d25698ec56d9d1ed560fdfbba3c48cce5fc928a3');
  assert.equal(qs.length,191);assert.equal(new Set(ids).size,191);
  assert.equal(reviewIds.length,166);
  assert.deepEqual([...reviewIds].sort(),[...manifest.candidateIds].sort());
  assert.equal(manifest.dailyEligible,false);
  assert.equal(manifest.independentApprovedCount,0);
  for(const q of qs){
    assert.match(q.id,/^Y9BIO-CELLDNA-\d{3}$/);
    assert.equal(q.status,'disabled');
    for(const flag of ['formal','dailyEligible','production','ordinary','preview']) assert.equal(q[flag],false,q.id+' '+flag);
    assert.ok(!['023','034','061','062','063','064','068','095','099'].includes(q.id.slice(-3)));
  }
  for(const item of manifest.changedContentHashes){
    const q=qs.find(q=>q.id===item.id);assert.equal(q.source_review.content_sha256,item.content_sha256);
  }
});
test('all 54 held image assets are present; 69 figure references resolve',()=>{
  assert.equal(Object.keys(data.images).length,54);
  assert.equal(qs.filter(q=>q.stimulus.image).length,69);
  for(const [name,url] of Object.entries(data.images)){
    assert.match(name,/^[a-zA-Z0-9_-]+\.png$/);assert.ok(!['cheek.png','cheek_xy.png','root.png'].includes(name));
    assert.ok(url.startsWith('data:image/png;base64,'));
    assert.equal(Buffer.from(url.split(',')[1],'base64').subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  }
  for(const q of qs.filter(q=>q.stimulus.image)){
    assert.ok(data.images[q.stimulus.image.split('/').pop()]);assert.ok(q.stimulus.imageAlt.trim());
  }
});
test('all real options through actual branch marker, with wrong and replay input rejection',()=>{
  let correct=0,wrong=0;
  for(const q of qs){
    for(const option of q.options){
      const r=markBiologyV41Choice(q,option,'biology'), expected=option===q.answer.accepted[0];
      assert.equal(r.ok,expected,q.id);assert.equal(r.score,Number(expected));expected?correct++:wrong++;
    }
    assert.equal(markBiologyV41Choice(q,'','biology').ok,false);
    assert.equal(markBiologyV41Choice(q,q.answer.accepted[0]+' ','biology').ok,false);
  }
  assert.equal(correct,191);assert.equal(wrong,955);
});
test('review HTML is disconnected from formal app and persistence APIs',()=>{
  assert.ok(html.includes("connect-src 'none'"));assert.ok(html.includes('No Daily credit, MP, XP or saved student record.'));
  const scripts=html.slice(html.indexOf('</script><script>')+17);
  assert.ok(!/\b(?:localStorage|sessionStorage|indexedDB|serviceWorker|fetch|XMLHttpRequest)\b/.test(scripts));
});
