# Create candidate-only annotated micrograph previews from byte-verified originals.
# No scale bar is inferred. Only arrows, labels, and a separate attribution strip are added.
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, hashlib, math, base64, io
root=Path('test-results/real-micrographs')
out=root/'annotated'
out.mkdir(exist_ok=True)
spec=json.loads(Path('qa-staging/science-real-micrograph-source-shortlist-20261206.json').read_text())
locked={'onion-epidermis-155':'18406b3e76b2304f0a68e7750030596868329dcd6d1379c460d32c4e6ff1dde1','onion-root-tip-23581049708':'8cde643548bbeac4fd98fdc6d20a6cf211d05e5e565618f07ec9089a214f4a11'}
# Normalized locations reviewed against the public original image preview.
plans={
 'onion-epidermis-155': [('A',(.075,.31),(.165,.40))],
 'onion-root-tip-23581049708': [('A',(.47,.10),(.495,.385)),('B',(.23,.14),(.33,.285))]
}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',25)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
meta=[]
for row in spec['sources']:
    id=row['id']
    raw=(root/(id+'.jpg')).read_bytes()
    assert hashlib.sha256(raw).hexdigest()==locked[id]
    with Image.open(io.BytesIO(raw)) as original:
        original=original.convert('RGB')
        width=960
        h=round(original.height*width/original.width)
        photo=original.resize((width,h),Image.Resampling.LANCZOS)
    image=Image.new('RGB',(width,h+55),'white')
    image.paste(photo,(0,0))
    draw=ImageDraw.Draw(image)
    for label,start,end in plans[id]:
        a=(round(start[0]*width),round(start[1]*h))
        b=(round(end[0]*width),round(end[1]*h))
        v=(b[0]-a[0],b[1]-a[1])
        length=math.hypot(*v)
        ux,uy=v[0]/length,v[1]/length
        tip=b
        base=(b[0]-16*ux,b[1]-16*uy)
        left=(base[0]-8*uy,base[1]+8*ux)
        right=(base[0]+8*uy,base[1]-8*ux)
        draw.line([a,b],fill='black',width=7)
        draw.line([a,b],fill='white',width=3)
        draw.polygon([tip,left,right],fill='white',outline='black',width=2)
        draw.rounded_rectangle((a[0]-16,a[1]-16,a[0]+16,a[1]+16),radius=5,fill='white',outline='black',width=2)
        draw.text(a,label,font=font,fill='black',anchor='mm')
    credit='Photo: '+row['credit']+' | '+row['license']+' | resized; arrows and labels added'
    draw.text((12,h+8),credit,font=small,fill='black')
    draw.text((12,h+29),'Source and licence links in accompanying metadata. No calibrated scale bar.',font=small,fill='black')
    path=out/(id+'-annotated.jpg')
    image.save(path,format='JPEG',quality=82,optimize=True)
    # Separate small verification image; not used as candidate asset.
    view=image.copy()
    view.thumbnail((640,640))
    stream=io.BytesIO()
    view.save(stream,format='JPEG',quality=68,optimize=True)
    preview=base64.b64encode(stream.getvalue()).decode('ascii')
    for i in range(0,len(preview),3000):
        print('MICROGRAPH_PREVIEW '+json.dumps({'id':id,'part':i//3000,'data':preview[i:i+3000]}))
    # Public licensed annotated asset, text-safe chunks for isolated repository handoff.
    encoded=base64.b64encode(path.read_bytes()).decode('ascii')
    for i in range(0,len(encoded),6000):
        print('MICROGRAPH_ASSET '+json.dumps({'id':id,'part':i//6000,'data':encoded[i:i+6000]}))
    record={'id':id,'originalSha256':locked[id],'annotatedSha256':hashlib.sha256(path.read_bytes()).hexdigest(),'annotatedSize':list(image.size),'photoHeight':h,'assetBytes':path.stat().st_size,'sourcePage':row['sourcePage'],'license':row['license'],'licenseUrl':row['licenseUrl'],'credit':row['credit'],'changes':'Resized uniformly; arrows and labels added; attribution strip added. No colour alteration or scale bar.','targets':plans[id],'visualReview':'PENDING_ACTUAL_RENDER_INSPECTION','dailyEligible':False,'taughtVerified':False,'independentApproved':False}
    meta.append(record)
    print('MICROGRAPH_ANNOTATED '+json.dumps(record))
(out/'annotations.json').write_text(json.dumps({'release':'HOLD','rows':meta},indent=2))
assert len(meta)==2
