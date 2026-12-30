import {assertPlainBackupEnvelope} from './backup-import-safety-20261023.js?runtime=a141202612300001';

export function backupPreview(data, current, meta = {}) {
  const parsed = JSON.parse(data);
  assertPlainBackupEnvelope(parsed);
  const describe = state => ({day: state.today || 'Unknown day', done: state.daily.filter(t =>
    t.supplyBlocked!==true&&(t.done===true||(t.id!=='maths-daily'&&Number(t.target)>0&&Number(t.progress)>=Number(t.target)))).length,
    total: state.daily.length, xp: Number(state.xp) || 0});
  return {saved: describe(parsed.state), current: describe(current), savedAt: meta.savedAt || parsed.exportedAt || parsed.savedAt || null};
}
