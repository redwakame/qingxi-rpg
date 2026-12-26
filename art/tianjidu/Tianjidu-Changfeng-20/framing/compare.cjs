'use strict'
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),sharp=require('sharp'),{chromium}=require('playwright')
process.chdir(__dirname)
const dir=path.resolve('../../Tianjidu-Cast-19')
const {people,sources}=require(dir+'/sources.json')
const logo=fs.readFileSync('../../Tianjidu-Cast-07/heading.html','utf8').split('</svg>')[0].split('<h1>')[1]+'</svg>'
const shared=fs.readFileSync('../../Tianjidu-Cast-13/style.css','utf8').split('button,select')[0]
async function sample(i,variant,chin){
  const v=people[i].views[variant],f=path.resolve(dir,sources[v.key].file)
  const buf=fs.readFileSync(f)
  assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),v.sha)
  const alpha=await sharp(buf).extractChannel(3).raw().toBuffer()
  const crown=Math.floor(alpha.findIndex(a=>a>=96)/v.W)
  const [x,y,width,bias]=v.face
  const original=[x-width*bias,y-.51*width,width]
  const span=(chin-crown)/.70
  const aligned=[x-span*(i===0?.627:bias),crown-.07*span,span]
  return {file:sources[v.key].file,name:people[i].name,form:variant?'全身稿':'對話稿',src:'data:image/png;base64,'+buf.toString('base64'),W:v.W,H:v.H,crown,chin,y,original,aligned}
}
const css=shared+`
body{border-bottom:5px solid var(--pop)}
main{width:1190px;max-width:none;margin:auto;padding:30px 0 26px}
header{margin-bottom:15px}h1{font-size:44px}h1 span{font-size:26px}
#mark{font-size:22px}
.group{display:grid;grid-template-columns:1fr 1fr;gap:18px}
h2{display:flex;align-items:center;gap:16px;margin:0;font-size:28px;letter-spacing:.08em;font-weight:650;line-height:1.3;padding:14px 0}
h2 b{font-family:var(--ui);font-size:21px;letter-spacing:0;font-weight:550;background:var(--cinn);padding:2px 10px 4px;color:var(--paper)}
h2 em{font-weight:500;color:var(--label);letter-spacing:.065em;font-size:21px;font-style:normal;margin-left:auto}
h2:nth-of-type(2){margin-top:8px}
h2:nth-of-type(2) b{background:var(--pop)}
article{border:1px solid #ad8f59;box-shadow:0 4px 9px #47381711;min-width:0}
figure{margin:0;aspect-ratio:1;position:relative;overflow:hidden;background:radial-gradient(ellipse at 52% 34%,#fffef9,#f6efdf 76%,#ece0ca)}
figure:before{content:'';position:absolute;inset:8px;border:1px solid #c4ab7560}
img{position:absolute;display:block;height:auto;max-width:none}
figure div{position:absolute;left:0;right:0;display:flex;justify-content:space-between;height:1px}
figure div:before,figure div:after{display:block;content:'';width:10%;border-top:2px solid #a4422a;box-shadow:0 1px 2px #fff9}
figure .eyes:before,figure .eyes:after{border-top:2px dashed #2b756b;width:7.8%}
footer{padding:12px 18px 14px;background:#153c39;color:#fff1d4;gap:13px;line-height:1.35;border-top:2px solid #c4a362}
footer strong{font-weight:600;letter-spacing:.12em;font-size:25px}
footer label{font-size:18px;color:#dfc596;padding-left:13px;border-left:1px solid #948762}
footer span{font-size:19px;margin-left:auto;letter-spacing:.05em}
footer span b{font-family:var(--ui);font-weight:500;font-size:23px;color:#f9d490;font-variant-numeric:tabular-nums}
aside{display:flex;gap:25px;line-height:1.6;color:#564428;font-size:19px;align-items:center;margin:18px 0 0;padding-top:15px;border-top:1px solid var(--trim)}
aside span{white-space:nowrap}aside span:before{content:'';display:inline-block;width:38px;border-top:2px solid #a4422a;margin:0 10px 6px 0}
aside span:nth-child(2):before{border-top:2px dashed #2b756b}aside p{margin:0 0 0 auto;letter-spacing:.03em}
`
const norm=(v,box,point)=>100*(v[point]-v[box][1])/v[box][2]
function panel(v,box){
  const [l,t,w]=v[box]
  return '<article><figure><img alt="'+v.name+'" style="width:'+(100*v.W/w)+'%;left:'+(-100*l/w)+'%;top:'+(-100*t/w)+'%" src="'+v.src+'">'+['crown','y'].map(k=>'<div class="'+(k==='y'?'eyes':'hair')+'" style="top:'+norm(v,box,k)+'%"></div>').join('')+'</figure><footer><strong>'+v.name+'</strong><label>'+v.form+'</label><span>髮頂留白　<b>'+norm(v,box,'crown').toFixed(1)+'%</b></span></footer></article>'
}
;(async()=>{
  // Chin landmarks from a coordinate grid over the original PNGs. Use the same alpha cutoff as 19/assemble.cjs.
  const full=await sample(0,1,214),d=await sample(0,0,356),girl=await sample(5,0,240)
  for(const p of [full,d,girl]){let {src,...data}=p;console.log({...data,originalHair:norm(p,'original','crown'),alignedEyes:norm(p,'aligned','y')})}
  const html='<!doctype html><html lang="zh-Hant"><meta charset="UTF-8"><style>'+css+'</style><main><header><h1>'+logo+'天機渡<span>兄妹五官取景對照</span></h1><div id="mark">沈長風<i></i>沈雲舒</div></header>'+
    '<h2><b>甲</b>第十九版・五人修訂圖<em>依雙眼位置取景，眼線同高</em></h2><section class="group">'+panel(full,'original')+panel(girl,'original')+'</section>'+
    '<h2><b>乙</b>對話稿・統一取景<em>髮頂與下巴對齊，保留抬頭與低頭的角度</em></h2><section class="group">'+panel(d,'aligned')+panel(girl,'aligned')+'</section>'+
    '<aside><span>髮頂</span><span>雙眼中心</span><p>留白依圖框高度計算。兩張對話稿都按原比例縮放。</p></aside></main></html>'
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
  try{
    const p=await browser.newPage({viewport:{width:1264,height:200},deviceScaleFactor:2})
    await p.setContent(html)
    await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]))
    const diag=await p.evaluate(()=>[...document.images].map(i=>{let box=i.getBoundingClientRect(),frame=i.parentNode.getBoundingClientRect();return [box.width/i.naturalWidth-box.height/i.naturalHeight,frame.width-frame.height,frame.width]}))
    assert.equal(diag.length,4)
    for(let [dp,ds] of diag){assert.ok(Math.abs(dp)<.001);assert.ok(Math.abs(ds)<.03)}
    const out=path.resolve('../../Tianjidu-Changfeng-20-framing.jpg')
    await p.screenshot({path:out,type:'jpeg',quality:98,fullPage:true})
    const meta=await sharp(out).metadata()
    console.log(out,meta.width,meta.height,fs.statSync(out).size)
    const check=await browser.newPage({viewport:{width:884,height:Math.ceil(meta.height*884/meta.width)}})
    await check.setContent('<body style="margin:0"><img width="884" src="data:image/jpeg;base64,'+fs.readFileSync(out).toString('base64')+'">')
    await check.screenshot({type:'jpeg',quality:92,path:'proof.jpg',fullPage:true})
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
