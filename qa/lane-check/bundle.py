"""Generate self-contained scoring function for runtime and existing extraction tests."""
from pathlib import Path
import sys
root=Path(sys.argv[1])/'assets'
body=(root/'exact.js').read_text().split('export function ')[1].strip()
for name in ['quiz-session-y8fix-20260920.js','quiz-session-rWAnuDVj.js']:
 p=root/name
 s=p.read_text()
 imp="import {exactPacket} from './exact.js';\n"
 anchor='function B(e,t,n,r){const exactResult=exactPacket(e,t);'
 assert s.startswith(imp) and s.count(anchor)==1
 p.write_text(s[len(imp):].replace(anchor,'function B(e,t,n,r){const exactResult=(function '+body+')(e,t);'))
