"""只在本機瀏覽器開啟此資料夾。"""
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import webbrowser
handler=partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent))
with ThreadingHTTPServer(('127.0.0.1',0), handler) as local:
    url='http://127.0.0.1:'+str(local.server_port)+'/index.html#1d'
    print(url+'   Ctrl+C to exit', flush=True)
    webbrowser.open(url)
    try: local.serve_forever()
    except KeyboardInterrupt: pass
