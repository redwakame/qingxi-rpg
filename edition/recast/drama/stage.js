'use strict';
/* Actor identities are stable even when the text shows an alias. New expression
   frames can be added to an individual entry without touching scene scripts. */
const Stage=(()=>{
 const cards={
  長風:['B01','leads',0,1],阿禾:['N002','leads',1,-1],周掌櫃:['N004','leads',2,1],阿豆:['N001','leads',3,1],
  段篙:['N008','folk',0,1],小滿:['N006','folk',1,-1],陸鐵匠:['N012','folk',2,1],周遠:['N003','folk',3,-1],
  白夜:['N044','king',0,-1],唐紫鈴:['B02','zi',0,-1],蘇晚晴:['B03','su',0,-1]
 };
 const canonical=n=>({'白狼':'白夜','紫鈴':'唐紫鈴','攔轎姑娘':'唐紫鈴','晚晴':'蘇晚晴','女大夫':'蘇晚晴','沈長風':'長風'}[n]||n);
 const speaking=line=>canonical(Array.isArray(line)?line[0]:line?.includes('|')?line.split('|')[0]:'');
 function begin(d){
   d.focus=d.lines.map(speaking).find(n=>n&&n!=='長風')||'';
   d.pair=['長風',d.focus];d.lastSpeaker='';
 }
 function hide(){$('duo').hidden=true}
 function pose(n){
   if(cards[n])return cards[n];
   const actor=actors.find(a=>a.label===n);
   if(!actor)return null;
   if(actor.kind==='cat')return ['N007','cat',0,1,assets.nuomi.src,2,2];
   const [sheet,i]=Bearing.pose(actor);
   if(!assets['daily-'+sheet])return null;
   return [actor.id,sheet,i,1,assets['daily-'+sheet].src,4,3];
 }
 function render(slot,name,active,side){
   const pic=pose(name);
   slot.hidden=!pic;if(!pic)return;
   const [id,sheet,k,direction,url,cols=2,rows=2]=pic;
   slot.dataset.who=id;slot.dataset.art=sheet;slot.setAttribute('role','img');slot.setAttribute('aria-label',name);
   slot.classList.toggle('lit',active);
   slot.style.setProperty('--face',direction*side);
   const atlas=['leads','folk'].includes(sheet);
   const src=url||(atlas?'drama/'+sheet+'.png':sheet==='king'?'drama/king.webp':'chapter/stance-'+sheet+'.webp');
   const dims=url||atlas?[cols,rows]:sheet==='king'?[1,1]:[4,1];
   const [w,h]=dims;
   slot.style.backgroundImage='url("'+src+'")';
   slot.style.backgroundSize=(w*100)+'% '+(h*100)+'%';
   slot.style.backgroundPosition=(k%w/Math.max(1,w-1)*100)+'% '+(Math.floor(k/w)/Math.max(1,h-1)*100)+'%';
   slot.classList.toggle('fieldPose',!!url&&sheet!=='cat');
 }
 function line(d,speaker){
   const who=canonical(speaker);
   if(!who)return hide();
   const ahead=d.lines.map(speaking).find(n=>n&&n!==who);
   let pair=d.pair;
   const other=d.lastSpeaker;
   // Keep both people on the same side across a reply. Change partners only
   // on an explicit handoff or when the speaker was absent in the last frame.
   if(who==='長風')pair=['長風',ahead||d.focus];
   else {
    d.focus=who;
    if(!pair.includes(who))pair=[other||'長風',who];
    if(who==='周遠'&&ahead==='周掌櫃'||who==='周掌櫃'&&ahead==='周遠')pair=['周掌櫃','周遠'];
    if(who==='阿豆'&&ahead==='阿禾'||who==='阿禾'&&ahead==='阿豆')pair=['阿豆','阿禾'];
    if(who==='阿禾'&&ahead==='長風'||who==='周掌櫃'&&ahead==='長風')pair=['長風',who];
    if(['白夜','段篙'].includes(who))pair=['長風',who];
   }
   d.pair=pair;d.lastSpeaker=who;
   const duo=$('duo');duo.hidden=false;
   for(const [i,slot] of [...duo.children].entries())render(slot,pair[i],pair[i]===who,i?-1:1);
 }
 return {begin,line,hide,cards,pose};
})();
