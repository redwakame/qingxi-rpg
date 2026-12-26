"""Check the delivered shot with FFprobe/FFmpeg. Requires NumPy."""
import json
from pathlib import Path
import subprocess as sp
import sys
import numpy as np

folder = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
stem = folder / 'shattered-moon-zhenyue'
def call(*args):
    return sp.check_output(args)
def media(path, *args):
    return call('ffmpeg','-loglevel','error','-nostdin','-i',str(path), *args,'pipe:1')

path = stem.with_suffix('.mp4')
meta = json.loads(call('ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)))
assert len(meta['streams'])==2
v,a = meta['streams']
assert (v['width'],v['height'],v['codec_name'],v['avg_frame_rate'])==(1920,1080,'h264','60/1')
assert (int(v['nb_frames']),v['pix_fmt'])==(540,'yuv420p')
assert (int(a['sample_rate']),a['channels'])==(48000,2)
assert all(float(stream['duration'])==9 for stream in (a,v,meta['format']))
assert all(float(stream['start_time'])==0 for stream in (a,v))
pts = json.loads(call('ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time','-of','json',str(path)))['packets']
ts=np.array(sorted(float(p['pts_time']) for p in pts))
assert np.max(np.abs(ts-np.arange(540)/60))<1.e-6
pcm=np.frombuffer(media(path,'-map','0:a:0','-f','s16le'),dtype='<i2').reshape(-1,2)[:432000]
assert len(pcm)==432000
print(path.name, v['nb_frames'], 'frames,',a['codec_name'], '48 kHz stereo')
assert a['codec_name']=='aac'
assert np.count_nonzero(pcm[216000:271200])==0
print('Playback verified, silence from 216000 through 271199 inclusive')
def rms(f):
    samples=pcm[800*f:800*f+1920].astype(float)/32768
    return 10*np.log10((samples**2).mean())
print('Attack levels over 40 ms',[(f,round(float(rms(f)),2)) for f in (446,457)])
assert rms(446)>rms(457)
# Decode the H.264 sequence to check for missing or duplicate frames and the 446 flash.
samples=media(stem.with_suffix('.mp4'),'-an','-vf','scale=320:180:flags=area,format=gray','-f','rawvideo')
luma=np.frombuffer(samples,dtype=np.uint8).reshape(-1,180,320)
assert len(luma)==540 and len({q.tobytes() for q in luma})==540
tip=luma[:,20:95,246:319]
near=np.mean(tip.astype(float),axis=(1,2))
assert near[446]>near[445]+3 and near[446]>near[449]
print('Mean brightness around the point:',[(f,round(float(near[f]),2)) for f in range(444,451)])
print('Verified 540 distinct frames, timestamps from 0 to 539/60 s.')
