'use strict';
// 到點後用本人的工作姿勢，行進時依步距切換獨立步格。東西指畫面方向。
// 第三欄為每秒公尺，第四欄為每端駐足時間，第五欄為起步錯開時間。
const Patrols=(()=>{
 const beats={
   小滿:[4.9,6.38,1.23,1.22,0.15],阿豆:[0.88,14.52,0.8,3.5,1.13],
   李芒:[74,48,1.01,1.6,2.1],段篙:[33,72,0.88,2.8,0.42],
   念春:[39,46,0.85,2,0.39],余小蝶:[26,71,1.08,1.8,1.67],余嬸:[71,51,0.72,3,0.52],
   蕭平:[40,63,1.16,1.4,2.2],小葵:[34,45,0.98,1.92,0.3],
   童牧:[52,63,1.14,1.8,1.3],杏仁:[51,82,1.36,3,0.59],田來福:[29,58,0.98,2.78,3.6],
   樊景:[71,42,1.12,2.09,2.8],高九:[80,64,0.82,1.33,0.44],官阿杏:[41,50,1.06,2,1.4],
   關鳴:[61,69,1.25,2.1,1.3],姚來敏:[31,65,1.12,1.88,2.8],
   傅繡:[35,70,0.92,3.2,0.8],梁花剪:[53,62,0.94,2.21,3.07],何絮:[31,63,0.98,2.8,0.51],
   范老針:[22,52,0.71,3.4,0.11],田小喜:[49,56,1.17,1.21,0.25],章三:[72,56,1.19,1.52,3.4],
   何石頭:[75,58,1.19,2.4,0.7],陳雙刀:[31,51,0.92,1.78,1.9],陳三刀:[21,49,0.93,2.6,0.2],
   柳潮生:[36,51,0.92,2.05,3.6],汐娘:[19,55,0.74,3,0.1],小汀:[45,67,0.95,1.7,2.7],
   顧婆婆:[37,60,0.65,3.3,0.28],潘綠蓑:[25,57,0.82,2,2.66],江婆:[23,48,0.66,2.7,0.38],
   藍姐:[48,41,0.64,3.59,0.29],楊長纜:[24,70,1.35,1.4,2],樂平舟:[53,63,1,1.92,0.72],
   何六良:[64,57,0.87,2.1,2.8],崔芷:[31,42,1.1,2.2,0.98],劉槳:[38,51,1.21,1.9,2.41],
   桑蘆:[55,47,1.08,1.3,0.2],郭蜆:[29,64,1.14,1.66,2.01],宋伯:[47,41,0.74,3.24,0.22],
   汪和:[48,42,0.8,2.24,0.6],夏嫂:[53,37,1.03,2.6,0.57],青苗:[71,44,1.14,1.65,3],
   值哨老兵:[74,54,0.96,3,1.9],招娣:[33,51,0.98,3.09,0.52],巧姑:[58,37,0.75,2.8,2.88]
 };
 function plan(m,f){
   let [u,v,speed,rest,delay]=beats[f.name];
   const home=Sites.spot(m,f.at,f.name),dest=Sites.position(m,[u,v]),nav=Roads.network(m);
   const length=Roads.dist(home,dest),out=nav.path(home,dest),back=nav.path(dest,home);
   if(length<.55||out?.length!==1||back?.length!==1)return;
   return {home,dest,rest,delay,speed,length,travel:length/speed,reverse:(dest.x-home.x)*Roads.C-(dest.z-home.z)*Roads.S<0}
 }
 function frame(p,t,frozen){
   const {home,dest,speed,rest,delay,length,travel,reverse}=p.patrol,half=travel+rest;
   const phase=(t+delay)%(half*2),back=phase>=half,elapsed=phase%half;
   const d=Math.max(0,(elapsed-rest)*speed),moving=elapsed>rest&&!frozen;
   const x=back?1-d/length:d/length;
   const stride=(p.size<1.25?.72:p.size>1.5?1.17:1.02);
   return {at:Roads.lerp(home,dest,x),flip:moving&&(back!==reverse),pic:moving?Math.floor(d*4/stride)%4:4}
 }
 return {beats,plan,frame}
})();
