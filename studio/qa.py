"""Media structure and sampled motion checks; never aesthetic approval."""
import argparse,json,subprocess
from pathlib import Path
import numpy as np

def probe(path):
 meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',str(path)]))
 v=next(s for s in meta['streams'] if s['codec_type']=='video');w,h=v['width'],v['height'];duration=float(meta['format']['duration'])
 raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-vf','fps=2,scale=90:160','-f','rawvideo','-pix_fmt','rgb24','-'])
 frames=np.frombuffer(raw,dtype=np.uint8).reshape(-1,160,90,3).astype(np.float32);diff=np.abs(np.diff(frames,axis=0)).mean(axis=(1,2,3))
 return {'width':w,'height':h,'fps':v['avg_frame_rate'],'frames':int(v['nb_read_frames']),'duration_seconds':duration,'has_audio':any(s['codec_type']=='audio' for s in meta['streams']),'sampled_motion_mean':round(float(diff.mean()),3) if len(diff) else 0,'sampled_motion_nonzero_fraction':round(float((diff>.1).mean()),3) if len(diff) else 0,'sampled_black_frames':int((frames.mean(axis=(1,2,3))<3).sum()),'creative_approval':False}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('video',type=Path);p.add_argument('--report',type=Path);a=p.parse_args();r=probe(a.video);out=json.dumps(r,indent=2);print(out)
 if a.report:a.report.write_text(out+'\n')
