const fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),{chromium}=require('playwright')
process.chdir(__dirname)
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 const p=await b.newPage({viewport:{width:1500,height:940},hasTouch:true}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))errors.push('external')})
 const release=process.argv.includes('--release')
 await p.setContent(release?fs.readFileSync(path.resolve('..')+'.html','utf8'):require('./build.cjs'),{timeout:90000})
 const click=s=>p.locator(s).click({timeout:3000})
 const shot=async n=>{await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await p.screenshot({path:'proof-'+n+'.jpg',type:'jpeg',quality:84})}
 await p.evaluate(async()=>{
   await document.fonts.ready
   for(const key of Object.keys(assets)){
     const img=new Image();img.src=src(key);await img.decode()
     const v=portraits.flatMap(p=>[...p.views,...(p.old||[])]).find(v=>v.key===key)
     if(img.naturalWidth!==v.W||img.naturalHeight!==v.H)throw Error(key)
   }
   if(document.querySelectorAll('.card').length!==12)throw Error('incomplete')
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
 for(const [w,h] of [[1500,940],[390,844],[320,700],[840,435]]){
   await p.setViewportSize({width:w,height:h})
   const check=async(n)=>{
     const values=await p.evaluate(async()=>{
       await Promise.all([...document.images].map(i=>i.decode()))
       const fit=el=>el.scrollWidth<=el.clientWidth+1
       return [document.documentElement.scrollWidth<=window.innerWidth+1,document.images.length-12,!dlg.open||fit(dlg),[...document.images].every(img=>Math.abs(img.clientWidth*img.naturalHeight/img.naturalWidth-img.clientHeight)<2)]
     })
     assert.deepEqual(values,[true,n,true,true],w+' layout '+values)
   }
   assert.equal(await p.evaluate(()=>mode),3)
   assert.equal(await p.locator('.revised').count(),5)
   await click('#revision');await check(14)
   assert.deepEqual(await p.evaluate(()=>[layout,focus,...ids]),[4,1,0,0])
   if(w===1500||w===390)await shot(w+'-hero')
   for(let k=0;k<5;k++){
     const assertView=async()=>{
       await check(14)
       const vec=await p.evaluate(()=>[ids[0],ids[1],windows[0].v.key!==windows[1].v.key])
       const who=[0,5,9,10,11][k]
       assert.deepEqual(vec,[who,who,release])
     }
     await click('#vMode button:nth-child(2)');await assertView()
     await click('#vMode button:nth-child(3)');await assertView()
     if(k===1)await shot(w+'-pair')
     await click('#vMode button:nth-child(4)');await assertView()
     await click('#vMode button:nth-child(1)');await check(14)
     if(k>0)await assertView()
     else assert.equal(await p.evaluate(()=>windows[0].v.key===windows[1].v.key),true)
     await click('#next')
     if(w!==1500&&k>=1)break
   }
   await click('#close')
   await click('[data-person="11"] .revised');await check(14)
   await click('#layout button:nth-child(2)');await check(14)
   await click('#close')
   for(const m of [0,1,2]){
    await click('#mode button:nth-child('+(m+1)+')')
    await check(0)
    if(w===1500||m===0)await shot(w+'-grid'+m)
   }
   await click('[data-person="3"] .inspect');await check(2)
   assert.deepEqual(await p.evaluate(()=>[layout,...ids,...windows.map(w=>w.idx)]),[1,3,3,0,1])
   if(w===390||w===1500)await shot(w+'-both')
   await click('#vMode button:nth-child(3)');await check(2)
   await click('#vMode button:nth-child(4)');await check(2)
   await p.locator('.pane select').first().selectOption('6')
   await check(2)
   if(w===1500)await shot(w+'-monitor')
   await click('#vMode button:nth-child(1)');await check(2)
   if(w===390)await shot(w+'-monitor')
   await click('#layout button:nth-child(4)');await check(2)
   assert.deepEqual(await p.evaluate(()=>[layout,...ids]),[3,0,6])
   await click('#next');await click('#prev')
   await click('#layout button:nth-child(3)');await check(2)
   await p.locator('.pane select').first().selectOption('9')
   await p.locator('.pane select').last().selectOption('3')
   await check(2);assert.deepEqual(await p.evaluate(()=>ids),[9,3])
   await click('#vMode button:nth-child(3)')
   await check(2);if(w===320)await shot(w+'-duo')
   await click('#shade');await click('#shade')
   await click('#layout button:nth-child(1)');await check(1)
   await click('#plus');assert.equal(await p.textContent('#reset'),'125%');await click('#reset')
   const box=await p.locator('.frame').first().boundingBox()
   await p.mouse.move(box.x+74,box.y+52);await p.mouse.down();await p.mouse.move(box.x+94,box.y+67);await p.mouse.up()
   assert.deepEqual(await p.evaluate(()=>[windows[0].ox,windows[0].oy].map(Math.round)),[20,15])
   await click('#reset')
   if(w===390)await pinch()
   await click('#close')
   await click('#hero');await check(2);await click('#close')
   await click('#duo');await check(2);await click('#close')
   await click('#mode button:nth-child(4)');await check(12);if(w===1500)await shot(w+'-twins');await click('[data-person="3"] .expand');await check(14);await click('#close')
   console.log(w,'passed')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
