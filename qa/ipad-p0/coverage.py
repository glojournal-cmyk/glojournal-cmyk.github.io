from pathlib import Path
import subprocess,re,csv,sys,collections
base='6d3ce31163d7bc829db2511be45d22d0b40dec5c'
paths=subprocess.check_output(['git','ls-tree','-r','--name-only',base],text=True).splitlines()
patterns={'browser':'playwright|puppeteer|chromium\\.launch|webkit\\.launch','action':r'\.(?:tap|click|press|fill)\(','skin':'gloria-practice-mockup|practice-studio-|blue-and-gold','card':'lux-practice-view','legacy_next':'data-lux-quiz-next','Y8_module':'quiz-session-y8fix','alt_module':'quiz-session-rWAnuDVj','old_portal':'/session/(?:latin|french|bio)-','fixed':'v3slots|v3recovery|sg-fixed|data-slot-id|pinned-recovery-readable','due':'due-review','vocab':'y8vocab|(?:latin|french)-vocab','dictation':'dictation','ack':'publisher-head:1|missingAckCount|stopImmediatePropagation','recovery':'recover'}
rows=[]
for name in paths:
 if not name.endswith(('.py','.cjs','.js','.mjs','.ts','.sh','.html')) or not (name.startswith(('tests/','qa/','cloudflare-backup/tests/','.github/')) or re.search(r'(?:[.-]test\.|-regression\.|-smoke\.)',name)):continue
 s=subprocess.check_output(['git','show',base+':'+name]).decode(errors='replace')
 rows.append([name]+[int(bool(re.search(p,s,re.I))) for p in patterns.values()])
out=csv.writer(sys.stdout,lineterminator='\n')
out.writerow(['path',*patterns]);out.writerows(rows)
print(len(rows),dict(zip(patterns,map(sum,zip(*(r[1:] for r in rows))))),file=sys.stderr)
for k in range(3,13):
 print(list(patterns)[k-1],sum(r[1]*r[2]*r[k] for r in rows),file=sys.stderr)
