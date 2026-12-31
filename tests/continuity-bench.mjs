import {fixture} from './continuity-fixture.mjs';
import assert from 'node:assert/strict';
for(const count of [3000,5000,10000,15000,20000]){
 const {c,KEY,boot,counts}=fixture(count-1000,'ok',1000);
 await c.__luxPrimaryProgressCodec.ready;
 const original=JSON.parse(c.localStorage.getItem(KEY));
 const runs=[];let value;
 for(let tick=0;tick<9;tick++){
  original.state.xp++;
  original.state.formalAttemptLog.push({...original.state.formalAttemptLog.at(-1),attemptId:'append-'+tick});
  value=JSON.stringify(original);
  const start=performance.now();
  c.localStorage.setItem(KEY,value);
  const ms=performance.now()-start;
  if(tick>=2)runs.push(ms);
  assert.equal(c.localStorage.getItem(KEY),value);
 }
 const next=boot('ok');await next.__luxPrimaryProgressCodec.ready;
 assert.equal(next.localStorage.getItem(KEY),value);
 console.log(JSON.stringify({count,medianMs:+runs.sort((a,b)=>a-b)[3].toFixed(2),rows:JSON.parse(value).state.formalAttemptLog.length,writes:counts.writes}));
}
