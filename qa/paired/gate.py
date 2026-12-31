"""Read only. Check a comparison export and, independently, any final Actions evidence.
Export changed paths against the exact a157 merge base. No checkout or deployment here."""
import json,sys,re
from pathlib import Path
base='4262c8713fe6d4fd253501912c197bfb0d1c5cc8'
bank='a2ae016f452743f691b9bf50b70aefe3b10ca847'
required=set('daily-critical-qa daily-progress-qa daily-progress-regression daily-session-credit-20261021 higher-maths-daily-credit ipad-finish-button-hang-20261111 recovery-dates recovery-integrity'.split())
def check(c):
 def need(ok,msg):
  if not ok:raise SystemExit('BLOCKED: '+msg)
 def sha(x):return bool(re.fullmatch('[a-f0-9]{40}',str(x)))
 need(c.get('mergeBase')==base and c.get('bank')==bank,'unexpected base')
 repair=c.get('repair')
 need(sha(repair) and repair not in {base,bank},'missing repair SHA')
 paths=set(c['paths']);here=Path(__file__).resolve().parent
 manifest=json.loads((here.parent/'open-bank'/'manifest.json').read_text())
 need(any(p.startswith('assets/') and p.endswith('.js') for p in paths),'no runtime repair')
 need(not any(p.startswith(('content/','assessment/','qa/open-bank/')) for p in paths),'question-bank overlap')
 need(not paths.intersection(manifest),'manual semantic reconciliation required: '+str(sorted(paths.intersection(manifest))))
 need(c.get('repairEvidenceAt')==repair and c.get('verifiedPersistence') is True,'repair acceptance evidence required')
 print('Preflight only: use a new isolated integration branch; never push main.')
 if not c.get('integrated'):return
 final=c['integrated'];need(sha(final) and final not in [base,bank,repair],'bad integrated SHA')
 need(c.get('combinedTestsAt')==final and c.get('completeDailyRecovery') is True,'complete combined tests missing')
 for w in sorted(required):
  runs=[r for r in c['runs'] if r['head_sha']==final and r['path']=='.github/workflows/'+w+'.yml']
  need(bool(runs),w+' not run on candidate')
  r=max(runs,key=lambda x:(x['id'],x['run_attempt']))
  need(r['status']=='completed' and r['conclusion']=='success' and r.get('jobs') and all(j['conclusion']=='success' for j in r['jobs']),w+' incomplete or failed')
 print('Evidence summary only. Still requires independent review and explicit approval. Never deploy from this tool.')
if __name__=='__main__':check(json.load(open(sys.argv[1])))
