import json,statistics,sys
for driver,d in zip(['a157','candidate'],sys.argv[1:]):
 rows=json.load(open(d+'/simresult.json'))['mixed'][driver]
 done=json.load(open(d+'/completed.json'))[driver]
 print(driver,dict(offered=sum(len(x['days'])for x in rows.values()),unique_offered=len(rows),peak=max(len(x['days'])for x in rows.values()),unique_answered=len(done),simulated_answers=sum(done.values()),answered_peak=max(done.values()),repeat_slots=sum(len(x['days'])-len(set(x['days']))for x in rows.values())))
