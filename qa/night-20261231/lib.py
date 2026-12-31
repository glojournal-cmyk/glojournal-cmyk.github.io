import json,collections,pathlib,re,csv,hashlib
from pathlib import Path as P
C=collections.Counter
def sheet(x):return [json.loads(l) for l in open('run/s'+x)][1:]
rows=sheet('2-14')
def fields(r):
 s,i,cat,g,route,_,y,t,fmt,status,preview,formal,rec,cond,acad,ev,comp,reason,decision,act,code,loc,hold,prior,concept,alias,level,im,cnt,d1,d2,d3,k,dups=r
 return locals()
