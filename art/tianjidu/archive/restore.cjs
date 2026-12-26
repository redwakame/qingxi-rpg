'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const manifest=require('./pages.json'),root=path.resolve(__dirname,'..')
const dir=path.resolve(process.argv[2]||path.join(__dirname,'restored'))
fs.mkdirSync(dir,{recursive:true})
for(const [name,expected] of Object.entries(manifest)){
 assert(/^Tianjidu-Cast-[A-Za-z0-9-]+\.html$/.test(name))
 const template=fs.readFileSync(path.join(__dirname,name+'.in'),'utf8')
 const html=template.replace(/@@png\[([^\]]+)\]@@/g,(_,file)=>{
  const image=path.resolve(root,file)
  assert(image.startsWith(root+path.sep))
  return fs.readFileSync(image).toString('base64')
 })
 assert.equal(crypto.createHash('sha256').update(html).digest('hex'),expected,name)
 fs.writeFileSync(path.join(dir,name),html,{flag:'wx'})
 console.log(name,'OK')
}
