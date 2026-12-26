#define CHECK_GEOMETRY
#include "film.cpp"
float length(V v){return sqrtf(dot(v,v));}
int main(){
 W=1920;H=1080;
 init();Scene q;
 std::set<int> groups;std::map<int,Cell*> masters;
 for(auto& a:cells){
    if(a.tag!=-1)groups.insert(a.id);
    if(a.tag>=1)masters[a.tag]=&a;
 }
 cout<<groups.size()<<" parent IDs. "<<cells.size()-1<<" flying cells.\n";
 assert(groups.size()==353);
 for(int f: {0,146,170,218,248,320,409,410,434,445,446,457,539}){
   q.camera(f);
   int n=0;
   for(auto&a:cells){
     auto g=q.transform(a);
     if(length(g.pos-q.base(a.rest))>.00001f)n++;
     assert(abs(length(g.m.u)-1)<.0001);
     assert(abs(length(g.m.v)-1)<.0001);
     assert(abs(length(g.m.w)-1)<.0001);
     assert(abs(dot(g.m.u,g.m.v))<.0001);
     assert(abs(dot(g.m.u,g.m.w))<.0001);
     assert(abs(dot(g.m.v,g.m.w))<.0001);
   }
   auto motion=[&](int i){auto&a=*masters.at(i);auto g=q.transform(a);V pt=q.proj(g.pos),correct=q.proj(q.base(a.rest));pt.z=correct.z=0;return length(pt-correct);};
   cout<<"#"<<f<<", displaced: "<<n<<", center distance in px (tip, ring): "<<motion(4)<<", "<<motion(1)<<"\n";
   if(f==146||f==170||f==248){
     int k=f==146?2:f==170?3:1;
     float facing=q.transform(*masters.at(k)).m.w.z;
     cout<<"cosine to axis: "<<facing<<"\n";assert(abs(facing)<.02f);
   }
   if(f==0||f==539){
     V a=q.proj(q.base({-3.65f,0,0})),b=q.proj(q.base(steel(10.45f,0)));
     cout<<"Whole weapon screen extent "<<a.x<<","<<a.y<<" -> "<<b.x<<","<<b.y<<" width "<<(b.x-a.x)/W*100<<"%\n";
   }
   if(f==0||f>=446)assert(n==0);
   if(f==320)assert(n==1000);
   if(f==410)assert(motion(1)<.0001f);
   if(f==445)assert(n==1&&motion(4)>10.f);
 }
}
