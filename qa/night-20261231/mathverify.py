from scope import *
from fractions import Fraction as F
import math,ast,operator
def power(s):
 return re.sub('[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+',lambda x:'**'+x.group().translate(str.maketrans('⁻⁰¹²³⁴⁵⁶⁷⁸⁹','-0123456789')),s.replace('−','-').replace('×','*').replace('÷','/'))
def calc(s,**v):
 def visit(n):
  if isinstance(n,ast.Name):return F(v[n.id])
  if isinstance(n,ast.Constant):return F(str(n.value))
  if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.USub):return -visit(n.operand)
  if isinstance(n,ast.BinOp):
   f={ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv,ast.Pow:operator.pow}[type(n.op)]
   x,y=visit(n.left),visit(n.right)
   if f==operator.pow:assert y.denominator==1 and abs(y)<35
   return f(x,y)
  raise ValueError
 return visit(ast.parse(re.sub(r'(?<=[0-9)])(?=[a-z(])','*',power(s.strip().rstrip('.'))),mode='eval').body)
out={}
def check(i,z,kind):out[i]=(kind,'match' if z else 'inspect')
for r in rows:
 i=r[1];q=d[i][1]
 if r[3]=='H97' and 'Sample F' in q['prompt']:
  test=q['prompt'].split('results:')[-1].split('. Which')[0]
  res=q['answer']['accepted'][0].lower()
  keys=[k for pat,k in [('blue-black','starch'),('brick-red','reducing sugar'),('lilac','protein'),('cloudy white','lipid')]if pat in test]
  check(i,(set(keys)==set(res.split(', ')) if keys else 'none' in res),'four-indicator truth table')
 if r[3]!='Written':continue
 a,b=q['prompt'].replace('−','-'),q['solution'].replace('−','-')
 try:
  if q.get('modelEquation','').startswith('y = '):
   pts=re.findall(r'\((-?\d+),\s*(-?\d+)\)',b+' '+a)
   if len(set(pts))>=2:check(i,all(calc(q['modelEquation'][4:],x=int(x))==int(y) for x,y in pts),'line through stated points')
  if i.startswith('T1-') and ('Answer:' in b or 'Correct expression:' in b):
   x=re.sub(r'^(Simplify|Expand and simplify|A student claims) ','',a.split('.')[0].split(' as a single')[0].split(' = ')[0]);y=b.split('Answer:')[-1].split('Correct expression:')[-1].strip()
   tests=[dict(a=n,x=n+2,y=n+3,b=n+5,p=n+1,q=n+4,m=n+6)for n in (2,3,7)]
   check(i,all(calc(x,**v)==calc(y,**v)for v in tests),'indices substitution 3 inputs')
  if i.startswith('T2-'):
   dec=r'([0-9]+(?:\.[0-9]+)?)'
   fmt=dec+r' × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)'
   m=re.search('Write '+dec+' in standard form',a);std=re.findall(fmt,b)
   if m and std:
    c,n=std[-1];check(i,1<=float(c)<10 and calc(c+' × 10'+n)==F(m[1]),'normalisation')
   elif 'ordinary decimal' in a:
    val=re.search(fmt,a)[0];check(i,calc(val)==F(re.search('= '+dec,b)[1]),'decimal conversion')
   elif a.startswith('Calculate ') and std:
    val=calc(a[10:].split('. ')[0]);c,n=std[-1]
    exp=F(format(float(val),'.3g')) if '3 significant' in a else val
    check(i,calc(c+' × 10'+n)==exp and 1<=float(c)<10,'standard form arithmetic')
  if i.startswith('T3-') and a.startswith('Make x the subject of '):
   lhs,rhs=a.split(' of ')[1].split('. ')[0].strip('.').split(' = ');rhs2=b.split('x = ')[-1].strip('.')
   def valid(n):
    z={lhs:n,'a':n+2,'b':n+3,'c':n+4}
    return calc(rhs,x=calc(rhs2,**z),**z)==n
   check(i,all(valid(n)for n in [3,7,11]),'inverse substitution 3 inputs')
  if i.startswith('T4-'):
   pairs=re.findall(r'\([12]\) ([0-9xy+ -]+?) = (-?\d+)',a);x,y=[int(re.findall(r'(?<!\w)'+v+r' = (-?\d+)',b)[-1])for v in 'xy']
   if len(pairs)==2:check(i,all(calc(t,x=x,y=y)==int(u)for t,u in pairs),'simultaneous substitution')
 except (ValueError,IndexError,TypeError,SyntaxError,AttributeError,KeyError,AssertionError,ZeroDivisionError):continue
print(C(out.values()))
print([(i,k)for i,(k,s)in out.items()if s=='inspect'][:12])
json.dump(out,open('run/mathchecks.json','w'))
