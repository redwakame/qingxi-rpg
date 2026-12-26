void Scene::moon(){
 if(formed<.001f)return;
 F r=px*width*.225f;
 V C=proj(mc);F cy=C.y;
 for(int y=max(0,int(cy-r*1.25));y<=min(H-1,int(cy+r*1.25));y++){
  F Y=(cy-y)/r;
  for(int x=max(0,int(C.x-r*1.25));x<=min(W-1,int(C.x+r*1.25));x++){
    F X=(x-C.x)/r,A=1-sqrtf(X*X+Y*Y),B=sqrtf(sq(X+.385f)+sq(Y-.412f))-.95f;
    F D=min(A,B);
    if(D<-.23f)continue;
    V col=V{55,112,149}*(.76f+Y*.52f+noise(14*Y)*.24f);
    blend(x,y,col,formed*s(-.015f,.024f,D));
    add(x,y,ice*((.20f*ga(D*10)+.14f*ga(D*5.2f)+.66f*ga(D*130))*formed*s(-.23f,-.045f,D)));
  }
 }
}
void Scene::landscape(){
 if(formed<.001f)return;
 V C=proj(mc);F r=px*width*.225f;
 F keep=band(282,308,339,359,f);
 for(int x=int(C.x-r*1.1f);x<=int(C.x+r*1.1f);x++){
  F X=(x-C.x)/r;
  F mount[4]={};
  for(int i=0;i<4;i++){
    F u=X*1.73f+i*7.8f;
    F hill=.69f*noise(u*4)+.13f*noise(u*15)+.067f*noise(u*51)+.018f*noise(u*174)+.009f*noise(u*421);
    mount[i]=-.564f-i*.085f+(.17f+.50f*s(-.1f,.49f,X))*hill+.31f*ga((X-.72f)*6.f);
  }
  for(int y=max(0,int(C.y-r*1.2f));y<min(H,int(C.y+r*1.2f));y++){
   F Y=(C.y-y)/r,A=1-sqrtf(X*X+Y*Y),B=sqrtf(sq(X+.385f)+sq(Y-.412f))-.95f;
   F D=min(A,B);
   if(D<-.04f)continue;
   F vis=keep*s(-.012f,.045f,D);
   F wave=sin(12*X+8*Y+2.4f*t);
   F m=0;
   V color=V{50,111,154}*(1.1f+Y*.47f+.12f*wave);
   color+=V{79,93,86}*ga((Y+.404f)*4);
   if(Y>-.66f){
    for(int i=0;i<4;i++){
     F dy=mount[i]-Y;
     if(dy<0)continue;
     color=mix(V{63,116,152},V{9,32,58},i/3.f)+V{81,109,127}*(min(.68f,dy*2.9f));
     color+=V{245,199,115}*(.85f*ga(dy*161.f));
     m=.65f;
    }
    if(m==0)color+=ice*(.19f*ga(26*(Y+.31f+.052f*sin(8*X))));
   }else{
    F b=Y*110.f+.46f*noise(X*5);
    F ripple=noise(b);
    F line=ga((frac(b)-.43f)*11)*s(.45f,.88f,noise(X*6+floorf(b)*14.8f+.35f*t));
    color=V{22,71,102}*(.48f+ripple*.84f)+ice*(line*.76f+ga((Y+.66f)*340)*.86f);
    color+=gold*(line*ga((X-.21f)*8)*.84f);
    m=.45f;
   }
   blend(x,y,color,vis*(.3f+.64f*m));
   F tint=ga(D*150)*.77f+ga(D*28)*.28f+ga(D*5)*.075f;
   add(x,y,(A>B?V{255,214,140}:ice)*(tint*formed));
  }
 }
 for(int i=0;i<142;i++){
  F a=-2.75f+3.94f*randf(i+4311);V d{cosf(a),sinf(a),0};
  V h=C+V{d.x,-d.y,0}*(r*(.968f+.091f*randf(i*173)));
  if(sq((h.x-C.x)/r+.385f)+sq((C.y-h.y)/r-.412f)<.89f)continue;
  F luminance=ga(4.7f*sin(f*.048f+i*17.f))*formed;
  if(i%7==0)star(h,W*.023f,i%5?ice:gold,luminance,-.33f);
  else glow(h,W*.0021f,white*luminance);
 }
}
