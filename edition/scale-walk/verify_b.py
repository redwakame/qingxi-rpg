"""Usage: python verify_b.py Qingxi-B.html. Numerical acceptance tests for the B build. Requires Python Playwright and Chromium."""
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

 check(!('stride' in inks)&&!('stride' in plates),'legacy stride texture loaded');
 const sword=q.hero.rig.getObjectByName('佩劍');
 check(sword && sword.material.map===inks.sabre && sword.visible,'sword is not separate');
 const headings=new Set();
 function swordAt(direction){
   const {hip,side,cos,offsetX,near}=sword.userData;
   const expected=Math.cos(direction*Math.PI/4), sign=Math.abs(direction)===4?0:Math.sign(direction);
   const valid=hip==='left'&&side===sign&&near===(sign<=0)
     &&Math.abs(cos-expected)<1e-6&&Math.abs(offsetX-.19*expected)<1e-6;
   check(valid,'incorrect sword mount '+direction+' '+JSON.stringify({hip,side,cos,offsetX,near}));
   // Compare the actual scene transform too. Metadata alone must not mask a mirrored sword.
   const p=q.read(), projection=(p.close?Math.cos(.025):Math.cos(.578)*p.size);
   check(Math.abs(sword.position.x-projection*.19*expected)<1e-6,
         'incorrect sword position '+direction);
   check((near?sword.position.z>0:sword.position.z<0),'incorrect sword depth '+direction);
   headings.add(direction);
 }
 // Compare source rectangles, not alias keys (a reflected sole still uses the same drawing).
 const sources=([v,i])=>{
   const c=cels[v][i];
   return [c.sheet,c.top,c.bottom,c.l,c.r].join('/');
 };
 const walked=new Set(gaitBook.flatMap(b=>b.walk.map(sources)));
 const ran=new Set(gaitBook.flatMap(b=>b.run.map(sources)));
 check(walked.size>0&&ran.size>0&&[...ran].every(key=>!walked.has(key)),'reused gait drawing');
 metrics.walkDrawings=walked.size;
 metrics.runDrawings=ran.size;
 const soles=new Map();
 function contact(p){
   const [view,idx]=p.cel.split('/'),key=view+'/'+idx;
   const {sheet,sx,sy,l,r,top,bottom}=cels[view][idx];
   const body=q.hero.rig.children[0],tex=body.material.map;
   check(tex===inks[sheet]&&tex.isDataTexture&&!tex.flipY,'wrong active texture '+key);
   const {width:w,height:h,data}=tex.image;
   if(!soles.has(key)){
     check(l<=sx&&sx<r&&top<=sy&&sy<=bottom&&r<=w&&bottom<=h,'sole outside frame '+key);
     const cutoff=Math.ceil(body.material.alphaTest*255);
     let edge=-1;
     for(let y=Math.min(bottom-1,sy+2);y>=Math.max(sy-10,top)&&edge===-1;y--){
       for(let x=Math.max(l,sx-10);x<Math.min(r,sx+11);x++){
         if(data[(w*y+x)*4+3]>=cutoff){edge=y+1;break}
       }
     }
     check(edge>0,'missing sole '+key);
     soles.set(key,edge);
   }
   // Pixel coordinates and UV both start at the upper-left of each full sheet.
   const geo=body.geometry,uv=geo.attributes.uv,pt=geo.attributes.position;
   const u=sx/w,v=soles.get(key)/h;
   let world;
   for(let k=0;k<pt.count;k+=4){
      const tx=(u-uv.getX(k))/(uv.getX(k+2)-uv.getX(k));
      const ty=(v-uv.getY(k))/(uv.getY(k+2)-uv.getY(k));
      if(tx< -1e-6||ty< -1e-6||tx>1.000001||ty>1.000001)continue;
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
   const direction=[1,2,3,4,-3,-2,-1,0][i];
   const book=gaitBook[Math.abs(direction)];
   for(let j=0;j<5;j++){
     click('[data-pose="'+j+'"]');
     for(let k=0;k<(j===0?1:12);k++){
       if(j===4&&k)click('[data-pose="4"]');
       const p=q.step(.065);
       contact(p);metrics.poses++;
       swordAt(direction);
       const source=sources(p.cel.split('/'));
       if(j===0)check(source===sources(book.rest),'wrong idle '+direction);
       if(j===1||j===2){
         const expected=j===1?book.walk:book.run;
         check(expected.some(pair=>sources(pair)===source),'wrong gait in studio '+direction+' '+p.cel);
       }
     }
   }
   click('[data-turn="1"]');
 }
 metrics.swordDirections=[...headings];
 check(headings.size===8,'missing sword direction');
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
 // Check the gameplay Shift path too. On stairs even running speed is below normal walk speed.
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
 for(const [x,z] of [[0,21],[5,-4.5]]){
   q.set(x,z,0,.41+Math.PI);
   key('KeyW',true);
   for(const fast of [false,true,false]){
     key('ShiftLeft',fast);
     const p=q.step(.11);
     contact(p);swordAt(4);
     check(p.speed>0&&(fast?ran:walked).has(sources(p.cel.split('/'))),'map gait '+z+' '+fast+' '+p.cel);
   }
   key('KeyW',false);
   q.step(.01);
 }
 q.reset();
 metrics.unique=soles.size;
 for(let n=0;n<6;n++){
   if(n)click('[data-hero="-1"]');
   q.play();
   let time=0,prev=q.step(0),levels=new Set(),bridge=0,visits=new Set(),maxRise=0;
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
   check(maxRise<=.18,'jumped more than one stair '+maxRise);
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
