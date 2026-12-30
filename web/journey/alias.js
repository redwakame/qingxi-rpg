// The display string belongs to the current scene. Resolving the art must never
// reveal a name early, or leak a different chapter's actor into this chapter.
window.CAST_ALIAS=Object.freeze({
  '長風':'沈長風', '攔轎姑娘':'唐紫鈴', '紫鈴':'唐紫鈴','女大夫':'蘇晚晴','晚晴':'蘇晚晴',
  '秋霜':'葉秋霜','守關女將':'葉秋霜','白狼':'白夜','阿豆和救人的白狼':'阿豆',
  '小滿的聲音':'小滿','小滿的判詞':'小滿','送件的腳夫':'腳夫','河心的酒席':'段篙',
  '杜家的山茶籽':'杜家阿婆','雙燕藍帕':'小姑娘','石壁後的男人':'阿慶','守洞人':'阿慶',
  '齊嫂':'媒婆齊嫂','新娘':'春桃','樊春桃':'春桃','老兵':'值哨老兵',
  '康小弦':'小弦','學徒青苗':'青苗'
});
// A shared job title is not a character identifier. For example the woman at
// the wedding banquet never uses the standee of Chun Tao from the sedan.
window.CAST_SCENE=Object.freeze({
  3:{腳夫:'湖港腳夫',船工:'湖港船工',孩子:'湖港男孩',婦人:'湖港婦人',挑夫:'湖港挑夫'},
  4:{孩子:'看戲的孩子',小姑娘:'石灣小姑娘'},
  5:{孩子:'換糖的男孩'},
  6:{刀客:'奪牌刀客',姊姊:'阿緬的姊姊',新娘:'阿松的新娘'},
  9:{腳夫:'京中腳夫'},
  12:{姊姊:'合唱的姊姊'}
});
