const fs = require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'), {chromium}=require('playwright');
process.chdir(__dirname)
const {people,sources}=require('./sources.json'),read=f=>fs.readFileSync(f,'utf8'), icon=read('../Tianjidu-Cast-07/heading.html').split('</svg>')[0].split('<h1>')[1]+'</svg>'
const before=require('../Tianjidu-Cast-18C-All/sources.json'), images={...before.sources,...sources};
const css=read('../Tianjidu-Cast-13/style.css').split('button,select')[0]+ `
main{width:96.4%;max-width:none;padding-top:25px;padding-bottom:26px}h1{font-size:46px}h1 span{font-size:27px}#mark{font-size:23px}
section{display:grid;gap:16px;grid-template-columns:repeat(var(--cols),1fr)}
article{border:1px solid #ba995e;min-width:0;position:relative;background:#fcf5e6;box-shadow:0 5px 9px #87613412}
.art{position:relative;background:radial-gradient(ellipse at 52% 34%,#fffef9,#f6efdf 76%,#ece0ca);overflow:hidden;isolation:isolate}
.art:before{content:"";position:absolute;inset:7px;border:1px solid #bfa7725a}
.art img{position:absolute;max-width:none;height:auto;display:block}
.name{margin:0;padding:11px 0 13px;background:var(--pop);color:#fff2d9;display:flex;gap:.85em;align-items:center;justify-content:center;border-top:2px solid #c4a362;line-height:1.36;font-size:27px;font-weight:600;letter-spacing:.14em}
.name i{font-size:.71em;font-style:normal;color:#eac993;border-left:1px solid #8b815d;font-weight:500;letter-spacing:.09em;padding-left:1.05em}
.joint{display:grid;gap:2px;grid-template-columns:1fr .823fr;background:#ccba96}
.joint .art:first-child{grid-row:span 2}
.joint .art{min-height:0;min-width:0}
.joint .art:before{inset:5px}
.joint .art:first-child:after{content:"";position:absolute;inset:11% 7% auto;aspect-ratio:1;outline:1px solid #b899583f;outline-offset:4px;border:1px solid #b899583f;border-radius:50%;z-index:-1}
.joint .art img{position:absolute}
.joint .art b{top:10px;left:10px;position:absolute;z-index:3;color:#765732;font-size:14px;letter-spacing:.08em;font-weight:500;line-height:1.3}
.ab{display:grid;grid-template-columns:1fr;background:#ccba96;gap:2px}
.ab .art:after{content:attr(data-label);position:absolute;bottom:10px;left:10px;font-family:var(--ui);font-size:17px;background:#fff8e8ef;color:#50391e;border:1px solid #b9985d;padding:2px 10px 4px}
.both .name{font-size:28px}
.edits .name,.lines .name{font-size:23px;gap:.52em}
.edits .name i,.lines .name i{font-size:18px}
.edits .ab .art:after,.lines .ab .art:after{font-size:16px;left:8px;bottom:9px}
.family .name{font-size:26px}
.family article:first-child{grid-row:1/3}
.family article:last-child{grid-column:4;grid-row:1/3}
.family section{grid-template-columns:1.29fr 1fr 1fr 1.29fr}
.family .name{padding:10px 0}
.family article:first-child .art,.family article:last-child .art{flex:auto}
.family article:first-child,.family article:last-child{display:flex;flex-direction:column}
.both .name span{color:#fbd79c;font-size:17px;letter-spacing:.05em;font-weight:500;line-height:1.25;border:1px solid #ac9563;padding:2px 8px 4px}
footer{justify-content:space-between;margin-top:15px;color:#72532b;font-size:19px;letter-spacing:.08em}
`;
const file=f=>pathToFileURL(path.resolve(f)).href;
function draw(v,mode,label=''){
 const [x,y,w,a]=v.face,[cx,cw,t]=v.crop;
 let rect=[cx-cw*.5,t,cw,cw]
 if(mode==='face')rect=[x-w*a,y-.51*w,w,w]
 if(mode==='body')rect=v.body
 const [l,top,width,height]=rect
 const pos='width:'+v.W/width*100+'%;top:'+(-top/height*100)+'%;left:'+(-l/width*100)+'%'
 return '<div class="art" data-label="'+label+'" style="aspect-ratio:'+width+'/'+height+'"><img alt="" style="'+pos+'" data-key="'+v.key+'"></div>'
}
const edits=[0,5,9,11,10];
const notes=['清晰度','半束長髮','膚色與筆觸','眼尾與笑紋','鬍鬚與笑紋']
const articles=mode=>{
 if(mode==='family')return [[9,'body'],[9,'dialogue'],[5,'dialogue'],[9,'face'],[5,'face'],[5,'body']].map(([i,m])=>{
 const p=people[i],v=p.views[1];
 return '<article>'+draw(v,m)+'<h2 class="name">'+p.name+'<i>'+({body:i===9?'翡翠綠':'淺柳綠',dialogue:'對話立繪',face:'五官特寫'})[m]+'</i></h2></article>'
 }).join('')
 if(mode==='lines'||mode==='edits')return edits.map((i,k)=>{
 const p=people[i],o=before.people[i],t=mode==='lines'?'body':'face',j=mode==='lines'||i===0?1:0;
 return '<article><div class="ab">'+draw(o.views[j],t,'修前')+draw(p.views[j],t,'修後')+'</div><h2 class="name">'+p.name+'<i>'+notes[k]+'</i></h2></article>'
 }).join('')
 if(mode==='hero')return [0,1].map((r)=>[before.people[0].views[1],people[0].views[1],people[0].views[0]].map((v,j)=>'<article>'+draw(j===1?{...v,crop:[611,809,-14]}:v,r===0?'face':'dialogue')+'<h2 class="name">沈長風<i>'+(['原全身稿','新版全身稿','對話原稿'])[j]+'</i></h2></article>').join('')).join('')
 return people.map(({name,tag,i,views:[d,f]})=>{
 const main=mode==='both'?'<div class="joint">'+draw(f,'body')+draw(d,'dialogue')+draw(d,'face')+'</div>':draw(mode==='body'?f:d,mode);
 return '<article>'+main+'<h2 class="name">'+name+'<i>'+tag+'</i>'+(mode==='both'&&edits.includes(i)?'<span>'+(i===0?'全身修訂':'修訂')+'</span>':'')+'</h2></article>'
 }).join('')
}
const quick=process.argv.includes('quick')
const plates=[
 ['edits','五人修前與修後','五官對照',5,1950,1.58],
 ['lines','五人修前與修後','全身對照',5,1912,1.75],
 ['both','十二人立繪對照','全身、對話與五官',4,2512,1.65],
 ['face','五官特寫','十二人　◇　對話取景',4,1824,1.53],
 ['family','母女立繪對照','溫如蘭與沈雲舒',4,1860,1.48],
 ['hero','長風五官對照','',3,1470,1.24],
 ['body','全身立繪','十二人',4,1952,1.85],
 ['dialogue','對話立繪','十二人',4,1952,1.85]
];
async function layout(b,[mode,title,sub,cols,wide,scale]){
 const page=await b.newPage({viewport:{width:wide,height:220},deviceScaleFactor:quick?Math.min(1350/wide,.67):scale})
 const mark='第十九版<i></i>'+(sub||'全身稿與對話稿')
 const note=mode==='both'?'左側為全身立繪，右上為對話立繪，右下為五官特寫。':mode==='edits'?'長風取自全身立繪，其餘四位取自對話立繪。':''
 const str='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>'+css+'</style><main class="'+mode+'"><header><h1>'+icon+'天機渡<span>'+title+'</span></h1><div id="mark">'+mark+'</div></header><section style="--cols:'+cols+'">'+articles(mode)+'</section>'+(note?'<footer>'+note+'</footer>':'')+'</main></html>'

 await page.setContent(str,{timeout:90000})
 const ks=await page.evaluate(()=>[...new Set(Array.from(document.images,i=>i.dataset.key))])
 for(const k of ks)await page.evaluate(({k,src})=>{
 const data=atob(src),n=new Uint8Array(data.length);
 for(let i=0;i<data.length;i++)n[i]=data.charCodeAt(i)
 const im=URL.createObjectURL(new Blob([n],{type:'image/png'}))
 for(const e of Array.from(document.images))if(e.dataset.key===k)e.src=im
 },{k,src:fs.readFileSync(images[k].file).toString('base64')});
 await page.evaluate(()=>Promise.all([document.fonts.ready,...Array.from(document.images,i=>i.decode())]))
 const check=await page.evaluate(()=>[...document.images].filter(i=>Math.abs(i.width/i.naturalWidth-i.height/i.naturalHeight)>.005||Math.abs(i.parentNode.clientWidth/i.parentNode.clientHeight-parseFloat(i.parentNode.getAttribute('style').split(':')[1].split('/')[0])/parseFloat(i.parentNode.getAttribute('style').split('/')[1]))>.018).map(i=>i.src))
 if(check.length>0 && mode!=="family")throw Error('layout '+mode+JSON.stringify(check))
 const dest=(quick?'proof':__dirname)+'-'+mode+'.jpg';
 await page.screenshot({path:dest,type:'jpeg',quality:quick?91:97,fullPage:true,timeout:90000})
 console.log(mode,fs.statSync(dest).size)
 await page.close()
}
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
try{for(const plate of plates)if(process.argv.length<4||process.argv.includes(plate[0]))await layout(b,plate)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
