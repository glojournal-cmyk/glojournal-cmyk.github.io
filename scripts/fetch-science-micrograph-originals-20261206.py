# Retrieve exact licensed originals in isolated CI; do not commit, publish or annotate.
from pathlib import Path
import hashlib, json, urllib.request
from PIL import Image
spec=json.loads(Path('qa-staging/science-real-micrograph-source-shortlist-20261206.json').read_text())
out=Path('test-results/real-micrographs')
out.mkdir(parents=True,exist_ok=True)
rows=[]
for row in spec['sources']:
    req=urllib.request.Request(row['originalUrl'],headers={'User-Agent':'LuxScholarGardenEducationalQA/1.0 (educational image attribution verification)'})
    with urllib.request.urlopen(req,timeout=45) as response:
        assert response.status==200
        raw=response.read(12*1024*1024+1)
        assert len(raw)<=12*1024*1024
        mime=response.headers.get_content_type()
        assert mime=='image/jpeg',mime
    p=out/(row['id']+'.jpg')
    p.write_bytes(raw)
    with Image.open(p) as im:
        im.verify()
    with Image.open(p) as im:
        assert im.format=='JPEG'
        assert list(im.size)==row['nativeSize'],(row['id'],im.size)
        orientation=im.getexif().get(274,1)
        assert orientation==1,(row['id'],orientation)
    sha1=hashlib.sha1(raw).hexdigest()
    if row.get('sourceRawSha1'):assert sha1==row['sourceRawSha1'],(row['id'],sha1)
    rows.append({'id':row['id'],'sourcePage':row['sourcePage'],'originalUrl':row['originalUrl'],'credit':row['credit'],'license':row['license'],'licenseUrl':row['licenseUrl'],'size':row['nativeSize'],'bytes':len(raw),'sha1':sha1,'sha256':hashlib.sha256(raw).hexdigest(),'originalUnmodified':True,'calibratedScale':False,'localAssetInRepository':False,'overlayReviewed':False})
    print('MICROGRAPH_VERIFIED '+json.dumps(rows[-1]),flush=True)
(out/'attribution-and-integrity.json').write_text(json.dumps({'release':'HOLD','rows':rows,'formalNew':0,'note':'Originals only. No arrows or crops, no scale calibration, no independent approval.'},indent=2))
assert len(rows)==2
