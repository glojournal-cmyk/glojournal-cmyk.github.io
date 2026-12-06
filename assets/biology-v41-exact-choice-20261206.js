// V4.1 candidate-only exact choice marking. Preserve decimal points, signs and units.
// A selected answer must be one of the six literal option strings. Never apply the prose normaliser.
export function markBiologyV41Choice(q, input, subject) {
  if (subject !== 'biology' || !/^Y9BIO-CELLDNA-\d{3}$/.test(String(q?.id ?? ''))) return null;
  const options = q.options, accepted = q.answer?.accepted;
  const valid = q.format === 'mc_single' && q.answer?.mode === 'choice' &&
    Array.isArray(options) && options.length === 6 && options.every(s => typeof s === 'string' && s.trim()) &&
    new Set(options).size === 6 && Array.isArray(accepted) && accepted.length === 1 &&
    typeof accepted[0] === 'string' && options.includes(accepted[0]);
  if (!valid) return {ok:false,score:0,total:0,accentOnly:false,errorKind:'review',reviewOnly:true,model:''};
  const model = accepted[0];
  const ok = typeof input === 'string' && options.includes(input) && input === model;
  return {ok,score:Number(ok),total:1,accentOnly:false,errorKind:ok?'none':(input == null || input === ''?'blank':'wrong'),model};
}
