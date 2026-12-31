// Read-only Daily History presentation. Never edit saved learner evidence.
export const CORE_DAILY_TASK_IDS = Object.freeze([
  'latin-vocab','french-vocab','latin-standard','y8-standard-a','y8-standard-b',
  'y8-mastery-a','y8-mastery-b','weakness-review','due-review','year9-light'
]);
const ARCHIVED_OLD_DAILY_IDS = new Set([
  'study-session','year8-long-review','tend-garden','play-game'
]);
const nonnegative = value => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
export const dailyHistoryTaskComplete = task => task?.supplyBlocked !== true && (task?.done === true ||
  (task?.id !== 'maths-daily' && Number(task?.target) > 0 && nonnegative(task.progress) >= Number(task.target)));

// The iPad 26/28 October emergency backups preserve four older Daily IDs in
// addition to the 10 active assignments. Retain all 14 for export/recovery;
// only the presentation of a complete, unambiguous canonical set uses 10.
function datedAssignments(row, date) {
  const tasks = Array.isArray(row?.tasks) ? row.tasks.filter(task => typeof task?.id === 'string' && task.id &&
    (task.dailyV3 !== true || !task.planDate || task.planDate === date)) : [];
  const coreIds = new Set(CORE_DAILY_TASK_IDS);
  const extra = tasks.filter(task => !coreIds.has(task.id));
  const core = tasks.filter(task => coreIds.has(task.id));
  const canonicalOnly = date >= '2026-10-24' && extra.length > 0 && tasks.every(task => task.dailyV3 !== true) &&
    core.length === 10 && new Set(core.map(task => task.id)).size === 10 &&
    extra.every(task => ARCHIVED_OLD_DAILY_IDS.has(task.id));
  return {tasks:canonicalOnly ? core : tasks, archived:canonicalOnly ? extra : [],
    canonicalOnly, includesOldTasks:!canonicalOnly && tasks.length > 10 && extra.some(task => ARCHIVED_OLD_DAILY_IDS.has(task.id))};
}

export function dailyHistorySummary(row, date) {
  const {tasks, archived, canonicalOnly, includesOldTasks} = datedAssignments(row, date);
  // Some older records have a saved aggregate and no individual assignment rows.
  const total = tasks.length || (!row?.tasks?.length ? nonnegative(row?.total) : 0);
  const done = tasks.length ? tasks.filter(dailyHistoryTaskComplete).length : Math.min(total, nonnegative(row?.done));
  return {total, done, extraSavedRecords:archived.length, canonicalOnly, includesOldTasks};
}

export function dailyHistoryRecord(row, date, attemptedTasks) {
  const {tasks, archived} = datedAssignments(row, date);
  const summary = dailyHistorySummary(row, date);
  const started = summary.done > 0 || tasks.some(task => nonnegative(task.progress) > 0 || attemptedTasks?.has(task.id));
  return {
    ...summary, tasks, archived,
    status:!summary.total ? 'no-record' : summary.done === summary.total ? 'done' : started ? 'partial' : 'not-started'
  };
}
