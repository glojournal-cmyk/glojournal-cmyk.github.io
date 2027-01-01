"""Local QA only. Render one acronym, preserve pitch on flagged fast clips."""
import base64,hashlib,json,subprocess,os,math
from pathlib import Path
import numpy as np
def digest(b):return hashlib.sha256(b).hexdigest()
def ff(data,*opts):
 return subprocess.check_output(['ffmpeg','-v','error','-threads','1','-i','pipe:0',*opts,'pipe:1'],input=data)
def measure(b):
 a=np.frombuffer(ff(b,'-ac','1','-ar','16000','-f','s16le'),dtype='<i2').astype(float)/32768
 active=np.flatnonzero(abs(a)>.02)
 assert len(active)>100 and abs(a).max()>.05
 return len(a)/16000,(active[-1]-active[0]+1)/16000
def emit(key,b):
 text=base64.b64encode(b).decode()
 for i in range(0,len(text),4096):
  print('SPEECH_QA',key,i,text[i:i+4096])
def pronounce():
 from piper_tts import PiperVoice,SynthesisConfig
 import lameenc
 voice=PiperVoice.load('fr.onnx')
 phrase='l’E P S'
 ipa=''.join(x for s in voice.phonemize(phrase) for x in s)
 print('LETTER_SEQUENCE',ipa)
 assert 'p' in ipa and 'ɛ' in ipa and 's' in ipa and ipa.count(' ')>=2
 data=np.concatenate([x.audio_float_array for x in voice.synthesize(phrase,syn_config=SynthesisConfig(length_scale=1.4,noise_scale=.35,noise_w_scale=.45))])
 enc=lameenc.Encoder();enc.set_bit_rate(32);enc.set_in_sample_rate(22050);enc.set_channels(1);enc.set_quality(2)
 return bytes(enc.encode(np.pad((data*26000).clip(-32000,32000).astype('<i2'),(2205,2646)).tobytes())+enc.flush())
def main():
 d=Path('qa/p0-audio')
 for row in json.loads((d/'targets.json').read_text()):
  k=row['key']
  b=base64.b64decode(json.loads((Path('assets')/row['packet']).read_text()[15:])[k])
  assert digest(b)==row['sha']
  dur,span=measure(b)
  if k=='51cd39a309cdf6e9dbcd':
   b2=pronounce()
  else:
   factor=max(.6,min(.92,5.6/row['rate'],174/row['wpm'] if row['words']>=4 else 1))
   b2=ff(b,'-af','atempo=%.5f'%factor,'-b:a','32k','-write_xing','0','-f','mp3')
  dt,active=measure(b2)
  rate=row['rate']*span/active
  wpm=row['words']*60/dt
  assert dt>dur and active>span and dt<12
  print('CLIP_RESULT',k,digest(b2),round(dt,4),round(active,4),round(rate,2),round(wpm))
  emit(k,b2)
if __name__=='__main__':main()
