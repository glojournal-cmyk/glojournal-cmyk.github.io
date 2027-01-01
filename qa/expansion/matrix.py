"""Run from the candidate root with Playwright installed outside the tree."""
import http.server,threading,os,pathlib,subprocess,sys
root=pathlib.Path.cwd()
out=pathlib.Path(os.environ['QA_OUT']).resolve()
out.mkdir(parents=True,exist_ok=True)
sha=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
assert sha==os.environ['QA_SHA'] and not subprocess.check_output(['git','status','--porcelain','--untracked-files=no'])
class Local(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def list_directory(self,path):return self.send_error(404)
 def do_GET(self):
  path=pathlib.Path(self.translate_path(self.path)).resolve()
  if not path.is_relative_to(root) or any(s.startswith('.') for s in path.relative_to(root).parts):return self.send_error(404)
  super().do_GET()
class Host(http.server.ThreadingHTTPServer):
 request_queue_size=180
srv=Host(('127.0.0.1',0),Local)
threading.Thread(target=srv.serve_forever,daemon=True).start()
def run(name,script,*args,only=''):
 engine=sys.argv[1]
 env=dict(os.environ,SITE=str(root),TRIAL=str(root),QA_BASE_URL='http://127.0.0.1:'+str(srv.server_port),MATRIX_ENGINE=engine,ONLY=only)
 with (out/(engine+'-'+name+'.log')).open('w') as fh:
  print('CANDIDATE',sha,engine,script,only,file=fh,flush=True)
  try:ret=subprocess.run(['node','qa/expansion/'+script+'.mjs',*args],env=env,stdout=fh,stderr=subprocess.STDOUT,timeout=1100).returncode
  except subprocess.TimeoutExpired:ret=124
  print('EXIT',ret,file=fh)
 print(engine,name,ret,flush=True)
b=sys.argv[1]
what=sys.argv[2]
if what=='full':
 run('daily','daily-time',b)
 run('recovery','recover-time')
 run('extra','extra-complete',only='languages-standard,y8-standard-b')
elif what=='timing':
 for l in ['french','latin']:run(l,'bench',b,'3000','1',l,'trial')
 run('maths','math-pair',b,'3000','1','maths','trial')
elif what=='rest':
 for t in ['online','rollback','rollover','linked-stops','wallet','wrong','finish']:run(t,t,b,'french')
 for l in ['french','latin']:
  run('correct-'+l,'correct',b,'3000','1',l,'trial')
  run('interrupt-'+l,'recovery',b,only=l+'-vocab')
else:run('retry-'+sys.argv[3],what,*sys.argv[4:],only=sys.argv[3])
srv.shutdown()
