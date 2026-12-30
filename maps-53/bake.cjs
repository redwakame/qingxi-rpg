const {Atlas,Roads,Trails}=require('./read.cjs'),fs=require('fs'),w={};
for(let m of [Atlas.charts['1d'],...Trails.newScenes])w[m.id]=+Roads.network(m,true).constant.toFixed(9);
fs.writeFileSync("paths-v11.js",fs.readFileSync("paths-v11.js","utf8").replace(/Object.assign\(Widths,.*calculated paths/,'Object.assign(Widths,'+JSON.stringify(w)+'); // calculated paths'));console.log(w)
