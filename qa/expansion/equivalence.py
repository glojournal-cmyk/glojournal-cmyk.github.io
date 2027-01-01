"""Offline cross-check of final-only options. No expression evaluation from user input."""
import ast,json,re,operator
from pathlib import Path
from sympy import Rational,Symbol,cancel
d=Path(__file__).resolve().parents[2]/'assets/math-study'
cards=json.loads((d/'final-answer-cards.js').read_text().split('=',1)[1])
prior=set(k for group in json.loads((d/'final-answer-papers.js').read_text().split('=',1)[1]) for k,key in group)
sup='⁰¹²³⁴⁵⁶⁷⁸⁹⁻'
def parse(s):
 s=re.sub(r' cm[³²]?| g$','',s.strip()).replace('−','-').replace('×','*').replace(' ','')
 s=re.sub('['+sup+']+',lambda r:'**('+r[0].translate(str.maketrans(sup,'0123456789-'))+')',s)
 s=re.sub(r'(?<=[0-9a-z)])(?=[a-z])','*',s)
 def walk(n):
  if isinstance(n,ast.Constant) and type(n.value) in (float,int):return Rational(ast.get_source_segment(s,n))
  if isinstance(n,ast.Name) and len(n.id)==1:return Symbol(n.id)
  if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.USub):return -walk(n.operand)
  if isinstance(n,ast.BinOp):
   a,b=walk(n.left),walk(n.right)
   if isinstance(n.op,ast.Pow):assert b.is_Integer and abs(b)<=32
   return {ast.Pow:operator.pow,ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv}[type(n.op)](a,b)
  raise ValueError(s)
 return walk(ast.parse(s,mode='eval').body)
def option(text):return [parse(z.split('=')[-1]) for z in re.split('[;,]',text)]
for q in cards:
 if q['id'] in prior:continue
 opts={o['id']:option(o['text']) for o in q['options']}
 assert len(set(tuple(cancel(v) for v in r) for r in opts.values()))==6
 target=opts[q['key']]
 # A common-denominator or expanded representation, resolved to a single UI choice.
 alt=[cancel(v) for v in target]
 def find(z):return [k for k,row in opts.items() if len(row)==len(z) and all(cancel(a-b)==0 for a,b in zip(row,z))]
 assert find(alt)==[q['key']]
 assert not find([*alt,alt[0]+1])
 print(q['id'],q['key'],','.join(str(x) for x in alt))
