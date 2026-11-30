import assert from 'node:assert/strict';
import {candidateAssignment,release} from '../assets/math-study/higher-daily-150-candidate-20261129.js';
const start='2026-12-01',ids=new Set();
for(let i=0;i<15;i++){
 const day=new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10), rows=candidateAssignment(day,start);
 assert.equal(rows.length,10);
 for(const [id,key] of rows){assert.match(key,/^[A-F]$/);assert.ok(!ids.has(id));ids.add(id);}
 rows[0][0]='mutated';assert.notEqual(candidateAssignment(day,start)[0][0],'mutated');
}
assert.equal(ids.size,150);assert.deepEqual(candidateAssignment('2026-12-16',start),[]);assert.deepEqual(candidateAssignment('2026-11-30',start),[]);assert.deepEqual(candidateAssignment('2026-12-01',null),[]);assert.deepEqual(candidateAssignment('2026-02-30',start),[]);assert.equal(release,'higher-150-20261129');
console.log('150 pinned candidate assignments checked; no activation or learner credit.');
