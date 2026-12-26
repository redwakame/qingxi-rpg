const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),hash=require('node:crypto')
process.chdir(__dirname)
const text=f=>fs.readFileSync(f,'utf8'), release=process.argv.includes('--release')
const {dialogue,full,reference}=JSON.parse(text(!release&&process.argv.includes('--mock')?'local-test.json':'../sources.json'))
const source=[...dialogue,...full,reference]
const ids=(base,n)=>Array.from({length:n},(_,i)=>base+String(i+1).padStart(2,'0'))
assert.deepEqual(source.map(v=>v.id),[...ids('D',15),...ids('F',5),'D00'])
const images=new Map()
const entries=source.map(({id,title,action,file,rect,face,W,H})=>{
 const b=fs.readFileSync(path.resolve('..',file)),key=hash.createHash('sha256').update(b).digest('hex').slice(0,16)
 assert.equal(b.toString('ascii',1,4),'PNG',id)
 assert.equal(W,b.readUInt32BE(16),id)
 assert.equal(H,b.readUInt32BE(20),id)
 if(!images.has(key))images.set(key,b.toString('base64'))
 for(const r of [rect,face]){
   assert.equal(r.length,4,id)
   assert.ok(r.every(Number.isFinite)&&r[2]>0&&r[3]>0,id)
 }
 return {id,title,action,rect,face,W,H,key}
})
const mark=text('../../Tianjidu-Cast-07/heading.html').split('</svg>')[0].split('<h1>')[1]+'</svg>'
const doc=text('index.in').replace('@mark@',()=>mark).replace('@css@',()=>text('style.css')).replace('@js@',()=>text('app.js')).replace('@data@',()=>JSON.stringify(entries).replace(/</g,'\\u003c'))
const [a,b]=doc.split('@images@')
const out=release?path.resolve('..')+'.html':'draft.html'
const fp=fs.openSync(out,'w')
try{
 fs.writeFileSync(fp,a)
 for(const [key,data] of images)fs.writeFileSync(fp,'<script type="application/octet-stream" id="img-'+key+'">'+data+'</script>\n')
 fs.writeFileSync(fp,b)
}finally{fs.closeSync(fp)}
console.log('Embedded '+images.size+' original drawings in '+(fs.statSync(out).size/1048576).toFixed(2)+' MiB')
