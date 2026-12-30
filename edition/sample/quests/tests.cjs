'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');
const ctx = vm.createContext({});
for (const file of ['../zones.js', 'home.js', '../sidequests/errands.js']) {
  vm.runInContext(readFileSync(resolve(__dirname,file),'utf8'),ctx,{filename:file});
}
const {zones,Homecoming,Errands} = vm.runInContext('({zones,Homecoming,Errands})',ctx);

test('尚未安頓幼貓，不能回報',()=>{
  const s={place:'town',ending:''};
  assert.equal(Homecoming.target(s),null);
  assert.equal(Homecoming.report(s).length,0);
});

for (const ending of ['roof','basket']) {
  test(ending+' 舊存檔在各地均可回鐵舖，回報後不再指路',()=>{
    for (const place of Object.keys(zones)) {
      const s={place,ending};
      const visited=new Set();
      while(s.place!=='town'){
        assert.ok(!visited.has(s.place),'循環指路 '+place);
        visited.add(s.place);
        const link=zones[s.place].spots.find(row=>row[0]===Homecoming.target(s));
        assert.ok(link && ['door','exit'].includes(link[6]),s.place);
        s.place=link[7];
      }
      assert.equal(Homecoming.target(s),'girl');
      assert.ok(zones.town.spots.some(row=>row[0]==='girl'));
      const text=Homecoming.report(s).join('');
      assert.match(text,/小滿\|/);
      assert.match(text,ending==='roof'?/窯頂/:/魚筐/);
      const saved=JSON.parse(JSON.stringify({...s,reported:true,place}));
      assert.equal(Homecoming.target(saved),null);
      assert.equal(Homecoming.report(saved).length,0);
    }
  });
}

for (const route of ['bell','reed']) {
  test('渡口一聲喚 '+route+' 交付後消耗所選物品，回訪不能重領',()=>{
    let s={seen:{},bag:{basket:'青瓷鈴'}};
    let choices;
    const ui={tell(){},update(){},speak(lines,options){choices=options;}};
    const interact=id=>{choices=undefined;return Errands.interact(id,s,ui)};
    interact('boat');
    choices[1][1]();
    assert.equal(s.seen.crossing,undefined);
    interact('boat');
    choices[0][1]();
    assert.equal(s.seen.crossing,'asked');
    interact('aunt');
    assert.equal(s.seen.crossing,'ready');
    interact('boat');
    const opt=choices.find(([label])=>(route==='bell'?/青瓷鈴/:/吹/).test(label));
    assert.ok(opt);
    opt[1]();
    assert.equal(s.seen.crossing,route);
    assert.equal(s.bag.knot,'段家紅繩結');
    assert.ok(!s.bag[route==='bell'?'basket':'whistle']);
    assert.ok(s.bag[route==='bell'?'whistle':'basket']);
    assert.match(Errands.journal(s)[0],route==='bell'?/鈴響/:/哨聲/);
    delete s.bag.knot;
    s=JSON.parse(JSON.stringify(s));
    interact('boat');
    assert.equal(choices,undefined);
    assert.equal(interact('aunt'),false);
    if (route==='bell') assert.equal(interact('basket'),true);
    assert.ok(!s.bag.knot);
    assert.ok(!s.bag[route==='bell'?'basket':'whistle']);
  });
}

for (const ask of [true,false])test('山茶籽、紫蘇與回訪 '+(ask?'先打聽':'先種下'),()=>{
 const Camellia=vm.runInContext('Camellia',ctx);
 let choices,done;
 const ui={tell(){},update(){},speak(lines,c,d){choices=c;done=d}};
 const s={bag:{cedar:'山茶籽'},seen:{cedar:true}};
 const act=id=>Camellia.interact(id,s,ui);
 if(ask)assert.ok(act('guard'));
 assert.ok(act('garden'));choices[1][1]();
 assert.equal(s.bag.cedar,'山茶籽');assert.equal(s.bag.garden,'紫蘇葉');
 act('garden');choices[0][1]();assert.equal(s.bag.cedar,undefined);
 assert.match(Camellia.note(s),/杜護林/);
 assert.ok(act('cedar'));assert.equal(s.bag.cedar,undefined);
 act('guard');done();assert.ok(s.seen.answered);assert.match(Camellia.note(s),/出門/);
});

test('先遇糯米或小滿都能抵達冷窯，點燈後不再催玩家回去',()=>{
 vm.runInContext(readFileSync(resolve(__dirname,'../events.js'),'utf8'),ctx);
 const task=vm.runInContext('task',ctx);
 for(const first of ['cat','girl']){
  const s={place:'town',seen:{[first]:true}};
  const second=task(s)[0];assert.equal(second,first==='girl'?'cat':'girl');
  s.seen[second]=true;assert.equal(task(s)[0],'nest');
  s.ending='roof';assert.equal(task(s)[0],'girl');
  s.reported=true;
  for(const zone of Object.keys(zones)){s.place=zone;assert.equal(task(s)[0],null)}
 }
});
