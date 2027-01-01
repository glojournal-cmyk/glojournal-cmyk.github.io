"""Rebuild immutable, local-only RC and continuity fallback; never deploy."""
import hashlib,json,subprocess,sys,tarfile
from pathlib import Path
A='cc83b388a1763c130a757e55402a19432dee6cdb'
C='f5923826cfd10d0be327a742139c3c03c6f6b299'
W='9338f3e95a971955d57f73e97f888b95ff0624b9'
def sha(b):return hashlib.sha256(b).hexdigest()
def git(*args):return subprocess.check_output(['git',*args])
def manifest(p):
 m=json.loads((p/'core-manifest.json').read_text())
 for f,h in m['files'].items():
  b=b''.join((p/('pdf-piece-'+str(i)+'.bin')).read_bytes() for i in range(2)) if f.endswith('French_Future_Tense_Image_Notes.pdf') else (p/f).read_bytes()
  assert sha(b)==h,f
 return m
def main():
 assert sys.flags.optimize==0
 folder=Path(sys.argv[1]).resolve();folder.mkdir(exist_ok=False)
 assert sys.argv[2] in ('candidate','pause')
 with subprocess.Popen(['git','archive',W,'public','tools/prepare-independent.py','tools/boot-label.js','tools/garden-device.js','tools/activation-row.js','vercel.json','cf-worker.mjs','wrangler.jsonc'],stdout=subprocess.PIPE) as proc:
  with tarfile.open(fileobj=proc.stdout,mode='r|') as tar:tar.extractall(folder,filter='data')
  assert proc.wait()==0
 subprocess.run([sys.executable,'tools/prepare-independent.py'],cwd=folder,check=True)
 p=folder/'public';m=manifest(p);assert m['source']==A
 delta=json.loads(Path(__file__).with_name('delta.json').read_text())
 assert set(git('diff','--name-only',A,C,'--','assets','content').decode().splitlines())==set(delta)
 for f,(before,after) in delta.items():
  assert f.startswith(('assets/','content/')) and '..' not in f and m['files'].get(f)==before
  data=git('show',C+':'+f);assert sha(data)==after
  (p/f).parent.mkdir(parents=True,exist_ok=True);(p/f).write_bytes(data);m['files'][f]=after
 m['source']=C
 meta=dict(source=C,runtime='a168202701010001',count=len(m['files']))
 if sys.argv[2]=='pause':
  name='assets/daily-tasks-v3-20261122.js'
  s=(p/name).read_text().replace('const newIssue=productionManifest','const newIssue=false&&productionManifest').replace("issued?task:{...task,vocabularyOrder:'exposure-v1'}","task")
  assert sha(s.encode())=='326d6e767b2e1c5def6e06e1bfbafc9c73b4c7a22afc790fde46e9fffbc56946'
  (p/name).write_text(s);m['files'][name]=sha(s.encode())
  m['fallback']=meta['fallback']='pause-new-expanded-pins-v1'
 (p/'source.json').write_text(json.dumps(meta))
 (p/'core-manifest.json').write_text(json.dumps(m,sort_keys=True))
 assert len(manifest(p)['files'])==1933
 print(sys.argv[2],sha((p/'core-manifest.json').read_bytes()))
if __name__=='__main__':main()
