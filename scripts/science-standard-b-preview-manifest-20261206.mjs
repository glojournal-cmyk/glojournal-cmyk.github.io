// Generate candidate entries for explicit review or isolated counterfactual testing.
// This script never writes a release flag, a learner record or an approved manifest.
import {SCIENCE_STANDARD_B_INDEX as index} from '../assets/science-standard-b-candidate-index-20261206.js';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
assert.equal(index.items.length,180);
assert.equal(index.summary.packetSHA256,'67a250d5c5a9988c37adaafcf9a0782ce2e96671ee1a9d5ba9a3f50966751d15');
assert.equal(sha(index.items.map(x=>[x.id,x.originalPayloadSHA256,x.reviewerDecision])),'618a67a4986dbe27b2bef918e6dbfb5e98329af13c46b281489d00c8e849c0bc');
const caps=[
 ['nucleus-location',[1,2,13,19,148]],
 ['image-size-calculation',[68,69,79,80,81,86,87,88,89,95,105,107]],
 ['length-unit-conversion',[83,84,85,90,94]],
 ['microscope-total-magnification',[73,98]],
 ['population-doubling',[120,129,143,144,145,146,149,150]],
 ['black-surface-emission',[48,49,55]],
 ['cooling-rate-calculation',[43,45]],
 ['sperm-tail',[64,65]],
 ['mitosis-schematic',[131,136]],
 ['root-tip-photo',[179,180]],
 ['contamination-control',[151,152,155,160]],
 ['density-calculation',[172,173,174,176]]
];
// Pinned to the exact packet order and decision digest above. Caps restrict
// co-selection only; they do not claim these are all equivalent skills.
const capByCluster=new Map();
for(const [family,positions] of caps)for(const position of positions){
 const row=index.items[position-1];assert.ok(row);
 if(capByCluster.has(row.cluster))assert.equal(capByCluster.get(row.cluster),family,row.id);
 capByCluster.set(row.cluster,family);
}
export const reviewIndex=index;
export function scienceCandidateManifest({includeRepaired=false,includeScopeCautions=false}={}){
 const byTopic=new Map();
 for(const row of index.items){
  if(!includeRepaired&&row.reviewerDecision!=='ACADEMIC_PASS')continue;
  if(!includeScopeCautions&&['VISUAL_SCOPE_HOLD','NEW_MICROGRAPH_SCOPE_HOLD'].includes(row.sourceLane))continue;
  if(!byTopic.has(row.topicId))byTopic.set(row.topicId,new Map());
  const groups=byTopic.get(row.topicId);
  if(!groups.has(row.cluster))groups.set(row.cluster,{conceptId:row.cluster,sessionFamily:capByCluster.get(row.cluster)||row.cluster,ids:[],originalById:{},sourceHashById:{},runtimeHashById:{}});
  const g=groups.get(row.cluster),id=row.runtimeId;
  g.ids.push(id);g.originalById[id]=row.id;g.sourceHashById[id]=row.sourcePayloadSHA256;g.runtimeHashById[id]=row.runtimePayloadSHA256;
 }
 return index.topics.filter(t=>byTopic.has(t.topicId)).map(t=>({subject:t.subject,topicId:t.topicId,title:t.title,year:9,scienceStandardB:true,
  academicQA:'candidate',taughtVerified:false,concepts:[...byTopic.get(t.topicId).values()]}));
}
export function counterfactualScienceEntries(options={}){
 return scienceCandidateManifest(options).map(t=>({...t,academicQA:'approved',taughtVerified:true,releaseId:'TEST-ONLY-NOT-A-REAL-RELEASE'}));
}
