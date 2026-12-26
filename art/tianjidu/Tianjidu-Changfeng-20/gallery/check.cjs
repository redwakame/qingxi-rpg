const fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),{chromium}=require('playwright')
process.chdir(__dirname)
const release=process.argv.includes('--release'),file=release?path.resolve('..')+'.html':'draft.html'
const html=fs.readFileSync(file,'utf8')
const data=JSON.parse(html.match(/const records=([^;]+);/)[1]),{dialogue,full,reference}=require(!release&&process.argv.includes('--mock')?'./local-test.json':'../sources.json')
const entries=[...dialogue,...full,reference]
for(const [i,v] of entries.entries()){
 const item=data[i]
 const start=html.indexOf('id="img-'+item.key+'">')+('id="img-'+item.key+'">').length
 const bytes=Buffer.from(html.slice(start,html.indexOf('</script>',start)),'base64')
 assert.ok(fs.readFileSync('../'+v.file).equals(bytes),v.id)
 assert.equal(v.id,item.id)
}
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 const p=await b.newPage({viewport:{width:1500,height:950},hasTouch:true}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))errors.push('external')})
 await p.setContent(html,{timeout:90000})
 const click=s=>p.locator(s).click({timeout:3500})
 const shot=async n=>{await p.evaluate(()=>Promise.all(Array.from(document.images).filter(im=>im.src).map(i=>i.decode())));await p.screenshot({path:'proof-'+n+'.jpg',type:'jpeg',quality:84})}
 await p.evaluate(async()=>{
  await document.fonts.ready
  for(const v of records){
   const img=new Image();img.src=src(v.key);await img.decode()
   if(img.naturalWidth!==v.W||img.naturalHeight!==v.H)throw Error(v.id)
  }
  if(document.querySelectorAll('.card').length!==20)throw Error('incomplete')
 })
 const cdp=await p.context().newCDPSession(p)
 const pinch=async()=>{
   const {x,y,width,height}=await p.locator('.frame').first().boundingBox()
   const a=x+width/2,d=y+height/2
   const move=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
   const pts=w=>[{x:a-w,y:d,id:1},{x:a+w,y:d,id:2}]
   await move('touchStart',pts(20));await move('touchMove',pts(50));await move('touchEnd',[])
   assert.ok(await p.evaluate(()=>zoom>1.1))
   await click('#reset')
 }
 for(const [w,h] of [[1500,950],[390,844],[320,700],[840,435]]){
   await p.setViewportSize({width:w,height:h})
   const check=async(n)=>{
     const values=await p.evaluate(async()=>{
       const imgs=Array.from(document.images).filter(im=>im.src)
       await Promise.all(imgs.map(i=>i.decode()))
       const fit=el=>el.scrollWidth<=el.clientWidth+1
       return [document.documentElement.scrollWidth<=window.innerWidth+1,document.images.length-20,!dlg.open||fit(dlg),imgs.every(img=>Math.abs(img.clientWidth*img.naturalHeight/img.naturalWidth-img.clientHeight)<2)]
     })
     assert.deepEqual(values,[true,n,true,true],w+' layout '+values)
   }
   await click('#filter button:first-child')
   await check(0);await shot(w+'-grid')
   await click('#faces');await check(0);await click('#faces')
   await click('#filter button:nth-child(2)')
   assert.equal(await p.locator('.card:visible').count(),15)
   await click('[data-id=D14] .compare');await check(2)
   assert.deepEqual(await p.evaluate(()=>ids),['D00','D14'])
   await click('#vMode button:nth-child(2)');await check(2);await shot(w+'-face')
   await click('#next');assert.deepEqual(await p.evaluate(()=>ids),['D00','D15'])
   await click('#next');assert.deepEqual(await p.evaluate(()=>ids),['F01','F02'])
   await click('#vMode button:nth-child(3)');await check(2)
   await click('#layout button:nth-child(3)')
   await p.locator('.pairname select').first().selectOption('F04')
   await p.locator('.pairname select').last().selectOption('D01')
   assert.deepEqual(await p.evaluate(()=>ids),['F04','D01'])
   await click('#plus');assert.equal(await p.textContent('#reset'),'125%');await click('#reset')
   await click('#shade');await click('#shade')
   const box=await p.locator('.frame').first().boundingBox()
   await p.mouse.move(box.x+74,box.y+52);await p.mouse.down();await p.mouse.move(box.x+94,box.y+67);await p.mouse.up()
   assert.deepEqual(await p.evaluate(()=>[windows[0].ox,windows[0].oy].map(Math.round)),[20,15])
   await click('#reset')
   if(w===390)await pinch()
   await click('#close')
   await click('#filter button:nth-child(3)')
   assert.equal(await p.locator('.card:visible').count(),5);await shot(w+'-body')
   await click('[data-id=F05] .expand');await check(1)
   await click('#layout button:nth-child(2)');await check(2)
   assert.deepEqual(await p.evaluate(()=>ids),['F01','F05'])
   await click('#close')
   await click('#dual');await check(2);await click('#close')
   await click('#original');await check(2)
   assert.deepEqual(await p.evaluate(()=>ids),['D00','F01'])
   await click('#close')
   console.log(w,'passed')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
