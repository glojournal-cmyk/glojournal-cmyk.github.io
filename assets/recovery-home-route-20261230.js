import {opens} from './recovery-policy.js';

export function recoveryHomeHref(date) {
  return Number.isFinite(opens(date)) ? '/?recoveryDate=' + encodeURIComponent(date) : '/';
}

export function recoveryHomeDate(search) {
  const date = new URLSearchParams(search).get('recoveryDate');
  return date && Number.isFinite(opens(date)) ? date : null;
}
