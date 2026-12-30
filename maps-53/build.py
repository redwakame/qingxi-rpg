import mimetypes,shutil,json,base64,zipfile,sys
from pathlib import Path
p=Path(__file__).resolve().parent
web=p/'artifacts'/'dist';stand=p/'portable';out=p/'results'
dirs={'art','cast','coffers','duel','evidence','foes','gaits','portraits','sets','sounds','brush','changfeng'}
for tab in ('journey','willow'):
 for src in (p/tab).rglob('*'):
  if not src.is_file():continue
  rel=src.relative_to(p)
  if len(rel.parts)>2 and rel.parts[1] not in dirs:continue
  if tab=='willow' and src.name in ['index.html','walk.js']:continue
  if src.suffix.lower() not in ('.js','.css','.webp','.mp3','.png','.html','.md','.txt'):continue
  if src.suffix.lower() in ('.md','.txt') and src.name not in ['LICENSE-three.txt','CREDITS.md']:continue
  dest=web/rel;dest.parent.mkdir(exist_ok=True,parents=True)
  shutil.copyfile(src,dest)
  if 'webonly' in sys.argv:continue
  s=stand/rel;s.parent.mkdir(parents=True,exist_ok=True)
  js=src.suffix in ('.mp3','.webp','.png') and (rel.parts[1]!='portraits' or src.name in ['smith.webp','herbs.webp']) and src.name!='river.png'
  if js:
   r=stand/'res'/(str(rel)+'.js');r.parent.mkdir(exist_ok=True,parents=True)
   r.write_bytes(('qxReceive('+json.dumps(rel.as_posix())+',"data:'+mimetypes.guess_type(src)[0]+';base64,').encode()+base64.b64encode(src.read_bytes())+b'");')
   if rel.parts[1] in ('sets','gaits','sounds','brush') or src.name in ('koi.png',):continue
  if src.suffix=='.html':
   text=src.read_text().replace('<script src="soundscape.js">','<script src="portable.js"></script><script src="soundscape.js">')
   s.write_text(text)
  elif src.name=='changfeng.js':
   s.write_text(src.read_text().replace('image.src=src;','image.src=window.qxPortable?await qxPortable(src):src;'))
  elif src.name=='soundscape.js':
   s.write_text(src.read_text().replace('fetch(url(id))','fetch(window.qxPortable?await qxPortable(url(id)):url(id))'))
  else:shutil.copyfile(src,s)
if (p/'index.html').is_file():
 for parent in [web,stand]:shutil.copyfile(p/'index.html',parent/'index.html')
if 'webonly' in sys.argv:sys.exit(0)
shutil.copyfile(p/'portable.js',stand/'journey'/'portable.js')
for name,url in [('開始試走','journey/index.html?inspect=1d'),('從頭遊玩','journey/index.html'),('山河路書','index.html#1d'),('演武選場','journey/battle.html?map=2d')]:
 (stand/(name+'.html')).write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+url+'"><title>青溪渡 · '+name+'</title><a href="'+url+'">'+name+'</a></html>')
(stand/'遊玩說明.txt').write_text('''青溪渡　十二章探索校樣　｜　僅供試走，與正式站分開。
先完整解壓到一般資料夾，在 Chrome 或 Edge 開啟「開始試走.html」。請保留 res、willow、journey 資料夾。
「開始試走」位於祠後石洞。點古鐘會有回應，右上洞口可進回音石室。西南乾路回霧林。水洞是地下水道，靠近可查看。
「山河路書」可切換原圖、行走區、任務與人物。選地標會畫出由各入口到目的地的路。入圖試走可跳至該地。
按方向鍵或 WASD 移動，Shift 跑動，也可點地面行走。試走模式不存檔，不會隨機遇敵，點魔物即可交戰。按「試走 · 換圖」選地圖或對照行走區。
「從頭遊玩」使用獨立進度，在瀏覽器本機保存。建議在選單定期匯出進度。此版本不會覆蓋正式站存檔。
「演武選場」先試紙鳶谷，離開戰鬥可另選場地。路書上的審閱意見只存本機，請按「匯出審閱單」備份。
若瀏覽器不允許打開本機網頁，可選用電腦已安裝的 Python 3 執行 start.py，Windows 也可使用 start.cmd。這會開啟臨時本機連接埠，離開前請先匯出進度及審閱單。
''',encoding='utf-8-sig')
for f in ['start.cmd','start.py']:shutil.copyfile(p/f,stand/f)
(stand/'驗收').mkdir(exist_ok=True)
for f in (p/'results').glob('*'):
 if f.suffix in ('.txt','.csv'):shutil.copyfile(f,stand/'驗收'/f.name)
if 'zip' in sys.argv:
 with zipfile.ZipFile(out/'Qingxi-Exploration-53.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  for f in sorted(stand.rglob('*')):
   if f.is_file():z.write(f,f.relative_to(stand).as_posix())
