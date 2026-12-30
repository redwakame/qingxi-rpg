"""All-map WebGL acceptance check. Browser-only hook, no changes to published sources."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright
from time import monotonic

ROOT = Path(__file__).resolve().parent
ORIGIN = 'https://test.invalid'
INJECT = """window.qaVisit=async id=>{
  state.ch=state.furthest=Atlas.charts[id].ch;
  state.track='main'+state.ch;
  return player.enter(Atlas.charts[id],Sites.position(Atlas.charts[id],Atlas.charts[id].links[0].p))
};
"""
CHECK = """async id=>{
 const el=s=>document.querySelector(s),m=Atlas.charts[id], canvas=el('#scene');
 const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
 if(!gl||gl.isContextLost()) throw new Error("WebGL context lost");
 const image=el('#map img'),gateKeys=[...document.querySelectorAll('#things [data-key]')].map(b=>b.dataset.key);
 await image.decode();
 if(!image.complete||!image.naturalWidth||!image.src.endsWith(id==='1a'?'/bank.png':'/'+id+'.webp'))throw Error("incorrect minimap "+image.src);
 if(el('#load').hidden===false||el('#hud').hidden||el('#things').hidden||el('dialog[open]'))throw Error("blocked game HUD");
 if(el('#land').textContent!==m.name && id!=='1a') throw Error("expected "+m.name+" land but saw "+el('#land').textContent);
 const missing=m.links.filter(e=>!gateKeys.includes('to'+e.to));if(missing.length)throw Error("exit missing "+JSON.stringify(missing));
 const tick=()=>new Promise(r=>requestAnimationFrame(r));
 await tick();
 // Sample the real framebuffer synchronously at end-of-frame, before compositing.
 const data=new Uint8Array(32*24*4);
 gl.readPixels(Math.floor(gl.drawingBufferWidth/2)-16,Math.floor(gl.drawingBufferHeight/2)-12,32,24,gl.RGBA,gl.UNSIGNED_BYTE,data);
 const unique=new Set(new Uint32Array(data.buffer)).size;
 if(unique<5)throw Error("blank canvas sample, colors="+unique);
 const err=gl.getError();if(err)throw Error("WebGL error "+err);
 const marker=el('#map i'),xy=()=>[parseFloat(marker.style.left),parseFloat(marker.style.top)];
 const before=xy(),dirs=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'];
 let delta=0;
 for(const code of dirs){
  document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}));
  await tick();
  document.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));
  const [x,y]=xy();delta=Math.hypot(x-before[0],y-before[1]);if(delta>.001)break
 }
 if(!(delta>.001))throw Error("movement blocked in all directions");
 return {name:el('#land').textContent,colors:unique,delta:delta.toFixed(3),pins:gateKeys.length,links:m.links.length}
}"""
def run(browser):
    page=browser.new_page(viewport={'width':880,'height':504},device_scale_factor=1)
    errors=[]
    active='startup'
    def issue(*parts):
        msg=' '.join(str(x) for x in parts)
        errors.append((active,msg))
        print('ERROR',active,msg[:800],flush=True)
    def asset(route):
        url=urlsplit(route.request.url)
        if url.netloc!='test.invalid' or url.scheme!='https':return route.abort()
        p=(ROOT/unquote(url.path).lstrip('/')).resolve()
        if p.is_dir():p/='index.html'
        if not any((ROOT/d).resolve() in p.parents for d in ['willow','journey']) or not p.is_file():return route.fulfill(status=404)
        if p==ROOT/'journey'/'game.js':
            src=p.read_text()
            at=src.index("   const m=Atlas.charts[state.map];",src.index("player=makeStage(",src.index("async function start(")))
            return route.fulfill(status=200,content_type='text/javascript; charset=utf-8',body=src[:at]+INJECT+src[at:])
        return route.fulfill(path=p)
    page.route('**/*',asset)
    page.on('pageerror',lambda e:issue('page',e,getattr(e,'stack','')))
    page.on('console',lambda m:issue(m.type,m.text) if m.type=='error' or 'CONTEXT_LOST' in m.text else None)
    page.on('requestfailed',lambda req:issue('request failed',req.url,req.failure) if req.failure!='net::ERR_ABORTED' else None)
    page.on('response',lambda res:issue('http',res.url,res.status) if res.status>=400 else None)
    page.on('crash',lambda _:issue('browser crashed'))
    page.goto(ORIGIN+'/journey/?view=street')
    page.wait_for_function('window.qaVisit!==undefined && document.getElementById("load").hidden',timeout=35000)
    ids=page.evaluate("Atlas.list.map(m=>m.id)")
    print("Chromium",browser.version,"maps",len(ids),"renderer",page.evaluate("""()=>{
     const gl=document.querySelector('#scene').getContext('webgl2')||document.querySelector('#scene').getContext('webgl');
     const info=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
    }"""),flush=True)
    assert len(set(ids))==len(ids)==53,ids
    good=[]; start=monotonic()
    for active in ids:
        t=monotonic()
        try:
            ok=page.evaluate("id=>Promise.race([qaVisit(id),new Promise((r,j)=>setTimeout(()=>j(Error('load timeout '+id)),16000))])",active)
            if not ok:raise RuntimeError('player.enter returned false')
            probe=page.evaluate(CHECK,active)
            print('PASS',active,probe['name'],'pins',probe['pins'],'exits',probe['links'],'colors',probe['colors'],'moved%',probe['delta'],'s',round(monotonic()-t,2),flush=True)
            good.append(active)
        except Exception as exc:
            issue('probe',exc)
    page.wait_for_timeout(550)
    print('RESULT','loaded and moved',len(good),'of',len(ids),'missed',sorted(set(ids)-set(good)),'errors',len(errors),'elapsed',round(monotonic()-start,1),flush=True)
    page.close()
    return len(good)==len(ids) and not errors
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--autoplay-policy=user-gesture-required'])
        try:ok=run(browser)
        finally:browser.close()
    raise SystemExit(0 if ok else 1)
