// 與 Figures 的漸層順序一致：主光、環境光、地面反光、投影橫移與縱深。
// 光源固定在場景中，人物轉身或重新進場時維持相同方向。
const SceneLight=(()=>{
 const palettes={
  town:  ['#FFD88E23','#BD603009','#603A271F', .37,.126],
  river: ['#FFE4AF20','#92CCD312','#32526320', .36,.140],
  forest:['#F6DC9B17','#639F9220','#324F532F', .22,.110],
  field: ['#FFE09929','#F2CA6D0B','#81603421', .46,.130],
  market:['#FFCE8E22','#B7663412','#592E2121',-.30,.130],
  upper: ['#FFC57733','#D8793217','#481B1633',-.29,.115],
  suite: ['#FFDF9339','#CE672615','#431E1931', .27,.130],
  dusk:  ['#EFC68B19','#697BA226','#29284835',-.20,.110]
 };
 // 優先辨識地名，避免遠處的水聲蓋過屋裡的爐火。
 function choose(name,scene){
  if(/窖|暗渠|石室|石洞|側洞|冷窯|底艙|地下|牢房|劍塚|觀星|病夢|兩界|風雨|雪嶺/.test(name)||/迷宮|回憶/.test(scene.kind))return 'dusk';
  if(name==='innhall')return 'upper';
  if(/客房|民房|民宅|驛舍$|診房|喜堂|直房|灶間|灶坊|鐵舖|爐房|煎藥|船匠屋/.test(name))return 'suite';
  if(/樓|上層|二層|書閣|御廊/.test(name)||/室內|宮殿/.test(scene.kind))return 'upper';
  if(/市集|海市|燈市|水市|南市|花燈|銀匠|分糧|戲棚/.test(name))return 'market';
  if(/碼頭|石埠|舟埠|船埠|水潭|水車|水閘|水口|河巷|渡臺|石澗|灘|堤|追船|斷橋/.test(name))return 'river';
  if(/林|果園|松下|藥圃|藥道|竹籬/.test(name))return 'forest';
  if(/田埂|曬場|馬道|工地|驛道|城外|石臺|擂臺|關口|御牆/.test(name))return 'field';
  if(/街|巷|驛|村|關內/.test(name))return 'town';
  if(Object.hasOwn(palettes,scene.art))return scene.art;
  const air=[scene.ambient,scene.sound].join(' ');
  if(/夜色|暮|月光/.test(air))return 'dusk';
  if(/溪水|浪|槳|流水/.test(air))return 'river';
  if(/林|松濤|竹葉/.test(air))return 'forest';
  if(scene.kind==='野外')return 'field';
  return scene.outdoor===false?'suite':'town';
 }
 function get(id,scene={}){
  const name=scene.title||String(id).replace(/^\d+-[a-z]/,'');
  const zone=choose(name,scene);
  let tint=palettes[zone];
  // 窗光、炭火與雪地漫射的明暗範圍不同，仍保留人物原有的膚色。
  if(/爐房|鐵舖|灶間|灶坊|煎藥/.test(name))tint=['#FFCA8630','#DC672A18','#A3441D29',-.32,.115];
  else if(/雪嶺|風雨/.test(name))tint=['#DBEBFA22','#91ACCC1D','#53658225',-.21,.102];
  else if(/石洞|暗渠|側洞|窖|地下/.test(name))tint=['#EFB97818','#647AA820','#292B4534', .20,.105];
  else if(/燈市|花燈|喜堂/.test(name))tint=['#FFCE8F2E','#DD703217','#71303224',-.25,.120];
  else if(/霧林|石澗|水潭/.test(name))tint=['#FFF3CD19','#86BDB81C','#36545B26', .23,.112];
  else if(/西災民房|西驛上層/.test(name))tint=['#FFD79031','#D47C3914','#5329212D',-.27,.130];
  return {zone,tint:tint.slice()};
 }
 return {get};
})();
