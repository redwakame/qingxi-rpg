// Verify what a player actually sees in the compiled game, without optional stories.
'use strict';
const assert=require('node:assert/strict');
global.window={};
require('./stories.js');
const shops=new Function(require('node:fs').readFileSync(__dirname+'/trade.js','utf8')+';return Town;')();
for(const [name,,,,phrase] of shops.slice(1).flat()){
 const rows=window.MERCHANT_TALK[name];
 assert.equal(rows[0][1],phrase);
 assert(rows.length>=3 && rows.some(([who])=>who==='長風'));
}
const main=window.STORIES.filter(q=>q.kind==='主線');
const page=(ch,n)=>main[ch-1].steps[n].lines.map(([who,text])=>who+' '+text).join('\n');
const count=(s,r)=>(s.match(r)||[]).length;
let checked=0;
for(let i=0;i<32;i++){
 const choices=Object.fromEntries(['main1@1','main1@11','main4@2','main4@4','main5@0'].map((key,j)=>[key,(i>>j)&1]));
 window.rememberStories(choices,[]);
 for(const q of main)for(const stage of q.steps){
  for(const [who,text] of [stage.lines,...(stage.choices||[]).map(c=>c.lines)].flat()){
    assert.equal(count(text,/「/g),count(text,/」/g),q.id+' '+text);
    assert(!/^[^「」：。！？]{1,8}：「/.test(text)||who!=='旁白',q.id+' '+text);
  }
 }
 assert.match(page(1,1),/剪走了姓/);
 assert.match(page(1,10),/妳按的是空格/);
 assert.match(page(1,10),/記憶吸進去/);
 assert.match(page(1,11),/延壽/);
 assert.doesNotMatch(main[0].steps.map((_,n)=>page(1,n)).join(''),/陸衡|顧玄策/);
 assert.match(page(2,0),i&2?/退件單|拆開|解開/:/小銅鑰匙/);
 assert.match(page(2,1),/腳夫把舊印交給陸衡/);
 assert.match(page(4,4),/姓名不全/);
 assert.match(page(5,2),/他沒肯|我沒肯/);
 assert.match(page(5,2),/退信的藉口/);
 assert.match(page(10,2),i&16?/口述經過/:/親抄的兩行/);
 assert.match(page(10,2),/陸衡 信封上的姓是我剪的/);
 assert.match(page(10,6),/領款的是陸衡，批銀的是顧玄策/);
 assert.match(page(10,6),/顧玄策 我的。/);
 assert.match(page(11,9),/黎小川！/);
 checked++;
}
window.rememberStories();
console.log('Story continuity passed:',checked,'routes,',Object.keys(window.MERCHANT_TALK).length,'merchants.');
