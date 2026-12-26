// Shattered Moon / Zhenyue • deterministic 60 Hz cinematic.
// Right-handed blade frame. The blade and every piece have an immutable object-space UV and two steel faces.
#include <bits/stdc++.h>
#include <omp.h>
using namespace std;
using F=float;
const F pi=M_PI,TAU=M_PI*2;
inline F sat(F a){return max(0.f,min(1.f,a));}
inline F sq(F a){return a*a;}
inline F ga(F a){a*=a;return a>10?0:expf(-a);}
inline F sm(F a){a=sat(a);return a*a*(3-2*a);}
inline F s(F a,F b,F x){return sm((x-a)/(b-a));}
inline F band(F a,F b,F d,F e,F x){return s(a,b,x)*s(e,d,x);}
inline F randf(unsigned i){i^=i>>16;i*=0x7feb352d;i^=i>>15;i*=0x846ca68b;i^=i>>16;return (i&0xffffff)*(1.f/16777216);}
inline F frac(F x){return x-floorf(x);}
inline F noise(F x){int i=floorf(x);F t=sm(x-i);return randf(i)*(1-t)+t*randf(i+1);}
struct V{F x=0,y=0,z=0; V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};} V operator-(V a)const{return{x-a.x,y-a.y,z-a.z};}
 V operator-()const{return{-x,-y,-z};}V operator*(F q)const{return{x*q,y*q,z*q};}V operator/(F q)const{return (*this)*(1/q);}V operator*(V a)const{return{x*a.x,y*a.y,z*a.z};}
 void operator+=(V a){x+=a.x;y+=a.y;z+=a.z;}};
inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline V norm(V a){return a/sqrtf(dot(a,a)+1e-16f);}
template<class A> inline A mix(A a,A b,F t){return a+(b-a)*t;}
struct M{
 V u={1,0,0},v={0,1,0},w={0,0,1};
 V operator*(V a)const{return u*a.x+v*a.y+w*a.z;}
 M operator*(M a)const{return{*this*a.u,*this*a.v,*this*a.w};}
};
M rx(F x){F a=cosf(x),b=sinf(x);return{{1,0,0},{0,a,b},{0,-b,a}};}
M ry(F x){F a=cosf(x),b=sinf(x);return{{a,0,-b},{0,1,0},{b,0,a}};}
M rz(F x){F a=cosf(x),b=sinf(x);return{{a,b,0},{-b,a,0},{0,0,1}};}
struct UV{F x,y;};
struct Cell{int tag,id,n;UV group,base;F area;vector<UV> uv; V rest,moon; F angle;};
struct HV{V p,n;F id;};
vector<Cell> cells;
vector<vector<UV>> seam;
vector<HV> hilt;
unsigned char disk[1024*1024],root[3072*768],sky[2880*1620*3];
int W,H;
V steel(F x,F y,F z=0){
 F u=sat((x-8.97f)/1.48f);
 F curve=.0047f*x*x+.00218f*powf(max(0.f,x-4.8f),3);
 F thickness=(1-.10f*s(0,4,x)+.043f*s(4,8,x))*(1-u*u*.89f-u*u*u*u*.109f);
 return{x,curve+.345f*u*u+.083f*u*u*u+y*thickness,z};
}
V steel(UV p,F z=0){return steel(p.x,p.y,z);}
F thick(F x,F y){return (.041f-.008f*sat(x/10.45f))*(.24f+.76f*sat((y+.39f)*6.5f))*(1-.85f*s(9.84,10.45,x));}
void readfile(const char* name,void *addr,size_t size){ifstream file(name,ios::binary);if(!file.read((char*)addr,size))throw runtime_error(name);}
void init(){
 ifstream fil("blade.bin",ios::binary);
 for(int i=0;i<=1000;i++){
  Cell a;fil.read((char*)&a.tag,12);fil.read((char*)&a.group,20);a.uv.resize(a.n);fil.read((char*)a.uv.data(),8*a.n);a.rest=steel(a.base);
  // Polar-area distribution within a crescent, intersected outer and displaced inner disks.
  F ang,r;int j=0;
  do{int k=9834+i*277+j*3;ang=TAU*randf(k);r=sqrtf(randf(k+1));j++;}while(sq(r*cosf(ang)+.385f)+sq(r*sinf(ang)-.412f)<.9025f);
  if(a.tag==1)ang=-.84,r=.743;
  if(a.tag==2)ang=-2.095,r=.840;
  if(a.tag==3)ang=.457,r=.822;
  a.moon={r*cosf(ang),r*sinf(ang),randf(i*997+7)-.5f};a.angle=ang;
  cells.push_back(a);
 }
 for(int j=0;j<353;j++){int n=0;fil.read((char*)&n,4);vector<UV> v(n);fil.read((char*)v.data(),8*n);seam.push_back(v);}
 if(!fil)throw runtime_error("blade.bin");
 ifstream hf("hilt.bin",ios::binary|ios::ate);if(!hf)throw runtime_error("hilt.bin");{hilt.resize(hf.tellg()/28);hf.seekg(0);hf.read((char*)hilt.data(),28*hilt.size());}
 cerr<<hilt.size()/3<<" grip triangles | "<<cells.size()-1<<" fragments\n";
 readfile("disk.bin",disk,sizeof disk);readfile("root.bin",root,sizeof root);
 readfile("sky.rgb",sky,sizeof sky);
}
const V ice{144,208,253},white{245,250,255},gold{255,194,103};
struct Vert{V p,attr;};
struct Draw{M m;V pos;F light=1,open=0;int tag=-1;V uvcenter;};
struct Scene{
 vector<V> rgb;vector<F> Z;
 int f;F t,width,dist,px,theta,roll,recall,formed,lit,flash,after,brake;
 V cam;M R;V look,mc;
 Scene():rgb(W*H),Z(W*H){}
 void camera(int idx){
 f=idx;t=f/60.f;after=max(0,f-446)/60.f;
 flash=f<446?0:expf(-after*29);
 F a=s(54,121,f),k=s(112,177,f),b=s(177,237,f),pull=s(244,298,f),d=s(335,372,f),e=s(374,430,f),rest=s(435,445,f);
 F impulse=f<446?0:(sin(45*after)*exp(-10*after)*s(.69f,.42f,after));
 F sh=f<446?0:band(445,449,449,481,f),wave=f<457?0:sin((f-457)*.7f)*expf(-.16f*(f-457));
 width=14.96f-6.82f*a+.82f*k-1.7f*b+4.02f*pull-6.86f*d+10.38f*e+.57f*rest;
 width=mix(width,14.96f,s(457,523,f))-.85f*impulse-.18f*sh;
 F cx=3.37f-1.53f*a+3.25f*k+.43f*b+.09f*pull-3.83f*d+1.59f*e;
 cx+=1.44f*band(129,167,238,293,f);
 F cy=.543f-.38f*a+.36f*k+.25f*b-.46f*pull-.22f*d+.443f*e;
 theta=.261f+.062f*a-.077f*k+.05f*b-.096f*pull+.008f*d+.053f*e+.037f*impulse+.012f*sh-.007f*wave;
 roll=.044f+.093f*sin(t*2.85f)*s(503,429,f)+.17f*a-.29f*k+.25f*pull-.136f*d+.045f*impulse;
 F yaw=.033f*sin(t*2.23f)*s(510,419,f)-.074f*a+.16f*k-.06f*pull-.026f*d;
 // Return the nodal point and attitude to the opening pose.
 F settle=s(482,528,f);
 cx=mix(cx,3.37f,settle);cy=mix(cy,.543f,settle);
 theta=mix(theta,.261f,settle);roll=mix(roll,.044f,settle);yaw*=1-settle;
 R=rz(theta)*ry(yaw)*rx(roll);
 look={cx,cy-.09f*impulse+.019f*wave,0};cam=-(R*look);
 dist=width*1.41f;px=W/width;
 formed=band(265,295,341,377,f);recall=band(338,348,395,433,f);
 lit=.18f+.82f*s(0,34,f);brake=band(435,442,445,447,f);
 mc={width*.032f,width*.002f,0};fill(Z.begin(),Z.end(),-999.f);
 }
 V base(V p)const{return R*p+cam;}
 V proj(V p)const{F z=dist/(dist-p.z);return{W*.5f+p.x*px*z,H*.5f-p.y*px*z,p.z*z};}
 V screen(F x,F y,F z)const{return{(x-.5f)*width*(1-z/dist),(.5f-y)*width*.5625f*(1-z/dist),z};}
 inline void blend(int x,int y,V col,F a){if((unsigned)x<W&&(unsigned)y<H){V&q=rgb[y*W+x];q=mix(q,col,sat(a));}}
 inline void add(int x,int y,V col){if((unsigned)x<W&&(unsigned)y<H)rgb[y*W+x]+=col;}
 void line(V a,V b,F w,V col,F energy=1,int mode=0){
   if(energy<=.001f)return;
   F dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;
   int x0=max(0,int(min(a.x,b.x)-w-1)),y0=max(0,int(min(a.y,b.y)-w-1)),x1=min(W-1,int(max(a.x,b.x)+w+1)),y1=min(H-1,int(max(a.y,b.y)+w+1));
   if(x0>x1||y0>y1)return;
   if((x1-x0)*(y1-y0)>3000&&l2>1600){V m=(a+b)*.5;line(a,m,w,col,energy,mode);line(m,b,w,col,energy,mode);return;}
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
     F u=sat(((x-a.x)*dx+(y-a.y)*dy)/(l2+1e-5f)),d=sq(a.x+u*dx-x)+sq(a.y+u*dy-y);
     if(d>sq(w+.8f))continue;
     F o=sat(w+.63f-sqrtf(d))*energy;
     if(mode==0)add(x,y,col*o);else blend(x,y,col,o);
   }
 }
 void glow(V p,F r,V col,F ratio=1){
   if(r<.3f)return;
   for(int y=max(0,int(p.y-r*ratio));y<=min(H-1,int(p.y+r*ratio));y++){
    F yq=sq((y-p.y)/(r*ratio));
    for(int x=max(0,int(p.x-r));x<=min(W-1,int(p.x+r));x++){F a=1-yq-sq((x-p.x)/r);if(a>0)add(x,y,col*(a*a*a));}
   }
 }
 void star(V p,F r,V col,F gain,F a=0){
  if(gain<.001f)return;
  glow(p,r*.66f,col*(gain*.33f));glow(p,r*.16f,col*(gain*1.22f));glow(p,r*1.5f,col*(gain*.22f),.026f);
  for(int j=0;j<8;j++){F h=a+j*pi/4.f,L=r*(j%2?.28f:j%4?.62f:1.0f);V d{cosf(h)*L,sinf(h)*L,0};
   for(int i=0;i<8;i++)line(p+d*(i/8.f),p+d*((i+1)/8.f),max(.24f,(8-i)*.000142f*W),col,gain*sq(1-i/8.f));}
 }
 void landscape();void background();void effects();void moon();void air();
 V material(V n,int id,F x,F y);
 V polish(Draw &g,F x,F y,F edge,int side);
 void tri(Vert a,Vert b,Vert d,Draw &g,int kind,int side=0,V flat={});
 Draw transform(Cell &a);
 void piece(Cell &a,Draw &g);
 void render(int idx,unsigned char* out);
};
V Scene::material(V n,int id,F x,F y){
 n=norm(n);if(n.z<0)n=-n;
 F d=dot(n,V{-.29,.71,.64}),k=dot(n,V{.54,.68,.48});
 F l=.15f+.61f*sat(d)+.18f*sat(-d)+.54f*ga((n.y+.71f)*9)+.21f*ga((n.x-.78f)*17);
 F spec=ga((d-.935f)*25)*.77f+ga((k-.923f)*34)*.54f+.32f*ga((n.y+.33f)*19)+.35f*sq(1-n.z);
 F rough=.92f+.14f*randf(int(x)*8593+int(y)*1777);
 V color;
 if(id==3||id==4){
  color=(id==3?V{12,32,69}:V{34,69,115})*(l+.22f)+V{55,85,124}*(spec*.56f);
 }else if(id==5||id==6){
  color=(id==5?V{31,48,64}:V{14,119,132})*l+V{169,212,234}*spec;
 }else{
  V tint=id==1?V{194,127,49}:id==2?V{251,198,101}:V{115,64,23};
  color=tint*l+V{241,208,142}*(spec*(id==7?.58f:1));
 }
 return color*rough+V{225,175,94}*(ga((f-457)*.4f)*(id==3||id==4?.045f:.35f));
}
V Scene::polish(Draw &g,F x,F y,F edge,int side){
 F nx=g.m.w.x*side,ny=g.m.w.y*side,nz=abs(g.m.w.z);
 F shad=g.light,yy=y+.39f;
 F phase=1.73f*x-2.35f*y+5.6f*ny-3.8f*nx-2.95f*t;
 F grain=noise(yy*1930+noise(x*.95f)*1.4f)-.5f;
 F gl=ga((frac(phase*.158f+.47f)-.5f)*21);
 F dark=ga((frac(phase*.158f-.17f)-.5f)*6.2f);
 F q=x-y*2.36f;
 F beam=ga((q-mix(-1.5f,12.5f,sat(t*.94f)))*1.55f);
 F metal=.63f+.20f*sinf(phase*.92f+.35f)+.16f*gl-.46f*dark+.15f*grain+.032f*sinf(yy*500+3*x);
 metal*=.47f+.53f*nz;
 F grind=yy-.126f-.0071f*sinf(x*19)-.0023f*sinf(x*48);
 if(grind<0)metal=.64f+.26f*cosf(phase*1.1f)+.15f*grain+.13f*ga(220*grind)+.038f*sinf(410*grind);
 if(y>.311f)metal=metal*.32f+.12f+.26f*ga((y-.32f)*404);
 V col=V{179,204,230}*metal+V{14,23,32};
 if(y>.316)col=col*V{.65f,1.f,1.16f};
 F spec=ga((frac(phase*.158f-.038f)-.5f)*51);
 F chr=ga((frac(phase*.158f-.008f)-.5f)*104);
 col+=white*(.59f*spec+.33f*gl+.43f*beam)+gold*(.74f*chr);
 if(x<3.6f){
  F dr=sqrtf(sq(x-2.32f)+sq(y-.04f))/.274f;
  F dam=1-s(1.10,3.70,x+.26f*sinf(y*14)+.13f*sinf(y*25));if(dr<1.025f)dam=1;
  F scan=ga((q-(t-3.19f)*5.12f)*3.26f);
  V steelBlue=V{10,19,33}+V{29,56,78}*(metal*.76f+.27f*spec+.18f*grain)+V{83,114,129}*(scan*.81f);
  col=mix(col,steelBlue,dam*(grind<-.019f?.05f:1.f));
  int i=clamp(int(x*3072/3.6f),0,3071),j=clamp(int((y+.45f)*768/.9f),0,767);
  int m=root[j*3072+i];
  if(dr<.939f&&side==1){
   i=clamp(int(512+(x-2.32f)*512/.274f),0,1023);
   j=clamp(int(512+(y-.04f)*512/.274f),0,1023);
   m=disk[j*1024+i];
  }
  if(m>0){
   const V palette[]={{},{22,54,68},{42,91,114},{118,173,192},{198,227,247},{255,198,97},{170,100,42},{245,248,243}};
   F ringflash=ga((f-410)/2.7f);
   F ping=1.22f*ga((f-346-14*x)*.20f)+ga((f-410)*.29f);
   col=palette[m]*(.59f+metal*.61f+.47f*spec+.47f*scan+.20f*grain);
   if(m==5||m==6)col+=gold*(.16f*gl+ping);
   if(m==7||m==4)col+=ice*(.32f+.8f*ping);
   if(dr<.933f)col+=V{91,126,158}*(.36f*scan+.44f*ringflash);
  }
  if(dr>.923f&&dr<1.024f)col=V{211,145,52}*(.74f+metal*.54f)+gold*(.61f*ga((dr-.96f)*60));
 }
 F open=g.open;
 if(side<0)col=col*.23f+V{6,17,24}+ice*(.26f*gl);
 if(open>0){
  F rim=ga(edge*(g.tag>=1&&g.tag<=3?187.f:512.f));
  col=col*(.67f+.30f*nz)+V{20,51,84}*(1-nz);
  col+=ice*((.49f+.51f*gl)*rim+.26f*sat(1-4*nz));
 }
 F rebound=ga((x-(10.45f-(f-446)*.972f))/.84f)*(f>=446&&f<=460);
 col=col*(lit*(1-.83f*brake)*(1-.57f*band(451,459,466,498,f)*s(-.12f,.31f,y)));
 col=col*shad+ice*(flash*1.06f+rebound*.85f);
 if(g.tag>=4&&open>0)col+=ice*(brake*(.45f*ga(edge*123.f)+.54f*gl+.17f));
 F edgeLight=ga(yy*119.f)+ga((y-.39f)*235.f)*.63f;
 col+=white*(edgeLight*(1.10f+.53f*beam+.42f*rebound)*(.43f+.57f*shad));
 if(f<63)col+=ice*(beam*(.54f*edgeLight+.11f));
 return col;
}
void Scene::tri(Vert a,Vert b,Vert d,Draw&g,int kind,int side,V flat){
 V u=b.p-a.p,v=d.p-a.p;
 F det=u.x*v.y-u.y*v.x;
 if(abs(det)<.002f)return;
 int l=max(0,(int)ceilf(min({a.p.x,b.p.x,d.p.x}))),r=min(W-1,(int)floorf(max({a.p.x,b.p.x,d.p.x})));
 int y0=max(0,(int)ceilf(min({a.p.y,b.p.y,d.p.y}))),y1=min(H-1,(int)floorf(max({a.p.y,b.p.y,d.p.y})));
 if(l>r||y0>y1)return;
 F di=1/det;
 for(int y=y0;y<=y1;y++)for(int x=l;x<=r;x++){
   F X=x-a.p.x,Y=y-a.p.y;
   F h=(v.y*X-v.x*Y)*di,k=(u.x*Y-u.y*X)*di;
   if(h<-.00001f||k<-.00001f||k+h>1.00001f)continue;
   F z=a.p.z+h*u.z+k*v.z;int pos=y*W+x;
   if(z<Z[pos])continue;Z[pos]=z;
   V attr=a.attr+(b.attr-a.attr)*h+(d.attr-a.attr)*k;
   if(kind==0)rgb[pos]=polish(g,attr.x,attr.y,attr.z,side);
   else if(kind==1){
    F e=abs(attr.x);
    F v=.13f+.91f*ga((e-.957f)*20.f)+.20f*ga((e-.75f)*12);
    rgb[pos]=flat*g.light+V{171,208,238}*(v*(.05f+.95f*g.light));
   }else rgb[pos]=material(attr,kind-2,x,y)*lit;
 }
}
void Scene::piece(Cell &a,Draw &g){
 if(g.light<.01f)return;
 UV mid=a.base;
 auto apply=[&](V p){return proj(g.pos+g.m*(p-a.rest));};
 auto vert=[&](UV p,int side,F edge){return Vert{apply(steel(p,side*thick(p.x,p.y))),{p.x,p.y,edge}};};
 for(int side:{-1,1}){
  Vert c=vert(mid,side,0),b=vert(a.uv.back(),side,0),old=vert(a.uv.back(),-side,0);
  UV last=a.uv.back();
  for(UV p:a.uv){
   Vert d=vert(p,side,0);
   F ux=p.x-last.x,uy=p.y-last.y;
   c.attr.z=abs((mid.x-last.x)*uy-(mid.y-last.y)*ux)/sqrtf(ux*ux+uy*uy+1.e-20f);
   tri(c,b,d,g,0,side);
   if(side==1){
    Vert bottom=vert(p,-1,0),B=b,D=d;
    B.attr=D.attr={1,0,0};old.attr=bottom.attr={-1,0,0};
    V N=norm(g.m*V{uy,-ux,0});
    V k=V{6,11,17}+V{32,42,58}*(sq(N.y+.11f)*.78f);
    tri(B,D,old,g,1,1,k);tri(D,old,bottom,g,1,1,k);
    old=bottom;
   }
   b=d;last=p;
  }
 }
 if(a.tag==1){
  // The bezel is an actual round-section gold wire, carried rigidly on this fragment.
  int n=px>192?148:84,m=10;
  for(int i=0;i<n;i++){
   Vert z0,z1;
   for(int j=0;j<=m;j++){
    auto point=[&](int k){
     F u=k*TAU/n,v=j*TAU/m,r=.267f+.0134f*cosf(v);
     V p=steel(2.32f+r*cosf(u),.04f+r*sinf(u),.042f+.014f*sinf(v));
     V normal{cosf(u)*cosf(v),sinf(u)*cosf(v),sinf(v)};
     return Vert{apply(p),g.m*normal};
    };
    Vert q=point(i),r=point(i+1);
    if(j){tri(z0,q,z1,g,4);tri(z1,q,r,g,4);}z0=q;z1=r;
   }
  }
 }
}
// Choreography. Coordinates are computed from the frame index, never integrated,
// so the locked pose at 446 is bit-for-bit the rest assembly in object space.
Draw Scene::transform(Cell &a){
 int id=a.id,tag=a.tag,ix=&a-cells.data();
 Draw g;g.pos=base(a.rest);g.m=R;g.tag=tag;
 if(tag<0||f<=60||f>=446)return g;
 F x=a.group.x,y=a.group.y;
 F u=sat((x-.83f)/9.62f),front=(1-u)*46.5f;
 F start=61+front+3.1f*(1-sat(abs(y)*2.63f))+randf(id*95)*2.1f;
 if(tag==4)start=60.86;
 F depart=f-start;if(depart<=0)return g;
 bool big=tag>0&&tag<4;
 F land=363+68*u+randf(ix*983)*5;
 if(tag==1)land=410;
 if(tag==2)land=394;
 if(tag==3)land=414;
 if(tag>=5)land=414+9*randf(id*747);
 if(tag==4)land=423;
 F block=0;
 if(tag>=5||tag==4){
  int k=(tag-5)/2;
  F lock=tag==4?446:440+k*2+(tag%2==0?1:0);
  block=1-s(lock-(tag==4?5:4.6f),lock,f);
  if(tag==4)block=1-s(441.6f,446.6f,f);
  V offset;
  if(tag==4)offset=V{.256f,-2.095f,.15f};
  else offset={.075f+.197f*k,(tag%2?-.69f:.80f)*(1+.165f*k+(k==1?(tag%2?.55f:.115f):0.f)),.08f*(1-k)};
  V center=tag==4?a.rest:steel(8.58f+.545f*k,tag%2?-.18f:.2f);
  M tilt=rz((tag==4?-.28f:(tag%2?-.085f:.067f))*block)*rx((tag%2?.56f:-.52f)*block);
  g.pos=base(center)+tilt*(base(a.rest)-base(center))+offset*block;
  g.m=tilt*R;
 }
 if(f>=land){g.open=block;g.light=1;return g;}
 F split=s(6,28,depart),side=a.group.y+(randf(id*481)-.5f)*.22f>0?1:-1;
 F ret=s(max(346.f+randf(ix*13)*5,land-(50+38*randf(ix*4))),land,f);
 F wind=randf(ix*131+7),far=randf(ix*51+10),sel=randf(ix*901+2);
 F w=s(107,169,f),rise=s(80,131,f);
 // Start as rigid primary shards, then fork into two streams with a protected central corridor.
 F path=frac(.085f+(f-130)*.0011f+wind*.77f);
 F sx=mix(.45f+u*.49f,.1f+path*.96f,w)+.045f*sinf(t*3+ix);
 F sy=.50f-side*(.165f+.342f*sel+.056f*sinf(f*.044f+id+wind*11));
 sy+=.042f*cosf(f*.052f+ix)*rise;
 F depth=(far-.80f)*dist*1.25f;
 V drift=screen(sx,sy,depth);
 F moonTime=s(250+12*wind,286+9*sel,f);
 V place=mc+V{a.moon.x*width*.225f,a.moon.y*width*.225f,a.moon.z*(big?.04f:.31f)};
 place.y+=.01f*sinf(t*5+ix);place.x+=.012f*cosf(t*3+ix);
 F carve=moonTime;
 F zangle=3.14f*sinf(ix*.37f+side*t*(1.1f+2.5f*wind));
 F xangle=2.68f*cosf(sel*9+t*(3.9f*wind+2.6f)),yangle=sin(f*.032f+ix)*.94f;
 F glare=ga((sin(f*.046f+ix*8.87f)+.04f)*7);
 F lv=(.105f+.53f*far*far+.30f*glare)*(.88f+.16f*cosf(wind*24+t));
 if(big){
   // Rigid close passes. Distance, not dilation, controls the magnification.
   auto hero=[&](F sx,F sy,F wid,F ang,F ax,F dl,F lead,F aLen){
    F Z=dist*(1-aLen/(width*wid));
    V p=screen(sx,sy,Z);
    drift=mix(drift,p,lead);
    zangle=mix(zangle,ang,lead);xangle=mix(xangle,ax,lead);yangle=mix(yangle,dl,lead);lv=mix(lv,1.f,lead);
   };
   if(tag==2){
    F lead=band(112,128,162,184,f),p=(f-146)/37.f;
    hero(.484f-p*.589f,.453f+.324f*p,.234f+.359f*ga((f-146)/15.f),.262f-.21f*p,
      pi*.5f+.098f*(f-145.9f)-.000085f*powf(clamp(f-146,-20,20),3),-.043f,lead,2);
   }else if(tag==3){
    F lead=band(145,155,184,201,f),p=(f-170)/33.f;
    hero(.531f+p*.65f,.561f-.41f*p,.253f+.286f*ga((f-170)/15.f),-.30f+.18f*p,
       -pi*.5f-.092f*(f-169.87f)+.000077f*powf(clamp(f-170,-20,20),3),.065f,lead,1.92f);
   }else{
    F lead=band(183,205,258,278,f),p=s(191,214,f),q=s(234,267,f);
    hero(.777f-.278f*p-.331f*q-.027f*s(209,235,f),.76f-.252f*p-.294f*q,
       .16f+.418f*s(190,212,f)-.203f*q,.20f-.13f*s(192,246,f)+.27f*q,
       -.50f+.706f*s(190,231,f)+(pi*.5f-.206f)*s(231,265,f)*2.f,
       -.095f+.19f*s(195,236,f),lead,1.2f);
   }
 }

 F tang=a.angle+pi*.5f+(tag==1?-.63f:0);
 F smallRot=.079f*sinf(t*5+ix);
 zangle=mix(zangle,tang+smallRot,carve);
 xangle=mix(xangle,smallRot+(big?.055f:.39f)*sinf(t*2.9f+ix),carve);
 yangle=mix(yangle,.24f*cosf(t*2.1f+ix),carve);
 lv=mix(lv,.65f+.29f*sinf(t*3.13f+ix*8.2f)+.23f*glare,carve);
 drift=mix(drift,place,carve);
 if(f>345){
   F blur=s(345+sel*6,367+sel*14,f);
   // Begin the return flight from the same world-space crescent as the lens pushes toward the notch.
   V origin=base({5.98f+2.54f*a.moon.x,.37f+2.52f*a.moon.y,a.moon.z*.34f});
   drift=mix(drift,origin,blur);
   F arc=sin(pi*ret);
   drift+=V{(wind-.32f)*1.03f*arc,(side*.64f+1.6f*a.moon.y)*arc,(far-.55f)*2.1f*arc};
   lv=mix(lv,.34f+.56f*far+.38f*glare,blur);
   xangle+=side*arc*2.43f;zangle+=(wind-.38f)*arc*2.84f;
   if(tag==1){
     drift+=V{1.3f,-.78f,.84f}*arc;xangle=mix(xangle,.84f*arc,blur);zangle=mix(zangle,.45f,blur)-.5f*arc;lv=mix(lv,1.f,blur);
   }
 }
 V C=base(steel(a.group)),eOrg=base(a.rest);
 F glide=s(0,14,depart);
 V mainPos=C+V{.44f+.29f*u,.49f*side+.16f*sinf(id*3),randf(id+10)*.69f-.29f}*glide;
 M primary=rz(glide*(.57f*randf(id+531)-.28f))*rx(side*.78f*glide);
 mainPos=mainPos+primary*(eOrg-C);
 F loose=split*(1-ret);
 if(f<200)g.pos=mix(mainPos,drift,split);
 else g.pos=mix(g.pos,drift,1-ret);
 if(depart<28){
    M m=rz(glide*(.57f*randf(id+531)-.28f)*(1-split))*rx(side*.78f*glide*(1-split))*R;
    g.m=rz(zangle*split)*ry(yangle*split)*rx(xangle*split)*m;
    if(split>0)g.m=rz(zangle*split)*ry(yangle*split)*rx(xangle*split)*
       rz(glide*(.57f*randf(id+531)-.28f)*(1-split))*rx(side*.78f*glide*(1-split))*
       rz(theta*(1-split))*ry(asinf(-R.u.z)*(1-split))*rx(roll*(1-split));
 }else{
    M local=rz(zangle*loose)*ry(yangle*loose)*rx(xangle*loose);
    if(block>0){
      // Interpolate the world rotation into the staged cluster tilt.
      M approach=rz((tag==4?-.28f:(tag%2?-.085f:.067f))*block*ret)*rx((tag%2?.56f:-.52f)*block*ret);
      local=local*approach;
    }
    g.m=local*rz(theta*ret)*ry(asinf(-R.u.z)*ret)*rx(roll*ret);
 }
 g.open=max(glide*(1-ret),block);g.light=mix(1.f,lv,loose);
 return g;
}
void Scene::background(){
 F rate=1.f+.035f*(15-width)/11.f,amt=1.f-.25f*band(117,140,250,276,f);
 for(int y=0;y<H;y++){
  int yy=clamp(int((y-H/2)*1620.f/(rate*H)+810),0,1619);
  for(int x=0;x<W;x++){
   int xx=clamp(int((x-W/2)*2880.f/(rate*W)+1440),0,2879);
   unsigned char *a=sky+(xx+yy*2880)*3;
   rgb[y*W+x]=V{a[0]*amt,a[1]*amt,a[2]*amt};
  }
 }
 for(int j=1;j<225;j++){
  F u=randf(j+1337),q=.38f+.5f*cosf(2*t+j*3);
  V p{W*frac(randf(j*251)+t*u*.009f),H*frac(randf(j*99)-t*.022f*u),0};
  glow(p,(.00061f+.0011f*u)*W,(j%7?ice:gold)*(.13f+.46f*u*u*q));
 }
}
#include "moon.inc"
#include "energy.inc"

