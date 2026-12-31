import assert from 'node:assert/strict';
import fs from 'node:fs';

const out=name=>new URL(name,import.meta.url);
const read=name=>JSON.parse(fs.readFileSync(out(name),'utf8'));
const engines=['chromium','webkit'];
const versions=['baseline','candidate'];
const names={chromium:'Chromium',webkit:'WebKit'};
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const round=n=>n==null?'—':String(Math.round(n));
const mib=n=>n==null?'—':(n/1048576).toFixed(2);
const kib=n=>n==null?'—':(n/1024).toFixed(1);
const arrow=(a,b,format=round)=>format(a)+' → '+format(b);
const md=['# Before-and-after benchmark evidence','',
  'All measurements use isolated loopback sessions on the same Windows machine. Browser timings include UI automation and scheduling. Transfer sizes are successful compressed response bodies observed by the local server.','',
  '## Cold independent contexts','',
  'Three samples per engine and route with a clean browser context each time. Times are medians with the full minimum–maximum range. The Biology milestone is the practice heading. Maths and French milestones require the first visible question. Home requires the eleven prepared task cards.','',
  '| Engine | Route | Ready median and range, ms | Local requests | Transfer, KiB | Created question articles |',
  '|---|---|---:|---:|---:|---:|'];
const assets={};
for(const engine of engines){
  const samples=versions.map(version=>read(version+'-'+engine+'.json'));
  for(const name of ['home','biology','french','maths']){
    const [a,b]=samples.map(rows=>rows.filter(r=>r.name===name));
    assert(a.length===3&&b.length===3&&[...a,...b].every(r=>r.status==='ready'&&!r.errors.length));
    const rangeTime=rows=>{const times=rows.map(r=>r.readyMs);return median(times)+' ['+Math.min(...times)+'–'+Math.max(...times)+']';};
    const requests=rows=>median(rows.map(r=>r.records.filter(q=>q.status===200).length));
    const transfer=rows=>median(rows.map(r=>r.records.reduce((sum,q)=>sum+q.bytes,0)));
    const nodes=rows=>median(rows.map(r=>r.data.createdMathsArticles));
    md.push('| '+[names[engine],name,rangeTime(a)+' → '+rangeTime(b),
      arrow(requests(a),requests(b)),arrow(transfer(a),transfer(b),kib),
      name==='maths'?arrow(nodes(a),nodes(b)):'—'].join(' | ')+' |');
    if(name==='home')assets[engine]=[a,b].map(rows=>rows[0].records.filter(r=>
      /\/assessment\/|school-update-202609(?:19|26)\//.test(r.url)).length);
  }
}
md.push('','## User-facing operations with dated history','',
  'One complete browser profile per engine, build and volume, plus a separate 20,000-record Chromium repeat below. Both builds saw all 3,000 or all 20,000 synthetic attempts after boot. The cold Home row starts a new profile. “First” means the first route visit after Home in that profile. “Warm” is a revisit with normal browser caching and previous answers where applicable. Each cell is baseline → candidate in milliseconds.','',
  '| Operation | Chromium 3k | Chromium 20k | WebKit 3k | WebKit 20k |',
  '|---|---:|---:|---:|---:|');
const profiles=engines.flatMap(engine=>{
  const results=versions.map(version=>read('operations-'+version+'-'+engine+'.json'));
  return [3000,20000].map(count=>results.map(rows=>{
    const row=rows.find(x=>x.count===count);
    assert(row&&!row.errors.length&&!row.pageErrors.length);
    assert.equal(row.measurements.find(x=>x.name==='home:cold').value.history,count);
    return row;
  }));
});
const measurements=[
  ['Prepare Home Daily cards','home:cold','ms'],
  ['Open Biology, first','biology:first','ms'],['Open Biology, warm','biology:warm','ms'],
  ['Open Physics, first','physics:first','ms'],['Open Physics, warm','physics:warm','ms'],
  ['French first usable question','french:first','ms'],['French reopen and continue','french:warm','ms'],
  ['French answer to feedback','french:response','feedbackMs'],['French next question','french:response','continueMs'],
  ['Latin first usable question','latin:first','ms'],['Latin reopen and continue','latin:warm','ms'],
  ['Latin answer to feedback','latin:response','feedbackMs'],['Latin next question','latin:response','continueMs'],
  ['Maths first usable question','maths:first','ms'],['Maths reopen and continue','maths:warm','ms'],
  ['Maths answer to feedback','maths:response','feedbackMs'],['Maths next question','maths:response','continueMs'],
  ['Loaded Maths, offline answer to feedback','maths:offline-response','feedbackMs'],
  ['Loaded Maths, offline next question','maths:offline-response','continueMs']
];
for(const [label,measurement,key] of measurements){
  md.push('| '+[label,...profiles.map(p=>arrow(...p.map(row=>row.measurements.find(r=>r.name===measurement)?.[key])))].join(' | ')+' |');
}
md.push('','## Transfer and memory with dated history','',
  'First Maths and French represent the first entry from the prepared profile. JavaScript heap is a point-in-time Chromium CDP reading and varies with garbage collection. Windows WebKit does not expose a comparable heap value through this harness. Article construction is deterministic and recorded separately.','',
  '| Engine and history | French first entry transfer, KiB | French warm entry transfer, KiB | Maths first entry transfer, KiB | Maths first JS heap, MiB | Maths created articles |',
  '|---|---:|---:|---:|---:|---:|');
for(const [i,profile] of profiles.entries()){
  const value=(name,field,format=round)=>arrow(...profile.map(row=>row.measurements.find(r=>r.name===name)?.[field]),format);
  md.push('| '+[names[engines[Math.floor(i/2)]]+' '+(i%2===0?'3k':'20k'),value('french:first','bytes',kib),
    value('french:warm','bytes',kib),value('maths:first','bytes',kib),value('maths:first','jsHeapBytes',mib),
    value('maths:first','articleCreations')].join(' | ')+' |');
}
md.push('','The vocabulary projection itself is 40.6 KiB gzip for French and 37.7 KiB for Latin. The respective indexes were fetched on cold entry and were consumed without the per-topic fallback fan-out.',
  '', 'Both engines completed a Maths answer and moved to the next pinned question with network disabled after the page loaded. This experiment is an in-session offline check. PWA installation, runtime rollout and an offline hard reload through the deployment environment are separate release checks.');
const repeated=versions.map(version=>'operations-'+version+'-chromium-20000.json');
if(repeated.every(name=>fs.existsSync(out(name)))){
  const pairs=repeated.map(name=>read(name)[0]);
  assert(pairs.every(r=>!r.errors.length&&!r.pageErrors.length&&r.count===20000));
  md.push('','## Chromium 20,000-record repeat','',
    'The 20,000-record Chrome profile was repeated to investigate the long French interaction sample. The repeat additionally records the elapsed time for the browser’s tap command.','',
    '| Operation | Baseline → candidate repeat, ms |','|---|---:|');
  for(const [label,name,key] of measurements){
    md.push('| '+label+' | '+arrow(...pairs.map(row=>row.measurements.find(r=>r.name===name)?.[key]))+' |');
  }
  for(const lang of ['French','Latin']){
    md.push('| '+lang+' browser dispatch command | '+arrow(...pairs.map(row=>row.measurements.find(r=>r.name===lang.toLowerCase()+':response')?.tapMs))+' |');
  }
}
const finalNames=engines.flatMap(engine=>['final','final-repeat'].map(tag=>'operations-candidate-'+engine+'-20000-'+tag+'.json'))
  .filter(name=>fs.existsSync(out(name)));
if(finalNames.length){
  md.push('','## Final selector revision, 20,000 records','',
    'Follow-up samples after removing repeated word-identity normalisation inside the weighted selector. The samples are retained individually. Different runs have different cache and scheduling conditions.','',
    '| Trace | French first / feedback / next, ms | Latin first / feedback / next, ms | Notes |',
    '|---|---:|---:|---|');
  for(const name of finalNames){
    const row=read(name)[0],m=key=>row.measurements.find(r=>r.name===key);
    const sequence=lang=>[m(lang+':first')?.ms,m(lang+':response')?.feedbackMs,m(lang+':response')?.continueMs]
      .map(round).join(' / ');
    const status=row.errors.length||row.pageErrors.length?
      row.errors.length+' failed operations, '+row.pageErrors.length+' browser errors in the raw trace':'Operations and page checks passed';
    md.push('| ['+name+']('+name+') | '+sequence('french')+' | '+sequence('latin')+' | '+status+' |');
  }
}
md.push('','## Raw traces','',
  '- Cold samples [Chromium baseline](baseline-chromium.json), [Chromium candidate](candidate-chromium.json), [WebKit baseline](baseline-webkit.json), [WebKit candidate](candidate-webkit.json).',
  '- User operations [Chromium baseline](operations-baseline-chromium.json), [Chromium candidate](operations-candidate-chromium.json), [WebKit baseline](operations-baseline-webkit.json), [WebKit candidate](operations-candidate-webkit.json).');
if(repeated.every(name=>fs.existsSync(out(name))))md.push('- 20,000-record Chromium repeat [baseline](operations-baseline-chromium-20000.json) and [candidate](operations-candidate-chromium-20000.json).');
fs.writeFileSync(out('benchmark-results.md'),md.join('\n')+'\n');
console.log('Wrote cold, warm, transfer, DOM, and memory evidence. Eager Home course requests:',JSON.stringify(assets));
