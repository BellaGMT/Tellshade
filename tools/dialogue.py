"""Build character-specific compressed speech banks from a prepared local Kokoro install."""
from pathlib import Path
import argparse,hashlib,json,os,shutil,subprocess,wave,multiprocessing as mp
import lameenc, numpy as np, onnxruntime as ort
root=Path('public/manor')
pack=root/'kokoro'
cache=Path(os.environ.get('TELL_CACHE','.voice-build'))
index=Path('game/voice-index.json')
config=Path('game/characterVoices.json')
manifest=Path('game/spoken-lines.json')
def sha(data):return hashlib.sha256(data).hexdigest()
def name(x):
 return sha((x['voice']+'|'+str(float(x['speed']))+'|'+x['text']).encode())[:18]
def init():
 global ses
 o=ort.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
 o.add_session_config_entry('session.intra_op.allow_spinning','0')
 ses=ort.InferenceSession(str(cache/'model.onnx'),sess_options=o,providers=['CPUExecutionProvider'])
def generate(job):
 x,ids,path=job
 v=np.fromfile('tools/node_modules/kokoro-js/voices/'+x['voice']+'.bin',dtype=np.float32).reshape(-1,256)
 def infer(ids):
  return ses.run(['waveform'],dict(input_ids=np.array([ids],np.int64),style=v[[min(509,len(ids)-2)]],speed=np.array([x['speed']],np.float32)))[0].ravel()
 if isinstance(ids[0],list):
  parts=[]
  for seq in ids:
   if parts:parts.append(np.zeros(round(x['spacing']*24),np.float32))
   pcm=infer(seq);active=np.flatnonzero(abs(pcm)>.0006)
   parts.append(pcm[max(0,active[0]-192):active[-1]+960])
  a=np.concatenate(parts)
 else:a=infer(ids)
 assert np.isfinite(a).all() and np.max(abs(a))>.01
 np.save(path,a)
