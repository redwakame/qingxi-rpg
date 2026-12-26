const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),hash=require('node:crypto')
process.chdir(__dirname)
const text=f=>fs.readFileSync(f,'utf8'),release=process.argv.includes('--release')
const old=path.resolve('../../Tianjidu-Cast-18C-All'),current=release?path.resolve('..'):old
const changed=['沈長風','沈雲舒','溫如蘭','沈玄朗','方芸娘']
const images={}
function bundle(folder,previous){
 const {people,sources}=JSON.parse(text(folder+'/sources.json'))
 assert.equal(people.length,12)
 return people.map((p,i)=>{
  assert.equal(i,p.i)
  assert.equal(p.views.length,2)
  const views=[]
  for(const v of p.views){
   const entry=sources[v.key],f=path.resolve(folder,entry.file)
   const b=fs.readFileSync(f),sha=hash.createHash('sha256').update(b).digest('hex')
   if(entry.sha)assert.equal(entry.sha,sha)
   if(v.sha)assert.equal(v.sha,sha)
   if(p.name==='葉秋霜')assert.equal(sha,'13361fd8f161c6c4c2470be4a7fe1487004b3baca64a0717d9c19870a56762ed')
   assert.equal(b.toString('ascii',1,4),'PNG')
   const key=sha.substring(0,16),W=b.readUInt32BE(16),H=b.readUInt32BE(20)
   if(!images[key])images[key]=b.toString('base64')
   const {face,crop,body}=v
   assert.equal(face.length,4);assert.equal(crop.length,3);assert.equal(body.length,4)
   assert.ok([...face,...crop,...body].every(Number.isFinite))
   views.push({face,crop,body,key,W,H})
  }
  return {i,name:p.name,tag:p.tag,views}
 })
}
const slim=bundle(current),prev=bundle(old)
for(const p of slim){
 const previous=prev.find(a=>a.name===p.name)
 assert.ok(previous,p.name)
 const diff=p.views.map((v,j)=>v.key!==previous.views[j].key)
 if(changed.includes(p.name))p.old=previous.views
 if(release){
  assert.equal(Boolean(p.old),diff.some(Boolean),p.name)
  if(p.i===0)assert.deepEqual(diff,[false,true])
 }
}
const mark=text('../../Tianjidu-Cast-07/heading.html').split('</svg>')[0].split('<h1>')[1]+'</svg>'
const html=text('index.in').replace('@mark@',mark).replace('@css@',()=>text('style.css')).replace('@js@',()=>text('app.js')).replace('@data@',()=>JSON.stringify(slim)).replace('@images@',()=>JSON.stringify(images))
if(release)fs.writeFileSync(path.resolve('..')+'.html',html)
else module.exports=html
console.log('Embedded '+Object.keys(images).length+' drawings, '+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB')
