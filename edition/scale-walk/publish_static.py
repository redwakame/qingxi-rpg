"""Copy only the playable scene and its art sheets to the public static directory."""
import json
import shutil
import sys
from pathlib import Path
src=Path(__file__).parent
out=Path(sys.argv[1]).resolve()
out.mkdir(parents=True,exist_ok=True)
classic='--classic' in sys.argv
art={k.stem:k for k in sorted((src/'changfeng').glob('*.png')) if k.stem in ('hall','bank','rooms','botany','koi')}
if not classic:
    art.update({k.stem:k for k in sorted((src/'brush').glob('*.png'))})
if classic:
    art.update({k.stem:k for k in sorted((src/'original').glob('*.png'))})
art={k:str(v.relative_to(src)) for k,v in art.items()}
if classic:
    (out/'original').mkdir(exist_ok=True)
(out/'changfeng').mkdir(exist_ok=True)
if not classic: (out/'brush').mkdir(exist_ok=True)
for name,k in art.items():
    if classic and '--shared' in sys.argv and k.startswith('changfeng/'):
        # The two releases use the exact same paintings. Keep a single cache key.
        target=out.parent/'willow'/k
        assert target.read_bytes()==(src/k).read_bytes()
        art[name]='../willow/'+k
    else:
        shutil.copyfile(src/k,out/k)
shutil.copyfile(src/'LICENSE-three.txt',out/'LICENSE-three.txt')
scripts=['<script>const plates='+json.dumps(art)+';</script>']
for name in ('three.min','scale','geometry','original' if classic else 'changfeng','nav','scroll','courtyard','walk'):
    f=name+'.js'
    shutil.copyfile(src/f,out/f)
    version='' if classic else '?v=2'
    scripts.append('<script src="'+f+version+'"></script>')
html=(src/'index.html').read_text().replace('<!--BUNDLE-->','\n'.join(scripts))
if classic: html=html.replace('柳岸微 Q 版','柳岸原比例版')
preload='\n'.join('<link rel="preload" href="'+img+'" as="image">' for img in art.values())
(out/'index.html').write_text(html.replace('<title>',preload+'\n<title>'))
