const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const pool=new Map(),bank=Object.fromEntries(records.map(p=>[p.id,p]))
const dlg=$('dialog'),stage=$('#stage')
const order=records.slice(0,-1).map(v=>v.id)
let group=0,faceOnly=false,layout=0,focus=0,ids=['D00','D01'],windows=[],zoom=1,refocus=null
function src(key){
 if(!pool.has(key)){
   const el=$('#img-'+key)
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(el.textContent):decode(el.textContent)
   pool.set(key,URL.createObjectURL(new Blob([bytes],{type:'image/png'})))
   el.remove()
 }
 return pool.get(key)
}
function decode(s){
 const raw=atob(s),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes
}
const lazy='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){const img=e.target;img.src=src(img.dataset.key);lazy.unobserve(img)}
},{rootMargin:'380px'}):null
function buttons(sel,active){$$(sel+' button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))}
function paper(){const n=document.documentElement.classList.toggle('night');$('#tone').textContent=$('#shade').textContent=n?'淺色底':'深色底'}
$('#tone').onclick=$('#shade').onclick=paper
function segment(v,type){return type===2?[0,0,v.W,v.H]:type===1?v.face:v.rect}
const full=k=>k[0]==='F',baseOf=k=>full(k)?'F01':'D00'
function card(k){
 const v=bank[k],box=document.createElement('article')
 box.className='card';box.dataset.id=k
 box.innerHTML='<button class="expand"><span class="mat"><img draggable="false"></span><span class="caption"><small></small><b></b></span><span class="desc"></span></button><button class="compare"></button>'
 const img=box.querySelector('img'),op=box.querySelector('.expand'),pair=box.querySelector('.compare')
 img.alt='沈長風 '+k+' '+v.title;img.dataset.key=v.key
 if(lazy)lazy.observe(img);else img.src=src(v.key)
 box.querySelector('.caption b').textContent=v.title
 box.querySelector('.caption small').textContent=k
 box.querySelector('.desc').textContent=v.action
 op.setAttribute('aria-label','放大 '+k+' '+v.title)
 op.onclick=()=>open(k,0)
 pair.textContent=k==='F01'?'原稿 · 對照 F02':'對照原稿 '+baseOf(k)
 pair.onclick=()=>open(k==='F01'?'F02':k,1)
 return box
}
function paint(){
 $('#faces').textContent=faceOnly?'恢復立繪':'五官特寫'
 $('#faces').setAttribute('aria-pressed',String(faceOnly))
 for(const box of $$('.card')){
   const v=bank[box.dataset.id],mat=box.querySelector('.mat'),img=mat.querySelector('img')
   const [x,y,w,h]=segment(v,+faceOnly),r=full(v.id)&&!faceOnly?1.65:1,a=Math.min(1/w,r/h)
   mat.classList.toggle('face',faceOnly)
   img.style.cssText='width:'+100*a*v.W+'%;left:'+(50-a*(x+w/2)*100)+'%;top:'+(50-a*(y+h/2)*100/r)+'%'
 }
}
function render(g){
 group=g;buttons('#filter',g)
 $('#dialogue').hidden=g===2;$('#full').hidden=g===1
 if(scrollY>0)scrollTo(0,0)
}
function open(k,kind){
 refocus=document.activeElement
 ids=[k,k==='D01'?'D02':'D01'];layout=0;focus=+faceOnly
 dlg.showModal();changeLayout(kind)
}
function changeLayout(kind){
 const current=ids[layout===0?0:1]
 if(kind===0)ids=[current,null]
 if(kind===1){
   const base=baseOf(current)
   ids=[base,current===base?(base==='D00'?'D01':'F02'):current]
 }
 if(kind===2&&layout===0){
   const i=order.indexOf(current)
   ids=[current,current==='F05'?'F04':current==='D15'?'D14':order[i+1]]
 }
 layout=kind;draw()
}
function draw(){
 const split=layout!==0,lock=layout===1
 stage.replaceChildren();stage.classList.toggle('split',split)
 buttons('#layout',layout);buttons('#vMode',focus);windows=[];zoom=1
 $('#help').textContent=lock?'左右鍵換右圖　·　雙擊還原':'雙指或滾輪縮放　·　雙擊還原'
 for(let j=0;j<(split?2:1);j++){
   const k=ids[j],v=bank[k]
   const s=document.createElement('section')
   s.className='pane'+(split&&j===1?' current':'')
   s.innerHTML='<div class="pairname"><select></select><small></small></div><div class="frame"><img draggable="false"></div>'
   const choice=s.querySelector('select'),label=split?(j?'右側':'左側'):''
   choice.setAttribute('aria-label',label+'立繪')
   const list=lock?(j?order.filter(id=>id!=='F01'):['D00','F01']):[...order,'D00']
   for(const id of list){
     const option=new Option(id+'　'+(id==='D00'?'對話原稿':bank[id].title),id)
     if(layout===2&&id===ids[1-j])option.disabled=true
     choice.add(option)
   }
   choice.value=k
   choice.onchange=()=>{
     const id=choice.value
     ids[j]=id
     if(lock&&j===1)ids[0]=baseOf(id)
     if(lock&&j===0)ids[1]=id==='D00'?'D01':'F02'
     draw()
   }
   s.querySelector('small').textContent=k===baseOf(k)?'第十九版 · '+(full(k)?'全身':'對話')+'原稿':v.action
   const pane=s.querySelector('.frame'),img=s.querySelector('img')
   img.src=src(v.key);img.alt='沈長風 '+k+' '+v.title
   const win={img,pane,v,j,ox:0,oy:0}
   windows.push(win);stage.append(s)
   const pointers=new Map()
   let origin=null
   const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(b[0]-a[0],b[1]-a[1])}
   pane.onpointerdown=e=>{if(e.button!==0)return;pane.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2)origin=[Math.max(1,dist()),zoom]}
   pane.onpointermove=e=>{
     const prev=pointers.get(e.pointerId);if(!prev)return
     pointers.set(e.pointerId,[e.clientX,e.clientY])
     if(pointers.size===2&&origin){magnify(origin[1]*dist()/origin[0]);return}
     for(const a of (lock?windows:[win])){a.ox+=e.clientX-prev[0];a.oy+=e.clientY-prev[1];place(a)}
   }
   pane.onlostpointercapture=pane.onpointerup=pane.onpointercancel=e=>{pointers.delete(e.pointerId)}
   pane.onwheel=e=>{e.preventDefault();magnify(zoom*(e.deltaY<0?1.15:.87),win,e.clientX,e.clientY)}
   pane.ondblclick=reset
 }
 reset()
}
function place(w) {
 const {img,pane,v,j}=w; const lim=pane.parentElement;const width1=lim.clientWidth,height1=lim.clientHeight-lim.firstElementChild.offsetHeight;const side=Math.min(width1,height1);const square=(focus===1||focus===0&&!full(v.id));pane.style.width=(square?side:width1)+"px";pane.style.height=(square?side:height1)+"px";const vw=pane.clientWidth,vh=pane.clientHeight
 const type=focus
 const [x,y,width,height]=segment(v,type)
 const k=Math.min(vw/width,vh/height)*(type===0&&full(v.id)?.976:1)*zoom
 const ax=vw/2-(x+width/2)*k,ay=vh/2-(y+height/2)*k
 const clamp=(d,size,port)=>Math.min(port*.85,Math.max(port*.15-size,d))
 const lx=clamp(ax+w.ox,k*v.W,vw),ty=clamp(ay+w.oy,k*v.H,vh)
 w.ox=lx-ax;w.oy=ty-ay
 img.style.width=(v.W*k)+'px';img.style.height='auto'
 img.style.transform='translate('+lx+'px,'+ty+'px)'
}
function magnify(n,around,x,y){
 const desired=Math.min(5,Math.max(.5,n)),r=desired/zoom;zoom=desired
 windows.forEach(w=>{
  const rect=(layout===1&&around?around:w).pane.getBoundingClientRect()
  w.ox=w.ox*r+((w===around||layout===1&&around)?(x-rect.left-rect.width/2)*(1-r):0)
  w.oy=w.oy*r+((w===around||layout===1&&around)?(y-rect.top-rect.height/2)*(1-r):0);place(w)
 })
 $('#reset').textContent=Math.round(zoom*100)+'%'
 $('#minus').disabled=zoom<=.5;$('#plus').disabled=zoom>=5
}
function reset(){windows.forEach(w=>w.ox=w.oy=0);magnify(1)}
function step(d){
 const j=layout===0?0:1
 let list=layout===1?order.filter(id=>id!=='F01'):layout===2?[...order,'D00']:order.filter(id=>group===0||full(id)===(group===2))
 if(layout===2)list=list.filter(id=>id!==ids[0])
 const k=ids[j],idx=list.indexOf(k),next=list[(idx<0?(d===1?0:list.length-1):idx+d+list.length)%list.length]
 ids[j]=next
 if(layout===1)ids[0]=baseOf(next)
 draw()
}
$('#dual').onclick=()=>open(group===2?'F01':'D01',2)
$('#original').onclick=()=>{open('D00',2);ids=['D00','F01'];draw()}
$('#faces').onclick=()=>{faceOnly=!faceOnly;paint()}
$('#close').onclick=()=>dlg.close()
dlg.onclose=()=>{windows=[];stage.replaceChildren();refocus?.focus({preventScroll:true})}
$('#plus').onclick=()=>magnify(zoom*1.25);$('#minus').onclick=()=>magnify(zoom/1.25)
$('#reset').onclick=reset;$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
$$('#layout button').forEach((b,i)=>b.onclick=()=>changeLayout(i))
$$('#filter button').forEach((b,i)=>b.onclick=()=>render(i))
$$('#vMode button').forEach((b,i)=>b.onclick=()=>{focus=i;draw()})
addEventListener('resize',()=>{if(dlg.open)reset()})
addEventListener('keydown',e=>{
 if(!dlg.open||e.target.tagName==='SELECT')return
 const fn={ArrowLeft:()=>step(-1),ArrowRight:()=>step(1),'+':()=>magnify(zoom*1.25),'=':()=>magnify(zoom*1.25),'-':()=>magnify(zoom/1.25),'0':reset}[e.key]
 if(fn&&!e.ctrlKey&&!e.metaKey){e.preventDefault();fn()}
})
for(const id of order)$(full(id)?'#full .grid':'#dialogue .grid').append(card(id))
paint();render(0)
