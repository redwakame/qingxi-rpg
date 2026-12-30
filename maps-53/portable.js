// 在 file:// 中，WebGL 需要同源像素。只在用到該場景時載入其內嵌圖稿及音訊。
(()=>{
 const pending=new Map(),base=new URL('../',document.baseURI);
 const path=url=>decodeURIComponent(new URL(url,document.baseURI).pathname.slice(base.pathname.length));
 window.qxReceive=(key,url)=>{const row=pending.get(key);if(row){row.ok(url);pending.delete(key)}};
 window.qxPortable=url=>{
  if(/^(data:|blob:)/.test(url))return Promise.resolve(url);
  const key=path(url);
  if(pending.has(key))return pending.get(key).promise;
  const script=document.createElement('script'),row={};
  row.promise=new Promise((ok,fail)=>{row.ok=ok;row.fail=fail});pending.set(key,row);
  script.async=true;script.src=new URL('res/'+key+'.js',base);
  script.onload=script.onerror=()=>{script.remove();if(pending.get(key)===row){pending.delete(key);row.fail(new Error('未載入 '+key))}};
  document.head.appendChild(script);
  return row.promise;
 };
 if(window.THREE){
   THREE.ImageLoader.prototype.load=function(url,loaded,progress,onerror){
     const image=new Image(),manager=this.manager;
     const src=manager.resolveURL((this.path||'')+url);
     manager.itemStart(src);
     image.onload=()=>{loaded?.(image);manager.itemEnd(src)};
     image.onerror=e=>{onerror?.(e);manager.itemError(src);manager.itemEnd(src)};
     qxPortable(src).then(value=>image.src=value).catch(image.onerror);return image
   }
 }
})();
