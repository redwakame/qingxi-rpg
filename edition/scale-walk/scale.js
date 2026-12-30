// 公尺，Y 朝上，北為 -Z。室內外連續，不切換比例。
const SCALE = Object.freeze({height:1.78,radius:.28,walk:3.5,run:5.5,door:2.15,storey:3.4,table:.76,
  stairX:5,stairZ:-2,stairLen:6,stairCount:20,bridgeHalf:2,bridgeRise:1.2});
function bridgeY(z){return z<=8||z>=18?0:1.2*(1-((z-13)/5)**2)}
const itinerary=[[0,21,0],[0,13,0],[0,4,0],[0,-2,0],[5,-1,0],[5,-8.8,1],[3,-2,1],[-3,-2,1]];
// 實際接觸面與導航斜面分開。橋面按 30 跨線性內插，木梯踏鼻比踏面向前伸 14 mm。
function supportY(x,z,f){
 const endZ=SCALE.stairZ-SCALE.stairLen;
 // 角色中心與實際支撐腳跨過樓層邊界的時間不同。梯口的實心平台下方不可通行。
 if(x>=3.95&&x<=7&&z<=endZ&&z>=-10)return SCALE.storey;
 if(x>=4&&x<=6&&z<=SCALE.stairZ+.0275&&z>endZ){
  const d=SCALE.stairLen/SCALE.stairCount;
  const i=Math.min(SCALE.stairCount-1,Math.floor((SCALE.stairZ+.0275-z)/d));
  const lip=z>SCALE.stairZ-i*d+.014;
  return (i+1)*SCALE.storey/SCALE.stairCount-(lip?.0095:0)
 }
 if(f){
  if(Math.abs(x)<3.665&&Math.abs(z+6.919)<.74)return SCALE.storey+.02;
  if(Math.abs(z+2.35)<1.635&&(Math.abs(x+3.3)<.965||Math.abs(x-2.827)<.965))return SCALE.storey+.016;
  return SCALE.storey
 }
 if(Math.abs(x)<1.055&&Math.abs(z+2.08)<1.935)return .016;
 if(z<=8||z>=18)return 0;
 const t=(z-8)*3,i=Math.floor(t),v=t-i;
 return (1-v)*bridgeY(8+i/3)+v*bridgeY(8+(i+1)/3)
}
