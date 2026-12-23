// Offline, cosine-weighted accessibility. Distance falloff keeps the local
// contrast separate from long shadows cast by the moving sun in the game.
// Build dependency: Embree 4. The game contains only the resulting colors.
#include <embree4/rtcore.h>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
#include <cstdint>
using namespace std;
struct Point { float x,y,z; };
inline Point operator+(Point a,Point b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
inline Point operator*(Point a,float n){return {a.x*n,a.y*n,a.z*n};}
inline Point cross(Point a,Point b){return {a.y*b.z-b.y*a.z,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline Point unit(Point a){return a*(1.f/sqrtf(max(.000001f,a.x*a.x+a.y*a.y+a.z*a.z)));}
template<class T> void get(T* buffer,size_t count){
 if(fread(buffer,sizeof(T),count,stdin)!=count) exit(2);
}
int main(int argc,char** argv){
 if(argc<4)return 1;
 const int count=atoi(argv[1]);
 const float reach=atof(argv[2]),bias=atof(argv[3]);
 RTCDevice device=rtcNewDevice("threads=2");
 if(!device)return 4;
 RTCScene scene=rtcNewScene(device);
 uint32_t size[3];get(size,3);
 RTCGeometry geometry=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 get((Point*)rtcSetNewGeometryBuffer(geometry,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,size[0]),size[0]);
 get((uint32_t*)rtcSetNewGeometryBuffer(geometry,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,size[1]),size[1]*3);
 rtcCommitGeometry(geometry);rtcAttachGeometry(scene,geometry);
 rtcReleaseGeometry(geometry);rtcCommitScene(scene);
 vector<Point> p(size[2]),norm(size[2]),hemi(count);
 get(&p[0],size[2]);get(&norm[0],size[2]);
 vector<float> access(size[2],1);
 for(int j=0;j<count;j++){
  const float r=sqrtf((j+.5f)/count),phi=j*2.399963229728653f;
  hemi[j]={r*cosf(phi),r*sinf(phi),sqrtf(1.f-r*r)};
 }
 #pragma omp parallel for num_threads(2) schedule(dynamic,128)
 for(int i=0;i<(int)p.size();i++){
  Point N=norm[i];
  if(N.x==0&&N.y==0&&N.z==0)continue;
  Point P=p[i]+N*bias;
  Point T=unit(cross(N,fabsf(N.y)>.92f?Point{1,0,0}:Point{0,1,0}));
  Point B=cross(T,N);
  const float angle=6.28318531f*float(uint32_t(2654435769u*(i+1133)))/4294967296.f;
  const float c=cosf(angle),s=sinf(angle);
  const Point A=T*c+B*s,D=T*(-s)+B*c;
  if(P.y< -1000)continue;
  float occ=0;
  RTCRayHit ray{};
  ray.ray.org_x=P.x;ray.ray.org_y=P.y;ray.ray.org_z=P.z;
  ray.ray.tnear=bias*.21f;ray.ray.mask=0xffffffff;
  for(const auto& v:hemi){
   Point dir=A*v.x+D*v.y+N*v.z;
   ray.ray.dir_x=dir.x;ray.ray.dir_y=dir.y;ray.ray.dir_z=dir.z;
   ray.ray.tfar=reach;
   ray.hit.geomID=RTC_INVALID_GEOMETRY_ID;
   rtcIntersect1(scene,&ray);
   if(ray.hit.geomID!=RTC_INVALID_GEOMETRY_ID){
    const float x=ray.ray.tfar/reach;
    occ+=(1-x)*(1-x);
   }
  }
  access[i]=max(.035f,1.f-occ/count);
 }
 if(fwrite(&access[0],sizeof(float),access.size(),stdout)!=access.size())return 5;
 rtcReleaseScene(scene);rtcReleaseDevice(device);
 return 0;
}
