const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const assets=JSON.parse($('#pictures').textContent)
$('#pictures').remove()
const objectURLs=new Map()
function src(key){
 if(!objectURLs.has(key)){
   const raw=atob(assets[key]), data=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
   objectURLs.set(key,URL.createObjectURL(new Blob([data],{type:'image/png'})))
   assets[key]=''
 }
 return objectURLs.get(key)
}
const names=['對話立繪','全身立繪','五官特寫','原圖']
const dlg=$('dialog'),stage=$('#stage'),q=portraits.find(p=>p.name==='沈雲舒').i,changed=portraits.filter(p=>p.old).map(p=>p.i)
let mode=0,layout=0,ids=[q,0],focus=0,sourceId=0,zoom=1,windows=[],refocus=null
function buttons(sel,active){$$(sel+' button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))}
function paper(){const n=document.documentElement.classList.toggle('night');$('#tone').textContent=$('#shade').textContent=n?'淺色底':'深色底'}
$('#tone').onclick=$('#shade').onclick=paper
function segment(v,m){
 if(m===3)return [0,0,v.W,v.H]
 if(m===1)return v.body
 if(m===2){const [x,y,w,a]=v.face;return [x-a*w,y-.51*w,w,w]}
 const [cx,w,y]=v.crop;return [cx-w/2,y,w,w]
}
const compareIcon='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><path d="M1.5 3.5h7v13h-7zM11.5 3.5h7v13h-7z"/></svg>'
function render(m){
 mode=m;document.body.dataset.mode=m;buttons('#mode',m)
 const cards=portraits.map(p=>{
   const v=p.views[+(m===1)]
   const [x,y,w,h]=segment(v,m===3?0:m)
   const card=document.createElement('article')
   card.className='card';card.dataset.person=p.i
   const ratio=m===1?1.65:1,fill=Math.min(1/w,ratio/h)
   const css='width:'+100*fill*v.W+'%;left:'+(50-fill*(x+w/2)*100)+'%;top:'+(50-fill*(y+h/2)*100/ratio)+'%;'
   card.innerHTML='<button class="expand" aria-label="放大'+p.name+(m===3?'對話與全身':names[m])+'"><span class="mat"><img draggable="false" style="'+css+'" alt="'+p.name+'"></span><span class="caption"><b>'+p.name+'</b><small>'+p.tag+'</small></span></button><div class="options"><button class="inspect" aria-label="並看'+p.name+'的對話與全身">'+compareIcon+'並看</button></div>'
   const img=card.querySelector('img')
   img.src=src(v.key)
   if(m===3){
     const box=card.querySelector(".mat"),v2=p.views[1],piece=box.cloneNode(true),im=piece.querySelector("img")
     const [l,t,w,h]=segment(v2,1),f=Math.min(1/w,1.65/h)
     const pair=document.createElement("span");pair.className="twins";box.replaceWith(pair);pair.append(box,piece)
     im.style.cssText="width:"+100*f*v2.W+"%;left:"+(50-f*(l+w/2)*100)+"%;top:"+(50-f*(t+h/2)*100/1.65)+"%;"
     im.alt=p.name+" 全身";img.alt=p.name+" 對話";im.src=src(v2.key)
   }
   card.querySelector('.expand').onclick=()=>openReview(p.i,m===3?1:0)
   card.querySelector('.inspect').onclick=()=>openReview(p.i,1)
   if(p.old){
     const action=document.createElement('button')
     action.className='inspect revised';action.textContent='修前／修後'
     action.setAttribute('aria-label','對照'+p.name+'修前與修後')
     action.onclick=()=>openReview(p.i,4)
     card.querySelector('.options').append(action)
   }
   return card
 })
 $('#grid').replaceChildren(...cards)
}
function active(){return ids[layout===3?1:0]}
function openReview(k,kind){
 refocus=document.activeElement
 ids=[k,(k+1)%12];layout=0;focus=mode===3?0:mode;sourceId=+(mode===1)
 dlg.showModal();changeLayout(kind)
}
function changeLayout(kind){
 const k=active()
 if(kind===3)ids=[0,k||q]
 else if(kind===2)ids=[k,ids[1]===k?((k+1)%12):ids[1]]
 else ids=[k,k]
 if(kind===1)focus=0
 if(layout===1&&kind!==1)sourceId=0
 if(kind===4&&k===0){sourceId=1;if(focus<2)focus=1}
 layout=kind;draw()
}
const populate=(sel,list,idx,cb,label)=>{
 list.forEach((title,j)=>sel.add(new Option(title,j)));sel.value=idx
 sel.setAttribute('aria-label',label);sel.onchange=()=>cb(+sel.value)
}
function draw(){
 const pair=layout!==0,same=layout===1,changes=layout===4
 $('#review').disabled=!portraits[active()].old
 $('#review').title=$('#review').disabled?'此角色沿用原稿':'第十九版修前與修後'
 stage.replaceChildren();stage.classList.toggle('split',pair)
 buttons('#layout',layout);buttons('#vMode',focus);windows=[];zoom=1
 $$('#vMode button').forEach((btn,i)=>{
   btn.hidden=same&&i===1
   btn.textContent=same&&i===0?'對話與全身':['對話','全身','五官','原圖'][i]
 })
 $('#help').textContent=layout===3?'左右鍵換右圖　·　雙擊還原':'雙指或滾輪縮放　·　雙擊還原'
 for(let j=0;j<(pair?2:1);j++){
   const p=portraits[ids[j]]
   const idx=same?j:sourceId,v=changes&&j===0?p.old[idx]:p.views[idx]
   const type=focus>1?focus:idx
   const s=document.createElement('section')
   s.className='pane'+(changes?' changes':'')
   s.innerHTML='<div class="pairname"><select></select></div><div class="frame"><img draggable="false"></div>'
   const bar=s.querySelector('.pairname'),who=bar.querySelector('select'),label=pair?(j?'右側':'左側'):''
   const update=k=>{
     if(same||changes)ids.fill(k)
     else ids[j]=k
     if(changes&&k===0){sourceId=1;if(focus<2)focus=1}
     draw()
   }
   if(changes){
     const version=document.createElement("strong")
     version.className="version";version.textContent=j?'第十九版 · 修後':'修前'
     bar.append(version)
     populate(who,changed.map(i=>portraits[i].name),changed.indexOf(p.i),k=>update(changed[k]),label+'角色')
   }else{
     populate(who,portraits.map(el=>el.name),p.i,update,label+'角色')
     if(layout===3&&j===0)who.disabled=true
     if(layout>=2)who.options[ids[1-j]].disabled=true
   }
   if(!same&&focus>=2){
     const choice=document.createElement('select')
     populate(choice,[changes&&p.i===0?'對話稿（沿用）':'對話稿','全身稿'],idx,i=>{sourceId=i;draw()},label+'取圖來源')
     bar.append(choice)
   }else{
     const tag=document.createElement('b')
     tag.textContent=names[idx]+(focus===2?' · 五官':focus===3?' · 原圖':'')
     if(changes&&p.i===0&&idx===0)tag.textContent+='（沿用）'
     bar.append(tag)
   }
   const pane=s.querySelector('.frame'),img=pane.querySelector('img')
   img.src=src(v.key);img.alt=p.name+' '+names[idx]+(type>1?' '+names[type]:'')
   const win={img,pane,v,j,type,idx,ox:0,oy:0}
   windows.push(win);stage.append(s)
   const pointers=new Map()
   let origin=null
   const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(b[0]-a[0],b[1]-a[1])}
   pane.onpointerdown=e=>{if(e.button!==0)return;pane.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2)origin=[Math.max(1,dist()),zoom]}
   pane.onpointermove=e=>{
     const prev=pointers.get(e.pointerId);if(!prev)return
     pointers.set(e.pointerId,[e.clientX,e.clientY])
     if(pointers.size===2&&origin){magnify(origin[1]*dist()/origin[0]);return}
     for(const a of (changes?windows:[win])){a.ox+=e.clientX-prev[0];a.oy+=e.clientY-prev[1];place(a)}
   }
   pane.onlostpointercapture=pane.onpointerup=pane.onpointercancel=e=>{pointers.delete(e.pointerId)}
   pane.onwheel=e=>{e.preventDefault();magnify(zoom*(e.deltaY<0?1.15:.87),win,e.clientX,e.clientY)}
   pane.ondblclick=reset
 }
 reset()
}
function place(w) {
 const {img,pane,v,j}=w; const lim=pane.parentElement;const width1=lim.clientWidth,height1=lim.clientHeight-lim.firstElementChild.offsetHeight;const side=Math.min(width1,height1);const square=(w.type===0||w.type===2);pane.style.width=(square?side:width1)+"px";pane.style.height=(square?side:height1)+"px";const vw=pane.clientWidth,vh=pane.clientHeight
 const type=w.type
 const [x,y,width,height]=segment(v,type)
 const k=Math.min(vw/width,vh/height)*(type===1?.976:1)*zoom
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
  const rect=(layout===4&&around?around:w).pane.getBoundingClientRect()
  w.ox=w.ox*r+((w===around||layout===4&&around)?(x-rect.left-rect.width/2)*(1-r):0)
  w.oy=w.oy*r+((w===around||layout===4&&around)?(y-rect.top-rect.height/2)*(1-r):0);place(w)
 })
 $('#reset').textContent=Math.round(zoom*100)+'%'
 $('#minus').disabled=zoom<=.5;$('#plus').disabled=zoom>=5
}
function reset(){windows.forEach(w=>w.ox=w.oy=0);magnify(1)}
function step(d){
 if(layout===4){const i=(changed.indexOf(ids[0])+changed.length+d)%changed.length;ids.fill(changed[i]);if(ids[0]===0){sourceId=1;if(focus<2)focus=1};draw();return}
 const j=layout===3?1:0
 let k=ids[j];do{k=(k+d+12)%12}while(layout>=2&&ids[1-j]===k)
 ids[j]=k
 if(layout===1)ids.fill(k)
 draw()
}
$('#revision').onclick=()=>openReview(0,4)
$('#hero').onclick=()=>openReview(q,3)
$('#duo').onclick=()=>openReview(0,2)

$('#close').onclick=()=>dlg.close()
dlg.onclose=()=>{windows=[];stage.replaceChildren();refocus?.focus({preventScroll:true})}
$('#plus').onclick=()=>magnify(zoom*1.25);$('#minus').onclick=()=>magnify(zoom/1.25)
$('#reset').onclick=reset;$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
$$('#layout button').forEach((b,i)=>b.onclick=()=>changeLayout(i))
$$('#mode button').forEach((b,i)=>b.onclick=()=>render(i))
$$('#vMode button').forEach((b,i)=>b.onclick=()=>{focus=i;if(i<2)sourceId=i;draw()})
addEventListener('resize',()=>{if(dlg.open)reset()})
addEventListener('keydown',e=>{
 if(!dlg.open||e.target.tagName==='SELECT')return
 const fn={ArrowLeft:()=>step(-1),ArrowRight:()=>step(1),'+':()=>magnify(zoom*1.25),'=':()=>magnify(zoom*1.25),'-':()=>magnify(zoom/1.25),'0':reset}[e.key]
 if(fn&&!e.ctrlKey&&!e.metaKey){e.preventDefault();fn()}
})
render(3)
