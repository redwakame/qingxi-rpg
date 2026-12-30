// 用場景圖號定下起始相位，時間直接取自遊戲時鐘，重繪不會改變軌跡。
const SeasonFX={
 draw(ctx,timeMs,id,scene,zone,W,H){
  const {title='',ambient='',kind='',outdoor}=scene;
  const open=outdoor&&!/室內|宮殿|迷宮/.test(kind);
  const snow=kind!=='室內'&&(/雪嶺/.test(title)||(open&&/^08-/.test(id)));
  const rain=open&&/風雨/.test(title);
  const petal=open&&/梨花|花溪/.test(title);
  const leaves=open&&(zone==='forest'||/秋分|柳岸|田埂|果園|松下/.test(title));
  const water=open&&!leaves&&(zone==='river'||/水市/.test(title));
  const lamp=/燈|燭|爐|灶|火星/.test(title+ambient);
  const dust=!(snow||rain||petal||leaves||water);
  const n=snow?34:rain?42:petal?13:water?12:leaves?8:lamp?9:5;
  const t=timeMs*.001,alpha=ctx.globalAlpha;
  let seed=0;
  for(const c of id)seed=(seed*31+c.charCodeAt(0))%997;
  const frac=x=>x-Math.floor(x);
  ctx.save();
  ctx.scale(W/960,H/540);
  for(let i=0;i<n;i++){
   const a=frac(i*.618034+seed*.001),b=frac((i+seed)*.414214);
   const p=frac(b+t*(rain ? 0.69:snow ? 0.077:water ? 0.28:dust ? 0.062:.052)*(.78+a*.55));
   const sway=Math.sin(t*1.28+i),fade=Math.sin(p*Math.PI);
   let x=a*960,y=p*540,rx=1,ry=.65,angle=0;
   // 水面用扁平短筆，沿下方岸線微微浮動。
   if(water){
    x+=p*8;y=460+b*70+sway*1.5;
    rx=(4+7*b)*fade;ry=.65;
    ctx.fillStyle='#F0E7C1';
   }else if(dust){
    y=110+b*295-p*43;x+=sway*5;
    ctx.fillStyle=lamp?'#F4CB82':'#D8C5A4';
   }else{
    x=frac(a+p*(rain?-.13:snow ? 0.29:.16)+sway*(rain ? 0.001:.017))*960;
    if(snow||rain){
     rx=rain?6:.9+b;ry=rain ? 0.42:.72+b*.51;angle=rain?1.8:.63;
     ctx.fillStyle=rain?'#B4C6C3':'#F0ECE1';
    }else{
     rx=petal?2.8:3.9;ry=.44+Math.abs(sway)*(petal?1.4:.91);
     angle=i+t*(.75+b)+sway;
     ctx.fillStyle=petal?(i%2?'#FFEDE0':'#ECD1C3'):i%2?'#AF7139':'#B69A4F';
    }
   }
   ctx.globalAlpha=alpha*fade*(dust ? 0.23:water||rain ? 0.29:.56);
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,2*Math.PI);ctx.fill();
  }
  ctx.restore();
 }
};
