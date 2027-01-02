import json,sys,pathlib,collections
d=pathlib.Path(sys.argv[1])
for f in sorted(d.glob('*.json')):
 x=json.load(open(f));s=x['sizes'];r=[]
 for k,v in s.items():
  r.append(('%s%s%s'%(v["rootWidth"]-v["screen"] or '-',"/"+str(len(v["overs"])), '/'+str(v["tiny"]))))
 if x.get("error") or x['errors'] or set(r)!={'-/0/0'}:print(x['id'],*r,x.get("error","")[:34],str(x['errors'])[:54])
