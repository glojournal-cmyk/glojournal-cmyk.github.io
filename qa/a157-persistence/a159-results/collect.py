from pathlib import Path
from statistics import median
from math import ceil
import json
for arm,paths in [('a159',['logs/final-m-chromium','logs/final-m-webkit']),('development vocabulary',sorted(map(str,Path('logs').glob('candidate1-*-*'))))]:
 for path in paths:
  rows=[tuple(map(int,l.split()[2:])) for l in open(path) if l.startswith('sample ')]
  if not rows:continue
  def stats(a):
   a=sorted(a)
   return [len(a),median(a),a[ceil(len(a)*.95)-1],a[-1]]
  print(path,'submit',stats([a[0] for a in rows]),'next',stats([a[1] for a in (rows[:9]if arm=='a159' else rows)]))