void Scene::render(int idx,unsigned char*out){
 camera(idx);background();moon();
 Draw neutral;neutral.m=R;
 {
  for(int i=0;i<int(hilt.size());i+=3){
   Vert a[3];
   for(int k=0;k<3;k++){auto &p=hilt[i+k];a[k]={proj(base(p.p)),R*p.n};}
   tri(a[0],a[1],a[2],neutral,(int)hilt[i].id+2);
  }
 }
 for(Cell &a:cells){Draw g=transform(a);piece(a,g);}
 landscape();effects();air();
 for(int i=0;i<W*H;i++){
  auto q=rgb[i];out[3*i]=clamp(q.x,0.f,255.f);out[3*i+1]=clamp(q.y,0.f,255.f);out[3*i+2]=clamp(q.z,0.f,255.f);
 }
}
#ifndef CHECK_GEOMETRY
int main(int argc,char**argv){
 if(argc<2){cerr<<"Usage: film WIDTH [FRAME ...]\n";return 2;}
 W=atoi(argv[1]);if(W<16||W>7680||W%16!=0)return 2;
 H=W*9/16;init();
 int workers=4;bool stream=argc==2;
 vector<Scene> units(workers);vector<vector<unsigned char>> tmp(workers,vector<unsigned char>(W*H*3));
 int num=stream?540:argc-2;
 auto start=omp_get_wtime();
 for(int idx=0;idx<num;idx+=workers){
  int k=min(workers,num-idx);
  #pragma omp parallel for num_threads(4)
  for(int j=0;j<k;j++)units[j].render(stream?idx+j:atoi(argv[idx+j+2]),tmp[j].data());
  for(int j=0;j<k;j++){
   if(stream)fwrite(tmp[j].data(),1,tmp[j].size(),stdout);
   else{ofstream file("v"+to_string(atoi(argv[idx+j+2]))+".ppm",ios::binary);file<<"P6\n"<<W<<" "<<H<<"\n255\n";file.write((char*)tmp[j].data(),tmp[j].size());}
  }
  if((idx%40==0&&stream)||idx+k==num)cerr<<"frame "<<idx+k<<"/"<<num<<" in "<<omp_get_wtime()-start<<" s\n";
 }
}
#endif
