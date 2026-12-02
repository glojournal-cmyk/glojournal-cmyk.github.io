import fs from 'node:fs';
import assert from 'node:assert/strict';
const baseline=JSON.parse(fs.readFileSync('qa-reports/remaining-592-group-baseline-20261129.json','utf8'));
const evidence=JSON.parse(fs.readFileSync('test-results/academic-qa-question-evidence.json','utf8'));
const ev=new Map(evidence.rows.map(r=>[r.questionId,{...r,suites:["academic-qa-remaining"]}]));
const suites=["science-groups","french-groups","french-y8","french-y8-more","french-y9-more","french-school-delta","french-school-bundle","french-final-followup","latin-verbs","latin-physics","chem-y8","bio-short","phys-applications","phys-applications-more"];
for(const suite of suites){
 const result=JSON.parse(fs.readFileSync("test-results/academic-qa-592-"+suite+".json","utf8"));
 const rows=result.rows||result.evidence;
 assert.ok(Array.isArray(rows),suite+" evidence rows");
 for(const row of rows){
  assert.ok(typeof row.questionId==="string"&&row.questionId,suite+" missing ID");
  const prior=ev.get(row.questionId)||{questionId:row.questionId,suites:[]};
  prior.suites.push(suite);ev.set(row.questionId,prior);
 }
}

assert.equal(baseline.groups.length,72);
assert.equal(baseline.groups.reduce((s,r)=>s+r.openAtReport,0),592);
const candidates=new Set(baseline.groups.flatMap(g=>g.priorRegisterCandidateIds));
const groups=baseline.groups.map(g=>{
 const exactExample=g.exampleIdOrPrefix&&ev.has(g.exampleIdOrPrefix)?g.exampleIdOrPrefix:null;
 const prefixMatches=g.exampleIdOrPrefix&&!exactExample?[...ev.keys()].filter(id=>id.startsWith(g.exampleIdOrPrefix)):[];
 const testedCandidates=g.priorRegisterCandidateIds.filter(id=>ev.has(id));
 return {...g,testedCandidates,exactExampleWithTargetedEvidence:exactExample,possibleExamplePrefixMatches:prefixMatches,untestedCandidates:g.priorRegisterCandidateIds.filter(id=>!ev.has(id)),currentDisposition:'UNRESOLVED_ORIGINAL_FINDING_UNTIL_ITEM_LEVEL_REQA'};
});
const report={allSuitesUniqueEvidenceIds:ev.size,additionalSuites:suites,testedCommit:evidence.testedCommit,prHead:evidence.prHead,baselineOpen:592,baselineGroups:72,distinctOlderCandidates:candidates.size,olderCandidatesWithTargetedEvidence:[...candidates].filter(id=>ev.has(id)).length,countMatchedOlderCandidates:baseline.olderRegisterCountMatchedCandidateIds,groupsWithExactExampleEvidence:groups.filter(g=>g.exactExampleWithTargetedEvidence).length,groupsWithAnyCandidateEvidence:groups.filter(g=>g.testedCandidates.length||g.exactExampleWithTargetedEvidence).length,latest592LedgerReconciled:false,groups};
fs.writeFileSync('test-results/academic-qa-592-reconciliation.json',JSON.stringify(report,null,2)+'\n');
const french=groups.filter(g=>g.group.startsWith("FR-"));
const frenchCandidates=new Set(french.flatMap(g=>g.priorRegisterCandidateIds));
const fr={baselineOpen:french.reduce((n,g)=>n+g.openAtReport,0),groups:french.length,olderCandidateIds:frenchCandidates.size,testedOlderCandidates:[...frenchCandidates].filter(id=>ev.has(id)).length,untestedOlderCandidates:[...frenchCandidates].filter(id=>!ev.has(id)),groupsWithExactExampleEvidence:french.filter(g=>g.exactExampleWithTargetedEvidence).length,originalLedgerReconciled:false,groupsEvidence:french};
fs.writeFileSync("test-results/academic-qa-french-reconciliation.json",JSON.stringify(fr,null,2)+"\n");
console.log("FRENCH_RECONCILIATION "+JSON.stringify(Object.fromEntries(Object.entries(fr).filter(([k])=>k!=="groupsEvidence"))));
const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"';
fs.writeFileSync('test-results/academic-qa-592-reconciliation.csv',['group,open_at_report,original_group_count,older_candidate_count,tested_candidate_count,exact_example_with_targeted_evidence,membership_evidence,current_disposition',...groups.map(g=>[g.group,g.openAtReport,g.originalGroupCount,g.priorRegisterCandidateIds.length,g.testedCandidates.length,g.exactExampleWithTargetedEvidence,g.membershipEvidence,g.currentDisposition].map(csv).join(','))].join('\n')+'\n');
console.log('QA_592_GROUP_RECONCILIATION '+JSON.stringify(Object.fromEntries(Object.entries(report).filter(([k])=>k!=='groups'))));
