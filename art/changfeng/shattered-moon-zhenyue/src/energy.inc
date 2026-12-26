void Scene::effects(){
 auto on=[&](F x,F y,F z=.057f){return proj(base(steel(x,y,z)));};
 V tip=on(10.45f,0),guard=on(-.05f,0,.297f);
 auto lightning=[&](V a,V b,F lum,int n){
  V v=b-a;v.z=0;
  F len=sqrtf(dot(v,v));if(len>W*.117f||len<2)return;
  V ortho{-v.y,v.x,0},prev=a;
  for(int i=1;i<=8;i++){
   F k=i*.125f;V p=a+v*k+ortho*((randf(n*31+i+f*17)-.5f)*(.074f+.20f*sinf(pi*k)));
   if(i==8)p=b;
   line(prev,p,W*.00181f,V{44,83,224},lum*.36f);
   line(prev,p,W*.00052f,V{174,213,255},lum*1.27f);prev=p;
  }
 };
 if(f<117){
  // Highlight only selected primary boundaries. Branches stay on adjacent cut surfaces.
  for(int i=0;i<353;i++){
   auto &P=seam[i];
   if(i<349&&randf(i+649)<.69f)continue;
   for(int k=0;k<P.size();k++){
    UV a=P[k],b=P[(k+1)%P.size()];F x=(a.x+b.x)*.5f;
    if(x<2.94f||fabs(a.y-b.y)<.00001f)continue;
    F open=61+46.5f*(1-sat((x-.83f)/9.62f));
    if(f>open+7)continue;
    V A=on(a.x,a.y),B=on(b.x,b.y);
    F p=band(5,33,open-4,open+1,f);
    F light=ga((f-(18+3.66f*x))*.24f);
    if(p>0)line(A,B,W*.00030,V{2,8,19},.86f*p,1);
    if(light>.002)line(A,B,W*.00041,ice,light*.97f);
    if(abs(f-open)<4&&randf(i*48+k)>.59f)lightning(A,B,1-abs(f-open)*.25f,i);
   }
  }
  if(f<64){
   F q=10.45f*sat((f-3)/54.f);
   star(on(q,-.385f),W*(.016f+.016f*sat(q*.1f)),ice,.51f*s(1,12,f)*s(61,55,f),-.32f);
   star(tip,W*.061f,white,ga((f-57.5f)*.45f),-.62f);
   for(int i=0;i<150;i++){
     F x=i*.069665f;
     line(on(x,-.39f,0),on(x+.069665f,-.39f,0),W*.00049f,white,(.70f+.85f*ga((x-q)*2))*s(61,48,f));
   }
  }
 }
 if(f>=61&&f<120){
  for(int j=1;j<1001;j+=5){
    Cell &a=cells[j];F x=a.base.x;
    F r=61+46.5f*(1-sat((x-.83f)/9.62f));
    if(abs(f-r-4)>3||randf(a.id*7)<.44f)continue;
    Draw g=transform(a);V A=proj(g.pos),B=on(x-.044f,a.base.y);
    lightning(A,B,.81f,a.id);glow(B,.008f*W,ice*.84f);
  }
 }
 if(f>=117&&f<=258){
  for(int i=997;i<=999;i++){
   Cell &a=cells[i];Draw g=transform(a);
   auto fix=[&](F x,F y,F h){return proj(g.pos+g.m*(steel(x,y,h)-a.rest));};
   if(a.tag==1){
    F phi=1.05f+(f-218)*.041f;
    V p=fix(2.32f+.268f*cosf(phi),.04f+.268f*sinf(phi),.057f);
    star(p,.062f*W,gold,.96f*ga((f-218)*.33f),-.23f);
    glow(fix(2.32f,.04f,.061f),W*.13f,ice*(.05f*ga((f-212)*.12f)));
   }else{
    int at=a.tag==2?146:170;
    UV e=a.uv[0];
    star(fix(e.x,e.y,.032f),W*.026f,ice,.80f*ga((f-at+6)*.42f),-.27f);
   }
  }
 }
 if(f>337&&f<446){
  star(on(.53f,0),.047f*W,gold,ga((f-346)*.21f)*1.11f,-.216f);
  F u=ga((f-410)*.36f);
  star(on(2.46f,.262f),.037f*W,gold,u*1.4f,-.33f);
  if(u>.01f)glow(on(2.32f,.04f),.043f*W,gold*(.33f*u));
  if(f<437)for(int i=0;i<36;i++){
   F x=.78f+9.52f*randf(17*i+74),y=(i%2?1:-1)*(.08f+.3f*randf(i*913));
   F v=f-(355+8.33f*x);
   if(abs(v)>3.5f)continue;
   V p=on(x,y);star(p,W*.012f,ice,.48f*ga(v*.48f),-.61f);
   lightning(on(x-.095f,y-.04f),on(x+.083f,y+.064f),.46f,i);
  }
  if(f>=419&&f<440){
   F p=band(419,429,435,440,f);
   for(int i=0;i<6;i++){
    F sign=i%2?-1:1;
    V a=on(8.42f+i/2*.58f,sign*.25f);
    V b=a+V{(.075f+.197f*(i/2))*px,-sign*px*(.61f+.14f*(i/2)+(i==3?.33f:0.f)),0};
    if((i+f/2)%4<2)lightning(a,b,p*.78f,i*72);
   }
  }
 }
 if(f>=446){
  F g=f-446;
  star(tip,W*(.047f+.067f*flash),white,1.36f*expf(-g*.155f),-.39f);
  glow(tip,.154f*W,ice*(.28f*expf(-g*.144f)),.32f);
  if(f>=457)star(guard,W*.049f,gold,ga((f-457)*.31f)*.95f,.33f);
  for(int i=0;i<315;++i){
   bool second=i>=212;F age=g-(second?11:0)-randf(17*i+97)*(second?4:6);
   F life=11+randf(i+3610)*36;
   if(age<0||age>=life)continue;
   F k=age/life;
   F vel=randf(201*i+41)*.71f+.22f,angle=randf(149*i+891);
   F dir=second?pi-1.35f+angle*2.47f:pi-1.06f+angle*1.31f;
   if(i%12==0)dir=angle*TAU;
   V D=V{cosf(dir),sinf(dir),0}*W*(second?.008f:.016f)*vel;
   V P=second?guard:tip;
   if(!second&&i%4==0)P=on(1.2f+randf(i+4626)*8.3f,randf(i+74)>.50f?.32f:-.30f);
   V start=P+D*(age*(1-.39f*k))+V{0,.000063f*W*age*age,0};
   V col=second?V{240,145,44}:i%7?ice:V{255,211,144};
   F strength=powf(1-k,1.41f)*(.48f+.90f*randf(i+1197));
   line(start,start-D*(.6f+vel*1.14f),W*(.00021f+.00027f*vel),col,strength);
   if(i%3==0)glow(start,.0038f*W,col*(strength*.63f));
  }
 }
}
void Scene::air(){
 if(f<446||f>500)return;
 F t0=(f-446)*.016667f,delay=.055f;
 // Ribbon flow released along the two blade edges. The moving front runs tip to guard.
 for(int side:{-1,1}){
  int num=side>0?49:31;
  for(int j=0;j<num;j++){
   F a=randf(j+187),b=randf(j*153+911),v=randf(j*917+3);
   V prev;F last=0;
   for(int i=0;i<=158;i++){
    F u=i/158.f,x=.04f+10.41f*u;
    F time=t0-delay*(1-u)-b*.036f;
    if(time<=0)continue;
    F p=time/(.43f+v*.44f),g=s(0,.072f,time)*s(1,.24f,p);
    F weight=powf(max(0.f,sinf(pi*u)),.68f);
    F curl=(.24f+.57f*a)*sin(x*.84f+b*4+p*4)+.28f*sin(2.44f*x+b*.57f-p*3)+.083f*sinf(x*7+v*3);
    F lift=(1-expf(-time*5.f))*(side>0?2.38f:1.36f)*(.18f+.93f*a+.25f*curl);
    F rim=(1-u*u*u*u*u)*.345f;
    V origin=steel(x,side*.38f);
    V cur=proj(base(origin+V{-.96f*p*(.44f+b)+.10f*curl*weight,side*(lift*weight+.055f*curl),.21f*sinf(4*u+b*8)}));
    F opacity=g*weight*(.28f+.57f*sq(.5f+.5f*sinf(4.58f*x-12*p+b*6)))*s(.025f,.14f,lift);
    if(last>0&&opacity>.002f){
     V col=mix(V{54,125,252},V{103,62,245},a);
     F w=W*.00056f;
     line(prev,cur,w*(.26f+v*.75f),col,opacity*(j%8==0?.67f:.22f));
     line(prev,cur,w*(5.5f+4*a),col,opacity*.043f);
    }
    prev=cur;last=opacity;
   }
  }
 }
}