def encode(a):
 # Preserve soft consonants, discard excess roll and match gated speech energy.
 assert len(a)>1000 and np.isfinite(a).all()
 peak=np.max(abs(a));nz=np.flatnonzero(abs(a)>max(peak*.005,.0006))
 assert len(nz)>0
 a=a[max(0,nz[0]-192):nz[-1]+960].copy()
 a[:96]*=np.linspace(0,1,96);a[-240:]*=np.linspace(1,0,240)
 env=np.sqrt(np.mean(np.pad(a,(0,(-len(a))%480)).reshape(-1,480)**2,axis=1))
 rms=np.sqrt(np.mean(env[env>np.max(env)*.07]**2))
 a=.93*np.tanh(a*(.135/rms))
 enc=lameenc.Encoder();enc.set_in_sample_rate(24000);enc.set_channels(1);enc.set_bit_rate(80);enc.set_quality(2)
 return bytes(enc.encode((a*32767).astype('<i2').tobytes())+enc.flush()),len(a)
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--promote',type=Path);ap.add_argument('--role');ap.add_argument('--jobs',type=int,default=2)
 ap.add_argument('--append',action='store_true',help='Render only new lines, preserving all existing audio')
 args=ap.parse_args()
 if args.append and args.promote:ap.error('Use a full role build to promote voices')
 cache.mkdir(exist_ok=True)
 release=json.loads(config.read_text())
 old=json.loads(index.read_text()) if index.exists() else {}
 draft=json.loads((args.promote or config).read_text())
 assert len(draft['cast'])==len(release['cast']) and draft['modelVersion']==release['modelVersion']
 voices={v['id'] for v in json.loads(Path('game/voice-pack.json').read_text())['voices']}
 selected=[]
 for i,p in enumerate(draft['cast']):
  assert p['characterId']==release['cast'][i]['characterId'] and p['voiceId'] in voices
  if args.role and args.role!=p['characterId']:continue
  assert .78<=p['speed']<=1.24 and 0<=p.get('spacing',110)<=550
  assert isinstance(p.get('pronunciations',{}),dict)
  selected.append(i);release['cast'][i]=p
 assert selected
 if args.promote:
  shutil.copy2(config,cache/('previous-'+sha(config.read_bytes())[:10]+'.json'))
  release['profileVersion']+=1
 draftfile=cache/'draft.json';draftfile.write_text(json.dumps(release))
 linesfile=cache/'inputs.json'
 subprocess.run(['node','tools/script.mjs',str(draftfile),str(linesfile)],check=True)
 lines=json.loads(linesfile.read_text())
 if args.append:
  for i in selected:
   assert old[str(i)]['profile']==release['cast'][i]
   assert old[str(i)]['rows'].keys()<={x['text'] for x in lines if x['i']==i}
  lines=[x for x in lines if x['text'] not in old[str(x['i'])]['rows']]
 jobs=[]
 for x in lines:
  if x['i'] not in selected:continue
  x['key']=name(x)
  ids=sha(json.dumps([x['spacing'],x['ids']] if isinstance(x['ids'][0],list) else x['ids']).encode())[:12]
  f=cache/(x['key']+ids+'.npy')
  x['file']=f
  if not f.exists() and not Path('directed',x['key']+'.wav').exists():jobs.append((x,x['ids'],f))
 if jobs:
  if not (cache/'model.onnx').exists():
   with (cache/'model.onnx').open('wb') as model:
    for p in sorted(pack.glob('graph*.bin'),key=lambda p:int(p.stem[5:])):model.write(p.read_bytes())
  with mp.Pool(args.jobs,initializer=init) as pool:
   for k,_ in enumerate(pool.imap_unordered(generate,jobs)):
    if k%10==0:print('Rendered',k+1,'of',len(jobs),flush=True)
 for i in selected:
  p=release['cast'][i];blocks=[];rows={};buf=bytearray()
  names=[]
  if args.append:
   names=old[str(i)]['files'].copy()
   rows=old[str(i)]['rows'].copy()
   if not any(x['i']==i for x in lines):continue
  for x in lines:
   if x['i']!=i:continue
   directed=Path('directed',x['key']+'.wav')
   if directed.exists():
    with wave.open(str(directed)) as f:
     assert (f.getframerate(),f.getsampwidth(),f.getnchannels())==(24000,2,1)
     pcm=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype('f')/32768
   else:pcm=np.load(x['file'])
   data,n=encode(pcm)
   if len(buf)+len(data)>1800000:blocks.append(buf);buf=bytearray()
   rows[x['text']]=[len(names)+len(blocks),len(buf),len(data),n,x['key']]
   buf.extend(data)
  blocks.append(buf)
  for b in blocks:
   file='dialogue-'+str(i)+'-'+sha(b)[:14]+'.bin';(root/file).write_bytes(b);names.append(file)
  old[str(i)]=dict(profile=p,files=names,rows=rows)
  print(p['characterId'],len(rows),'lines',len(names),'banks')
 assert len(old)==len(release['cast'])
 index.write_text(json.dumps(old,ensure_ascii=False,indent=1)+'\n')
 if args.promote:config.write_text(json.dumps(release,ensure_ascii=False,indent=1)+'\n')
 for f in root.glob('dialogue-*.bin'):
  if not any(f.name in e['files'] for e in old.values()):f.unlink()
 if 0 in selected and not args.append:
  import re,base64
  r=old['0']
  j,start,size,_,_=r['rows']['Funny. You heard the second bell. I only rang it once.']
  take=(root/r['files'][j]).read_bytes()[start:start+size]
  (root/'line.mp3').write_bytes(take)
  study=root/'inez.html'
  study.write_text(re.sub(r'(<audio id="voice"[^>]*?base64,)[^"]+',lambda m:m.group(1)+base64.b64encode(take).decode(),study.read_text()))
 subprocess.run(['node','make.mjs'],check=True)
if __name__=='__main__':main()
