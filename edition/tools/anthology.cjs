'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const load=(file,id,env={})=>vm.runInNewContext(read('sample/'+file+'.js')+'\n'+id,env);
const R=require('../sample/campaign/return.js');
const names=read('design/NPC.csv').trim().split(/\r?\n/).map(l=>l.split(',')[2]);
const num=n=>String(n).padStart(3,'0');
const who=n=>names[n]||({bed:'被褥',bedroll:'被褥',crate:'木箱',scales:'兩桿秤',N088:'金掌櫃'}[n])||'旁白';
function reader(){
 let q;
 const s={story:{pack:{level:1}},red:{phase:0,port:0,clues:[],found:{},done:{}},bag:{}};
 const env={s, speak:(lines,choices,next)=>q={lines,choices,next},
    Chapter:{match:(_,result)=>result(true)},Duel:{wolf:{}},Growth:{get:()=>({})},
    Progression:{gain:()=>''},tell:text=>{if(text)q={lines:['|'+text]}},makeSpots(){},Red:{target:()=>({hint:''})}};
 const red=load('red/story','RedStory',env),lake=load('port/story','Lake',env);
 return {red,lake,r:s.red,page:()=>q};
}
function collect(){
 const output=[];
 function add(ch,kind,title,blocks,meta={}){output.push({ch,kind,title,blocks,...meta})}
 const block=(title,lines)=>[title,lines];
 const tasks=[['red/lamp-a','RedLampA'],['red/lamp-b','RedLampB'],['red/post','RedPost'],['red/jobs','RedJobs'],['port/east','PortEast'],['port/west','PortWest'],['port/south','PortSouth'],['port/jobs','PortJobs']];
 for(const [file,id] of tasks){
  for(const [key,row] of Object.entries(load(file,id))){
   const blocks=row.steps.map(([n,hint,lines])=>block(hint,lines));
   const first=who(row.steps[0][0]),last=['bedroll',61].includes(row.steps.at(-1)[0])?'':who(row.steps.at(-1)[0]);
   if(row.resume)blocks.push(block('途中折返',[first+'|'+row.resume]));
   for(const [opt,k,lines] of row.choices){
    blocks.push(block('選擇　'+opt,lines));
    const replies=[last+'|'+row.after[k]];
    if(row.revisit?.[k])replies.push(first+'|'+row.revisit[k]);
    blocks.push(block('事後再訪',replies));
   }
   if(row.wish)blocks.push(block('燈願',['|'+row.wish]));
   add(file.startsWith('red')?2:3,+key?'百家燈':'支線',(+key?'燈'+num(key)+'　':'')+row.title,blocks,{key});
  }
 }
 const road=load('red/neighbours','RoadTalk');
 const voices={...load('red/chatter','RedVoices'),...load('port/voices','PortVoices')};
 const {lake,r,page}=reader();
 for(let n=50;n<=111;n++){
   if(n>=70&&n<=76)continue;
   const blocks=[0,1].map(j=>{
    r.phase=j*9;r.port=j*6;
    let lines=road({n,label:names[n]},r)||voices[n]?.[j];
    if(n===111){lake.act({id:'N111'});lines=page().lines}
    if(n===61)lines=['|杏仁用鼻尖頂了頂門閂。見童牧還在忙，牠又把韁繩往他手邊拱了拱。'];
    if(!lines)throw Error('缺話 '+n);
    return block(j?'後段再訪':'初遇',[].concat(lines).map(line=>line.includes('|')?line:names[n]+'|'+line));
   });
   if(n===61)blocks.splice(1);
   add(n<87?2:3,'人物','N'+num(n)+'　'+names[n],blocks);
 }
 for(const [id,name] of [['doctor','蘇晚晴'],['partner','唐紫鈴']]){
   lake.act({id});add(3,'人物',name,[block('湖港再訪',page().lines)]);
 }
 const second=reader();
 while(second.r.phase<9){
   const {red,r,page}=second,[key,title]=red.goal(r);
   const phase=r.phase;
   red.play(key,r,{},d=>Object.assign(r,d));
   const {lines,choices,next}=page(),blocks=[block('',lines)];
   if(phase===0){
    for(const [index,caption] of ['阿禾鎖好包袱','白夜守在身邊拆封'].entries()){
      red.play(key,r,{decisions:{'main@11':{index}}},()=>{});
      blocks.push(block('若在青溪選擇讓'+caption,page().lines.filter(l=>!lines.includes(l))));
    }
   }
   if(choices){
    for(const [name,choose] of choices){choose();blocks.push(block('選擇　'+name,page().lines))}
    choices[0][1]();page().next();
   }else next();
   add(2,'主線',title,blocks,{key:String(key)});
 }
 for(let n=0;n<6;n++){
   const [id,hint,title]=lake.goals[n];
   const variants=[];
   for(const flag of [false,true]){
    Object.assign(r,{port:n,promise:flag?'share':'ask',done:{15:flag},echoWon:flag});
    lake.act({id});const lines=page().lines;
    if(!flag)variants.push(block(hint,lines));
    else {
     const diff=lines.filter(l=>!variants[0][1].includes(l));
     if(diff.length)variants.push(block(({2:'已完成燈015',3:'已取得拓片',5:'曾約好各帶半張'})[n],diff));
    }
   }
   add(3,'主線',title,variants,{key:id});
 }
 for(const story of JSON.parse(read('sample/campaign/lamps.json'))){
   const {chapter:ch,id,title,lines,condition,place,revisit}=story;
   const blocks=[block(place+'　·　'+condition,lines.map(([n,t])=>(n==='旁白'?'':n)+'|'+t))];
   if(revisit)blocks.push(block('回訪條件',['|'+revisit]));
   add(ch,'百家燈',id+'　'+title,blocks,{key:id.slice(1),draft:true});
 }
 const log=[];
 for(let i=0;i<110;i++){
  const {scene:q}=R.replay({},log);
  if(!q)break;
  const blocks=[block('',q.text.split('\n').map(t=>'|'+t))];
  const bond=q.id.startsWith('bond');
  if(bond)for(const [id,name] of q.options){
   const {scene}=R.replay({},[...log,[q.id,id]]);
   blocks.push(block(name,['|'+scene.reply]));
  }else if(q.options.length>1)blocks.push(block('可選回應',q.options.map(([,t])=>'|'+t)));
  add(q.ch,bond?'同伴':'主線',q.title,blocks,{key:q.id,log:log.slice()});
  const pick=q.options.find(([id])=>['both','together','072','help'].includes(id))||q.options[0];
  log.push([q.id,pick[0]]);
 }
 const categories=['主線','同伴','百家燈','支線','人物'];
 return output.sort((a,b)=>a.ch-b.ch||categories.indexOf(a.kind)-categories.indexOf(b.kind));
}
function early(){
 return read('review/early.js').replace('/* FIRST THREE */',()=>read('sample/red/story.js')+'\n'+read('sample/port/story.js'));
}
function write(out){
 const data=collect();
 const inline=read('review/index.html').replace(/<link rel="stylesheet"[^>]+>/,'')
    .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read('review/'+file)+'\n</script>')
    .replace('/* PROLOGUE */',early)
    .replace('/* BOOK */',()=> 'window.manuscript='+JSON.stringify(data).replace(/</g,'\\u003c')+';');
 fs.writeFileSync(out,inline);
 console.log('校閱條目',data.length);
}
if(require.main===module)write(process.argv[2]);
module.exports={collect,reader,write,early};
