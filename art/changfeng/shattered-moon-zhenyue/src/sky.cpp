// Ink-blue, horizontally advected cloud layers. C++17, no assets required.
// g++ -O3 -std=c++17 sky.cpp -o /tmp/moon-sky && /tmp/moon-sky
#include <cstdio>
#include <cmath>
#include <cstdint>
#include <algorithm>
using namespace std;
constexpr int W=2880,H=1620;
unsigned char out[H][W][3];
inline float sat(float a){return max(0.f,min(1.f,a));}
inline float curve(float a){return a*a*(3-2*a);}
inline float smooth(float a,float b,float x){return curve(sat((x-a)/(b-a)));}
inline float lerp(float a,float b,float w){return a+(b-a)*w;}
inline uint32_t mixhash(uint32_t n){
 n^=n>>16; n*=0x7feb352du; n^=n>>15; n*=0x846ca68bu; return n^(n>>16);
}
inline float rnd(int i,int j){return float(mixhash(i*0x9e3779b1u+j*0xbb67ae85u)>>8)*(1.f/16777216.f);}
float noise(float x,float y){
 int ix=int(floorf(x)),iy=int(floorf(y));
 float fx=curve(x-ix),fy=curve(y-iy);
 return 2.f*lerp(lerp(rnd(ix,iy),rnd(ix+1,iy),fx),lerp(rnd(ix,iy+1),rnd(ix+1,iy+1),fx),fy)-1.f;
}
float fb(float x,float y,int layers=5,float gain=.52f){
 float a=.65f,z=0;
 for(int i=0;i<layers;++i){
  z+=a*noise(x,y); a*=gain;
  float u=1.88f*x+.97f*y; y=1.88f*y-.97f*x-3.215f;x=u+2.31f;
 }
 return z;
}
float field(float x,float y){
 float s=fb(1.73f*x+21.63f,y*2.18f+3.13f);
 float t=fb(1.28f*x-19.73f,y*2.45f+7.81f);
 float u=x+.16f*s, v=y+.084f*t-.17f*x+.054f*s;
 float a=fb(3.45f*u+10.84f,v*7.96f-1.22f,6,.57f);
 float b=fb(3.14f*u-22.17f,v*8.19f+1.12f,6,.54f);
 u+=a*.066f;v+=b*.041f;
 float fine=fb(u*8.08f-13.f,v*18.76f+7.13f,6,.57f);
 float haze=fb(u*1.94f,v*3.61f,5);
 float f=.58f*haze+.26f*a+.22f*b+.31f*fine;
 return smooth(-.23f,.66f,f)*(.91f+.16f*fine);
}
float vapor[H][W];
int main(){
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=(i+.5f-W*.5f)/H,y=(j+.5f)/H;
  vapor[j][i]=field(x,y);
 }
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=(i+.5f-W*.5f)/H,y=(j+.5f)/H;
  float light=expf(-1.34f*x*x-1.67f*y*y);
  float rim=1.f-.68f*smooth(.39f,1.21f,sqrtf(x*x+1.64f*(y-.412f)*(y-.412f)));
  float f=vapor[j][i], difference=.56f*(f-vapor[max(0,j-29)][i])+.44f*(f-vapor[max(0,j-7)][i]);
  float body=.55f*f+.45f*f*f;
  float wisps=fb(x*6+3,y*14+7,5,.55f);
  float moonshine=expf(-5.31f*(x+.15f)*(x+.15f)-7.3f*y*y);
  float mist=light*(.38f+.27f*wisps)+.157f+.35f*moonshine;
  float scatter=.15f+.90f*light+.28f*moonshine;
  float lit=max(0.f,body+.64f*difference)*scatter;
  float rgb[]={3+rim*(8*mist+21*lit),7+rim*(20*mist+42*lit),16+rim*(44*mist+60*lit)};
  float grain=(rnd(2413+i,3235+j)+rnd(i-1812,j+5502)-1)*1.82f;
  for(int k=0;k<3;k++)out[j][i][k]=(unsigned char)clamp(rgb[k]+grain+.5f,0.f,255.f);
 }
 for(int n=1;n<=184;n++){
  float x=rnd(n,687)*(W-12)+6,y=rnd(n,332)*(H-12)+6;
  float p=powf(rnd(n,430),4),radius=.46f+.34f*p;
  float strength=(9+121*p)*(.96f-.57f*vapor[(int)y][(int)x]);
  for(int j=int(y)-4;j<=int(y)+4;j++)for(int i=int(x)-4;i<=int(x)+4;i++){
   float d=(x-i)*(x-i)+(y-j)*(y-j);
   float a=strength*(expf(-.5f*d/(radius*radius))+.055f*expf(-.24f*d));
   for(int k=0;k<3;k++)out[j][i][k]=min(255,int(out[j][i][k]+a*(.76f+.12f*k)+.5f));
  }
 }
 FILE *f=fopen("sky.rgb","wb");if(!f)return 1;
 fwrite(out,1,sizeof(out),f);fclose(f);
}
