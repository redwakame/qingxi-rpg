"""Package the path review and hand-painted action cels as a local, offline file."""
import base64
import json
from pathlib import Path
import sys

d = Path(__file__).parent.resolve()
src = (d / 'index.html').read_text()
scripts = []
images = {}
classic='--classic' in sys.argv
art={k.stem:k for k in sorted((d/'changfeng').glob('*.png')) if k.stem in ('hall','bank','rooms','botany','koi')}
if not classic:
    art.update({k.stem:k for k in sorted((d/'brush').glob('*.png'))})
if classic:
    art.update({k.stem:k for k in sorted((d/'original').glob('*.png'))})
for name,path in art.items():
    images[name]='data:image/png;base64,'+base64.b64encode(path.read_bytes()).decode()
assert images, "Missing hand-painted frames"
scripts.append('<script>const plates=' + json.dumps(images) + ';</script>')
for name in ('three.min','scale','geometry','original' if classic else 'changfeng','nav','scroll','courtyard','walk'):
    s = (d / (name+'.js')).read_text()
    if name == 'three.min':
        s = '/*\n' + (d / 'LICENSE-three.txt').read_text() + '*/\n' + s
    scripts.append('<script>' + s.replace('</script','<\\/script') + '</script>')
out = Path(sys.argv[1]) if len(sys.argv)>1 else d/'Qingxi-Walk.html'
if classic: src=src.replace('柳岸微 Q 版','柳岸原比例版')
out.write_text(src.replace('<!--BUNDLE-->', '\n'.join(scripts)))
