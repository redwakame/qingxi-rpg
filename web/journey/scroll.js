/* 青溪渡 • 行囊卷。角色成長沿用 routes-first 的四人成長值；存檔僅含資料。 */
(function () {
'use strict';
const cast = {
  沈長風: {role:'劍客', base:[86,13,19,8],gain:[10,2,3,2],weapon:'劍',
    style:'破開敵人的防守，替後出手的同伴留一道劍隙。',
    moves:[
      ['飛泉斷浪',5,'pierce','劍氣穿甲，忽略一半防禦。'],
      ['橫舟式',6,'brace','出劍護身，這回合受傷減少八成。'],
      ['叩泉式',8,'breach','擊開護甲，接下來三擊傷害增加四成。'],
      ['九曲潮音',13,'surge','連綿劍氣，造成三倍攻擊傷害。']
    ]},
  唐紫鈴: {role:'鈴師',base:[72,20,17,7],gain:[8,3,2.8,1.7],weapon:'鈴',
    style:'聽鈴判勢。可削弱對手這一招，也能替眾人留住靈力。',
    moves:[
      ['月下清鈴',5,'weaken','鈴音傷敵，敵方本輪造成的傷害減少四成。'],
      ['引靈鈴',7,'echo','鈴聲傷敵，為其他隊友各回復五點靈力。'],
      ['破甲符',8,'breach','靈符破甲，接下來三擊傷害增加四成。'],
      ['狐火千燈',12,'surge','狐火繞鈴，造成三倍攻擊傷害。']
    ]},
  蘇晚晴: {role:'醫者',base:[76,23,15,7],gain:[9,3,2.5,1.7],weapon:'針',
    style:'以針調息，照顧全隊。倒地的隊友可用還魂散或續脈引救起。',
    moves:[
      ['青蘿引春',6,'spring','銀針傷敵，為仍能應戰的隊友回復氣血。'],
      ['凝露訣',6,'pierce','以寒露凝針，忽略一半防禦。'],
      ['百草生',9,'cure','全隊各回復四成氣血，倒下的同伴除外。'],
      ['續脈引',15,'revive','扶起指定的倒地同伴，回復一半氣血。']
    ]},
  葉秋霜: {role:'盾武',base:[100,14,18,10],gain:[12,2,2.8,2.4],weapon:'盾',
    style:'看清對手的動向再舉盾。脆弱的同伴遭到鎖定時，可以代為受擊。',
    moves:[
      ['破陣盾',5,'breach','撞開護甲，接下來三擊傷害增加四成。'],
      ['回身援護',6,'cover','挺盾重擊後代同伴承受本輪攻擊，減傷六成。'],
      ['金城陣',8,'howl','震盾打斷重招，耗去對手六點靈力或體力。'],
      ['鎮岳',12,'finish','重擊敵人，對氣血不足一半的對手追加傷害。']
    ]}
};
const names = Object.keys(cast);
const slots = ['兵器','衣甲','佩飾'];
const goods = Object.create(null);
function item(name,group,price,desc,data={}) {
  goods[name] = {name,group,price,desc,...data};
}
item('止血草','藥材',9,'洗淨搗碎，外敷可回復 15 氣血。',{heal:15});
item('青蘿','藥材',12,'溪邊石縫裡的嫩葉。煉回靈露、雙回丹時要用。');
item('松脂','藥材',7,'曬過的松脂能把藥末黏成小丸。');
item('靈芝','藥材',38,'陰坡古松下採得。用於還魂散與雙回丹。');
item('薑黃','藥材',14,'研粉成金黃色，用於玉肌散與還魂散。');
item('金瘡藥','丹藥',32,'回復 55 氣血。',{heal:55});
item('回靈露','丹藥',38,'回復 15 靈力。',{mana:15});
item('玉肌散','丹藥',86,'回復 160 氣血。',{heal:160});
item('雙回丹','丹藥',125,'回復 125 氣血、28 靈力。',{heal:125,mana:28});
item('還魂散','丹藥',106,'扶起一位倒下的隊友，回復一半氣血。',{revive:true});
item('赤髓丹','丹藥',1480,'永久增加 200 氣血上限，指定一人服用。',{bonusHp:200,level:8});
item('澄心丹','丹藥',1290,'永久增加 100 靈力上限，指定一人服用。',{bonusMp:100,level:7});
const recipes = [
  ['金瘡藥',1,5,{'止血草':2,'松脂':1}],
  ['回靈露',1,6,{'青蘿':2,'松脂':1}],
  ['玉肌散',3,12,{'止血草':3,'薑黃':2}],
  ['還魂散',4,14,{'靈芝':1,'薑黃':1,'青蘿':2}],
  ['雙回丹',6,20,{'靈芝':1,'青蘿':2,'止血草':3}]
];
const wares = {
  水囊:[20,'舊皮囊裡還有些水，腳夫願意收。'],空藥瓶:[10,'洗淨了能交給藥行回收。'],銅扣:[18,'磨出光的小銅扣。'],
  青螺殼:[24,'在水邊拾到的空殼，能賣給做簪子的手藝人。'],石鱗:[30,'蜥背落下的硬鱗。'],螢砂:[44,'入夜有微微的光。'],
  寒泉石:[66,'觸手生涼，遠行的商人會拿它鎮茶。'],麻繩:[16,'曬乾還能綑貨。'],山藤:[18,'韌性好，竹匠願意收。']
};
for(const [n,[price,desc]] of Object.entries(wares))item(n,'雜物',price,desc);
const tiers = [
  ['青鋒劍','銅心鈴','竹匣針','藤甲盾','短褐','葫蘆墜'],
  ['渡溪劍','月牙鈴','松紋針','踏霜盾','青布衫','靜水佩'],
  ['照潭劍','雙環鈴','點雪針','烏金盾','輕鱗甲','雲岫玉'],
  ['雁回劍','逐風鈴','明露針','鉤月盾','玄織袍','雲海珠'],
  ['鳴潮劍','流光鈴','金絲針','雲紋盾','百鍊衣','日月環'],
  ['解舟劍','歸夢鈴','化雨針','玄鐵盾','錦雲甲','同心珏'],
  ['問心劍','渡魂鈴','迴天針','護城盾','星河袍','兩岸玉']
];
for(const [rank,set] of tiers.entries())for(const [i,n] of set.entries()){
  const slot=slots[Math.max(0,i-3)], owner=names[i]||'';
  const atk=i<4?5*rank:0, def=i===4?4*rank:0, maxHp=i===4?8*rank:0, maxMp=i===5?5*rank:0;
  const effects=[atk?'攻擊 +'+atk:'',def?'防禦 +'+def:'',maxHp?'氣血 +'+maxHp:'',maxMp?'靈力 +'+maxMp:''].filter(Boolean).join('　');
  item(n,slot,rank?85*rank*rank+20:30,(owner?owner+'專用':'全員可用')+'　'+(effects||'隨身舊物'),{slot,owner,rank,atk,def,maxHp,maxMp});
}
window.Catalog?.install(goods,item,recipes,names,slots);
const goodsFor=n=>goods[n]||{name:n,group:'雜物',desc:'旅途中拾得，商人願意收。',price:18};
const limit=(x,a,b)=>Math.min(Math.max(x,a),b);
const count=x=>Number.isSafeInteger(x)&&x>0?x:0;
const expCost=l=>l>=99?0:100+20*(l-1)+2*(l-1)*(l-2);
const chapterTown=['','青溪鎮','紅燭村','鏡月湖','石灣','青蘿谷','南嶺','雁門','青丘','長安','宮城','北渡','青溪渡'];
let host,dialog,view,fight;
const state=()=>host.state();
const chapter=()=>limit(Number(state().ch)||1,1,12);
const town=()=>String(state().townId||chapterTown[chapter()]);
const rank=()=>Math.ceil(chapter()/2);
function spawn(name,level=1){
  const i=names.indexOf(name);
  const p={name,hp:0,mp:0,boostHp:0,boostMp:0,gear:[tiers[0][i],tiers[0][4],''],learned:[0]};
  refill(p, level);
  return p;
}
function create(){
  return {gold:125,level:1,exp:0,party:[spawn('沈長風')],bag:{金瘡藥:3,回靈露:2,止血草:2,青蘿:2,松脂:2,水囊:1},
    sold:[],claimed:[],wins:0,training:0,lessons:[]};
}
function addMember(s,n){
  if(!Object.hasOwn(cast,n)||chapter()<[1,2,5,6][names.indexOf(n)]||s.party.some(p=>p.name===n))return false;
  const recruit=spawn(n,s.level);recruit.learned.push(1);
  s.party.push(recruit);s.party.sort((a,b)=>names.indexOf(a.name)-names.indexOf(b.name));learnArea(s);return true;
}
function data(){
  const s=state().rpg||(state().rpg=create());
  for(const [i,c] of [0,2,5,6].entries())if(chapter()>c)addMember(s,names[i]);
  learnArea(s);
  return s;
}
function join(name){
  if(addMember(data(),name)){commit();return name+'入隊';}
  return '';
}
function stats(p,l){
  const c=cast[p.name];
  const [hp,mp,attack,defence]=c.base.map((b,i)=>b+Math.floor((l-1)*c.gain[i]));
  const add=key=>p.gear.reduce((v,n)=>v+(goods[n]?.[key]||0),0);
  return {name:p.name,level:l,hp:p.hp,mp:p.mp,maxHp:hp+p.boostHp+add('maxHp'),maxMp:mp+p.boostMp+add('maxMp'),
    atk:attack+add('atk'),def:defence+add('def')};
}
function refill(p,l){const s=stats(p,l);p.hp=s.maxHp;p.mp=s.maxMp;}
function summary(){
  const s=data(),party=s.party.map(p=>stats(p,s.level));
  return {...party[0],exp:s.exp,next:expCost(s.level),gold:s.gold,party};
}
function commit(){host.save();host.refresh();}
function rest(){if(fight)return;const s=data();s.party.forEach(p=>refill(p,s.level));commit();return '全隊氣血與靈力已回滿。';}
function gain(s,exp){
  const old=s.level;s.exp+=exp;
  while(s.level<99&&s.exp>=expCost(s.level)){s.exp-=expCost(s.level);s.level++;}
  if(s.level===99)s.exp=0;
  if(s.level!==old){const before=s.party.filter(p=>!p.learned.includes(4)&&areaMoves[p.name][0]<=s.level);learnArea(s);s.party.forEach(p=>refill(p,s.level));return '升至 '+s.level+' 級，全隊回滿'+before.map(p=>'　'+p.name+'習得「'+areaMoves[p.name][1]+'」').join('');}
  return '';
}
function give(s,n,q=1){
  if(!n||typeof n!=='string'||Object.hasOwn(Object.prototype,n)||!Number.isSafeInteger(q))return false;
  const qty=count(s.bag[n])+q;
  if(qty<0)return false;
  if(qty===0)delete s.bag[n];else s.bag[n]=qty;
  return true;
}
function equip(s,p,n,i){
  const it=goods[n];
  if(!p||!Number.isInteger(i)||!slots[i])return '';
  if(n&&(!it||it.slot!==slots[i]||(it.owner&&it.owner!==p.name)||!count(s.bag[n])))return '';
  if(n)give(s,n,-1);
  const old=p.gear[i];if(old)give(s,old);
  p.gear[i]=n;
  const now=stats(p,s.level);p.hp=Math.min(p.hp,now.maxHp);p.mp=Math.min(p.mp,now.maxMp);
  return n?p.name+'裝備了'+n:old?'卸下'+old:'';
}
function teach(s){return teachStorySkill(s)}
function reward(kind='拾取',detail={}){
  if(typeof detail==='number')detail={gold:detail};
  if(typeof detail==='string')detail={item:detail};
  if(!detail||fight)return '';
  const s=data(),c=chapter();
  if(detail.id&&s.claimed.includes(detail.id))return '';
  if(detail.id)s.claimed.push(detail.id);
  const lines=[];
  let gold=count(detail.gold),exp=count(detail.exp);
  const stash=(n,k=1)=>{if(give(s,n,k))lines.push(n+(k>1?' ×'+k:''));};
  if(addMember(s,detail.join))lines.push(detail.join+'入隊');
  if(detail.item)stash(detail.item,count(detail.qty)||1);
  if(kind==='主線'){
    exp+=22+16*c+4*c*c;gold+=20+6*c;
    if(!s.lessons.includes(c)){
      s.lessons.push(c);
      const msg=teach(s);if(msg)lines.push(msg);
    }
  }
  if(kind==='百家燈'){exp+=26*c+14;gold+=40+12*c;stash(c>3?'玉肌散':'金瘡藥');}
  if(kind==='支線'){exp+=40*c+30;gold+=70+20*c;}
  if(kind==='謎題'){gold+=50+12*c;if(!detail.item)stash('雙回丹');}
  if(kind==='寶箱'){gold+=35+10*c;if(!detail.item)stash(c>2?'還魂散':'回靈露');}
  if(kind==='採集'&&!detail.item)stash(['止血草','青蘿','松脂','薑黃','靈芝'][s.training++%5],2);
  if(window.Catalog&&kind==='採集')stash(window.Catalog.drop(c,s.claimed.length+s.wins,false));
  if(kind==='拾取'&&!detail.item)stash(['銅扣','空藥瓶','青螺殼'][s.training++%3]);
  if(kind==='技能'||kind==='支線'||detail.skill){
    const msg=teach(s);if(msg)lines.push(msg);else exp+=40*c;
  }
  if(kind==='裝備'||(kind==='支線'&&!detail.item))stash(tiers[rank()][[0,4,5,1,2,3][s.training++%6]]);
  if(gold){s.gold+=gold;lines.push('金幣 +'+gold);}
  if(exp){lines.push('歷練 +'+exp);const l=gain(s,exp);if(l)lines.push(l);}
  commit();return lines.join('　');
}
function canTake(s,n,p,inFight=false){
  const it=goods[n];
  if(!p||!it||!count(s.bag[n]))return false;
  if(it.revive)return !p.hp;
  if(!p.hp)return false;
  const m=stats(p,s.level);
  return Boolean((!inFight&&(it.bonusHp||it.bonusMp))||(it.heal&&p.hp<m.maxHp)||(it.mana&&p.mp<m.maxMp));
}
function take(s,n,p,inFight){
  if(!canTake(s,n,p,inFight))return '';
  const it=goods[n],a=stats(p,s.level);
  give(s,n,-1);
  p.boostHp+=it.bonusHp||0;p.boostMp+=it.bonusMp||0;
  const b=stats(p,s.level);
  p.hp=it.revive?Math.ceil(b.maxHp*.5):Math.min(b.maxHp,p.hp+(it.heal||it.bonusHp||0));
  p.mp=Math.min(b.maxMp,p.mp+(it.mana||it.bonusMp||0));
  const effects=[];
  if(p.hp>a.hp)effects.push((it.bonusHp?'氣血上限':'氣血')+' +'+(p.hp-a.hp));
  if(p.mp>a.mp)effects.push((it.bonusMp?'靈力上限':'靈力')+' +'+(p.mp-a.mp));
  return p.name+'服用'+n+'，'+effects.join('、');
}
function craftable(s,[,level,gold,mats]){
  return s.level>=level&&s.gold>=gold&&Object.entries(mats).every(([k,v])=>count(s.bag[k])>=v);
}
function craft(s,i){
  const recipe=recipes[i];if(!recipe||!craftable(s,recipe))return '';
  const [name,,gold,mats]=recipe;
  s.gold-=gold;for(const [k,v] of Object.entries(mats))give(s,k,-v);
  give(s,name);return '煉成'+name+'，花費 '+gold+' 金幣';
}
const shelf=type=>(type==='武器'?tiers.slice(1,rank()+1).reverse().flat().concat('葫蘆墜'):
  ['金瘡藥','回靈露','還魂散','雙回丹','玉肌散','止血草','青蘿','松脂','薑黃','靈芝','赤髓丹','澄心丹']).concat(window.Catalog?.stock(type,chapter())||[]);
const stockId=n=>town()+'/'+n;
function blockBuy(s,n){
  const it=goods[n];
  if(it.level&&s.sold.includes(stockId(n)))return '本鎮售罄';
  if(it.level&&s.level<it.level)return it.level+' 級開放';
  if(it.price>s.gold)return '金幣不足';
  return '';
}
const value=n=>Math.max(1,Math.floor(goodsFor(n).price*.5));
function trade(s,n,type,sell){
  const g=goodsFor(n);
  if(sell){
    if(!count(s.bag[n])||g.sellable===false)return '';
    give(s,n,-1);s.gold+=value(n);return '售出'+n+'，金幣 +'+value(n);
  }
  if(!shelf(type).includes(n)||blockBuy(s,n))return '';
  s.gold-=g.price;give(s,n);
  if(g.level)s.sold.push(stockId(n));
  return '購入'+n+'，金幣 −'+g.price;
}

/* A fight owns a temporary party and satchel. Only the result is settled. */
const quickMoves={
  霧狼:'探爪',棘背狼:'側身撞',攔路人:'掃腿',回聲狼影:'追影咬',
  銜印紙鷂:'啄擊',剪紙魘:'剪紙刃',持槌船工:'落槌',碑中影:'墨痕',
  赤背水蠍:'夾鉗',食墨蠹:'噬咬',毒蕈獸:'撒孢',劫車刀客:'斜劈',
  寨中武師:'寸拳',伏倉弩手:'發矢',雪魈:'擲冰',吞聲魈:'掩喉',
  鏽劍靈:'劍刺',掘渠傀:'鑿擊',私販:'袖刃',牽燈偶:'拋線',
  引雷獸:'觸角生電',逆流蛟:'擺尾',渦螺:'殼撞',無相:'抹名',夜遊火:'燙灼'
};
// 0–3 保留舊存檔的故事招式編號。第 4 式在指定等級學會，與任務獎勵分開。
const areaMoves={
  沈長風:[2,'長溪分浪',7,'tide','劍氣分流，斬擊全體敵人。'],
  唐紫鈴:[6,'四野聞鈴',9,'chime','震傷全體敵人，各消去 3 點靈力或體力。'],
  蘇晚晴:[15,'杏雨飛針',10,'needles','銀針散射全體敵人，為傷勢最重的同伴回復兩成氣血。'],
  葉秋霜:[18,'橫掃千軍',10,'sweep','橫盾掃過敵陣，替每名敵人留下 1 次破甲。']
};
const ultimates={
  沈長風:['一劍截江','穿透單體防禦，留下 3 次破甲。','one','torrent'],
  唐紫鈴:['萬燈回響','震擊全體敵人，並打斷本輪重招。','all','chorus'],
  蘇晚晴:['春滿人間','全隊存活者回復六成氣血與 12 點靈力。','team','blossom'],
  葉秋霜:['不動如山','重擊一敵，全隊本輪減傷八成。','one','bastion']
};
for(const n of names)cast[n].moves[4]=areaMoves[n].slice(1);
function learnArea(s){
  for(const p of s.party){
    const rule=areaMoves[p.name];
    if(rule&&s.level>=rule[0]&&!p.learned.includes(4))p.learned.push(4);
  }
}
function teachStorySkill(s){
  // 依已學的故事招式數選人，排除等級招式，避免舊檔漏學或重複領同一式。
  const options=s.party.map(p=>({p,missing:[0,1,2,3].filter(i=>!p.learned.includes(i))}))
    .sort((a,b)=>b.missing.length-a.missing.length);
  if(!options[0]?.missing.length)return '';
  const {p,missing:[i]}=options[0];
  p.learned.push(i);p.learned.sort((a,b)=>a-b);
  return p.name+'習得「'+cast[p.name].moves[i][0]+'」';
}
// 重招的附帶效果獨立於章節招式名。同一種敵人換地區後仍保有其戰鬥特性。
const traits={
  霧狼:'pierce',棘背狼:'stagger',攔路人:'stagger',回聲狼影:'drain',銜印紙鷂:'arc',剪紙魘:'drain',
  持槌船工:'stagger',碑中影:'siphon',赤背水蠍:'pierce',食墨蠹:'drain',毒蕈獸:'siphon',劫車刀客:'pierce',
  寨中武師:'stagger',伏倉弩手:'arc',雪魈:'arc',吞聲魈:'drain',鏽劍靈:'pierce',掘渠傀:'arc',
  私販:'pierce',牽燈偶:'siphon',引雷獸:'arc',逆流蛟:'arc',渦螺:'stagger',無相:'drain',夜遊火:'siphon'
};
const traitText={pierce:'穿甲',stagger:'削減氣勢',drain:'損耗靈力',siphon:'傷敵回氣血',arc:'波及鄰位'};
function makeEnemy(spec,n,index,total){
  const level=limit(Math.floor(Number(spec.level)||1),1,99),boss=!!spec.boss;
  const name=spec.name||'無名客';
  const human=spec.kind==='人'||/(賊|匪|匠|船工|弩手|私販|捕快|幫眾|攔路|刺客|守衛|兵|哨|武師|押運|刺史|侍衛|刀客|家丁|鏢師|術士|殺手)/.test(name);
  const plated=/(甲|盾|岩|鐵|石|傀|螺)/.test(name),swift=/(狼|豹|鷹|狐|鳥|隼|蝶|蛇)/.test(name);
  // 護衛的氣血和傷害按陣容分攤。先扣防禦再算倍率，避免後期護衛永遠只能打 1 點。
  const share=index?(total===2?.45:.36):total===1?1:total===2?.89:.82;
  const damageScale=index?(total===2?.58:.48):total===1?1:total===2?.84:.75;
  const maxHp=Math.round((64+level*11)*(1+.66*(n-1))*(boss?(n===1?1.58:2.15):1)*(plated?1.12:swift?.9:1)*share);
  const maxMp=(boss?17:9)+Math.floor(level*.7);
  const heavy=spec.skill?.name||String(spec.skill||'')||(human?'橫掃千軍':plated?'碎岩擊':swift?'霜牙追月':'霧中突襲');
  const trait=traits[name]||'pierce';
  return {name,level,boss,index,kind:human?'人':'魔物',resource:human?'體力':'靈力',art:spec.art,background:spec.background,loot:spec.loot,place:spec.place,
    maxHp,maxMp,hp:maxHp,mp:maxMp,atk:Math.round((15+level*2.56)*(boss?1.09:1)),def:Math.floor(3+level*1.54)+(plated?2:0),
    attack:quickMoves[name]||(human?'探手':'撲擊'),heavy,interval:boss||swift?2:3,cost:human?5:6,
    trait,effect:traitText[trait],stage:1,damageScale,breach:0,weak:false,power:false,target:null};
}
function setupRound(f){
  const live=f.s.party.filter(p=>p.hp>0);
  f.turn=f.s.party.indexOf(live[0]);
  f.guard=new Set();f.cover=null;f.dodge=new Set();
  for(const e of f.enemies){
    e.weak=false;
    e.target=live[(f.round-1+e.index)%live.length]||null;
    // 錯開增援出重招的回合。首領換段後每輪都能蓄力，直至耗盡資源。
    e.power=!!e.hp&&e.mp>=e.cost&&(e.stage===2||(f.round+e.index)%e.interval===0);
  }
}
function encounter(spec,win,lose){
  const s=JSON.parse(JSON.stringify(data()));
  const roster=s.party,away=host.away?.();
  if(away&&roster.length>1)s.party=roster.filter(p=>p.name!==away);
  if(!s.party.some(p=>p.hp>0))s.party[0].hp=1;
  const troops=[spec,...(spec.adds||[]).slice(0,2)];
  const enemies=troops.map((entry,i)=>makeEnemy(entry,s.party.length,i,troops.length));
  const f={s,roster,enemies,e:enemies[0],win,lose,round:1,log:[],auto:false,page:'act',busy:false,phase:'play',
    morale:s.party.map(()=>20),lastDodge:s.party.map(()=>-1),
    get target(){return this.e.target},get power(){return this.e.power},get breach(){return this.e.breach},get weak(){return this.e.weak}};
  setupRound(f);return f;
}
function addLog(f,msg){f.log.push(msg);if(f.log.length>8)f.log.shift();}
function heal(p,h,m,l){
  const old=p.hp,a=stats(p,l);
  p.hp=Math.min(a.maxHp,p.hp+Math.max(0,Math.round(h)));
  p.mp=Math.min(a.maxMp,p.mp+Math.max(0,Math.round(m)));return p.hp-old;
}
function canSkill(s,i,skill){
  const p=s.party[i],act=cast[p.name].moves[skill];
  if(!act||!p.hp||!p.learned.includes(skill)||act[1]>p.mp)return false;
  if(act[2]==='revive')return s.party.some(p=>!p.hp);
  if(act[2]==='cure')return s.party.some(p=>p.hp&&p.hp<stats(p,s.level).maxHp);
  return true;
}
function ability(f,key,arg){
  const {s,turn}=f,p=s.party[turn],a=stats(p,s.level);
  let name='',desc='',cost=0,scope='self',reason='',style=key;
  switch(key){
    case 'strike':name='普攻';desc='攻擊一名敵人，回復 2 點靈力。';scope='one';style='normal';break;
    case 'guard':name='守勢';desc='本輪減傷八成，回復 5 點靈力。';break;
    case 'breath':name='調息';desc='回復自身 38% 氣血。';cost=4;if(p.hp===a.maxHp)reason='氣血已滿';break;
    case 'dodge':
      name='閃避';desc='避開本輪所有攻擊，下輪無法再閃避。';
      if(f.round-f.lastDodge[turn]<2)reason='下輪可再閃避';
      break;
    case 'ultimate':
      [name,desc,scope,style]=ultimates[p.name];
      if(f.morale[turn]<100)reason='氣勢未滿';
      else if(scope==='team'&&!s.party.some(t=>t.hp&&(t.hp<stats(t,s.level).maxHp||t.mp<stats(t,s.level).maxMp)))reason='全隊狀態已滿';
      break;
    case 'skill':{
      const move=cast[p.name].moves[arg];
      if(!move){reason='尚未習得';break}
      [name,cost,style,desc]=move;
      scope=style==='revive'?'down':style==='cure'?'team':arg===4?'all':'one';
      if(!p.learned.includes(arg))reason='尚未習得';
      else if(!canSkill(s,turn,arg))reason=scope==='down'?'無人倒下':'氣血已滿';
      break;
    }
    case 'use':
      name=arg;desc=goods[name]?.desc||'';scope=goods[name]?.revive?'down':'one';
      if(!s.party.some(t=>canTake(s,name,t,true)))reason='無可用對象';
      break;
    default:reason='招式不存在';
  }
  if(p.mp<cost)reason='靈力不足';
  if(!p.hp||f.phase!=='play')reason='無法行動';
  return {name,desc,cost,scope,style,reason,enabled:!reason};
}
function changeMorale(f,i,n){f.morale[i]=limit(f.morale[i]+n,0,100)}
function battleHit(side,index,label,positive=false,dodge=false){return {side,index,label,positive,dodge}}
function playerMove(f,key,arg,to){
  const {s,turn}=f,p=s.party[turn];
  if(!p?.hp||f.phase!=='play')return;
  const {enabled,style,name,cost,scope}=ability(f,key,arg);
  if(!enabled)return;
  const a=stats(p,s.level),hits=[];
  const text=(i,msg)=>hits.push(battleHit('hero',i,msg,true));
  const valid=(q)=>key==='use'?canTake(s,arg,q,true):scope==='down'?!q.hp:q.hp>0;
  const options=key==='use'||scope==='down'?s.party:f.enemies;
  if(to==null)to=options.findIndex(valid);
  if((scope==='one'||scope==='down')&&(!options[to]||!valid(options[to])))return;
  const allyMove=key==='use'||scope==='team'||scope==='self'||scope==='down';
  const action={hits,style,to:allyMove?(key==='use'||scope==='down'?to:turn):-1,skill:key==='skill'||key==='ultimate'||key==='strike'?name:'',label:name,
    cue:key==='guard'||key==='dodge'?'guard':allyMove?'item':key==='strike'?'hit':'skill'};
  const restore=(i,h,m=0)=>{
    const t=s.party[i],old=t.mp,gain=heal(t,h,m,s.level);
    if(gain||t.mp!==old)text(i,[gain?'+'+gain:'',t.mp>old?'靈 +'+(t.mp-old):''].filter(Boolean).join(' '));
    return gain;
  };
  if(key==='use'){
    const t=s.party[to],h=t.hp,m=t.mp;
    const msg=take(s,arg,t,true);if(!msg)return;
    text(to,[t.hp>h?'+'+(t.hp-h):'',t.mp>m?'靈 +'+(t.mp-m):''].filter(Boolean).join(' '));
    addLog(f,p===t?msg:p.name+'相助，'+msg);
    return action;
  }
  p.mp-=cost;
  changeMorale(f,turn,key==='ultimate'?-100:key==='strike'?26:key==='skill'?24:key==='guard'?20:0);
  if(key==='guard'){
    f.guard.add(p);heal(p,0,5,s.level);text(turn,name);
    addLog(f,p.name+'守住身前，本輪減傷八成。');return action;
  }
  if(key==='dodge'){
    f.dodge.add(p);f.lastDodge[turn]=f.round;text(turn,name);
    addLog(f,p.name+'錯步閃避，本輪免傷。');return action;
  }
  if(key==='breath'){
    const h=restore(turn,a.maxHp*.38);addLog(f,p.name+'調息，氣血 +'+h+'。');return action;
  }
  if(scope==='down'){
    const t=s.party[to];restore(to,stats(t,s.level).maxHp*.5);
    addLog(f,p.name+'使出「'+name+'」，扶起了'+t.name+'。');return action;
  }
  if(scope==='team'){
    for(const [i,t] of s.party.entries())if(t.hp)restore(i,stats(t,s.level).maxHp*(style==='blossom'?.6:.4),style==='blossom'?12:0);
    addLog(f,p.name+'使出「'+name+'」，眾人傷勢稍緩。');return action;
  }
  const victims=scope==='all'?f.enemies.filter(q=>q.hp):[f.enemies[to]];
  const scales={normal:1,pierce:1.85,brace:1.5,breach:1.52,surge:3,weaken:1.6,echo:1.5,spring:1.48,cover:1.6,howl:1.7,
    tide:1.45,chime:1.36,needles:1.3,sweep:1.32,torrent:3.45,chorus:2.45,bastion:3};
  const notes=[];
  let sum=0;
  for(const e of victims){
    const scale=style==='finish'?(e.hp*2<e.maxHp?3.75:2.15):scales[style];
    let power=a.atk*scale-e.def*(style==='torrent'?0:style==='pierce'?.5:1);
    if(e.breach>0){power*=1.4;e.breach--}
    const hit=Math.min(e.hp,Math.max(1,Math.round(power)));
    e.hp-=hit;sum+=hit;
    hits.push(battleHit('enemy',e.index,'−'+hit));
    if(!e.hp){notes.push(e.name+'敗退');continue}
    if(e.boss&&e.stage===1&&e.hp*2<=e.maxHp){
      e.stage=2;e.mp=Math.min(e.maxMp,e.mp+e.cost);
      notes.push(e.name+'變招，重招加快');
    }
    switch(style){
      case 'breach':case 'torrent':e.breach=3;notes.push('破甲');break;
      case 'sweep':e.breach=Math.max(1,e.breach);break;
      case 'weaken':e.weak=true;notes.push('削弱');break;
      case 'howl':case 'chime':case 'chorus':
        e.mp=Math.max(0,e.mp-(style==='chime'?3:6));
        if(e.power&&(style!=='chime'||e.mp<e.cost)){e.power=false;notes.push('斷招')}
        break;
    }
  }
  switch(style){
    case 'normal':heal(p,0,2,s.level);break;
    case 'brace':f.guard.add(p);notes.push('架劍護身');break;
    case 'cover':f.cover=p;notes.push('援護');break;
    case 'bastion':for(const t of s.party)if(t.hp)f.guard.add(t);notes.push('全隊守勢');break;
    case 'spring':for(const [i,t] of s.party.entries())if(t.hp)restore(i,a.atk*.74);break;
    case 'echo':for(const [i,t] of s.party.entries())if(t!==p&&t.hp)restore(i,0,5);break;
    case 'needles':{
      const weakest=s.party.map(t=>stats(t,s.level)).reduce((k,t,i,all)=>t.hp&&(!all[k].hp||t.hp/t.maxHp<all[k].hp/all[k].maxHp)?i:k,turn);
      restore(weakest,stats(s.party[weakest],s.level).maxHp*.2);
      break;
    }
  }
  action.label='−'+sum;
  addLog(f,p.name+'「'+name+'」傷敵 '+sum+'。'+[...new Set(notes)].join('、'));
  return action;
}
function enemyMove(f,i=0){
  const {s}=f,e=f.enemies[i];
  if(!e?.hp||f.phase!=='play')return;
  if(!e.target?.hp)e.target=s.party.find(p=>p.hp);
  if(!e.target)return;
  const defended=f.cover?.hp&&!f.dodge.has(e.target);
  const target=defended?f.cover:e.target,to=s.party.indexOf(target);
  const heavy=e.power&&e.mp>=e.cost,skill=heavy?e.heavy:e.attack;
  if(heavy)e.mp-=e.cost;else e.mp=Math.min(e.maxMp,e.mp+3);
  const hits=[],notes=[];
  function hitAt(t,scale){
    const index=s.party.indexOf(t),guarded=f.guard.has(t);
    if(f.dodge.has(t)){
      hits.push(battleHit('hero',index,'閃避',true,true));
      notes.push(t.name+'閃過');return 0;
    }
    const b=stats(t,s.level),armor=b.def*(heavy&&e.trait==='pierce'?.7:1);
    const dmg=(e.atk*(heavy?1.68:1)-armor)*e.damageScale*(e.stage===2?1.12:1)*scale;
    const protect=guarded?.2:defended&&t===target?.4:1;
    const hit=Math.min(t.hp,Math.max(1,Math.round(dmg*(e.weak?.6:1)*protect)));
    t.hp-=hit;
    changeMorale(f,index,10);
    if(heavy&&protect===1){
      if(e.trait==='drain')t.mp=Math.max(0,t.mp-3);
      if(e.trait==='stagger')changeMorale(f,index,-22);
    }
    hits.push(battleHit('hero',index,'−'+hit));
    notes.push(t.name+(protect!==1?'格擋':'')+' −'+hit+(t.hp?'':' 倒下'));
    return hit;
  }
  const hit=hitAt(target,1);
  if(heavy&&e.trait==='arc'&&!defended){
    // 相鄰角色才會被波及，倒地的空位不補人。
    const neighbor=[s.party[to+1],s.party[to-1]].find(t=>t?.hp);
    if(neighbor)hitAt(neighbor,.4);
  }
  if(heavy&&e.trait==='siphon'&&hit){
    const gain=Math.min(e.maxHp-e.hp,Math.ceil(hit*.3));e.hp+=gain;
    if(gain)hits.push(battleHit('enemy',i,'+'+gain,true));
  }
  addLog(f,e.name+'「'+skill+'」'+notes.join('、')+'。');
  return {cue:'hurt',label:hits[0].label,skill,to,heavy,enemy:true,index:i,hits,style:heavy?e.trait:'normal'};
}
function advance(f){
  if(!f.enemies.some(e=>e.hp))return 'won';
  if(!f.s.party.some(p=>p.hp))return 'lost';
  const next=f.s.party.findIndex((p,i)=>i>f.turn&&p.hp>0);
  if(next<0)return 'enemy';
  f.turn=next;return 'play';
}
function battlePay(f){
  if(f.payment)return f.payment;
  if(f.enemies.some(e=>e.hp))return null;
  const {s,e}=f;
  // 每場只累計一勝，護衛另給部分金幣和歷練、各自掉落，但不另發任務或首領獎勵。
  let gold=0,exp=0;
  const loot=[];
  function drop(n){if(give(s,n))loot.push(n)}
  for(const foe of f.enemies){
    gold+=Math.round((20+8*foe.level)*(foe.boss?3:foe.index?.4:1));
    exp+=Math.round((45+foe.level*13+foe.level*foe.level*.5)*(foe.boss?1.9:foe.index?.25:1));
    if(typeof foe.loot==='string'&&foe.loot)drop(foe.loot);
  }
  s.gold+=gold;s.wins++;
  const list=e.kind==='人'?['銅扣','麻繩','水囊','金瘡藥']:['止血草','石鱗','青蘿','螢砂','青螺殼','靈芝','寒泉石'];
  drop(list[(s.wins+e.name.charCodeAt(0))%list.length]);
  if(window.Catalog)drop(window.Catalog.drop(chapter(),s.wins,e.boss));
  if(e.boss||s.wins%4===0){
    const slot=s.wins%3===0?4:s.wins%3===1?5:names.indexOf(s.party[s.wins%s.party.length].name);
    drop(tiers[rank()][slot]);
  }
  const learned=e.boss?teach(s):'';
  const up=gain(s,exp);
  if(up)for(const p of f.roster)if(!s.party.includes(p))refill(p,s.level);
  if(!up)for(const p of s.party){
    const t=stats(p,s.level);
    heal(p,t.maxHp*(p.hp?.14:.24),Math.max(4,t.maxMp*.12),s.level);
  }
  const msg=['金幣 +'+gold,'歷練 +'+exp,...loot,learned,up].filter(Boolean).join('　');
  f.payment={gold,exp,loot,summary:msg};return f.payment;
}
function settleVictory(f){
  if(!f.payment||f.settled)return;
  f.s.party=f.roster;f.settled=true;
  state().rpg=f.s;
}
function decide(f){
  const {s,turn}=f,p=s.party[turn],m=stats(p,s.level);
  const live=f.enemies.filter(e=>e.hp);
  const e=live.reduce((best,q)=>q.hp<best.hp?q:best);
  const danger=live.some(q=>q.power);
  const groupRisk=s.party.some(t=>t.hp&&t.hp<stats(t,s.level).maxHp*.52);
  if(canSkill(s,turn,3)&&cast[p.name].moves[3][2]==='revive')return ['skill',3,s.party.findIndex(t=>!t.hp)];
  if(ability(f,'ultimate').enabled&&(p.name!=='蘇晚晴'||groupRisk))return ['ultimate',0,e.index];
  if(p.hp<m.maxHp*.24&&p.mp>=4&&e.hp>m.atk*.8&&live.length===1)return ['breath'];
  let pick=-1,score=0;
  for(const i of p.learned){
    if(!canSkill(s,turn,i))continue;
    const act=cast[p.name].moves[i][2];
    const desirability=i===4?(live.length>1?10:0):
      ({pierce:6,brace:e.power?7:4,breach:e.breach?3:6,surge:9,finish:9,howl:e.power?8:4,
       echo:3,cover:danger?8:3,weaken:6,spring:7,revive:12,cure:groupRisk?8:0}[act]||0);
    if(desirability>score){pick=i;score=desirability;}
  }
  return score?['skill',pick,e.index]:['strike',0,e.index];
}

/* The whole overlay lives in one native modal to isolate keyboard, touch and focus. */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function art(name,src){
  const url=src||host.art?.(name);
  return url?'<img src="'+esc(url)+'" alt="'+esc(name)+'" draggable="false">':'';
}
function btn(label,cmd,arg='',cls='',disabled=false,attr=''){
  return '<button type="button" class="'+cls+'" data-cmd="'+cmd+'" data-arg="'+esc(arg)+'"'+(disabled?' disabled':'')+' '+attr+'>'+label+'</button>';
}
function mark(label){return '<span class="qr-seal">'+label+'</span>';}
function heading(kicker,title,note=''){return '<div class="qr-heading">'+mark(kicker)+'<div><strong>'+title+'</strong>'+(note?'<small>'+note+'</small>':'')+'</div></div>';}
function bar(k,n,cap){
  const v=Math.floor(100*limit(n/Math.max(1,cap),0,1));
  return '<div class="qr-bar"><span>'+k+'</span><div class="qr-track"><div class="'+(k==='氣血'?'qr-hp':k==='歷練'?'qr-exp':'qr-mp')+'" style="width:'+v+'%"></div></div><b>'+n+' / '+cap+'</b></div>';
}
function bars(s){return bar('氣血',s.hp,s.maxHp)+bar(s.resource||'靈力',s.mp,s.maxMp);}
const noteText=(title,small)=>'<div><b>'+title+'</b><small>'+small+'</small></div>';
function row(title,sub,act='',cls='',icon=''){return '<div class="qr-row '+cls+'">'+icon+noteText(title,sub)+act+'</div>';}
const tabs=['狀態','裝備','道具','技能','煉丹'];
const titles={狀態:'人物志',裝備:'兵甲譜',道具:'隨身囊',技能:'武學譜',煉丹:'煉丹爐'};
// 道具圖與人物圖分開管理。圖集的列、欄皆從零起算。
const pageMotif={狀態:15,裝備:4,道具:6,技能:7,煉丹:8,交易:13};
function jewel(i){
  return '<i class="jade-art" aria-hidden="true" style="background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>';
}
function gearMotif(p,i){return i===0?names.indexOf(p.name):i+3}
// 圖號按繪稿的紋樣、藥材原形和餐具分配。分組內的色階固定，不受取得、篩選或售出順序影響。
// 例如葫蘆墜用葫蘆形，雁門裘有毛領，白芷花與銀杏花分別用白、金色的花葉。
const itemArt=(()=>{
 const table=new Map(),inks=[0,-38,47,125,-100,174,-63,83,-148,22,-20,151];
 const families={
   0:'青鋒劍 解舟劍 破閘劍',1:'渡溪劍 雁回劍 分水劍 雁翎劍',2:'御河劍 斷纜劍 平川劍',
   3:'柳梢劍 照潭劍 疏竹劍',4:'朱雀劍 裁霞劍 鳴潮劍',5:'問心劍 懸瀑劍 聽潮劍',
   6:'銅心鈴 潮生鈴 繫舟鈴',7:'月牙鈴 合歡鈴 雙環鈴',8:'鏤銀鈴 雀舌鈴 北風鈴 逐風鈴',
   9:'百草鈴 映波鈴 玉階鈴',10:'上元鈴 流光鈴 長明鈴',11:'渡魂鈴 歸夢鈴 狐鳴鈴',
   12:'落花針 晨曦針 蠍尾針',13:'竹匣針 松紋針 霜毫針 回瀾針',14:'金絲針 飛星針 天工針',
   15:'春山針 蘆花針 化雨針',16:'迴天針 照影針 星羅針',17:'梅心針 點雪針 明露針',
   18:'藤甲盾 玄鐵盾 護城盾',19:'踏霜盾 鉤月盾 湖光盾',20:'蛟鱗盾 定海盾 烏金盾 沉舟盾',
   21:'柳編盾 雙蝶盾 劍塚盾',22:'羽林盾 烽火盾 雷紋盾',23:'盤山盾 雲紋盾',
   24:'明光鎧 繫帆甲 萬家衣',25:'青布衫 油布袍 流螢袍',26:'輕鱗甲 玄潮甲 錦雲甲 連環鎧',
   27:'煙蘿衣 蘆葦蓑',28:'雁門裘 喜紋襖',29:'星河袍 玄織袍 星宿衣 百鍊衣',
   30:'靜水佩 故渡珏 歸人璧 舟子環 兩岸玉',31:'葫蘆墜 玉蠶墜',32:'曇花珠 金花勝 白螺簪',
   33:'雲岫玉 石橋扣 走馬牌 懷鄉珮',34:'日月環 雲海珠 同心珏',35:'紅繩結 御香囊',
   36:'相思葉 紫蘇梗 香附葉 雙生葉 關外蓼',37:'碎星蕨 鹽地蓬 水荇 春明草',
   38:'銀線草 蒲絨 柳芽 銀葦穗 老渡蘆 玉階草 河燈草',39:'青丘茗 醒夢草 秋穀芽 冰燈草',
   40:'紅苕藤 潮音藻 回春藤 山藤',41:'石上蓮 御池萍 灘頭蓮',
   42:'桃花蕊 雪中梅 夜合花',43:'白芷花 玉蘭心 宮梨蕊 綠萼梅',44:'渡川蘭 月見花 棗花',
   45:'金絲菊 金桂蕊 銀杏花 澤畔葵',46:'幽谷蘭 九節蘭 紫藤蘿',47:'天心蓮 荷心 蓮蓬芯',
   48:'風雪參 蘆根 浮萍根',49:'雲紋木 響鼓藤心 麻繩',50:'鶴頂芝 星芒芝',
   51:'山棗 火棘仁 沙棘果 鈴心果 山茶籽 崖柏籽 紫蘇籽',52:'雲苓 青竹髓 槐米',53:'香橙皮',
   54:'松煙石 雲母屑 城磚晶 兩界石 寒泉石 碑影墨',55:'碧水珀 月華髓 雪玉髓 回音蠟 喜燭淚',
   56:'長明砂 夢蝶粉 溪玉砂 雪銀砂 丹霞砂 古劍砂 海藍砂 隕星砂 眠蕈孢 螢砂 無相塵',
   57:'映月晶 閘心晶 潮汐鹽 孔雀晶',58:'胭脂礦 焰心石',59:'沉青石 蘿紋玉',
   60:'幻蚌珠 傀儡靈珠 霧珠 懸瀑珠 旋渦珠 烽煙珠',61:'霜雁翎 紙鳶翎 狼影絮 雲豹鬚 雪魈毛',
   62:'雷獸角',63:'石鱗 燈蛾鱗',64:'蜃光殼 青螺殼',65:'赤蠍蛻',
   66:'金羽絲 引燈絲 春雷繭 吞聲繭 上元燈芯',67:'赤金箔',68:'湖心霧 夜潮沫 翠露心 觀星露 蛟龍涎 同心露 空藥瓶',
   69:'返潮膠',70:'爐心礦 劍靈火 夜遊火種',71:'銅扣',
   72:'雪梅露 青梅露 回瀾露 鏡月露 回雁散 引星散',73:'星蕨露 蘆花露 醒夢露 荷心露 還潮引 歸舟引',
   74:'夜合露 流火露 烽煙露 天心露 再燃引 照魂引',75:'回靈露 飛瀑露 蜃光露 銀漢露 逆流引 飛鳶引',
   76:'菊心露 銀杏露 長明露 沙棘露 擂心引 還魂散',77:'幽蘭露 千燈露 春雷露 蘭桂露 槐花露 破繭引 返聲引 回音散',
   78:'赤髓丹 棗泥丸 火棘丸 赤甲丹 紅爐丹 驚雷丸 伏蛟丹',
   79:'澄心丹 照溪丹 銀線丸 關山丹 潮生丸 月見丹 鐵城丹',
   80:'柳芽膏 竹髓散 相思丸 玉蘿膏 崖柏膏 玉階膏 回春丸 春明散',
   81:'雙回丹 芝蘭丹 劍心丸 雙生丹 香蘇散 星芒丹',
   82:'棗花蜜丸 赤金丸 丹霞膏 暖陽膏 豹力丹 秋穀丸',
   83:'玉肌散 蚌珠丹 銀葦散 浮光丸 曲岸散 無相丹',
   84:'新柳清茶 桂花米漿 上元雪泡 杏酪漿',85:'紅糖薑飲 棗花茶 烏梅湯 紫藤花飲',
   86:'松蘿茶 清泉煎乳 蘆雪茶 春筍清湯',87:'梨花蜜湯 菱角甜湯 銀耳露 滿月甜漿',
   88:'荷風茶 塞外磚茶 龍團茶 歸渡老茶',89:'桂子香茶 焙火岩茶 鹹檸茶 酥酪茶',
   90:'山菌燴飯 胡椒羊湯',91:'船家雜燴',92:'金絲餛飩',93:'銀魚羹',94:'團圓羹 百合蒸梨 花燈圓子',95:'客棧湯麵 蝦籽麵',
   98:'栗蓉糕 芝麻喜餅 玉露糕 芋泥酥',99:'長安肉餅 燻肉夾餅',100:'蔥香蒸餅',
   101:'御街炊餅 松仁糖酥 軍糧鍋盔',103:'炙鱸魚',105:'秋分團飯 梅干飯糰 蓮葉飯 竹筒糯飯'
 };
 // 花色和砂石名稱帶有顏色，將對應的色相鎖定。食物僅微調碗盤與菜色的暖度。
 const natural={
   36:[0,-115,20,39,-32],37:[0,-23,21,-39],38:[0,-43,20,-29,-55,37,59],39:[0,-18,-42,40],
   40:[0,28,-24,-48],41:[0,35,-14],42:[0,-13,17],43:[0,22,-26,62],44:[0,39,156],
   45:[0,-12,14,-23],46:[0,-20,-42],47:[0,-15,22],48:[0,-14,15],49:[0,-11,13],
   50:[0,-49],51:[0,18,35,71,-13,-25,-44],52:[0,-8,12],54:[0,-22,43,-57,78,147],
   55:[137,-19,155,6,-34],56:[0,-12,116,173,-39,148,191,-93,12,50,77],
   57:[0,-35,13,-96],58:[0,27],59:[0,-107],60:[0,-58,17,41,-14,130],
   61:[0,88,-27,-78,133],63:[0,-105],64:[0,151],66:[41,-31,23,-65,0],
   68:[0,25,-52,57,-83,-146,14],70:[0,-38,29],84:[0,15,-17,28],85:[0,19,-12,-45],
   86:[0,-25,25,45],87:[0,18,-17,34],88:[0,-31,36,108],89:[0,-13,23,46]
 };
 for(const [icon,row] of Object.entries(families)){
   row.split(' ').forEach((n,i)=>{
     const angle=natural[icon]?.[i]??(icon>=90?[0,-11,18,30][i]:inks[i]);
     table.set(n,[icon,angle]);
   });
 }
 return table;
})();
function goodsIcon(it){
 // 保留五味原藥的採集圖，以及短褐、虎紋盾、藥罐與水囊。
 if(it.group==='藥材'&&['止血草','青蘿','松脂','靈芝','薑黃'].includes(it.name))return '<img class="jade-art" src="duel/'+it.name+'.webp" alt="">';
 const style=itemArt.get(it.name);
 if(!style)return jewel(({短褐:4,伏虎盾:3,金瘡藥:9,水囊:10})[it.name]??6);
 const [icon,angle]=style;
 return '<img class="jade-art" draggable="false" src="portraits/icon'+icon+'.webp" alt="" style="--ff-dye:'+angle+'deg">';
}
function empty(str){return '<p class="qr-empty">'+str+'</p>';}
// 各人小傳對應可見的主線，未提前洩露後續決定或結局。
const leaves={
 沈長風:['青溪','柳岸','劍破敵陣','和周遠打小就一塊兒下河。周遠耳後有顆痣，偏說是蚊子叮的，長風一直記到今天。'],
 唐紫鈴:['紅燭','月市','鈴擾敵心','見了新娘的紙轎，她敢當街攔下來。遇上長風，頭一件事竟是替新娘借個哥哥。'],
 蘇晚晴:['青蘿','竹廬','銀針回春','她替病人守了一夜，又囑咐掌櫃把樓梯口的燈留著。怕孩子半夜來找她，看不見路。'],
 葉秋霜:['南嶺','雪關','舉盾護陣','關口那孩子抱著娘不肯鬆手。她便把頭盔遞給他，請他用兩隻手替自己捧穩。']
};
function bookFace(n){
 const i=names.indexOf(n);
 return '<img draggable="false" data-hero="'+i+'" alt="" src="'+window.qxPortrait('hero'+i)+'">';
}
function portrait(s,p){
  const a=stats(p,s.level),r=cast[p.name];
  return '<div class="qr-face">'+bookFace(p.name)+'</div>'+
    '<div class="ff-land">'+leaves[p.name][0]+' · '+leaves[p.name][1]+'</div>'+
    '<div class="ff-caption">'+mark(r.role)+'<strong>'+p.name+'</strong><span>等級 <b>'+s.level+'</b></span></div>'+
    '<div class="ff-quick">'+bars(a)+'</div>';
}
function slotsView(p){
  return p.gear.map((n,i)=>row(slots[i]+'　'+(n||'未裝備'),n?goodsFor(n).desc:'尚未佩帶'+slots[i],n?btn('卸下','off',i):'','',n?goodsIcon(goodsFor(n)):jewel(gearMotif(p,i)))).join('');
}
function dossier(s,p,away){
  const c=cast[p.name],a=stats(p,s.level),[,,style,story]=leaves[p.name];
  const learned=p.learned.map(i=>c.moves[i]).filter(Boolean),latest=learned.at(-1)||c.moves[0];
  const gear=p.gear.map((n,i)=>btn('<span class="ff-slot-art">'+(n?goodsIcon(goodsFor(n)):jewel(gearMotif(p,i)))+'</span><span>'+slots[i]+'<b>'+(n||'未裝備')+'</b></span>','gear',i,n?'ff-slot':'ff-slot vacant',false,'title="查看'+slots[i]+'"')).join('');
  const notice=away?away.name+'暫離，仍共享歷練。':'歷練全隊共享，升級時回滿氣血與靈力。';
  const pair=(t,v)=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>';
  return '<div class="ff-dossier"><div class="qr-heading">'+
    '<div class="ff-name"><h3>'+p.name+'</h3>'+mark(c.role)+'<strong>'+style+'</strong></div>'+
    '<p>'+story+'</p>'+(away?'<small>'+notice+'</small>':'')+'</div>'+
    '<div class="ff-facts"><section><h4>修為</h4>'+bars(a)+(s.level===99?'<b>修為圓滿</b>':bar('歷練',s.exp,expCost(s.level)))+
      '<small>'+(away?'全隊升級時回滿氣血與靈力。':notice)+'</small></section>'+
      '<section><h4>戰力</h4><dl>'+pair('攻擊',a.atk)+pair('防禦',a.def)+pair('氣血增益','+'+p.boostHp)+pair('靈力增益','+'+p.boostMp)+'</dl></section>'+
      '<section><h4>行旅</h4><dl>'+pair('等級',s.level)+pair('勝場',s.wins)+pair('兵器',c.weapon)+pair('招式',learned.length+' 式')+'</dl></section></div>'+
    '<div class="ff-kit"><h4>隨身裝備</h4><div class="ff-slots">'+gear+'</div></div>'+
    '<div class="ff-training"><h4>新習武學</h4>'+btn(jewel(7)+'<span><b>'+latest[0]+'</b>　靈力 '+latest[1]+'<small>'+latest[3]+'</small></span><strong>武學譜</strong>','tab','技能','ff-skill jade-latest')+'</div></div>';
}
// 分頁只保留在當前視窗。篩選、換人和排序不寫入玩家的背包。
function inventory(s){
  return Object.keys(s.bag).filter(n=>count(s.bag[n])).map(goodsFor);
}
function shelfBrowser(list,render,ifEmpty,groups=[],match=(it,key)=>it.group===key){
 const query=view.query||'',key=view.filter||'全部',batch=12;
 const pool=list.filter(it=>(key==='全部'||match(it,key))&&(!query||[it.name,it.desc,it.owner,it.group].some(x=>x?.includes(query))));
 const total=Math.ceil(pool.length/batch)||1,idx=view.leaf=limit(view.leaf||0,0,total-1);
 const choices=['全部',...new Set(groups.filter(t=>t&&t!=='全部'))];
 const filters=choices.length===1?'':'<div class="qr-choices">'+choices.map(t=>btn(esc(t),'filter',t,key===t?'qr-active':'',false,'aria-pressed="'+(t===key)+'"')).join('')+'</div>';
 const pager=total<=1?'':'<div class="ff-next">'+btn('上頁','leaf',idx-1,'',!idx)+'<span>'+(idx+1)+' / '+total+'</span>'+btn('下頁','leaf',idx+1,'',idx>=total-1)+'</div>';
 const search=list.length<=batch&&!query?'':'<div class="ff-find"><input type="search" maxlength="24" aria-label="搜尋品名或用途" placeholder="品名、用途" value="'+esc(query)+'">'+btn('查找','find')+(query?btn('清除','clear'):'')+'</div>';
 const result=pool.slice(idx*batch,(idx+1)*batch).map(render).join('');
 return filters+(pager||search?'<div class="ff-browse">'+search+pager+'</div>':'')+
   (result?'<div class="ff-goods">'+result+'</div>':empty(query?'查無相符的物品。':ifEmpty));
}
function itemList(s,items,action,ifEmpty,groups,match){
 return shelfBrowser(items,it=>row(esc(it.name)+' <em>× '+count(s.bag[it.name])+'</em>',esc(it.desc),action(it),'',goodsIcon(it)),ifEmpty,groups,match);
}
function codex(s){
  const list=Object.values(goods);
  const unique=group=>list.filter(it=>it.slot?group==='裝備':it.group===group);
  const headline='裝備 '+unique('裝備').length+' 件　全冊 '+list.length+' 種';
  return heading('圖','百物圖鑑',headline)+btn('返回行囊','codex','0','ff-library')+
    shelfBrowser(list,it=>{
      const start=it.region?'第 '+it.region+' 章起':'';
      const kind=esc(it.slot||it.group),q=count(s.bag[it.name]);
      return row(esc(it.name)+' <em>'+kind+'</em>',esc(it.desc)+'<br>'+start+(start?'　':'')+'持有 '+q,
        '<em>'+it.price+' 金</em>','',goodsIcon(it));
    },'尚未收錄。',list.map(it=>it.slot||it.group),(it,k)=>(it.slot||it.group)===k);
}
function shopView(s){
  const sell=view.sell,type=view.shop;
  let html=heading('商',type+'商人',sell?'已穿戴的裝備與任務信物不出售。':type==='武器'?'兵器依持用者選購，衣甲、佩飾可共用。':'赤髓丹、澄心丹每鎮各限一顆。服用時可自選隊員。');
  html+='<div class="qr-choices ff-deal">'+btn('購買','sell','0',sell?'':'qr-active')+btn('出售','sell','1',sell?'qr-active':'')+'</div>';
  if(sell){
   const items=inventory(s).filter(it=>it.sellable!==false);
   return html+itemList(s,items,it=>btn('售 '+value(it.name)+' 金','trade',it.name,'qr-price'),'沒有可出售的物品。',items.map(it=>it.group));
  }
  const items=shelf(type).map(goodsFor);
  return html+shelfBrowser(items,it=>{
    const n=it.name,block=blockBuy(s,n);
    return row(esc(n)+' <em>持有 '+count(s.bag[n])+'</em>',esc(it.desc),btn((block?'<small>'+block+'</small>':'')+it.price+' 金','trade',n,'qr-price',!!block),'',goodsIcon(it));
  },'尚無此類商品。',items.map(it=>it.group));
}
function targetList(s,n){
  const it=goods[n];
  let html=heading('用',n,it.desc);
  if(view.confirm!=null){
    const p=s.party[view.confirm],a=stats(p,s.level);
    const mp=it.bonusMp;
    html+='<p class="qr-warn">確定將'+n+'交給'+p.name+'？<br>'+(mp?'靈力上限　'+a.maxMp+' → '+(a.maxMp+mp):'氣血上限　'+a.maxHp+' → '+(a.maxHp+it.bonusHp))+'<br>服用後不能轉給他人。</p><div class="qr-choices">'+btn('確定服用','confirm',view.confirm,'qr-active')+btn('重選隊員','target',n)+'</div>';
  }else{
    html+='<h4>選擇服用的人</h4>'+s.party.map((p,i)=>{
      const a=stats(p,s.level),ok=canTake(s,n,p);
      return row(p.name,'氣血 '+a.hp+' / '+a.maxHp+'　靈力 '+a.mp+' / '+a.maxMp,btn(ok?'選擇':'無需使用','consume',i,'',!ok));
    }).join('');
  }
  return html+'<div class="qr-choices">'+btn('返回行囊','cancel')+'</div>';
}
function tabView(s,p){
  const sal=stats(p,s.level);
  const away=s.party.find(t=>t.name===host.away?.());
  if(view.tab==='交易')return shopView(s);
  if(view.target)return targetList(s,view.target);
  switch(view.tab){
    case '狀態':return dossier(s,p,away);
    case '裝備':{
      const worn=p.gear.map(n=>goods[n]);
      return heading('裝',p.name+'的裝束','換裝前可比較身上裝備與行囊物品的差異。')+slotsView(p)+
      '<h4>行囊中的裝備</h4>'+itemList(s,inventory(s).filter(it=>it.slot),it=>{
        const blocked=!!it.owner&&p.name!==it.owner;
        const old=worn[slots.indexOf(it.slot)];
        const values={atk:'攻擊',def:'防禦',maxHp:'氣血',maxMp:'靈力'};
        const diff=Object.entries(values).map(([k,label])=>{
           const change=(it[k]||0)-(old?.[k]||0);
           return change?label+(change>0?' +':' ')+change:'';
        }).filter(Boolean);
        return btn(blocked?'不合用':'換上'+(diff.length?'<small>'+diff.join('<br>')+'</small>':''),'equip',it.name,'qr-price',blocked);
      },'行囊裡沒有可替換的'+(slots.includes(view.filter)?view.filter:'裝備')+'。可向武器商人購買，或挑戰野外敵人。',slots,(it,k)=>it.slot===k);
    }
    case '道具':{
      if(view.codex)return codex(s);
      const items=inventory(s);
      return heading('囊','隨身物品','服藥可選隊員。閒置的裝備、藥材及雜物可售予商人。')+
      btn('百物圖鑑','codex','1','ff-library')+itemList(s,items,it=>{
        if(it.slot)return btn('裝備','gear',slots.indexOf(it.slot));
        const usable=it.heal||it.mana||it.bonusHp||it.bonusMp||it.revive;
        const lookup=window.Furnace&&recipes.some(r=>Object.hasOwn(r[3],it.name));
        const actions=(usable?btn('使用','target',it.name):'')+(lookup?btn('查丹方','kiln-herb',it.name):'');
        return usable&&lookup?'<span class="kf-dual">'+actions+'</span>':actions||'<em>可售 '+value(it.name)+' 金</em>';
      },'這一格行囊還是空的。',['丹藥','藥材','雜物',...items.map(it=>it.slot?'裝備':it.group)],(it,key)=>key==='裝備'?!!it.slot:it.group===key);
    }
    case '技能':return heading('訣',cast[p.name].role+'　·　'+p.name,'靈力 '+sal.mp+' / '+sal.maxMp+'。 '+cast[p.name].style+'')+
      cast[p.name].moves.map(([n,c,,desc],i)=>row(n,desc,'<em>'+(p.learned.includes(i)?'靈力 '+c:i===4?areaMoves[p.name][0]+' 級習得':'尚未習得')+'</em>',p.learned.includes(i)?'':'qr-locked',jewel(i===4?14:names.indexOf(p.name)))).join('')+
      '<h4>奧義</h4>'+row(ultimates[p.name][0],ultimates[p.name][1]+' 氣勢滿 100 後施展。')+'<h4>共通招式</h4>'+row('閃避','避過本輪的攻擊，不能連續兩輪使用。')+row('普攻','進攻並回復 2 靈力。')+row('守勢','本回合減傷八成，回復 5 靈力。')+
      row('調息','消耗 4 靈力，回復自身三成八氣血。',p.hp<sal.maxHp&&p.mp>=4?btn('調息','breathe'):'');
    case '煉丹':if(window.Furnace)return window.Furnace.render(s,view,recipes,goods,btn,goodsIcon);
      return heading('丹','小爐煉藥','備妥藥材與爐火費即可開爐。採集或向道具商人購買藥材。')+
      recipes.map(([n,l,c,mats],i)=>{
        const ok=craftable(s,recipes[i]),mat=Object.entries(mats).map(([k,q])=>'<span class="'+(count(s.bag[k])<q?'qr-short':'')+'">'+k+' '+count(s.bag[k])+'/'+q+'</span>').join('　');
        return row(n+' <em>持有 '+count(s.bag[n])+'</em>',goods[n].desc+'<br>'+mat,
          btn((ok?'開爐':s.level<l?l+' 級開放':s.gold<c?'金幣不足':'缺藥材')+'<small>'+c+' 金</small>','craft',i,'qr-price',!ok),'',goodsIcon(goods[n]));
      }).join('');
  }
}
function drawBook(reset=false){
  const s=data(),p=s.party[view.member]||s.party[0],cur=view.tab,idx=names.indexOf(p.name);
  const scroll=reset?0:dialog.querySelector('.qr-page')?.scrollTop||0;
  const tabList=view.shop?['交易',...tabs]:tabs;
  const title=cur==='交易'?view.shop+'舖':titles[cur];
  const oldX=reset?0:dialog.querySelector('.kf-recipes')?.scrollLeft||0;
  const oldShelf=reset?0:dialog.querySelector('.kf-recipes')?.scrollTop||0;
  dialog.innerHTML='<div class="qr-wrap"><div class="qr-book'+(dialog.open?' kept':'')+'" data-page="'+cur+'" data-hero="'+idx+'">'+
    '<div class="ff-top">'+mark('青溪')+'<h2>'+title+'</h2><div class="ff-gold">'+jewel(13)+'金幣 <b>'+s.gold+'</b></div>'+btn('收卷','close','','ff-close')+'</div>'+
    '<div class="qr-tabs">'+tabList.map((tab,i)=>btn('<span class="ff-icon">'+jewel(pageMotif[tab])+'</span><span>'+tab+'</span>','tab',tab,cur===tab?'qr-active':'',false,'aria-pressed="'+(cur===tab)+'" title="'+tab+'　'+(i+1)+'"')).join('')+'</div>'+
    '<div class="ff-art">'+portrait(s,p)+'</div>'+
    '<div class="ff-party">'+s.party.map((c,i)=>btn('<span class="jade-thumb">'+bookFace(c.name)+'</span><span>'+c.name+'</span>','member',i,i===view.member?'qr-active':'',false,'aria-pressed="'+(i===view.member)+'"')).join('')+'</div>'+
    '<div class="qr-page" tabindex="0">'+tabView(s,p)+'</div>'+
    '<div class="ff-notice" role="status">'+esc(view.msg||'')+'</div></div></div>';
  dialog.querySelector('.qr-page').scrollTop=scroll;
  const bookList=dialog.querySelector('.kf-recipes');
  if(bookList){
    bookList.scrollTop=oldShelf;bookList.scrollLeft=oldX;
    const active=bookList.querySelector?.('.picked');
    if(active&&bookList.scrollWidth>bookList.clientWidth&&(active.offsetLeft<oldX||active.offsetLeft+active.offsetWidth>oldX+bookList.clientWidth))bookList.scrollLeft=active.offsetLeft;
    if(active&&active.offsetTop>oldShelf+bookList.clientHeight)bookList.scrollTop=active.offsetTop-40;
  }
}
function actBook(cmd,arg){
  const s=data(),p=s.party[view.member];
  let reset=false,msg='',cue='tab';
  if(cmd.startsWith('kiln-')&&window.Furnace){
    window.Furnace.act(s,view,recipes,cmd.slice(5),arg);
    view.msg='';host.cue?.('tab');drawBook(cmd==='kiln-herb'||cmd==='kiln-filter');return;
  }
  const itemName=cmd==='craft'?recipes[+arg]?.[0]:cmd==='off'?p.gear[+arg]:
    cmd==='confirm'||cmd==='consume'?view.target:arg;
  if(['gear','tab'].includes(cmd))view.codex=false;
  if(['gear','sell','tab','filter','find','clear','codex'].includes(cmd))view.leaf=0;
  if(['gear','sell','tab','codex'].includes(cmd)){view.query='';view.filter='全部';}
  switch(cmd){
    case 'codex':view.codex=arg==='1';reset=true;break;
    case 'leaf':view.leaf=Number(arg)||0;reset=true;break;
    case 'clear':view.query='';reset=true;break;
    case 'find':view.query=dialog.querySelector('.ff-find input')?.value.trim()||'';reset=true;break;
    case 'close':return close();
    case 'tab':
      if(!tabs.includes(arg)&&!(arg==='交易'&&view.shop))return;
      view.tab=arg;view.target=null;view.confirm=null;view.filter='全部';reset=true;break;
    case 'gear':
      if(!slots[+arg])return;
      view.tab='裝備';view.filter=slots[+arg];view.target=null;view.confirm=null;reset=true;break;
    case 'member':if(s.party[+arg]){view.member=+arg;reset=true}break;
    case 'off':cue='equip';msg=equip(s,p,'',+arg);break;
    case 'equip':cue='equip';msg=equip(s,p,arg,slots.indexOf(goods[arg]?.slot));break;
    case 'breathe':
      cue='item';
      if(p.mp>=4&&p.hp<stats(p,s.level).maxHp){p.mp-=4;msg=p.name+'調息，氣血 +'+heal(p,stats(p,s.level).maxHp*.38,0,s.level);}
      break;
    case 'filter':view.filter=arg;reset=true;break;
    case 'cancel':view.target=null;view.confirm=null;reset=true;break;
    case 'target':if(goods[arg]&&count(s.bag[arg])){view.target=arg;view.confirm=null;reset=true;}break;
    case 'confirm':
    case 'consume':{
      const it=goods[view.target];if(!it||!canTake(s,it.name,s.party[+arg]))return host.cue?.('denied');
      if(it.level&&(cmd!=='confirm'||view.confirm!==+arg)){view.confirm=+arg;reset=true;break;}
      cue='item';msg=take(s,it.name,s.party[+arg]);view.member=+arg;view.target=null;view.confirm=null;reset=true;break;
    }
    case 'sell':view.sell=arg==='1';reset=true;break;
    case 'trade':cue=view.sell?'sell':'buy';if(view.shop)msg=trade(s,arg,view.shop,view.sell);break;
    case 'craft':cue='brew';msg=window.Furnace?window.Furnace.fire(s,view,recipes,+arg,give):craft(s,+arg);break;
    default:return;
  }
  if(msg)commit();
  host.cue?.((msg||cue==='tab')?cue:'denied',undefined,{
    hero:s.party[view.member].name,style:cmd,item:cue==='tab'?'':itemName,tab:view.tab
  });
  view.msg=msg;drawBook(reset);
}

/* 同一批指令供數字鍵、滑鼠與觸控使用，目標以陣中序號區分同名敵人。 */
const seals=['甲','乙','丙'];
const unitName=(f,i)=>f.enemies[i].name+(f.enemies.filter(x=>x.name===f.enemies[i].name).length>1?'・'+seals[f.enemies.slice(0,i).filter(x=>x.name===f.enemies[i].name).length]:'');
const headMark=name=>{
 const art=({'沈長風':'changfeng','葉秋霜':'qiushuang','蘇晚晴':'wanqing','唐紫鈴':'ziling'})[name];
 return '<img alt="" draggable="false" data-face="'+(art||'cast')+'" src="'+(art?window.qxPortrait('hero'+names.indexOf(name)):'cast/'+esc(name)+'.webp')+'">';
};
// 金線勾邊、淺金雕面，戰場印記只作指令裝飾。數字鍵順序與按鈕的 DOM 順序相同。
const battleIcons={
 strike:['M13 27 32 6l5-1-1 6-20 19m16-20L15 28M9 24l10 10M7 22l4 1m10 13-1-4M13 29l-7 7 2 2 7-7M8 38q-4-1-5 2M5 18q8-9 18-12m-4 31q11-3 18-15M31 19v6m-3-3h6','M13 27 32 6l5-1-22 24zM6 36l7-7 2 2-7 7z'],
 skills:['M8 10q8-5 14-1l11-3v25l-12 4q-7-5-13-1zM8 34a3 3 0 1 1-6-1V10a3 3 0 1 1 6 0M33 30q0 5 6 1V7q0-5-6-1M21 9v25M12 13v11m4-11v7m9-6v11m4-13v9M4 31l2-1m29-2 2-1','M8 10q8-5 13-1v25q-7-5-13 0zM33 6v25l6-1V6q-3-4-6 0z'],
 ultimate:['M21 37C9 30 18 15 21 5c3 10 12 25 0 32ZM17 36Q7 31 4 15q6 1 11 8m10 13q10-5 13-21-6 1-11 8M12 18 11 9l6 6m13 3 1-9-6 6M15 36Q7 36 2 28l6 1m19 7q8 0 13-8l-6 1','M21 36c-5-5-1-11 0-16 2 6 5 10 0 16ZM17 36Q7 31 4 15L17 36m8 0q10-5 13-21z'],
 guard:['M21 4Q13 10 6 10q1 17 15 28 14-11 15-28-7 0-15-6ZM21 9q-5 4-10 4 1 11 10 19 9-8 10-19-5 0-10-4ZM21 14l4 5-4 7-4-7zM6 17l-3-2m33 2 3-2','M21 9q-5 4-10 4 1 11 10 19ZM21 14l4 5-4 7-4-7z'],
 dodge:['M5 36Q24 23 35 7M12 30Q11 12 37 4q-2 9-7 13l4-1q-6 10-17 12M4 21h4m-3-5h6m-1-5h5m4 21q13 0 19-10m-14 15q6 0 10-4','M12 30Q11 12 37 4 22 25 12 30z'],
 items:['M15 5h12v3H15zM18 8q1 2-3 6-3 4 0 7C2 29 12 38 21 38s19-9 6-17q3-4 0-7-4-4-3-6M14 19q6 3 14 0M14 22q6 3 14 0m0-2q6-6 9-2t-9 3q8 1 9 10l-4-3m-20-8c-7 0-8 5-9 9l4-3M14 30q0-2 2-3','M15 5h12v3H15zM14 19q6 3 14 0v3q-8 3-14 0zM19 34q10-1 10-6 3 7-10 6'],
 quit:['M4 34h21M9 33V9l14-4v10M3 30V9h6m14 18v7M15 21h24l-7-7m7 7-7 7M20 30h-2m-7-16v12','M9 33V9l14-4v3l-10 4v21zM29 19h8v4h-8z'],
 back:['M15 11 5 21l10 10M6 21h20q9 0 9 8t-10 8','M6 21l9-10-4 10 4 10z']
};
const tassel='<svg class="qr-cloud" aria-hidden="true" viewBox="0 0 88 25"><path d="M0 19h52c9 0 8-10 3-10-6 0-4 6-1 5m4 5h16l7-6-7-6h-7c-4-10-19-7-19 0-8-1-9 8-5 8h4m-11 0H14m24-4H25m35 12h16l10-10-10-10h-7"/></svg>';
function emblem(key){
 const [line,leaf]=battleIcons[key];
 return '<span class="qr-stamp"><svg class="qr-stroke" viewBox="0 0 42 42" aria-hidden="true"><path fill="currentColor" stroke="none" opacity=".72" d="'+leaf+'"/><path d="'+line+'"/></svg></span>';
}
const reach={one:'單體',all:'全敵',down:'復活',team:'全隊',self:'自身'};
function commands(f){
 const {s,turn,page,busy}=f,p=s.party[turn],a=stats(p,s.level),ult=ability(f,'ultimate');
 let shortcut=0;
 const cmd=(label,key,arg='',disabled=false,cls='',tip='')=>btn(label,key,arg,cls,busy||disabled,
   'data-key="'+(++shortcut)+'" aria-keyshortcuts="'+shortcut+'"'+(tip?' title="'+esc(tip)+'"':''));
 const tile=(icon,label,key,arg='',disabled=false,tip='',cls='')=>cmd(emblem(icon)+'<b>'+label+'</b>',key,arg,disabled,('qr-'+icon+'-cmd '+cls).trim(),tip);
 const back=(page='act')=>tile('back','返回','page',page,false,'回上一層','qr-back');
 if(page==='act')return tile('strike','普攻','strike','',false,'攻擊一名敵人，回復 2 靈力')+
  tile('skills','技能','page','skills',false,'選擇所學招式或調息')+
  tile('ultimate','奧義','page','ultimate',false,ult.name+'　'+ult.desc,f.morale[turn]>=100?'qr-charged':'')+
  tile('guard','守勢','guard','',false,'本輪減傷八成並回復 5 靈力')+
  tile('dodge','閃避','dodge','',!ability(f,'dodge').enabled,ability(f,'dodge').reason||'避過本輪攻擊，下一輪不能再用')+
  tile('items','道具','page','items',false,'回復氣血、靈力或救起倒地同伴')+tile('quit',host.practice?'換場':'撤退','page','quit');
 if(page==='skills'){
  const choices=p.learned.map(index=>{
   const act=ability(f,'skill',index);
   return cmd('<b>'+esc(act.name)+'</b><em>'+reach[act.scope]+' · 靈 '+act.cost+'</em>','skill',index,!act.enabled,'qr-special qr-scope-'+act.scope,act.desc+(act.reason?'　'+act.reason:''))
  }).join('');
  return choices+cmd('<b>調息</b><em>自身 · 靈 4</em>','breath','',a.hp===a.maxHp||a.mp<4,'','回復自身三成八氣血')+back();
 }
 if(page==='ultimate'){
  return '<span class="qr-prompt"><b>'+ult.name+'　·　'+reach[ult.scope]+'</b><small>'+esc(ult.desc)+'</small></span>'+
    cmd(ult.enabled?'施展奧義':ult.reason,'ultimate','',!ult.enabled,'qr-active',ult.reason)+back();
 }
 if(page==='items'){
  const available=Object.keys(s.bag).filter(n=>{
    const it=goods[n];return count(s.bag[n])&&it&&(it.heal||it.mana||it.revive);
  }).sort((a,b)=>Number(!!goods[b].revive)-Number(!!goods[a].revive));
  const pages=Math.ceil(available.length/4)||1,leaf=f.itemLeaf=limit(f.itemLeaf||0,0,pages-1);
  return (available.slice(4*leaf,4*leaf+4).map(n=>
   cmd('<b>'+esc(n)+'</b><em>持有 '+s.bag[n]+'</em>','choose',n,!s.party.some(t=>canTake(s,n,t,true)),'',goods[n].desc)).join('')||'<span>行囊內沒有可用的藥品。</span>')+
   (pages>1?cmd('上頁','itemLeaf',leaf-1,!leaf)+cmd('下頁<em>'+(leaf+1)+' / '+pages+'</em>','itemLeaf',leaf+1,leaf+1===pages):'')+back();
 }
 if(page==='to'){
   return s.party.map((t,i)=>cmd('<b>'+t.name+'</b><em>'+(t.hp?'氣血 '+t.hp:'倒地')+'</em>','take',i,!canTake(s,f.item,t,true))).join('')+back('items')
 }
 if(page==='aim'){
   return f.enemies.map((e,i)=>e.hp?cmd('<b>'+unitName(f,i)+'</b><em>氣血 '+e.hp+'</em>','aim',i):'').join('')+back(f.pending.back);
 }
 if(page==='aid'){
   return s.party.map((t,i)=>!t.hp?cmd('<b>'+t.name+'</b><em>倒地</em>','aid',i):'').join('')+back(f.pending.back);
 }
 if(page==='confirm'){
  const act=f.pending.act;
  return '<span class="qr-prompt"><b>'+esc(act.name)+'　·　'+reach[act.scope]+'</b><small>'+esc(act.desc)+'</small></span>'+cmd('施展','release','','','qr-active')+back(f.pending.back);
 }
 if(page==='quit'&&host.practice)return '<span class="qr-prompt">結束這場演武？</span>'+cmd('選擇戰場','quit','',false,'qr-active')+back();
 if(page==='quit')return '<span class="qr-prompt">撤退後不會獲得戰利品。</span>'+cmd('退出交鋒','quit','',false,'qr-active')+back();
 return back();
}
function meter(cur,cap,type,title){
 const n=Math.round(100*limit(cur/Math.max(cap,1),0,1));
 return '<span class="qr-meter '+type+'" title="'+title+' '+cur+' / '+cap+'"><i style="width:'+n+'%"></i><span>'+cur+' / '+cap+'</span></span>'
}
function unitCard(f,p,i){
 const a=stats(p,f.s.level),active=f.phase==='play'&&i===f.turn&&p.hp>0,down=!p.hp;
 const line=down?'倒地':f.dodge.has(p)?'閃避':f.guard.has(p)?'守勢':p===f.cover?'援護':active?'出招':'';
 return '<div class="qr-unit'+(active?' qr-turn':'')+(down?' qr-down':'')+'"><div class="qr-bust">'+headMark(p.name)+'</div><div class="qr-unit-main"><b>'+p.name+'</b><em>'+line+'</em>'+
  meter(p.hp,a.maxHp,'qr-health','氣血')+meter(p.mp,a.maxMp,'qr-spirit','靈力')+
  '<span class="qr-chisel" title="氣勢 '+f.morale[i]+' / 100"><i style="width:'+f.morale[i]+'%"></i></span></div></div>'
}
function enemyCard(f,e,i){
 const target=e.target?.hp?e.target:f.s.party.find(t=>t.hp);
 const t=f.cover?.hp&&!f.dodge.has(target)?f.cover:target;
 const attack=e.power?e.heavy:e.attack;
 const status=!e.hp?'已擊退':e.stage===2?'變招':e.boss?'首領':'';
 return '<div class="qr-foe'+(!e.hp?' qr-down':'')+(e.power?' qr-heavy':'')+'"><div class="qr-en-name"><b>'+esc(unitName(f,i))+'</b><em class="'+(status?'qr-status':'qr-rank')+'">'+(status||'等級 '+e.level)+'</em></div>'+
 meter(e.hp,e.maxHp,'qr-health','氣血')+meter(e.mp,e.maxMp,'qr-spirit',e.resource)+
 '<div class="qr-intent" title="'+esc((e.effect||'')+(e.breach?'　破甲剩 '+e.breach+' 擊':'')+(e.weak?'　受制':''))+'">'+
 (e.hp&&f.phase==='play'?(e.breach?'<i>破甲</i>':'')+esc(attack)+'<span>→</span>'+esc(t?.name||''):'')+'</div></div>';
}
function actorImage(f,u,i,enemy,action){
 const arr=enemy?f.enemies:f.s.party,hit=action?.hits?.find(h=>h.side===(enemy?'enemy':'hero')&&h.index===i);
 const acting=!!action&&!!action.enemy===enemy&&i===(enemy?action.index:f.turn);
 const guarded=!enemy&&u.hp&&(f.guard.has(u)||u===f.cover);
 const evade=!enemy&&!!(hit?.dodge||acting&&action.style==='dodge');
 const hurt=!!hit&&!hit.positive&&!hit.dodge;
 const casting=acting&&!enemy&&(action.cue==='skill'||action.cue==='item'&&!!action.skill);
 const pose=(!u.hp||hurt&&!guarded)?'傷':evade||guarded&&!acting||acting&&action.cue==='guard'?'守':casting?'術':acting&&action.cue!=='item'?'擊':'';
 const url=host.battleArt?.(u.name,pose?{...action,pose}:null,enemy)||(enemy?u.art:host.art?.(u.name));
 const choose=!f.busy&&f.phase==='play'&&(enemy?f.page==='aim'&&u.hp>0:(f.page==='to'&&canTake(f.s,f.item,u,true))||(f.page==='aid'&&!u.hp));
 const marked=choose||f.page==='confirm'&&(enemy?f.pending?.act.scope==='all':f.pending?.act.scope==='team')&&u.hp>0;
 const turn=!enemy&&f.turn===i&&!f.busy&&f.phase==='play';
 return window.QActors?.render(u,enemy,url,i,arr.length,f.e.boss,{
   pickNumber:enemy?f.enemies.slice(0,i+1).filter(t=>t.hp).length:f.page==='aid'?f.s.party.slice(0,i+1).filter(t=>!t.hp).length:i+1,
   turn,active:turn,acting,hurt,casting,guard:!!guarded,dodge:evade,hit:hit?.label||'',positive:!!hit?.positive,
   fly:enemy&&/^(銜印紙鷂|夜遊火|牽燈偶|逆流蛟)$/.test(u.name),selectable:!!choose,selected:!!marked,side:enemy?'enemy':'hero'
 })||'';
}
function guidance(f){
 const p=f.s.party[f.turn],g=f.page,switching=f.enemies.some(e=>e.stage===2);
 if(g==='to')return f.item+'　·　'+goods[f.item].desc;
 if(g==='aim'||g==='aid')return f.pending.act.name+'　·　'+(g==='aim'?'點選敵人':'點選倒地同伴');
 if(g==='skills')return '靈力 '+p.mp+'　·　單體招式需指定目標';
 if(g==='items')return f.s.party.some(t=>!t.hp)?'還魂散能扶起一位倒地的隊友。':'選擇藥品，再指定隊友。';
 if(g==='ultimate')return f.morale[f.turn]<100?'出招、防守與受擊可累積氣勢，滿百即可施展。':'氣勢已滿，可施展奧義。';
 if(g==='confirm')return f.pending.act.scope==='all'?'攻擊場上全部敵人':'回復能應戰的同伴';
 if(g==='quit')return host.practice?'退出後可換場試招，正篇存檔不受影響。':'撤退會回到開戰前的狀態。';
 if(f.log.length)return f.log.at(-1);
 if(f.s.party.some(t=>!t.hp))return '可用還魂散救起隊友，也可繼續作戰。';
 return switching?'首領已經變招。':f.enemies.length>1?'普攻可指定敵人，群攻會擊中全部對手。':'普攻回復 2 靈力，守勢可減傷並回復 5 靈力。';
}
function drawFight(f,action=null){
 if(f!==fight)return;
 const e=f.e,done=f.phase!=='play',won=f.phase==='won',lost=f.phase==='lost',p=f.s.party[f.turn],id=f.areaID;
 const title=won?'得勝':lost?'力竭':'收兵';
 const tip=won?f.prize.summary:lost?'退到安全處，氣血和靈力已恢復。':'已撤離戰場，回到開戰前的狀態。';
 const region=id==='3b'?'':window.QArena?.zone?.(id,f.point);
 const area=region&&region!==e.place?region:'';
 const intro='<div class="qr-clock"><strong>'+esc(e.place||'野外')+'</strong><span>'+tassel+'第 <b>'+f.round+'</b> 回合'+tassel+'</span></div>';
 const stage=window.QArena;
 if(!f.canvas)f.canvas='<div class="qr-stage" style="'+(stage?.light?.(id,f.point)||'')+'">'+(stage?.backdrop(id,e.background,f.point)||'')+'<div class="qr-actors"></div></div>';
 const players=f.s.party.map((u,i)=>actorImage(f,u,i,false,action)).join('');
 const foes=f.enemies.map((u,i)=>actorImage(f,u,i,true,action)).join('');
 const actionTag=action?.skill?'<div class="qr-skill">'+esc(action.skill)+'</div>':'';
 const header='<div class="qr-sides"><div class="qr-formation" data-n="'+f.s.party.length+'">'+f.s.party.map((u,i)=>unitCard(f,u,i)).join('')+'</div>'+
   '<div class="qr-btop" title="'+esc(area?e.place+' · '+area:e.place||'野外')+'">'+intro+(!done?btn(f.auto?'停止自動':'自動戰鬥','auto','',f.auto?'qr-active':''):'')+'</div>'+
   '<div class="qr-enemies" data-n="'+f.enemies.length+'">'+f.enemies.map((u,i)=>enemyCard(f,u,i)).join('')+'</div></div>';
 const body=done?'<div class="qr-result"><strong>'+title+'</strong><span>'+esc(tip)+'</span>'+btn(host.practice?'選擇戰場':won?'收下戰果':'返回原地','finish','','qr-active')+'</div>':
   '<div class="qr-call"><div class="qr-bust">'+headMark(p.name)+'</div><div><b>'+p.name+'</b><span>氣勢 '+f.morale[f.turn]+' / 100</span><i class="qr-chisel"><i style="width:'+f.morale[f.turn]+'%"></i></i></div></div>'+
   '<div class="qr-actions qr-'+f.page+'">'+commands(f)+'</div>';
 const bottom='<div class="qr-bottom" data-page="'+f.page+'">'+(!done?'<div class="qr-log" role="status">'+esc(guidance(f))+'</div>':'')+'<div class="qr-console">'+body+'</div></div>';
 // Keep the painted scenery in place while commands change.
 const layout='qr-field'+(e.boss?' qr-boss':'')+(f.enemies.some(t=>t.stage===2)?' qr-rage':'')+(done?' qr-over':'');
 if(!f.mounted||!dialog.querySelector('.qr-stage')?.nodeType){
   dialog.innerHTML='<div class="'+layout+'">'+f.canvas+'<div class="qr-hud"></div></div>';
   f.mounted=true;
 }
 const field=dialog.querySelector('.qr-field');
 if(field?.nodeType){
  field.className=layout;
  field.querySelector('.qr-actors').innerHTML=players+foes;
  field.querySelector('.qr-hud').innerHTML=header+actionTag+bottom;
 }
}
function notifyPhase(f,phase){
  const {name,boss,kind}=f.e;
  host.battlePhase?.(phase,{name,boss,kind});
}
function finish(f,result){
  if(f!==fight||f.phase!=='play')return;
  f.phase=result;f.busy=false;f.auto=false;
  if(result==='won'){
    f.prize=battlePay(f);
    
  }else if(result==='lost'){
    const s=data();
    for(const p of s.party)if(f.s.party.some(q=>q.name===p.name))refill(p,s.level);
  }
  if(result==='lost')commit();
  notifyPhase(f,result);
  host.cue?.(result==='won'?'win':result==='lost'?'lose':'escape');
  drawFight(f);
}
function later(f,fn,ms){
  clearTimeout(f.timer);f.timer=setTimeout(()=>{if(f===fight&&f.phase==='play')fn();},ms);
}
function ready(f){
  f.busy=false;drawFight(f);
  if(f.auto)later(f,()=>play(f,...decide(f)),150);
}
function enemyTurn(f,start=0){
 if(!f.s.party.some(t=>t.hp))return finish(f,'lost');
 const i=f.enemies.findIndex((e,j)=>j>=start&&e.hp);
 if(i<0){f.round++;setupRound(f);ready(f);return;}
 const e=f.enemies[i],reply=enemyMove(f,i);
 if(!reply)return enemyTurn(f,i+1);
 const target=f.s.party[reply.to];
 host.cue?.('hurt',undefined,{
   enemy:e.name,kind:e.kind,boss:e.boss,skill:reply.skill,heavy:reply.heavy,
   target:target.name,guarded:f.guard.has(target)||f.cover===target||f.dodge.has(target)
 });
 drawFight(f,reply);
 later(f,()=>enemyTurn(f,i+1),450);
}
function play(f,key,arg,to){
 if(f!==fight||f.phase!=='play'||f.busy)return;
 const action=playerMove(f,key,arg,to);if(!action)return host.cue?.('denied');
 f.page='act';f.pending=null;f.busy=true;
 const hero=f.s.party[f.turn].name,role=cast[hero];
 const hit=action.hits.find(h=>h.side==='enemy');
 host.cue?.(action.cue,undefined,{
   hero,weapon:role.weapon,skill:action.skill||'',style:action.style,
   item:key==='use'?arg:'',target:hit?f.enemies[hit.index].name:f.s.party[action.to]?.name
 });
 drawFight(f,action);
 later(f,()=>{
   const phase=advance(f);
   if(phase==='won'||phase==='lost')return finish(f,phase);
   if(phase==='play')return ready(f);
   enemyTurn(f);
 },f.auto?350:430);
}
function actFight(cmd,arg){
 const f=fight;
 if(f.phase!=='play'){
   if(cmd!=='finish')return;
   const prize=f.prize,callback=prize?f.win:f.lose;
   if(prize)settleVictory(f);
   close();callback?.(prize||f.phase);if(prize)commit();return;
 }
 if(cmd==='auto'){
   f.auto=!f.auto;
   if(!f.busy){clearTimeout(f.timer);f.page='act';f.pending=null;ready(f);}
   else{
     const b=dialog.querySelector('[data-cmd="auto"]');
     if(b){b.textContent=f.auto?'停止自動':'自動戰鬥';b.classList.toggle('qr-active',f.auto);}
   }
   return;
 }
 if(f.busy)return;
 clearTimeout(f.timer);f.auto=false;
 const menu=page=>{host.cue?.('tab');f.page=page;drawFight(f)};
 if(cmd==='page'){f.pending=null;menu(arg);return}
 if(cmd==='itemLeaf'&&f.page==='items'){f.itemLeaf=+arg;menu('items');return}
 if(cmd==='choose'&&f.page==='items'){f.item=arg;menu('to');return}
 if(cmd==='quit'&&f.page==='quit'){finish(f,'escaped');if(host.practice)actFight('finish');return}
 if((cmd==='take'||cmd==='aid')&&f.page==='to'){play(f,'use',f.item,+arg);return}
 if((cmd===f.page&&['aim','aid'].includes(cmd)||cmd==='release'&&f.page==='confirm')&&f.pending){
   play(f,f.pending.key,f.pending.arg,cmd==='release'?undefined:+arg);return;
 }
 if(!['strike','guard','dodge','breath','skill','ultimate'].includes(cmd))return;
 const act=ability(f,cmd,+arg);
 if(!act.enabled)return host.cue?.('denied');
 const active=f.enemies.filter(u=>u.hp);
 const page=act.scope==='one'&&active.length>1?'aim':act.scope==='down'?'aid':
   ['team','all'].includes(act.scope)&&cmd!=='ultimate'?'confirm':'';
 if(page){f.pending={key:cmd,arg:+arg,act,back:f.page};menu(page);return}
 play(f,cmd,+arg);
}
function escapeMenu(){
  if(!fight){
    if(view.target)actBook('cancel');else if(view.codex)actBook('codex','0');else close();return;
  }
  if(fight.phase!=='play'){actFight('finish');return;}
  if(fight.auto)actFight('auto');
  if(!fight.busy)actFight('page',fight.pending?.back||(fight.page==='to'?'items':fight.page==='act'?'quit':'act'));
}
function keyboard(e){
  if(!dialog?.open||e.altKey||e.ctrlKey||e.metaKey)return;
  e.stopPropagation();
  if(!fight&&e.target?.matches?.('.ff-find input')){
    if(e.isComposing)return;
    if(e.key==='Enter'){e.preventDefault();actBook('find','')}
    else if(e.key==='Escape'){e.preventDefault();actBook('clear','')}
    return;
  }
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)escapeMenu();return;}
  const all=[...dialog.querySelectorAll('button:enabled')];
  if(e.key==='Tab')return;
  if(e.key.startsWith('Arrow')){
    e.preventDefault();const i=all.indexOf(document.activeElement),step=e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1;
    if(all.length)all[i===-1?0:(i+step+all.length)%all.length].focus();return;
  }
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();if(e.repeat)return;
    const target=document.activeElement;
    const current=all.includes(target)?target:(fight?dialog.querySelector('.qr-console button:enabled'):null);
    current?.click();return;
  }
  if(!e.repeat&&/^[1-9]$/.test(e.key)){
    e.preventDefault();
    const buttons=dialog.querySelectorAll(fight?'.qr-console button':'.qr-tabs button');
    const b=buttons[+e.key-1];
    if(b?.disabled&&!fight?.busy)host.cue?.('denied');
    else b?.click();
  }
}
function init(h){
  if(dialog?.open)close();
  host=h;if(dialog)return;
  dialog=document.createElement('dialog');dialog.id='qxRoll';dialog.lang='zh-Hant';
  document.body.appendChild(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();escapeMenu();});
  // Disabled buttons do not fire click. Ignore controls locked for the attack animation.
  dialog.addEventListener('pointerdown',e=>{
    if(e.button===0&&!fight?.busy&&e.target.closest('button[data-cmd]:disabled'))host.cue?.('denied');
  },true);
  // Keyboard and pointer preview use the same action description.
  function hint(e){
   if(!fight||fight.busy||fight.phase!=='play')return;
   const tip=dialog.querySelector('.qr-log');if(!tip)return;
   const b=e.target.closest('button[data-cmd]');
   if(tip._button===b)return;
   tip._button=b;
   const mode=b?.dataset.cmd,idx=b?.dataset.arg;
   const aim=mode==='aim',ally=mode==='aid'||mode==='take';
   for(const n of dialog.querySelectorAll('.qr-sight'))n.classList.remove('qr-sight');
   if(aim||ally){
     const cards=dialog.querySelectorAll(aim?'.qr-foe':'.qr-unit');
     cards[+idx]?.classList.add('qr-sight');
     for(const n of dialog.querySelectorAll('.qa-aim,.qr-actions button')){
       if(n.dataset.arg===idx&&['aim','aid','take'].includes(n.dataset.cmd))
         (n.closest('.qr-fighter')||n).classList.add('qr-sight');
     }
   }
   tip.textContent=b?.title||guidance(fight);
  }
  dialog.addEventListener('focusin',hint);
  dialog.addEventListener('pointermove',hint);
  dialog.addEventListener('close',release);
  dialog.addEventListener('click',e=>{
    e.stopPropagation();const b=e.target.closest('button[data-cmd]');
    if(!b||b.disabled)return;
    const {cmd,arg}=b.dataset,keyboard=e.detail===0;
    if(fight)actFight(cmd,arg);else actBook(cmd,arg);
    if(keyboard&&dialog.open&&!fight){
      const same=[...dialog.querySelectorAll('button:enabled')].find(t=>t.dataset.cmd===cmd&&t.dataset.arg===arg);
      (same||dialog.querySelector('.qr-page button:enabled')||dialog.querySelector('.qr-page'))?.focus();
    }
  });
  window.addEventListener('keydown',keyboard,true);
}
function show(label,battle){
  dialog.className=battle?'qr-combat':'qr-menu';
  dialog.setAttribute('aria-label',label);
  host.lock(true);dialog.showModal();dialog.focus({preventScroll:true});
  if(!battle)host.cue?.('open');
}
function close(){
  if(!dialog?.open)return;
  dialog.close();release();
}
function release(){
  // A native close event can arrive after the next overlay has already opened.
  if(dialog.open||(!view&&!fight))return;
  const previous=fight;
  if(previous)clearTimeout(previous.timer);
  dialog.replaceChildren();view=fight=null;
  host.lock(false);
  if(previous)notifyPhase(previous,'end');
  else host.cue?.('close');
  host.refresh();
}
function open(tab='狀態',vendor=''){
  if(!host||fight||dialog.open)return false;
  const alias={包袱:'道具',藥品:'道具',行囊:'道具',裝束:'裝備',武學:'技能'};
  view={member:0,shop:vendor,sell:false,tab:vendor?'交易':tabs.includes(tab)?tab:alias[tab]||'狀態',filter:'全部',target:null,confirm:null,msg:''};
  drawBook();show('行旅卷',false);return true;
}
function shop(type='道具'){return open('交易',String(type).includes('武器')?'武器':'道具');}
function battle(enemy,onWin,onLose){
  if(!host||fight||dialog.open||!enemy)return false;
  fight=encounter(enemy,onWin,onLose);
  fight.areaID=enemy.areaID||state().map;fight.point=enemy.point;
  drawFight(fight);show('交鋒',true);notifyPhase(fight,'start');return true;
}
function previewFolio(mode){
  if(!host?.sample||!['furnace','catalog'].includes(mode))return false;
  const s=data();
  s.gold=8888;s.level=50;s.party.forEach(p=>refill(p,s.level));
  if(mode==='furnace'){
    for(const n of new Set(recipes.flatMap(r=>Object.keys(r[3]))))give(s,n,12);
    if(!open('煉丹'))return false;
    const at=recipes.findIndex(r=>r[4]&&r[4]<=84&&r[1]<=50);
    if(at>=0)actBook('kiln-select',String(at));
  }else{
    if(!open('道具'))return false;
    actBook('codex','1');
  }
  return true;
}
window.RPG=Object.freeze({init,create,previewFolio,open,shop,battle,reward,rest,join,summary});
})();
