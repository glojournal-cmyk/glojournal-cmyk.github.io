// Fail-closed release switch. A candidate record is not a release approval.
// Only a separate, exact-payload release record can open the live Standard B lane.
// No learner data, localStorage, query parameter or clock can enable this switch.
export const SCIENCE_STANDARD_B_RELEASE=Object.freeze({
  enabled:false,
  releaseId:null,
  parentAuthorized:false,
  nonblindReviewAccepted:false,
  physicalIpadAccepted:false,
  taughtTopicIds:[],
  entries:[]
});
const validId=v=>typeof v==='string'&&v.trim().length>0;
const digest=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export function scienceReleaseEntries(release=SCIENCE_STANDARD_B_RELEASE){
  if(release?.enabled!==true||release.parentAuthorized!==true||
     release.nonblindReviewAccepted!==true||release.physicalIpadAccepted!==true||
     !validId(release.releaseId)||!Array.isArray(release.entries)||
     !Array.isArray(release.taughtTopicIds))return [];
  const topics=new Set(),ids=new Set(),entries=[];
  for(const e of release.entries){
    if(!e||e.scienceStandardB!==true||e.academicQA!=='approved'||
       e.taughtVerified!==true||Number(e.year)!==9||
       !['biology','physics'].includes(e.subject)||!validId(e.topicId)||
       !release.taughtTopicIds.includes(e.topicId)||topics.has(e.topicId)||
       !Array.isArray(e.concepts))return [];
    const concepts=new Set();
    for(const g of e.concepts){
      if(!validId(g?.conceptId)||concepts.has(g.conceptId)||
         !Array.isArray(g.ids)||!g.ids.length||
         g.ids.some(id=>!validId(id)||ids.has(id))||
         new Set(g.ids).size!==g.ids.length||
         g.ids.some(id=>!digest(g.runtimeHashById?.[id])||
           !digest(g.sourceHashById?.[id])||!validId(g.originalById?.[id])))return [];
      concepts.add(g.conceptId);for(const id of g.ids)ids.add(id);
    }
    topics.add(e.topicId);entries.push({...e,releaseId:release.releaseId});
  }
  return entries;
}
export const RELEASED_SCIENCE_STANDARD_B=scienceReleaseEntries();
