// QA-only adapter. Do not import in production. All outputs are non-formal, zero-credit.
export function isRepairCandidate(q){return typeof q?.id==='string'&&q.id.startsWith('CHEM-Y9-AUT-')}
export function excludeReviewCandidates(questions){return questions.filter(q=>!isRepairCandidate(q))}
export function createPracticeQABridge(bank,createPreviewMarker){
  const snapshot=structuredClone(bank),byId=new Map(snapshot.items.map(q=>[q.id,q])),mark=createPreviewMarker(snapshot);
  return (q,response,subject,extra={})=>{
    if(!isRepairCandidate(q))return null;
    const canonical=byId.get(q.id),exact=canonical&&JSON.stringify(q)===JSON.stringify(canonical);
    const safe=exact&&subject==='chemistry'&&canonical.year===9&&canonical.preview===true;
    const result=safe?mark(q.id,response):{route:'REVIEW',recognisedMarks:0,maxMarks:canonical?.marks??0,fields:[]};
    return {ok:false,score:0,total:result.maxMarks,accentOnly:false,errorKind:'preview-only',model:canonical?.answer?.modelResponse??'',
      route:result.route,recognisedMarks:result.recognisedMarks,recognitionFields:result.fields??[],
      formal:false,credit:0,final:false,dailyEligible:false,masteryEvidence:false,productionEligible:false};
  };
}
export function previewReceipt(q,grade){return {questionId:q.id,correct:false,formal:false,preview:true,repair:false,recognisedMarks:grade.recognisedMarks,credit:0}}
