// Resolve the Daily practise lock/heading topic name without waiting for the
// catalog topic list. Catalog lookup remains first so other subjects stay as they are.
export function dailyLockedTopicTitle({topics=[], pinnedTopic='', assignment=null}={}){
  const id=String(pinnedTopic||assignment?.assignedTopic||assignment?.reviewTopic||assignment?.focusTopic||'');
  const fromList=String((Array.isArray(topics)?topics:[]).find(t=>t&&t.topicId===id)?.title||'').trim();
  if(fromList)return fromList;
  const label=String(assignment?.assignedLabel||'').trim();
  if(label)return label;
  const title=String(assignment?.title||'');
  const m=title.match(/Standard B · Year \d+ · (.+)$/);
  if(m&&m[1].trim())return m[1].trim();
  return 'the assigned topic';
}
