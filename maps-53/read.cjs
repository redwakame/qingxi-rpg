const fs=require('fs');process.chdir(__dirname+'/journey');
const code=['../willow/scale','../willow/nav','atlas','survey','widths','roads','trade','placements','patrols','stories','alias','west','north','east','paths-v11','encounters','arena'].map(f=>fs.readFileSync(f+'.js','utf8')).join(';\n');
module.exports=new Function('window',code+';return {Atlas,Roads,Sites,Patrols,Town,Trails,Widths,QEncounter,...window} ')({});
