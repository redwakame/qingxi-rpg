"""Prepare a new, local Tianjidu delivery. Never pushes, commits or overwrites.
Python 3.9+ plus ffmpeg and ffprobe. Only process your own local, trusted outputs.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import zipfile

LENGTH = {"A04a":3, "A04b":6, "A05a":4, "A05b":5, "A07":9, "A08":5,
          "A09":5, "A11":3, "A12":5}
SETS = {"All9":list(LENGTH), "02_Fall":["A05a","A05b"],"03_Jail":["A07","A12"]}
TIMES = {"A04a":[.5,2.5], "A04b":[1.9,2,2.1,2.8,3.3,3.4,3.5,4.8,5.5],
         "A05a":[.5,.9,1.2,1.3,1.4,1.9,2.5,3], "A05b":[.5,1,2.5,4.5],
         "A07":[2,5.5,7.1,7.5,8.3], "A08":[1.3,1.5,1.7,4],
         "A09":[1,3.5,4], "A11":[.25,.7,.8,.9,1.2],
         "A12":[.5,2,2.3,3.2,3.35,3.5,3.8,4.6]}

def run(args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, timeout=120).stdout

def prepare():
    ap=argparse.ArgumentParser()
    ap.add_argument("src",type=Path, help="MP4 folder or original ZIP")
    ap.add_argument("group",choices=SETS)
    ap.add_argument("dest",type=Path, help="NEW directory. Existing paths are refused.")
    ap.add_argument("--source-ref", required=True, help="art commit SHA or original version")
    a=ap.parse_args()
    for prog in ["ffprobe","ffmpeg"]:
        if not shutil.which(prog):
            ap.error(prog + " required")
    original=a.group=="All9"
    names={("V32_" if original else "V32R2_")+k+".mp4":k for k in SETS[a.group]}
    src={}
    z=None
    if a.src.is_dir():
        for p in a.src.rglob("*"):
            if p.is_file() and p.name in names:
                if p.name in src: ap.error("duplicate "+p.name)
                src[p.name]=p
    else:
        z=zipfile.ZipFile(a.src)
        for x in z.infolist():
            name=Path(x.filename.replace("\\","/")).name
            if name not in names or x.is_dir() or "__MACOSX/" in x.filename: continue
            if name in src: ap.error("duplicate "+name)
            src[name]=x
    if set(src)!=set(names): ap.error("missing "+str(sorted(set(names)-set(src))))
    a.dest.mkdir(parents=True,exist_ok=False)
    samples=a.dest/"checks"
    samples.mkdir()
    results=[]
    for name,k in names.items():
        path=a.dest/name
        n=src[name].file_size if z else src[name].stat().st_size
        if n<=0 or n>=100*1024*1024: ap.error("check file size before Git "+name)
        with (z.open(src[name]) if z else src[name].open("rb")) as f, path.open("xb") as out:
            shutil.copyfileobj(f,out)
        sha=hashlib.sha256(path.read_bytes()).hexdigest()
        info=json.loads(run(["ffprobe","-v","error","-protocol_whitelist","file","-count_frames",
                 "-show_streams","-show_format","-of","json",str(path)]))
        streams=info["streams"]
        vs=[s for s in streams if s["codec_type"]=="video"]
        if len(vs)!=1: ap.error("check video track "+name)
        v=vs[0]
        duration=float(v.get("duration") or info["format"]["duration"])
        frames=int(v["nb_read_frames"])
        fps=v["avg_frame_rate"]
        audio=sum(s["codec_type"]=="audio" for s in streams)
        issues=[]
        if audio: issues.append("audio")
        if [v["width"],v["height"]]!=[1280,720]: issues.append("size")
        if abs(duration-LENGTH[k])>.10: issues.append("duration")
        if frames<2: ap.error("not enough frames "+name)
        results.append(dict(file=name,bytes=n,sha256=sha,seconds=duration,width=v["width"],
                   height=v["height"],fps=fps,frames=frames,audio_tracks=audio,review=issues))
        points=sorted({0,frames//2,frames-1}|{min(frames-1,round(t*frames/duration)) for t in TIMES[k]})
        select="+".join("eq(n\\,%d)"%i for i in points)
        run(["ffmpeg","-nostdin","-v","error","-xerror","-n","-protocol_whitelist","file","-i",str(path),
              "-map","0:v:0","-vf","select="+select+",scale=768:-2","-vsync","0",
              "-q:v","3",str(samples/(k+"_%03d.jpg"))])
        for j,frame in enumerate(points,1):
            (samples/("%s_%03d.jpg"%(k,j))).rename(samples/("%s_F%04d.jpg"%(k,frame)))
        print(name, frames, fps, issues or "OK")
    if z: z.close()
    (a.dest/"manifest.json").write_text(json.dumps(dict(group=a.group,source=a.source_ref,files=results),
            ensure_ascii=False,indent=2)+"\n", encoding="utf-8")
    if any(item["review"] for item in results): ap.error("check manifest.json; no READY.txt issued")
    files=sorted(x.relative_to(a.dest).as_posix() for x in a.dest.rglob("*") if x.is_file())
    (a.dest/"READY.txt").write_text("\n".join(files)+"\n",encoding="utf-8")
    print("Prepared locally only:",a.dest)
if __name__=="__main__":
    prepare()
