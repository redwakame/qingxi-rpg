'use strict';
// Validate final surveyed paths, not only chapter names and map links.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f+'.js','utf8');
const [A,R,S,W,assets,P]=vm.runInNewContext(
 ['../../edition/scale-walk/scale','../../edition/scale-walk/nav','atlas','survey','widths','roads','trade','placements','patrols','alias','art-list','stories'].map(read).join('\n;\n')+'\n;[Atlas,Roads,Sites,window,Assets,Patrols]',{window:{}}
);
const steps=[...W.STORIES,...W.FOLK.map(f=>({ch:f.ch,id:'閒談',kind:'街坊',steps:[{...f,target:f.name,action:'talk'}]}))];
const mast=ch=>steps.find(q=>q.id==='main'+ch);
const joins={'main2@4':'唐紫鈴','main5@1':'蘇晚晴','main6@2':'葉秋霜'};
const game=read('game');
for(const [key,name] of Object.entries(joins))assert(game.includes("'"+key+"':'"+name+"'"));
assert.match(JSON.stringify(mast(2).steps[4].lines),/我叫唐紫鈴/);
assert(mast(5).steps[1].lines.some(([who,line])=>who==='晚晴'&&line.includes('若黎師傅肯讓我進夢，你們能陪我一程嗎')));
assert(mast(5).steps[1].lines.some(([who,line])=>who==='長風'&&line.includes('一道進去，一道出來')));
assert.match(JSON.stringify(mast(6).steps[2].lines),/我陪你們去追/);
assert(!JSON.stringify(mast(5).steps[2].lines).includes('醒來後'));
assert.match(JSON.stringify(mast(5).steps[3].lines),/醒來後/);
for(const q of W.STORIES){
 const lines=q.steps.flatMap(s=>[s.lines,...(s.choices||[]).map(c=>c.lines)]).flat();
 if(q.ch<=6)for(const [name,phrase] of lines){
   let depth=0;
   for(const c of phrase){if(c==='「')depth++;if(c==='」')depth--;assert(depth>=0,q.id+name+phrase)}
   assert(!depth,q.id+name+phrase)
 }
 if(q.kind==='主線'||q.ch>6)continue;
 if(q.ch===1&&lines.some(([n])=>['小滿','阿豆','周遠','白夜'].includes(n)))assert(q.minMain>=11,q.id);
 if(q.ch===2&&lines.some(([n])=>n==='紫鈴'))assert(q.minMain>=5,q.id);
 if(q.ch===3&&lines.some(([n])=>n==='晚晴'))assert(q.minMain>=5,q.id);
 if(q.ch===5&&lines.some(([n])=>n==='晚晴'))assert(q.minMain>=2,q.id);
 if(q.ch===6&&lines.some(([n])=>n==='秋霜'))assert(q.minMain>=3,q.id);
}
const header=['章','編號','順序','圖','地標','名稱','類型','x/m','z/m','樓層','與常駐物件最短距離/m','絕技','掉落','入隊'];
const rows=[header],finds=new Set,battles=[];let patrol=0;
for(const q of steps)for(const [i,e] of q.steps.entries()){
 const m=A.locate(q.ch,e.at),net=R.network(m),p=S.spot(m,e.at,e.target),area=net.from(m.places[e.at]),id=q.id+'@'+i+' '+e.target;
 assert(net.valid(p.x,p.z,p.f),id);
 assert(net.path(p,area)&&net.path(area,p),id);
 for(const link of m.links){
   const gate=net.from(link.p);
   assert(net.path(p,gate)&&net.path(gate,p),id+' ⇆ '+link.to)
 }
 const nearest=Math.min(...S.stash(m).filter(r=>r.at.f===p.f&&r.title!==e.target).map(r=>R.dist(r.at,p)));
 assert(nearest>=1.5,id+' '+nearest+'m');
 let enemy;
 if(['fight','boss'].includes(e.action)){
    enemy=m.enemies.find(a=>a.name===e.target);
    assert(enemy?.skill&&enemy.loot,id);
    assert(fs.existsSync('foes/'+e.target+'.webp')&&assets.foes.includes(e.target),id);
    if(q.kind==='主線')battles.push([m.id,e.target,enemy.skill]);
 }
 if(e.action==='find'){finds.add(e.target);assert(assets.evidence.includes(e.target),id)}
 if(q.id==='閒談'&&P.beats[e.name]){let route=P.plan(m,e);if(!route)console.warn('檢查巡行',m.id,e.name);else patrol++}
 rows.push([q.ch,q.id,i+1,m.id,e.at,e.target,e.action,p.x.toFixed(3),p.z.toFixed(3),p.f+1,Number.isFinite(nearest)?nearest.toFixed(3):'另層',enemy?.skill||'',enemy?.loot||'',joins[q.id+'@'+i]||'']);
}
assert.equal(finds.size,57);assert.equal(battles.length,12);
console.log(rows.length-1,'anchors',finds.size,'evidence',patrol,'patrols',battles);
fs.writeFileSync('audit/anchors.csv','\ufeff'+rows.map(r=>r.map(a=>'"'+String(a).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n');
