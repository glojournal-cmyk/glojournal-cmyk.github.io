from tally import *
import xml.etree.ElementTree as ET,unicodedata
from PIL import Image
from functools import lru_cache
graphs=json.load(open('src/assets/math-study/graphs.json'))
math=json.load(open('run/mathchecks.json'));ex=json.load(open('run/exceptions.json'))
links=json.load(open('qa-night/open-bank/links.json'))
ids=json.load(open('qa-night/open-bank/additional.json'))
prior={r[1]:r for r in sheet('0-4')}
gate={r[0]:r for r in sheet('0-5')}
files=set(json.load(open('sealed8/core-manifest.json'))['files'])
names=collections.defaultdict(list)
for f in files:names[P(f).name].append(f)
@lru_cache(None)
def media(f,path):
 if not isinstance(f,str):return 'not-simple'
 if f in graphs:
  assert ET.fromstring(graphs[f]).tag.endswith('svg');return 'inline graph'
 if not re.search(r'\.(png|webp|gif|jpe?g|svg)$',f,re.I):return 'complex reference'
 options=['content/diagrams/physics-stage9c/'+P(f).name if f.startswith('assets/') else '',f.lstrip('/'),str(P(path).parent/f),'assessment/diagrams/'+f,'content/diagrams/'+f]
 match=next((z for z in options if z in files),None)
 if not match:return 'indirect:'+f
 v=P('sealed8')/match
 if match.lower().endswith('.svg'):assert ET.parse(v).getroot().tag.endswith('svg')
 else:Image.open(v).verify()
 return 'decoded:'+match
def norm(s):return ' '.join(unicodedata.normalize('NFKC',str(s)).casefold().split())
def simple(q):
 return isinstance(q,(int,str,float))and str(q).strip()
def scan(r):
 i=r[1];f,q=d[i];fmt=r[8];flags=[];probes=[];paths=[]
 if not isinstance(q,dict):return 'linked sequence','context','',[]
 if q.get('id') and q['id']!=i and not i.endswith(str(q['id'])):flags.append('secondary ID')
 prompt=q.get('prompt')or q.get('stem')or q.get('question')or q.get('original_question')or q.get('text')
 if simple(prompt):
  probes.append('P')
  if '�' in prompt or 'undefined' in prompt or re.search(r'\[object Object\]',prompt):flags.append('text encoding')
 else:probes.append('context')
 ans=q.get('answer');a=ans if isinstance(ans,dict)else {}
 accepted=a.get('accepted')or q.get('accepted')or ([ans] if isinstance(ans,str)else [])
 st=q.get('stimulus')if isinstance(q.get('stimulus'),dict)else {}
 if accepted and isinstance(accepted,list):
  probes.append('K')
  if any(not norm(k)for k in accepted):flags.append('blank key')
 if q.get('feedback') or q.get('solution') or q.get('steps') or q.get('explanation') or q.get('mark_scheme') or a.get('working'):probes.append('F')
 if fmt=='mc_single':
  options=q.get('options') or q.get('choices')or[]
  if options and all(isinstance(o,str)for o in options):
   if len({norm(o)for o in options})!=len(options):flags.append('duplicate choice')
   if sum(norm(o) in {norm(k) for k in accepted+[a.get('modelAnswer','')]} for o in options)!=1:flags.append('check key membership')
   else:probes.append('MC')
  elif options and all(isinstance(o,dict)and o.get('id')for o in options):
   if len(set(o['id']for o in options))!=len(options)or sum(o['id']==q.get('key')for o in options)!=1:flags.append('ID key')
   else:probes.append('MC-ID')
  else:flags.append('custom choices')
 if fmt=='listen_type':
  if st.get('audioText') and st.get('audioLanguage')and norm(st['audioText']) in map(norm,accepted):probes.append('audio-key')
  else:flags.append('verify audio text')
 if fmt=='spelling_restore':
  mask=st.get('masked')
  if isinstance(mask,str)and (any(re.fullmatch(re.escape(norm(mask)).replace('_','.'),norm(k)) for k in accepted) or all(any(re.fullmatch(re.escape(norm(part).rstrip('!?')).replace('_','.'),norm(k).rstrip('!?'))for k in accepted) for part in mask.split(' / '))):probes.append('mask')
  else:flags.append('verify mask')
 if fmt=='word_tiles':
  if st.get('unit')=='letter' and isinstance(st.get('tiles'),list)and any(C(x for x in norm(''.join(st['tiles'])) if x.isalpha())==C(x for x in norm(k) if x.isalpha())for k in accepted):probes.append('letters')
  elif isinstance(st.get('tiles'),list)and any(C(norm(' '.join(map(str,st['tiles']))).split())==C(norm(k).split())for k in accepted):probes.append('tiles')
  else:flags.append('tile punctuation/order')
 if fmt=='matching':
  z=a.get('pairs',[])
  if z and all(isinstance(v,dict)and v.get('left')and v.get('right')for v in z)and len(set(v['left']for v in z))==len(z):probes.append('pairs')
  else:flags.append('custom pairs')
 if fmt=='calculation':
  if isinstance(a.get('value'),(int,float)) and isinstance(a.get('tolerance',0),(int,float)) and a.get('tolerance',0)>=0:probes.append('numeric')
  else:flags.append('calculation rubric')
 if r[3]=='Written':
  if q.get('marks') and q.get('markPoints') and q.get('solution'):probes.append('self-check')
  else:flags.append('self-check points')
 if r[3]=='WB74':probes.append('manual+'if q.get('mark_scheme')and q.get('marks')else 'manual context')
 if r[3]=='Dict':probes.append('pair'if q.get('french') and q.get('english')else 'dictionary')
 if r[3]=='V8':probes.append('structured'if q.get('fields') else 'alternative')
 for z in [q.get('diagramAsset'),q.get('image'),q.get('diagram'),st.get('image'),*(q.get('assets')or[])]:
  if z and isinstance(z,str):paths.append(media(z,f))
 if i in math:probes.append(':'.join(math[i]))
 if i in links:probes.append('paired:'+links[i])
 if i in ex:flags.append(ex[i])
 return ' '.join(probes),' / '.join(flags),' | '.join(paths),paths
if __name__=='__main__':
 out={};assets=C();flags=C()
 for r in rows:
  i=r[1];p,h,m,paths=scan(r);assets.update(paths)
  flags.update(z for z in h.split(' / ') if z)
  out[i]=[p,h,m,hashlib.sha256(json.dumps(d[i][1],sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()]
 print('rows',len(out),len(assets),sum(assets.values()),[k for k in assets if k.startswith(('indirect','complex'))][:8])
 print(flags.most_common(15))
 print('candidate flags',C(out[i][1] for i in set(ids)|set(X)|set(al) if i in out and out[i][1]))
 print(C(p for v in out.values()for p in v[0].split()if len(p)<14).most_common(22))
 json.dump(out,open('run/reviewed.json','w'),ensure_ascii=False)
