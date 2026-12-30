"""Offline smoke test of the built file. Requires Python Playwright and Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import sys
import shutil

js = r"""()=>{
 const q=probe;
 const click=s=>document.querySelector(s).click();
 const check=(a,msg)=>{if(!a)throw Error(msg)};
 const metrics={tracks:[],poses:0, maxGap:0, samples:0, maxCrossingTimeError:0};
 // Only skip GPU draws for the numerical sweep. Keep the actual app, camera, pose and floor updates.
 const original=q.renderer.render;
 q.renderer.render=()=>{};
 const alpha={};
 for(const [k,tex] of Object.entries(inks)){
   if(!Object.values(cels).some(([sheet])=>sheet===k))continue;
   const image=tex.image;
   check(image.width===1536&&image.height===1024,k);
   const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1024;
   const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
   alpha[k]=ctx.getImageData(0,0,1536,1024).data;
 }
 const soles=new Map();
 function contact(p){
   const [view,idx]=p.cel.split('/');
   const [name,row,px,points]=cels[view];
   const [cx,cy,toe]=points[idx],body=q.hero.rig.children[0],map=body.material.map;
   const key=view+idx;
   if(!soles.has(key)){
     let bottom=-1;
     for(let y=cy+row*512+2;y>=cy+row*512-10&&bottom===-1;y--){
       for(let x=toe+384*idx-10;x<=toe+384*idx+10;x++){
         if(alpha[name][(1536*y+x)*4+3]>=Math.ceil(body.material.alphaTest*255)){bottom=y+1;break}
       }
     }
     check(bottom>0,'Missing sole '+key);
     soles.set(key,bottom);
   }
   // Recover the actual sole through the active texture and mesh transform.
   // Read the supporting boot through the actual UV triangle (including a mirrored pass).
   const geo=body.geometry,uv=geo.attributes.uv,pt=geo.attributes.position;
   const u=(+idx*384+toe)/1536,v=1-soles.get(key)/1024;
   let world;
   for(let k=0;k<pt.count;k+=4){
      const tx=(u-uv.getX(k))/(uv.getX(k+2)-uv.getX(k));
      const ty=(v-uv.getY(k))/(uv.getY(k+2)-uv.getY(k));
      if(tx<0||ty<0||tx>1||ty>1)continue;
      world=body.localToWorld(vec(pt.getX(k)+tx*(pt.getX(k+2)-pt.getX(k)),
                       pt.getY(k)+ty*(pt.getY(k+2)-pt.getY(k)),0));break
   }
   check(!!world,'missing UV '+key);
   const gap=Math.abs(world.y-q.footPoint.y);
   metrics.maxGap=Math.max(gap,metrics.maxGap);
   check(gap<.023,'gap '+gap+' '+key);
   check(Math.abs(q.footPoint.y-p.y)<=.231,'wrong floor');
   metrics.samples++;
 }
 click('#model');
 for(let i=0;i<8;i++){
   for(let j=0;j<5;j++){
     click('[data-pose="'+j+'"]');
     for(let k=0;k<(j===0?1:12);k++){
       if(j===4&&k)click('[data-pose="4"]');
       contact(q.step(.065));metrics.poses++;
     }
   }
   click('[data-turn="1"]');
 }
 for(let i=1;i<=2;i++){
   click('[data-tab="'+i+'"]');
   for(let j=0;j<4;j++){
     click('[data-pose="'+(1+4*i+j)+'"]');
     const state=q.step(.1);
     check(document.getElementById('portrait').hidden===(i===1),'portrait');
     contact(state);metrics.poses++;
   }
 }
 q.reset();
 // The map's action panel can be used as an entry point to the studio.
 click('#expression'); click('#model'); click('#reset');
 const restored=q.step(.01);
 check(!restored.close&&!restored.acting&&restored.stance===0,'reset from action studio');
 for(const [dir,book] of gaitBook.entries()){
   for(const motion of [book.walk,book.run]) {
     check(motion.every(([v,i])=>v!==book.rest[0]||i!==book.rest[1]),'idle frame in direction '+dir);
   }
 }
 metrics.unique=soles.size;
 for(let n=0;n<6;n++){
   if(n)click('[data-hero="-1"]');
   q.play();
   let time=0,prev=q.read(),levels=new Set(),bridge=0,visits=new Set(),maxRise=0;
   const step=1/60;
   while(time<58){
     const next=q.step(step);
     time+=step;
     contact(next);
     check(Nav.valid(next.x,next.z,next.f),'blocked');
     const dx=Math.hypot(next.x-prev.x,next.z-prev.z);
     levels.add(next.f);
     visits.add(next.zone);
     if(prev.z>8&&prev.z<18) {
       bridge++;
       metrics.maxCrossingTimeError=Math.max(metrics.maxCrossingTimeError,Math.abs(dx/step-SCALE.walk));
     }
     maxRise=Math.max(maxRise,Math.abs(prev.feet[1]-next.feet[1]));
     prev=next;
     if(!next.tour)break;
   }
   check(!prev.tour&&prev.z===21&&levels.size===2&&bridge>330&&Math.abs(prev.size-(1-n*.05))<.001,'tour');
   check([...visits].some(v=>v.includes('西客房'))&&[...visits].some(v=>v.includes('東客房')),'rooms');
   metrics.tracks.push([prev.size,prev.mileage,time,maxRise]);
 }
 check(metrics.maxCrossingTimeError<.001,'speed');
 q.renderer.render=original;
 return metrics;
}"""

def open_local(page,source):
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
    import threading
    payload=Path(source).read_bytes()
    class Document(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path!='/':
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
        def log_message(self,fmt,*args):
            pass
    with ThreadingHTTPServer(('127.0.0.1',0),Document) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            page.goto('http://127.0.0.1:%d/'%server.server_port,timeout=90000)
        finally:
            server.shutdown()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':540})
    page.on('pageerror',lambda e: print(str(e)))
    page.add_init_script("window.QX_FRAME_TEST=true;window.QX_MOVIE=true;")
    open_local(page,sys.argv[1])
    page.wait_for_function('!!window.probe',timeout=90000)
    print(json.dumps(page.evaluate(js),indent=2))
    browser.close()
