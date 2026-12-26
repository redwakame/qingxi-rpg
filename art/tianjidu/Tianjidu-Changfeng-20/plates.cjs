const fs=require('fs'),{chromium}=require('playwright'),path=require('path')
process.chdir(__dirname)
const {dialogue,full,reference}=require('./sources.json')
const read=f=>fs.readFileSync(f,'utf8'),icon=read('../Tianjidu-Cast-07/heading.html').split('</svg>')[0].split('<h1>')[1]+'</svg>'
const quick=process.argv.includes('test')
const css=read('../Tianjidu-Cast-13/style.css').split('button,select')[0]+`
main{width:96.6%;max-width:none;padding:27px 0 36px}header{margin-bottom:24px;padding:0 3px 17px}h1{font-size:49px}h1 span{font-size:27px}#mark{font-size:23px}
section{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
article{position:relative;border:1px solid #b69a5e;overflow:hidden;isolation:isolate;background:#f9f2e3;box-shadow:0 3px 8px #87613412}
.art{position:relative;background:radial-gradient(ellipse at 51% 33%,#fffefa 2%,#f6efdf 76%,#ede3cf);overflow:hidden;isolation:isolate}
.art:before{content:"";position:absolute;inset:7px;border:1px solid #bfa7725a;z-index:-2}
.art img{position:absolute;max-width:none;height:auto;display:block}
.fig:after{content:"";position:absolute;inset:10% 7% auto;aspect-ratio:1;outline:1px solid #b899583f;outline-offset:4px;border:1px solid #b899583f;border-radius:50%;z-index:-1}
h2{font-weight:600;display:flex;align-items:center;gap:18px;letter-spacing:.17em;margin:24px 0 16px;font-size:28px}
h2 small{font-weight:500;color:var(--label);font-size:20px;letter-spacing:.1em}
h2:before{background:#9e422a;color:#fff4d9;font-size:21px;content:attr(data-tag);padding:2px 9px 5px 12px}
h2:after{content:"";flex:1;border-top:1px solid #bb9758aa}
h3{font-size:26px;letter-spacing:.13em;font-weight:600;line-height:1.36;margin:0;color:#fff2d9;background:var(--pop);border-top:2px solid #c4a362;display:flex;align-items:center;justify-content:center;gap:19px;padding:11px 4px 13px}
h3 i{font-size:20px;color:#e8ca94;letter-spacing:.1em;font-style:normal;font-weight:500;padding-right:18px;border-right:1px solid #a69a78a6}
.foot{display:flex;justify-content:space-between;font-size:19px;letter-spacing:.1em;color:var(--label);margin-top:20px}
.face h3{font-size:22px;padding:9px 0 11px}.face h3 i{font-size:18px}.hair section{grid-template-columns:1fr 1fr 1fr}.hair section.under{margin-top:16px;grid-template-columns:1fr 1fr}.hair .split{display:grid;grid-template-columns:1.65fr 1fr;gap:1px;background:#bb9758}
.hair .split .art{aspect-ratio:auto!important}
.hair .split .art:first-child{aspect-ratio:1!important}
.hair h1{font-size:41px}.hair h1 span{font-size:23px}.hair #mark{font-size:21px}.hair h3{font-size:23px}.hair h3 i{font-size:19px}
`
const art=(v,r,type='')=>{
const [x,y,w,h]=r
return '<div class="art '+type+'" style="aspect-ratio:'+w+'/'+h+'"><img data-key="'+v.file+'" style="left:'+(-x/w*100)+'%;top:'+(-y/h*100)+'%;width:'+(v.W/w*100)+'%"></div>'
}
const card=(v,isFace)=>'<article>'+art(v,isFace?v.face:v.rect,v.id[0]==='F'&&!isFace?'fig':'')+'<h3><i>'+v.id+'</i>'+v.title+'</h3></article>'
const hdr=(code,head,sub)=>'<h2 data-tag="'+code+'">'+head+'<small>'+sub+'</small></h2>'
const group=(g,isFace)=>'<section>'+g.map(v=>card(v,isFace)).join('')+'</section>'
const foot=(s,a='')=>'<div class="foot"><span>'+s+'</span><span>'+a+'</span></div>'
function hair(){
 const raw=(file,face,rect,body,title,sub)=>({file,W:fs.readFileSync(file).readUInt32BE(16),face,rect,body,title,sub})
 const y=raw('../Tianjidu-Cast-03/art/02-yunshu.png',[377,40,417,417],null,null,'髮型參考','雲舒第二稿')
 const o=raw('../Tianjidu-Cast-18C/art/qiushuang.png',[396,0,329,329],[204,-22,719,719],[-2,-24,1010,1666.5],'秋霜原稿','第十八版 C 稿')
 const n=raw('art/Qiushuang.png',[397,0,329,329],[204,-22,719,719],[-2,-24,1010,1666.5],'秋霜修訂稿','半束長髮')
 return '<section>'+[y,o,n].map(v=>'<article>'+art(v,v.face)+'<h3><i>'+v.title+'</i>'+v.sub+'</h3></article>').join('')+'</section><section class="under">'+[o,n].map(v=>'<article><div class="split">'+art(v,v.rect)+art(v,v.body,'fig')+'</div><h3><i>'+v.title+'</i>對話與全身</h3></article>').join('')+'</section>'+foot('參考雲舒第二稿的側後髮髻與半束長髮，保留秋霜的金羽髮飾。','葉秋霜　·　髮型候選')
}
function layout(m){
 switch(m){
 case 'both':return hdr('一','對話立繪','D01 – D15')+group(dialogue)+hdr('二','全身立繪','F01 – F05')+group(full)
 case 'full':return group(full)+foot('F01 為第十九版全身原稿。','F02 – F05　動作修訂稿')
 case 'face':return group([...dialogue,...full],true)+foot('依髮頂與下巴取景，保留俯仰和轉頭角度。','F01　·　第十九版原稿')
 case 'dialogue':return group(dialogue)
 case 'hair':return hair()
 }
}
const plates=[
 ['both','沈長風　動作總覽','對話十五式　·　全身五式',2230,1.61],
 ['face','沈長風　五官對照','對話與全身',1900,1.3],
 ['dialogue','沈長風　對話立繪','表情與手勢',2130,1.57],
 ['full','沈長風　全身立繪','站姿與劍勢',2330,2.02],
 ['hair','葉秋霜　髮型對照','第十八版原參考　·　左側髮型',1700,1.43]
]
async function render(b,[mode,title,sub,wide,ds]){
 const p=await b.newPage({viewport:{width:wide,height:230},deviceScaleFactor:quick?1090/wide:ds});
 const page='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>'+css+'</style><main class="'+mode+'"><header><h1>'+icon+'天機渡<span>'+title+'</span></h1><div id="mark">'+(mode==='hair'?'': '第二十版<i></i>')+sub+'</div></header>'+layout(mode)+'</main></html>'
 await p.setContent(page)
 const ks=await p.evaluate(()=>[...new Set([...document.images].map(i=>i.dataset.key))])
 for(const f of ks)await p.evaluate(({f,s})=>{
 const raw=Uint8Array.fromBase64(s),u=URL.createObjectURL(new Blob([raw],{type:'image/png'}))
 for(const e of document.images)if(e.dataset.key===f)e.src=u
 },{f,s:fs.readFileSync(f).toString('base64')})
 await p.evaluate(()=>Promise.all([document.fonts.ready,...Array.from(document.images,i=>i.decode())]))
 const weird=await p.evaluate(()=>[...document.images].filter(i=>Math.abs(i.width/i.naturalWidth-i.height/i.naturalHeight)>.005||Math.abs(i.parentNode.clientWidth/i.parentNode.clientHeight-parseFloat(i.parentNode.getAttribute('style').split(':')[1].split('/')[0])/parseFloat(i.parentNode.getAttribute('style').split('/')[1]))>.013).map(i=>i.dataset.key))
 if(weird.length)throw Error('aspect '+mode+JSON.stringify(weird))
 const dest=(quick?'check/proof':mode==='hair'?'../Tianjidu-Qiushuang-20':__dirname)+'-'+mode+'.jpg'
 await p.screenshot({path:dest,type:'jpeg',quality:quick?90:97,fullPage:true,timeout:90000})
 console.log(mode,fs.statSync(dest).size)
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{for(const a of plates)if(process.argv.length<4||process.argv.includes(a[0]))await render(b,a)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
