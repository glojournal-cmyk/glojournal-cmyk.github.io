export const DAILY_ELIGIBILITY_VERSION = 1;

export const isVocabularySubject = subject => subject === 'french' || subject === 'latin';

export function usesLanguageVocabulary(task) {
  return task?.eligibilityVersion === DAILY_ELIGIBILITY_VERSION &&
    isVocabularySubject(task.id?.slice(0, -6)) && task.id.endsWith('-vocab');
}

export function reviewedDailyQuestion(question) {
  return question?.status === 'enabled' && question.formal !== false &&
    question.preview !== true && !question._repair && !!question.answer &&
    !question.answer.reviewOnly && !question.answer.practiceFeedbackOnly;
}

export function vocabularyIdentity(subject, concept) {
  if (!isVocabularySubject(subject) || typeof concept !== 'string') return null;
  const prefix = new RegExp(`^${subject}-(?:y[789]-)?vocab-`);
  const word = concept.replace(prefix, '');
  return word && word !== concept ? `${subject}-vocab-${word}` : null;
}
