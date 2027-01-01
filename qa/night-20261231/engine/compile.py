"""Evidence -> small per-cohort indexes. No origin (practice, mock, Mastery) or target percentage is a predicate."""
from pathlib import Path
from hashlib import sha256
import json,re,shutil
def sha(b):return sha256(b).hexdigest()
def objhash(q):return sha(json.dumps(q,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode())
def fits(e):
 reasons=[]
 for field in ['academic','taught','independent','key','player','recovery','current','context','identity']:
  if e.get(field) is not True:reasons.append(field)
 if e.get('inactive',True) is not False:reasons.append('inactive/unknown')
 return reasons
def generate(root,target):
 here=Path(__file__).resolve().parent
 proof=json.loads((here/'proof.json').read_text())
 def load(f):return json.loads((root/f).read_text())
 for f,d in proof['hashes'].items():
  if sha((root/f).read_bytes())!=d:raise ValueError('Reconfirm evidence after drift: '+f)
 rows=[];seen=set();banks={};special={}
 def topic(t):
  if t not in banks:banks[t]={q['id']:q for q in load('content/topics/'+t+'.json')['questions']}
  return banks[t]
 def add(q,s,y,t,fam,why,review=True,taught=True,ctx=True):
  i=q['id'];a=q.get('answer') or {};fmt=q.get('format');stim=q.get('stimulus') or {}
  eligible=fmt in ('mc_single','typed_exact','typed_equivalent','typed_short','controlled_translation')
  keyed=bool(a.get('accepted')) and (fmt!='mc_single' or sum(o in a['accepted'] for o in q['options'])==1)
  independent=not (a.get('reviewOnly') or a.get('practiceFeedbackOnly') or q.get('_repair') or q.get('formal') is False)
  current=q.get('status')=='enabled' and not q.get('preview')
  evidence=dict(academic=review,taught=taught,context=ctx,key=keyed,independent=independent,current=current,identity=bool(q.get('conceptId') and fam),player=eligible,recovery=eligible and all(k in ('text','direction','marks','image','imageAlt') or not v for k,v in stim.items()),inactive=i in proof['inactive'] or i in proof['hardHolds'] or not current)
  if i in ('phys-nov26-d15','phys-nov26-d16','phys-nov26-d01','phys-nov26-r15'):evidence['key']=keyed and len(set(q['options']))==4 and len(a['accepted'])==1 # scoped literal-choice adapter
  if fits(evidence):return False
  if i in seen:raise ValueError(i)
  seen.add(i)
  rows.append([s,y,t,q['conceptId'],i,fam,why]);return True
 # Previously assessed topic rows, matched by approved object rather than by an old route name.
 for x in load('qa-reports/y8-mastery-fill-20261207/new-item-provenance.json'):
  t=x['topicId'];q=topic(t)[x['id']];s=q['subject'] if q.get('subject') else dict(bio='biology',chem='chemistry',phys='physics',fr='french')[t.split('-')[0]]
  if q['id'] in proof['existing']:continue
  assert objhash(q)==proof['signed'][x['id']]
  taught='Y8 outline' in x['basis'] or x['concept'] in proof['covered']
  add(q,s,8,t,q['conceptId'],'Y8' if 'Y8 outline' in x['basis'] else 'bridge',x['reviewer']=='Academic QA by Grok Bot',taught)
 french=load('qa-reports/y8-mastery-crosscheck-20261206/question-verdicts.json')['rows']
 for x in french:
  if not x['group'].startswith('French'):continue
  i=x['question_id'];t=Path(x['bank_file']).stem;q=topic(t)[i]
  assert objhash(q)==x['hash_after']
  if i in proof['existing']:continue
  fam=x['concept_group']
  if fam.startswith('dup-of-s23-'):
   fam=next(r['concept_group']for r in french if '-23-'+fam[-4:]+'-' in r['question_id'] and r['capacity_credit'])
  if fam=='s28-perfect-phrase-identification':fam=next(r['concept_group']for r in french if '-28-0243-' in r['question_id'])
  add(q,'french',8,t,fam,'FR',x['technical_marking']=='PASS' and x['final_status'] in ['PASS','REPAIRED_AND_RETESTED'],bool(x['source_evidence']),x['topic']!='s28' or bool(q.get('stimulus',{}).get('text')))
 for i,(s,y,t,f,digest,ref) in json.loads((here/'additional.json').read_text()).items():
  q=topic(t)[i]
  assert objhash(q)==digest and i not in proof['existing'],i
  assert add(q,s,y,t,f,'night-'+ref),i
 # Exact original prompt/options/accepted answers. Offline one-topic packets; never read a whole assessment on submit.
 packs={}
 for s,path in [('physics','assessment/physics-nov26-20261113.json'),('chemistry','content/exam-revision/chemistry-nov16-2026-applied.json')]:
  source=load(path)
  for j,g in enumerate(source.get('groups',[source])):
   t=f'bankopen-{s}-v1-{j}'
   for original in g['questions']:
    i=original['id']
    if i in source.get('assessmentExclusions',[]) or original.get('marks')!=1 or original.get('format') not in ['mc_single','typed_short'] or original.get('status','enabled')!='enabled':continue
    if original.get('answer',{}).get('mode') not in ['exact_or_equivalent','choice']:continue
    q={k:original[k] for k in ['id','conceptId','prompt','options','answer','format','difficulty','feedback','stimulus','topic'] if k in original}
    q.update(topicId=t,subject=s,year=9,status='enabled',formal=True)
    if original.get('diagram'):
     src=original['diagram']
     if not re.fullmatch('[a-zA-Z0-9_-]+[.]svg',src):raise ValueError(i)
     dest=target/'content/diagrams'/src
     if dest.exists() and dest.read_bytes()!=(root/"assessment/diagrams"/src).read_bytes():raise ValueError(src)
     shutil.copy(root/'assessment/diagrams'/src,dest)
     q['stimulus']=dict(image='/content/diagrams/'+src,imageAlt=original.get('diagramAlt',''))
    if add(q,s,9,t,proof['families'].get(i,q['conceptId']),'assessment',ctx=i not in proof['linked']):
     packs.setdefault(t,dict(subject=s,year=9,status='enabled',topicId=t,title=g.get('title','Chemistry'),questions=[]))['questions'].append(q)
 out=target/'assets'
 for k,p in packs.items():
  (target/'content/topics'/(k+'.json')).write_text(json.dumps(p,ensure_ascii=False,separators=(',',':')))
 # Compact by subject, year and source topic. No unapproved bank is imported at runtime.
 idx={}
 for s,y,t,c,i,f,w in rows:idx.setdefault(s+str(y),{}).setdefault(t,[]).append([i,c if c!=i else '',f if f!=c else '']+([1] if w.startswith(('night-lex','night-pair','night-form41')) else []))
 compact=lambda z:json.dumps(z,separators=(',',':'),ensure_ascii=False)
 (out/'open-index.js').write_text('export const cohort='+compact(idx)+';\n')
 (target/'admission.json').write_text(compact(rows))

 # Reading the old level map only at build time, never during an answer.
 ids=set(json.loads((here/'oldlow.json').read_text()))
 with (out/'open-index.js').open('a') as output:output.write('export const formerLow='+compact(sorted(ids))+';\n')
