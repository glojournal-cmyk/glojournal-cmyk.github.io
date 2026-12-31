set -eu
ROOT=$PWD
D=$ROOT/../candidate-shadow
Q=$ROOT/qa/selection-v3
python3 "$Q/stage.py" . "$D"
python3 "$Q/guard.py" . "$D"
node "$Q/audit.mjs" "$D"
for engine in chromium webkit; do SITE="$D" node "$Q/options.mjs" "$engine"; done
mkdir A B partial
(cd A && node "$ROOT/qa/paired/paired.mjs" "$ROOT" "$D" a157)
(cd B && node "$ROOT/qa/paired/paired.mjs" "$ROOT" "$D" candidate)
python3 qa/paired/metrics.py A B >results.jsonl
python3 qa/paired/replay.py A B >replay.jsonl
python3 "$Q/compare.py"
(cd partial && node "$Q/partial.mjs" "$ROOT" "$D")
python3 "$Q/partial-summary.py" partial partial
(cd B && node "$ROOT/qa/open-bank/verify.mjs" "$ROOT" "$D" && node "$ROOT/qa/open-bank/lexical.mjs" "$D")
mkdir packets
python3 - "$D" <<'PY'
import json,sys
allRows=json.load(open('B/examples.json'))
json.dump({r[4]:allRows[r[4]]for r in json.load(open(sys.argv[1]+'/admission.json'))if r[6]=='assessment'},open('packets/examples.json','w'))
PY
for engine in chromium webkit; do (cd packets && SITE="$D" node "$Q/grade-transfer.mjs" "$engine"); done
python3 "$Q/summary.py" packets
