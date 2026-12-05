// Audit-only guard for known unsafe science rubric assertions.
// A REVIEW result never grants automatic marks or Daily credit.
// Deliberately does not interpret ordinary scientific negation (e.g. "no oxygen").
const science=new Set(['biology','chemistry','physics']);
const explicitDenial=/(?:\b(?:it|this|that)\s+(?:(?:is|was)\s+(?:not\s+(?:true|correct|accurate)|false|incorrect|wrong)|(?:isn't|wasn't)\s+(?:true|correct|accurate))\s+(?:that\b|[:;,])|\b(?:i|we)\s+(?:do\s+not|don't|cannot|can't)\s+(?:agree|accept|believe)\s+(?:that\b|with\b)|\b(?:i|we)\s+disagree\s+with\s+(?:the|this|that)\s+(?:statement|answer|claim)\b|\b(?:wrong|incorrect|false)\s+(?:answer|statement|claim)\s*[:;,]|\b(?:the|this|that|my)\s+(?:answer|statement|claim)\s+(?:is|was)\s+(?:wrong|incorrect|false)\s*[:;,])/i;
export const normalizeDenialText=x=>String(x??'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
export function hasExplicitDenial(value){return explicitDenial.test(normalizeDenialText(value));}
export function guardScienceMarker(original){
 if(typeof original!=='function')throw Error('Original marker required');
 return function(q,input,subject,extras){
  // Only route ambiguous metalinguistic denial on indicative rubrics.
  // Keep explicit reviewed answer formats and all non-science routes unchanged.
  if(science.has(subject)&&Array.isArray(q?.answer?.markPoints)&&q.answer.markPoints.length&&hasExplicitDenial(input)){
   const total=q.answer.totalMarks||q.answer.markPoints.length;
   return {ok:false,score:0,total,accentOnly:false,reviewOnly:true,errorKind:'review',model:q.answer.modelAnswer||q.answer.markPoints.join('; '),pointResults:q.answer.markPoints.map(()=>false),auditHoldReason:'EXPLICIT_DENIAL_REQUIRES_SEMANTIC_REVIEW'};
  }
  return original(q,input,subject,extras);
 };
}
