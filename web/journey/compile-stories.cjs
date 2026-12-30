// Run in Node after revising one of the accepted editions. This reads the scripts
// directly. It does not scrape the old game's HTML or load its save handlers.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const filename = x => path.resolve(__dirname, x.startsWith('journey/') ? '..' : '../../edition',x);
const read = x => fs.readFileSync(filename(x),'utf8');
const evalFile = (file, exp) => vm.runInNewContext(read('sample/'+file+'.js')+'\n'+exp);
const rows = require('../../edition/tools/anthology.cjs').collect();
const roster = read('design/NPC.csv').trim().split(/\r?\n/).map(x=>x.split(','));
const names=roster.map(x=>x[2]);
const together=(line)=>{let [name,...text]=line.split('|');return [name||'旁白',text.join('|')]};
const earlyAt={
 meal:'周家客棧',letter:'周家客棧',east:'客棧東客房',front:'柳岸長街',herb:'柳岸長街',forge:'柳岸長街',kiln:'柳岸長街',
 market:'舊市集',dye:'舊市集',well:'舊市集',garden:'郊外田埂',mill:'郊外田埂',field:'郊外田埂',pier:'老碼頭',tracks:'老碼頭',ferry:'老碼頭',
 road:'柳岸石橋',bridge:'柳岸石橋',wood:'霧林野道',pine:'霧林野道',fern:'霧林野道',wolf:'霧林野道',ambush:'霧林野道',cart:'霧林野道',
 rescue:'祠後石洞',cache:'祠後石洞',hidden:'回音石室',keeper:'回音石室',spring:'回音石室'
};
const first=require('../../edition/routes-first/jobs.js').map(({id,name,kind,steps})=>({
 ch:1,id:id==='main'?'main1':id,name,kind,minMain:({lamp1:11,lamp2:11,lamp4:11,lamp5:9,lamp6:8})[id]||0,
 steps:steps.map(({at,options,action,...q})=>({
  at:earlyAt[at],place:at,action:action==='defeat'?'boss':action==='drop'?'fight':action==='search'?'find':'talk',...q,
  choices:options?.map(([label,n,t])=>({label,lines:[[n,t]]}))
 }))
}));
for(const q of first)for(const s of q.steps){
  s.target=({'小滿的判詞':'小滿','河心的酒席':'段篙','杜家的山茶籽':'杜家阿婆','雙燕藍帕':'小姑娘','阿豆和救人的白狼':'阿豆','送件的腳夫':'腳夫'})[s.target]||s.target;
  s.text=s.text.replace('把船泊在上游木橋下','把船泊在老碼頭').replace('過上游木橋，從北林口進松林獵徑','從田埂進霧林野道，沿松林獵徑往裡走');
  s.lines=s.lines.map(([name,text])=>[name,text.replace('上游木橋那頭，只有北林口的獵徑長著一整片老松。兩排腳印也都朝橋上去了。','沿著田埂往北走，霧林野道裡有一片老松。兩排腳印都朝田埂去了。')]);
}
const secondAt=n=>{
 if([55,60,61,62,66,67,78,80,85,86].includes(n))return '山道驛站';
 if([56,59].includes(n))return '喜紙庫房';
 if([57,58].includes(n))return '紅燭後坡';
 if([63,64,69,77].includes(n))return '紅燭喜堂';
 if(n===68||n==='bedroll')return '驛站樓房';
 if(n<87)return '紅燭村街';
 if([92,93,97,109,110].includes(n))return '鏡月湖碑廊';
 if([101,106,108,'doctor'].includes(n))return '棧房樓上';
 if([87,88,98,99,102,105,'N088','partner'].includes(n))return '湖港棧房';
 if([111].includes(n))return '棧房地下貨庫';
 return '湖港碼頭';
};
const tasks=[['red/lamp-a','RedLampA'],['red/lamp-b','RedLampB'],['red/post','RedPost'],['red/jobs','RedJobs'],['port/east','PortEast'],['port/west','PortWest'],['port/south','PortSouth'],['port/jobs','PortJobs']];
const red=[];
for(const [file,id] of tasks){
 for(const [k,q] of Object.entries(evalFile(file,id))){
   const steps=q.steps.map(([n,text,lines])=>({
     at:secondAt(n),target:names[n]||({bedroll:'上房的被褥',N088:'金掌櫃'})[n],
     action:n==='bedroll'||n===61?'find':'talk',text,lines:lines.map(together)
   }));
   steps.at(-1).choices=q.choices.map(([label,key,lines])=>({label,lines:lines.map(together),after:q.after[key],revisit:q.revisit?.[key]}));
   red.push({id:+k?'lamp'+k:'side'+k,ch:file.startsWith('red')?2:3,name:q.title,kind:+k?'百家燈':'支線',steps,recall:q.resume,wish:q.wish,reward:q.reward,minMain:(Number(k)>=7&&Number(k)<=12?12:({18:3,21:3,24:5,j2:1,p3:3})[k]||0)});
 }
}
const folk=rows.filter(row=>row.kind==='人物').map(row=>{
 const [id,name]=row.title.split('　'),n=name?+id.slice(1):(id==='蘇晚晴'?'doctor':'partner');
 return {ch:row.ch,name:name||id,at:secondAt(n),npcId:name?id:undefined,lines:row.blocks[0][1].map(together),
    revisit:row.blocks[1]?.[1].map(together),movement:roster[n]?.[7]||'事件',activity:roster[n]?.[8]||''};
});
const lamps=require('../../edition/sample/campaign/lamps.json').map(({chapter,id,title,lines,revisit,condition})=>({
   id:'lamp'+Number(id.slice(1)),ch:chapter,name:title,kind:'百家燈',lines,condition,revisit
}));
const additions=require('./story-extras.cjs');
const actions=require("./folk-actions.cjs");
for(const f of [...folk,...additions.folkExtra]){
 if(f.ch<=6){if(!actions[f.name])throw Error("Missing pose "+f.name);f.activity=actions[f.name]}
 f.minMain=({阿豆:11,小滿:11,周遠:11,春桃:11,蘇晚晴:5,唐紫鈴:5,黎舟:1})[f.name]||0;
}
const content=JSON.stringify({first,red,folk,lamps,...additions}).replace(/</g,'\\u003c');
let storyRuntime=read('journey/story-runtime.js.in')
  .replace('/* STAGING */',()=>read('journey/story-cues.js.in')+'\n'+read('journey/story-edit.js.in'))
  .replace('/* SECOND */',()=>read('sample/red/story.js')+'\n'+read('sample/port/story.js'))
  .replace('/* LATE */',()=>read('sample/campaign/bonds.js')+'\n'+read('sample/campaign/return.js'))
  .replace('/* MANUSCRIPT */',()=>content);
for (const [from,to] of require('./journey-revisions.json')) {
 if(storyRuntime.split(from).length!==2)throw Error('Revision text missing or not unique: '+from);
 storyRuntime=storyRuntime.replace(from,()=>to);
}
const destination=path.join(__dirname,'stories.js');
const win={};
vm.runInNewContext(storyRuntime,{window:win});
fs.writeFileSync(destination,storyRuntime);
console.log(win.STORIES.length,'quests',win.FOLK.length,'NPCs');
