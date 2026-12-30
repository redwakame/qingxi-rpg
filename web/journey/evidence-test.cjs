'use strict';
// Verify the exact clue labels used by the game rather than counting files.
const fs=require('node:fs'), assert=require('node:assert/strict'), {execFileSync:run}=require('node:child_process');
process.chdir(__dirname);
global.window={};require('./stories.js');
const events=window.STORIES.flatMap(q=>q.steps.filter(s=>s.action==='find').map(s=>[q.id,q.ch,s.at,s.target,s.text,s.lines[0][1].slice(0,44)]));
const files=events.map(row=>'evidence/'+row[3]+'.webp');
assert.equal(events.length,57);
assert.equal(new Set(files).size,events.length);
for(const f of files)assert.ok(fs.existsSync(f),f);
const stats=String(run('magick',['identify','-format','%f %w %h %[opaque] %[fx:mean.a]\n',...files])).trim().split('\n');
for(const [index,line] of stats.entries()){
 const [file,w,h,opaque,alpha]=line.split(' ');
 assert.equal(files[index],'evidence/'+file);
 assert.ok(+w>=100&&+h>=120&&Math.max(+w,+h)>=300&&opaque==='False'&&+alpha>=.16&&+alpha<=.86,line);
}
assert.equal(stats.length,files.length);
for(const ch of [6,12]) {
 const rows=events.filter(e=>e[1]<=ch),main=rows.filter(e=>e[0].startsWith('main')).length,lamps=rows.filter(e=>e[0].startsWith('lamp')).length;
 console.log('1–'+ch,rows.length,'個尋物目標，主線',main,'百家燈',lamps,'支線',rows.length-main-lamps);
}
const rows=[['編號','章','地點','標籤','目標','原文節錄','寬','高','平均不透明度'],...events.map((r,i)=>[...r,...stats[i].split(' ').filter((a,j)=>[1,2,4].includes(j))])];
fs.writeFileSync('audit/evidence.csv','\ufeff'+rows.map(r=>r.map(a=>'"'+String(a).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n');
