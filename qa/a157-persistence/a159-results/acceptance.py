"""Strict evidence index, not an alternative to the outstanding full acceptance runner."""
from pathlib import Path
import json
p=Path(__file__).resolve().parent
def data(name):return (p/name).read_text()
for engine in ['chromium','webkit']:
 paired=[json.loads(l) for l in data(engine+'-r5.log').splitlines()]
 control,parallel=paired
 assert control['scenario']=='serial' and parallel['scenario']=='simultaneous'
 assert control['after'][0]==10008 and len(control['after'][1])==2 and control['after'][2]==2
 print(engine,'same award outcome',parallel['after'][0]==control['after'][0] and parallel['after'][2]==control['after'][2])
 assert 'PASS real Home' in data('bridge-'+engine+'.log')
 assert 'app rollback and forward' in data('bridge-'+engine+'.log')
 assert 'ROUNDTRIP '+engine+' 20001 19001' in data('large.log')
 assert 'V3_MATHS_RECOVERY_ROUTE_PASS '+engine in data('recovery.log')
 assert 'migration abort/resume' in data('receipts.log')
print('NO-GO: partial evidence only. R5 must be reconciled and R1–R10 rerun on a new, immutable SHA.')
raise SystemExit(1)
